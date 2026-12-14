import request from "supertest";
import { createApp } from "../src/app.js";

const bookRow = {
  id: 7,
  title: "La guerre des Gaules",
  authors: "César Jules",
  publisher: "Editions Exemple",
  publishedDate: 2020,
  description: "Ouvrage historique de démonstration.",
  pageCount: 240,
  categories: "Histoire",
  language: "fr",
  isbn: "9780000000001",
  biblio: "Institut_Francais",
  Localisation: "Adulte - 936.402 CES",
  cover_url: null,
  added_at: "2024-01-01T00:00:00.000Z",
  views: 3,
  likes: 2
};

const mappedBook = {
  id: 7,
  title: "La guerre des Gaules",
  authors: "César Jules",
  publisher: "Editions Exemple",
  publishedDate: 2020,
  description: "Ouvrage historique de démonstration.",
  pageCount: 240,
  categories: "Histoire",
  language: "fr",
  isbn: "9780000000001",
  library: "Institut_Francais",
  shelfLocation: "Adulte - 936.402 CES",
  location: {
    library: "Institut_Francais",
    shelfCode: "Adulte - 936.402 CES",
    section: "Adulte",
    classification: "936.402",
    authorCode: "CES",
    recorded: true,
    label: "Adulte - 936.402 CES"
  },
  coverUrl: null,
  addedAt: "2024-01-01T00:00:00.000Z",
  views: 3,
  likes: 2
};

function createDatabase({
  total = 0,
  rows = [],
  book = null,
  error = null
} = {}) {
  const calls = [];

  return {
    calls,
    query: async (sql, params) => {
      calls.push({ sql, params });

      if (error) {
        throw error;
      }

      if (sql.includes("COUNT(*)")) {
        return [[{ total }]];
      }

      if (sql.includes("WHERE id = ?")) {
        return [book ? [book] : []];
      }

      return [rows];
    }
  };
}

describe("GET /api/books", () => {
  test("returns a paginated list with clean field names", async () => {
    const database = createDatabase({ total: 1, rows: [bookRow] });

    const response = await request(createApp(database)).get("/api/books");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      data: [mappedBook],
      error: null,
      pagination: { page: 1, limit: 20, total: 1, totalPages: 1 }
    });
    expect(database.calls[0].sql).toBe("SELECT COUNT(*) AS total FROM Books");
    expect(database.calls[1].params).toEqual([20, 0]);
  });

  test("passes every filter and the pagination to the service", async () => {
    const database = createDatabase({ total: 0, rows: [] });

    const response = await request(createApp(database)).get(
      "/api/books?q=Gaules&library=UD&language=fr&category=Roman&section=Adulte&page=2&limit=10"
    );

    expect(response.status).toBe(200);
    const filterParams = [
      "%Gaules%",
      "%Gaules%",
      "%Gaules%",
      "UD",
      "fr",
      "Roman",
      "Adulte",
      "Adulte - %"
    ];
    expect(database.calls[0].params).toEqual(filterParams);
    expect(database.calls[1].params).toEqual([...filterParams, 10, 10]);
    expect(database.calls[0].sql).toContain("biblio = ?");
    expect(database.calls[0].sql).toContain("categories = ?");
    expect(database.calls[0].sql).toContain("Localisation LIKE ?");
  });

  test("returns empty results with zero pages", async () => {
    const database = createDatabase({ total: 0, rows: [] });

    const response = await request(createApp(database)).get(
      "/api/books?q=Introuvable"
    );

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      data: [],
      error: null,
      pagination: { page: 1, limit: 20, total: 0, totalPages: 0 }
    });
  });

  test("accepts the maximum limit", async () => {
    const database = createDatabase({ total: 0, rows: [] });

    const response = await request(createApp(database)).get(
      "/api/books?limit=100"
    );

    expect(response.status).toBe(200);
    expect(response.body.pagination.limit).toBe(100);
  });

  test.each([
    "page=0",
    "page=abc",
    "page=-1",
    "page=1.5",
    "page=",
    "limit=0",
    "limit=101",
    "limit=abc",
    "page=9007199254740991",
    "q=a&q=b"
  ])("rejects invalid input: %s", async (query) => {
    const database = createDatabase();

    const response = await request(createApp(database)).get(
      `/api/books?${query}`
    );

    expect(response.status).toBe(400);
    expect(response.body.data).toBeNull();
    expect(response.body.error).toContain("Paramètre invalide");
    expect(database.calls).toHaveLength(0);
  });

  test("binds an injection string as a parameter instead of SQL", async () => {
    const database = createDatabase({ total: 0, rows: [] });
    const payload = "' OR 1=1 --";

    const response = await request(createApp(database)).get(
      `/api/books?q=${encodeURIComponent(payload)}`
    );

    expect(response.status).toBe(200);
    expect(database.calls[0].sql).not.toContain(payload);
    expect(database.calls[0].params[0]).toBe(`%${payload}%`);
  });

  test("returns a generic error when the database fails", async () => {
    const database = createDatabase({ error: new Error("connection refused") });

    const response = await request(createApp(database)).get("/api/books");

    expect(response.status).toBe(500);
    expect(response.body).toEqual({ data: null, error: "Erreur interne" });
    expect(JSON.stringify(response.body)).not.toContain("connection refused");
  });
});

describe("GET /api/books/:id", () => {
  test("returns one book with its library and shelf location", async () => {
    const database = createDatabase({ book: bookRow });

    const response = await request(createApp(database)).get("/api/books/7");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ data: mappedBook, error: null });
    expect(database.calls[0].params).toEqual([7]);
  });

  test("returns a recorded-location label when shelf code is missing", async () => {
    const database = createDatabase({
      book: { ...bookRow, biblio: "UD", Localisation: null }
    });

    const response = await request(createApp(database)).get("/api/books/7");

    expect(response.status).toBe(200);
    expect(response.body.data.library).toBe("UD");
    expect(response.body.data.shelfLocation).toBeNull();
    expect(response.body.data.location).toEqual({
      library: "UD",
      shelfCode: null,
      section: null,
      classification: null,
      authorCode: null,
      recorded: false,
      label: "Emplacement non renseigné"
    });
  });

  test("returns 404 when the book does not exist", async () => {
    const database = createDatabase();

    const response = await request(createApp(database)).get("/api/books/999");

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      data: null,
      error: "Livre introuvable"
    });
  });

  test.each(["abc", "0", "-1", "1.5"])("rejects invalid id: %s", async (id) => {
    const database = createDatabase();

    const response = await request(createApp(database)).get(`/api/books/${id}`);

    expect(response.status).toBe(400);
    expect(response.body.data).toBeNull();
    expect(database.calls).toHaveLength(0);
  });

  test("returns a generic error when the database fails", async () => {
    const database = createDatabase({ error: new Error("connection refused") });

    const response = await request(createApp(database)).get("/api/books/7");

    expect(response.status).toBe(500);
    expect(response.body).toEqual({ data: null, error: "Erreur interne" });
  });
});
