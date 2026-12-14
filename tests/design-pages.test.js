import request from "supertest";
import { createApp } from "../src/app.js";

function createSearchDatabase({ total = 0, rows = [], library } = {}) {
  return {
    query: async (sql) => {
      if (sql.includes("FROM libraries")) {
        return library ? [[library]] : [[]];
      }
      if (sql.includes("COUNT(*)")) {
        return [[{ total }]];
      }
      return [rows];
    }
  };
}

function createBookDatabase({ book, library }) {
  return {
    query: async (sql) => {
      if (sql.includes("FROM libraries")) {
        return library ? [[library]] : [[]];
      }
      if (sql.includes("WHERE id = ?")) {
        return book ? [[book]] : [[]];
      }
      return [[]];
    }
  };
}

const baseBook = {
  id: 7,
  title: "La guerre des Gaules",
  authors: "César Jules",
  publisher: "Editions Exemple",
  publishedDate: 2020,
  description: "Description complète.",
  language: "fr",
  isbn: "9780000000001",
  biblio: "Institut_Francais",
  Localisation: "Adulte - 001 MOZ",
  cover_url: null,
  added_at: "2024-01-01T00:00:00.000Z",
  views: 0,
  likes: 0
};

const confirmedLibrary = {
  id: 1,
  code: "Institut_Francais",
  name: "Institut Français",
  address: "Rue de test",
  map_url: "https://example.test/map",
  opening_hours: "8h-18h",
  phone: "0102030405",
  is_confirmed: 1
};

describe("design pages (3.6b)", () => {
  test("a results page of 20 cards stays under 50 KB", async () => {
    const rows = Array.from({ length: 20 }, (_, index) => ({
      ...baseBook,
      id: index + 1,
      title: `Livre numéro ${index + 1}`,
      cover_url: "https://example.test/cover.jpg"
    }));
    const response = await request(
      createApp(createSearchDatabase({ total: 25, rows }))
    ).get("/recherche?q=livre");

    expect(response.status).toBe(200);
    expect(response.text.match(/class="result-card"/g)).toHaveLength(20);
    expect(Buffer.byteLength(response.text, "utf8")).toBeLessThan(50 * 1024);
  });

  test("a book without a cover shows the placeholder", async () => {
    const response = await request(
      createApp(
        createBookDatabase({ book: baseBook, library: confirmedLibrary })
      )
    ).get("/livre/7");

    expect(response.text).toContain("Couverture non disponible");
    expect(response.text).not.toMatch(/<img/);
  });

  test("the Où le trouver card comes before the details in the HTML", async () => {
    const response = await request(
      createApp(
        createBookDatabase({ book: baseBook, library: confirmedLibrary })
      )
    ).get("/livre/7");

    expect(response.text.indexOf('class="location-card"')).toBeLessThan(
      response.text.indexOf('class="book-details"')
    );
  });

  test("confirmed and unconfirmed library badges use different classes", async () => {
    const confirmed = await request(
      createApp(
        createBookDatabase({ book: baseBook, library: confirmedLibrary })
      )
    ).get("/livre/7");
    const unconfirmed = await request(
      createApp(createBookDatabase({ book: baseBook, library: null }))
    ).get("/livre/7");

    expect(confirmed.text).toContain("badge-confirmed");
    expect(unconfirmed.text).toContain("badge-unconfirmed");
  });

  test("CSS has no physical margin or padding properties", async () => {
    const response = await request(createApp({})).get("/");
    const style = response.text.match(/<style>([\s\S]*?)<\/style>/)?.[1] ?? "";

    expect(style).not.toMatch(/\bmargin-left\b/);
    expect(style).not.toMatch(/\bmargin-right\b/);
    expect(style).not.toMatch(/\bpadding-left\b/);
    expect(style).not.toMatch(/\bpadding-right\b/);
  });
});
