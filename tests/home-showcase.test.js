import { jest } from "@jest/globals";
import request from "supertest";
import { createApp } from "../src/app.js";
import {
  getShowcaseBooks,
  resetShowcaseCache
} from "../src/services/showcase.js";

function makeBooks(count) {
  return Array.from({ length: count }, (_, index) => ({
    id: index + 1,
    title: `Livre ${index + 1}`,
    authors: `Auteur ${index + 1}, Coauteur ignoré`,
    cover_url: `https://example.test/couverture-${index + 1}.jpg`
  }));
}

function createShowcaseDatabase({ rows = [], error = null } = {}) {
  const database = {
    calls: 0,
    query: async (sql) => {
      if (error) {
        throw error;
      }
      if (sql.includes("MIN(id)")) {
        return [[{ minId: 1, maxId: 100 }]];
      }
      database.calls += 1;
      return [rows];
    }
  };
  return database;
}

beforeEach(() => {
  resetShowcaseCache();
  jest.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
  resetShowcaseCache();
});

describe("home showcase (3.8)", () => {
  test("renders a coverflow carousel with 8 distinct book slides and links", async () => {
    const database = createShowcaseDatabase({ rows: makeBooks(8) });

    const response = await request(createApp(database)).get("/");

    expect(response.status).toBe(200);
    expect(response.text).toContain('class="coverflow"');
    expect(response.text).toContain('role="region"');
    expect(response.text).toContain('aria-roledescription="carousel"');
    expect(response.text).toContain('aria-label="À découvrir"');
    const slides = response.text.match(/class="coverflow-slide/g) ?? [];
    expect(slides).toHaveLength(8);
    const links = response.text.match(/href="\/livre\/\d+"/g) ?? [];
    expect(new Set(links).size).toBe(8);
    for (let id = 1; id <= 8; id += 1) {
      expect(response.text).toContain(`href="/livre/${id}"`);
    }
    expect(response.text).toContain('alt="Couverture de Livre 1 par Auteur 1"');
    expect(response.text).toContain('loading="eager"');
    expect(response.text).toContain('loading="lazy"');
    expect(response.text).toContain('referrerpolicy="no-referrer"');
    expect(response.text).toContain("Auteur 1");
    expect(response.text).not.toContain("Coauteur ignoré");
  });

  test("has arrows, dots, live region, and self-contained script", async () => {
    const database = createShowcaseDatabase({ rows: makeBooks(8) });

    const response = await request(createApp(database)).get("/");

    expect(response.status).toBe(200);
    expect(response.text).toContain('aria-label="Livre précédent"');
    expect(response.text).toContain('aria-label="Livre suivant"');
    expect(response.text).toContain(
      'class="coverflow-arrow coverflow-arrow-prev"'
    );
    expect(response.text).toContain(
      'class="coverflow-arrow coverflow-arrow-next"'
    );
    const dots = response.text.match(/<button class="coverflow-dot/g) ?? [];
    expect(dots).toHaveLength(8);
    expect(response.text).toContain('aria-label="Aller au livre 1"');
    expect(response.text).toContain('aria-current="true"');
    expect(response.text).toContain('id="coverflow-live"');
    expect(response.text).toContain('aria-live="polite"');
    // Inline script present (coverflow behavior); no external scripts.
    expect(response.text).toContain("<script>");
    expect(response.text).not.toMatch(/<script[^>]+src=/i);
  });

  test("books without a cover or with a non-http(s) cover never appear", async () => {
    const rows = [
      ...makeBooks(8),
      { id: 90, title: "Sans couverture", authors: "X", cover_url: null },
      { id: 91, title: "Couverture vide", authors: "X", cover_url: "" },
      {
        id: 92,
        title: "Mauvais protocole",
        authors: "X",
        cover_url: "ftp://example.test/x.jpg"
      },
      {
        id: 93,
        title: "Script dans l'URL",
        authors: "X",
        cover_url: "javascript:alert(1)"
      }
    ];
    const database = createShowcaseDatabase({ rows });

    const response = await request(createApp(database)).get("/");

    expect(response.status).toBe(200);
    expect(response.text).not.toContain("Sans couverture");
    expect(response.text).not.toContain("Couverture vide");
    expect(response.text).not.toContain("Mauvais protocole");
    expect(response.text).not.toContain("Script dans l'URL");
    expect(response.text).not.toContain("ftp://example.test/x.jpg");
    const links = response.text.match(/href="\/livre\/\d+"/g) ?? [];
    expect(new Set(links).size).toBe(8);
  });

  test("a script tag in a showcase title is escaped", async () => {
    const rows = makeBooks(8);
    rows[0] = {
      ...rows[0],
      title: "<script>alert(1)</script> Livre"
    };
    const database = createShowcaseDatabase({ rows });

    const response = await request(createApp(database)).get("/");

    expect(response.status).toBe(200);
    expect(response.text).toContain(
      "&lt;script&gt;alert(1)&lt;/script&gt; Livre"
    );
    // No injected script tag from data (the coverflow's own script is expected).
    expect(response.text).not.toContain("<script>alert(1)</script>");
  });

  test("home page returns 200 with the search form when the showcase query throws and logs once", async () => {
    const error = new Error("boom");
    error.code = "ER_TEST_SHOWCASE";
    const database = createShowcaseDatabase({ error });
    const app = createApp(database);

    const first = await request(app).get("/");
    const second = await request(app).get("/");

    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    expect(first.text).toContain('name="q"');
    expect(first.text).not.toContain('class="coverflow"');
    expect(console.error).toHaveBeenCalledTimes(1);
    expect(String(console.error.mock.calls[0][0])).toContain(
      "ER_TEST_SHOWCASE"
    );
    expect(String(console.error.mock.calls[0][0])).toContain("boom");
  });

  test("fewer than 4 usable books means no showcase section", async () => {
    const database = createShowcaseDatabase({ rows: makeBooks(3) });

    const response = await request(createApp(database)).get("/");

    expect(response.status).toBe(200);
    expect(response.text).toContain('name="q"');
    expect(response.text).not.toContain('class="coverflow"');
  });

  test("4 to 7 books still renders a coverflow with all books", async () => {
    const database = createShowcaseDatabase({ rows: makeBooks(6) });

    const response = await request(createApp(database)).get("/");

    expect(response.status).toBe(200);
    expect(response.text).toContain('class="coverflow"');
    const slides = response.text.match(/class="coverflow-slide/g) ?? [];
    expect(slides).toHaveLength(6);
    const dots = response.text.match(/<button class="coverflow-dot/g) ?? [];
    expect(dots).toHaveLength(6);
  });

  test("showcase cache is reused within 5 minutes and refreshed after", async () => {
    const database = createShowcaseDatabase({ rows: makeBooks(8) });
    let nowMs = 0;
    const now = () => nowMs;

    const first = await getShowcaseBooks(database, { now });
    nowMs = 4 * 60 * 1000;
    const second = await getShowcaseBooks(database, { now });
    nowMs = 5 * 60 * 1000 + 1;
    const third = await getShowcaseBooks(database, { now });

    expect(first).toHaveLength(8);
    expect(second).toBe(first);
    expect(database.calls).toBe(2);
    expect(third).toHaveLength(8);
    expect(Object.keys(first[0]).sort()).toEqual([
      "authors",
      "cover_url",
      "description",
      "id",
      "title"
    ]);
  });

  test("stylesheet contains coverflow 3D layout and reduced-motion rule", async () => {
    const database = createShowcaseDatabase({ rows: [] });

    const response = await request(createApp(database)).get("/");

    const style = response.text.match(/<style>([\s\S]*?)<\/style>/)?.[1] ?? "";
    expect(style).toContain(".coverflow-stage");
    expect(style).toContain("perspective");
    expect(style).toContain("transform-style: preserve-3d");
    expect(style).toContain(".coverflow-arrow");
    expect(style).toContain(".coverflow-dot");
    expect(style).toContain("@media (prefers-reduced-motion: reduce)");
    expect(style).toContain(".coverflow-caption.is-changing");
  });

  test("home page has exactly one q input and no external scripts", async () => {
    const database = createShowcaseDatabase({ rows: makeBooks(8) });

    const response = await request(createApp(database)).get("/");

    expect(response.status).toBe(200);
    const inputs = response.text.match(/<input[^>]*name="q"/g) ?? [];
    expect(inputs).toHaveLength(1);
    expect(response.text).not.toMatch(/<script[^>]+src=/i);
  });

  test("home page stays under 50 KB", async () => {
    const database = createShowcaseDatabase({ rows: makeBooks(8) });

    const response = await request(createApp(database)).get("/");

    expect(response.status).toBe(200);
    expect(Buffer.byteLength(response.text, "utf8")).toBeLessThan(50 * 1024);
  });
});
