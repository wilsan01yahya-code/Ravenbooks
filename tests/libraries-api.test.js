import request from "supertest";
import { createApp } from "../src/app.js";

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

const mappedLibrary = {
  id: 1,
  code: "Institut_Francais",
  name: "Institut Français (à confirmer)",
  city: null,
  address: null,
  mapUrl: null,
  openingHours: null,
  phone: null,
  email: null,
  isConfirmed: false,
  createdAt: "2026-01-01T00:00:00.000Z"
};

function createDatabase({ total = 0, rows = [], library = null } = {}) {
  const calls = [];

  return {
    calls,
    query: async (sql, params) => {
      calls.push({ sql, params });

      if (sql.includes("COUNT(*)")) {
        return [[{ total }]];
      }

      if (sql.includes("WHERE id = ?")) {
        return [library ? [library] : []];
      }

      return [rows];
    }
  };
}

describe("GET /api/libraries", () => {
  test("returns a paginated list with clean field names", async () => {
    const database = createDatabase({ total: 1, rows: [libraryRow] });

    const response = await request(createApp(database)).get("/api/libraries");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      data: [mappedLibrary],
      error: null,
      pagination: { page: 1, limit: 20, total: 1, totalPages: 1 }
    });
    expect(database.calls[1].params).toEqual([20, 0]);
  });

  test("rejects an invalid limit", async () => {
    const database = createDatabase();

    const response = await request(createApp(database)).get(
      "/api/libraries?limit=101"
    );

    expect(response.status).toBe(400);
    expect(database.calls).toEqual([]);
  });
});

describe("GET /api/libraries/:id", () => {
  test("returns the library", async () => {
    const database = createDatabase({ library: libraryRow });

    const response = await request(createApp(database)).get("/api/libraries/1");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ data: mappedLibrary, error: null });
    expect(database.calls[0].params).toEqual([1]);
  });

  test("returns 404 when the library does not exist", async () => {
    const database = createDatabase();

    const response = await request(createApp(database)).get("/api/libraries/9");

    expect(response.status).toBe(404);
    expect(response.body.data).toBeNull();
  });

  test("returns 400 for an invalid id", async () => {
    const database = createDatabase();

    const response = await request(createApp(database)).get(
      "/api/libraries/abc"
    );

    expect(response.status).toBe(400);
    expect(database.calls).toEqual([]);
  });
});
