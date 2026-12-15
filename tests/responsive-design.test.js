import request from "supertest";
import { createApp } from "../src/app.js";

function bytes(text) {
  return Buffer.byteLength(text, "utf8");
}

const book = {
  id: 1,
  title: "Un livre",
  authors: "Un auteur",
  publisher: "Un éditeur",
  publishedDate: 2020,
  description: "Description",
  language: "fr",
  isbn: null,
  biblio: "UD",
  Localisation: null,
  cover_url: null
};

function createDatabase({ total = 0, rows = [] } = {}) {
  return {
    query: async (sql) => {
      if (sql.includes("FROM libraries")) {
        return [[]];
      }
      if (sql.includes("COUNT(*)")) {
        return [[{ total }]];
      }
      if (sql.includes("WHERE id = ?")) {
        return [rows];
      }
      return [[]];
    }
  };
}

function cardRows(total) {
  return Array.from({ length: 20 }, (_, index) => ({
    ...book,
    id: index + 1,
    title: `Livre numéro ${index + 1}`
  }));
}

describe("responsive design (3.6c)", () => {
  test("viewport meta is present on every page type", async () => {
    const app = createApp(createDatabase({ rows: [book] }));
    const pages = [
      await request(app).get("/"),
      await request(app).get("/recherche?q=le"),
      await request(app).get("/livre/1"),
      await request(app).get("/unknown-page"),
      await request(app).get("/recherche?page=abc")
    ];

    for (const response of pages) {
      expect(response.text).toContain(
        '<meta name="viewport" content="width=device-width, initial-scale=1">'
      );
    }
  });

  test("stylesheet contains 40em and 64em media queries", async () => {
    const response = await request(createApp(createDatabase())).get("/");
    const style = response.text.match(/<style>([\s\S]*?)<\/style>/)?.[1] ?? "";

    expect(style).toContain("@media (min-width: 40em)");
    expect(style).toContain("@media (min-width: 64em)");
  });

  test("all page types have exactly one q input", async () => {
    const app = createApp(createDatabase({ rows: [book] }));
    const pages = [
      await request(app).get("/"),
      await request(app).get("/recherche?q=le"),
      await request(app).get("/livre/1"),
      await request(app).get("/unknown-page"),
      await request(app).get("/recherche?page=abc")
    ];

    for (const response of pages) {
      const inputs = response.text.match(/<input[^>]*name="q"/g) ?? [];
      expect(inputs).toHaveLength(1);
    }
  });

  test("header search is absent on home and results, present on book and 404", async () => {
    const app = createApp(createDatabase({ rows: [book] }));
    const home = await request(app).get("/");
    const results = await request(app).get("/recherche?q=le");
    const details = await request(app).get("/livre/1");
    const missing = await request(app).get("/unknown-page");

    expect(home.text).not.toContain('class="header-search"');
    expect(results.text).not.toContain('class="header-search"');
    expect(details.text).toContain('class="header-search"');
    expect(missing.text).toContain('class="header-search"');
  });

  test("stylesheet uses no physical margin or padding properties", async () => {
    const response = await request(createApp(createDatabase())).get("/");
    const style = response.text.match(/<style>([\s\S]*?)<\/style>/)?.[1] ?? "";

    expect(style).not.toMatch(/\bmargin-left\b/);
    expect(style).not.toMatch(/\bmargin-right\b/);
    expect(style).not.toMatch(/\bpadding-left\b/);
    expect(style).not.toMatch(/\bpadding-right\b/);
  });

  test("result cards default to one column", async () => {
    const response = await request(createApp(createDatabase())).get("/");
    const style = response.text.match(/<style>([\s\S]*?)<\/style>/)?.[1] ?? "";
    const resultList = style.match(/\.result-list \{[^}]*\}/)?.[0] ?? "";

    expect(resultList).toContain("grid-template-columns: 1fr");
  });

  test("every page type stays under 50 KB including 20 result cards", async () => {
    const app = createApp(createDatabase({ total: 25, rows: cardRows(25) }));
    const payloads = [
      (await request(app).get("/")).text,
      (await request(app).get("/recherche?q=le")).text,
      (await request(app).get("/livre/1")).text,
      (await request(app).get("/unknown-page")).text,
      (await request(app).get("/recherche?page=abc")).text
    ];

    for (const text of payloads) {
      expect(bytes(text)).toBeLessThan(50 * 1024);
    }
  });
});
