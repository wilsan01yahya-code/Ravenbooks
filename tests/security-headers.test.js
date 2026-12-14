import request from "supertest";
import { createApp } from "../src/app.js";

const bookRow = {
  id: 1,
  title: "La guerre des Gaules",
  authors: "César Jules",
  publisher: "Editions Exemple",
  publishedDate: 2020,
  description: "Description de test.",
  pageCount: null,
  categories: "Histoire",
  language: "fr",
  isbn: "9780000000001",
  biblio: "Institut_Francais",
  Localisation: "Adulte - 001 MOZ",
  cover_url: null,
  added_at: "2024-01-01T00:00:00.000Z",
  views: 0,
  likes: 0
};

const libraryRow = {
  id: 1,
  code: "Institut_Francais",
  name: "Institut Français (à confirmer)",
  city: null,
  address: null,
  map_url: null,
  opening_hours: null,
  phone: null,
  email: null,
  is_confirmed: 0,
  created_at: "2026-01-01T00:00:00.000Z"
};

function createDatabase({ book = bookRow } = {}) {
  return {
    query: async (sql) => {
      if (sql.includes("SELECT 1 AS ok")) {
        return [[{ ok: 1 }]];
      }
      if (sql.includes("FROM libraries") && sql.includes("COUNT(*)")) {
        return [[{ total: 1 }]];
      }
      if (sql.includes("FROM libraries")) {
        return [[libraryRow]];
      }
      if (sql.includes("COUNT(*)")) {
        return [[{ total: 1 }]];
      }
      if (sql.includes("WHERE id = ?")) {
        return [book ? [book] : []];
      }
      return [[bookRow]];
    }
  };
}

function expectSecurityHeaders(response) {
  expect(response.headers["content-security-policy"]).toContain(
    "default-src 'none'"
  );
  expect(response.headers["content-security-policy"]).toContain(
    "img-src http: https:"
  );
  expect(response.headers["x-frame-options"]).toBe("DENY");
  expect(response.headers["x-content-type-options"]).toBe("nosniff");
  expect(response.headers["referrer-policy"]).toBe("no-referrer");
}

describe("security headers (app-wide middleware)", () => {
  test("sets security headers on /, /recherche?q=le, /livre/1, /api/books and /health", async () => {
    const app = createApp(createDatabase());

    for (const path of [
      "/",
      "/recherche?q=le",
      "/livre/1",
      "/api/books",
      "/health"
    ]) {
      const response = await request(app).get(path);
      expect(response.status).toBe(200);
      expectSecurityHeaders(response);
    }
  });

  test("sets security headers on error pages and 404 responses", async () => {
    const app = createApp(createDatabase({ book: null }));

    for (const path of ["/recherche?page=abc", "/livre/abc", "/livre/999999"]) {
      const response = await request(app).get(path);
      expect([400, 404]).toContain(response.status);
      expectSecurityHeaders(response);
    }

    const notFound = await request(app).get("/route-inexistante-404");
    expect(notFound.status).toBe(404);
    expectSecurityHeaders(notFound);
  });

  test("does not send X-Powered-By on any response", async () => {
    const app = createApp(createDatabase());

    for (const path of [
      "/",
      "/recherche?q=le",
      "/api/books",
      "/health",
      "/route-inexistante-404"
    ]) {
      const response = await request(app).get(path);
      expect(response.headers["x-powered-by"]).toBeUndefined();
    }
  });

  test("CSP contains frame-ancestors 'none', base-uri 'none' and form-action 'self'", async () => {
    const response = await request(createApp(createDatabase())).get("/");

    expect(response.headers["content-security-policy"]).toContain(
      "frame-ancestors 'none'"
    );
    expect(response.headers["content-security-policy"]).toContain(
      "base-uri 'none'"
    );
    expect(response.headers["content-security-policy"]).toContain(
      "form-action 'self'"
    );
  });

  test("no rendered page contains a script tag", async () => {
    const app = createApp(createDatabase());

    for (const path of ["/", "/recherche?q=le", "/livre/1"]) {
      const response = await request(app).get(path);
      expect(response.status).toBe(200);
      expect(response.text).not.toContain("<script");
    }
  });
});
