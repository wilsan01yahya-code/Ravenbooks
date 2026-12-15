import request from "supertest";
import { createApp } from "../src/app.js";
import { createPool } from "../src/db.js";

const runDbTests = process.env.RUN_DB_TESTS === "1";
const describeDb = runDbTests ? describe : describe.skip;

const entities = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&apos;": "'",
  "&nbsp;": " "
};

function decodeEntities(text) {
  return text.replace(
    /&(?:amp|lt|gt|quot|nbsp|apos|#0*39);/g,
    (entity) => entities[entity] ?? entity
  );
}

function bodyOf(html) {
  return html.match(/<body[^>]*>([\s\S]*?)<\/body>/)?.[1] ?? "";
}

function mainOf(html) {
  return html.match(/<main[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? "";
}

function visibleText(html) {
  return decodeEntities(
    bodyOf(html)
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
  ).trim();
}

function countOccurrences(text, value) {
  return value ? text.split(value).length - 1 : 0;
}

function expectBookStructureOnce(response, title) {
  const html = response.text;
  const main = mainOf(html);
  const h1 = decodeEntities(main.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? "");
  const titleElement = decodeEntities(
    html.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? ""
  );

  expect(main.match(/<h1\b/g) ?? []).toHaveLength(1);
  expect(h1).toBe(title);
  expect(
    main.match(/<h[1-6][^>]*>\s*Où le trouver\s*<\/h[1-6]>/g) ?? []
  ).toHaveLength(1);
  expect(
    main.match(
      /<a[^>]*href="\/recherche"[^>]*>\s*Retour à la recherche\s*<\/a>/g
    ) ?? []
  ).toHaveLength(1);

  const covers = main.match(/<img\b/g) ?? [];
  const placeholders =
    main.match(/class="cover-(?:missing|placeholder)"/g) ?? [];
  expect(covers.length + placeholders.length).toBe(1);

  expect(countOccurrences(titleElement, title)).toBe(1);
  expect(countOccurrences(visibleText(html), title)).toBe(1);

  const locationIndex = main.indexOf("<h2>Où le trouver</h2>");
  const detailsIndex = main.indexOf('class="book-details"');
  expect(locationIndex).toBeGreaterThanOrEqual(0);
  expect(detailsIndex).toBeGreaterThan(locationIndex);
}

function createBookDatabase(book) {
  return {
    query: async (sql) => {
      if (sql.includes("FROM libraries")) {
        return [[]];
      }
      if (sql.includes("WHERE id = ?")) {
        return [[book]];
      }
      return [[]];
    }
  };
}

const unitBook1 = {
  id: 1,
  title: "La guerre des Gaules",
  authors: "César Jules",
  publisher: "Editions Exemple",
  publishedDate: 2020,
  description: "Description complète.",
  language: "fr",
  isbn: "9780000000001",
  biblio: "UD",
  Localisation: "Adulte - 001 MOZ",
  cover_url: "https://example.test/cover.jpg"
};

const unitBook5 = {
  ...unitBook1,
  id: 5,
  title: "Poèmes du matin",
  isbn: "0",
  cover_url: null
};

describe("book page structure (visual defects A and B)", () => {
  test("unit: /livre/1 renders book content exactly once", async () => {
    const response = await request(
      createApp(createBookDatabase(unitBook1))
    ).get("/livre/1");

    expect(response.status).toBe(200);
    expectBookStructureOnce(response, unitBook1.title);
  });

  test("unit: /livre/5 renders book content exactly once", async () => {
    const response = await request(
      createApp(createBookDatabase(unitBook5))
    ).get("/livre/5");

    expect(response.status).toBe(200);
    expectBookStructureOnce(response, unitBook5.title);
  });

  test("unit: a missing cover renders exactly one placeholder, never an image", async () => {
    const response = await request(
      createApp(createBookDatabase(unitBook5))
    ).get("/livre/5");
    const main = mainOf(response.text);

    expect(main.match(/<img\b/g) ?? []).toHaveLength(0);
    expect(main.match(/class="cover-missing"/g) ?? []).toHaveLength(1);
    expect(response.text).toContain("Couverture non disponible");
  });

  test("header search form is horizontal with 2.75rem controls", async () => {
    const response = await request(createApp({})).get("/");
    const style = response.text.match(/<style>([\s\S]*?)<\/style>/)?.[1] ?? "";
    const headerRules = (
      style.match(/\.header-search\s*\{[^}]*\}/g) ?? []
    ).join("\n");
    const inputRule =
      style.match(/\.header-search input\s*\{([^}]*)\}/)?.[1] ?? "";
    const buttonRule =
      style.match(/\.header-search button\s*\{([^}]*)\}/)?.[1] ?? "";

    expect(headerRules).toContain("flex-direction: row");
    expect(headerRules).not.toMatch(/flex-direction:\s*column/);
    expect(inputRule).toContain("flex: 1 1 12rem");
    expect(inputRule).toContain("min-inline-size: 0");
    expect(inputRule).toContain("block-size: 2.75rem");
    expect(buttonRule).toContain("flex: 0 0 auto");
    expect(buttonRule).toContain("block-size: 2.75rem");
  });
});

describeDb("book page structure against the test database", () => {
  let database;
  let app;

  beforeAll(() => {
    database = createPool();
    app = createApp(database);
  });

  afterAll(async () => {
    if (database) {
      await database.end();
    }
  });

  async function checkBook(id) {
    const bookResponse = await request(app).get(`/api/books/${id}`);
    expect(bookResponse.status).toBe(200);

    const response = await request(app).get(`/livre/${id}`);
    expect(response.status).toBe(200);
    expectBookStructureOnce(response, bookResponse.body.data.title);
  }

  test("db: /livre/1 renders book content exactly once", async () => {
    await checkBook(1);
  });

  test("db: /livre/5 renders book content exactly once", async () => {
    await checkBook(5);
  });
});
