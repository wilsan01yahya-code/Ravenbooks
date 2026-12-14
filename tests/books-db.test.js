import request from "supertest";
import { createApp } from "../src/app.js";
import { createPool } from "../src/db.js";
import { buildBooksFilter, listBooks } from "../src/services/books.js";

const runDbTests = process.env.RUN_DB_TESTS === "1";
const describeDb = runDbTests ? describe : describe.skip;

function search(database, filters, { page = 1, limit = 5 } = {}) {
  return listBooks(database, {
    ...buildBooksFilter(filters),
    page,
    limit
  });
}

describeDb("catalogue against the full local database", () => {
  let database;

  beforeAll(() => {
    database = createPool();
  });

  afterAll(async () => {
    if (database) {
      await database.end();
    }
  });

  test("searching Gaules returns the book with its library and shelf code", async () => {
    const response = await request(createApp(database)).get(
      "/api/books?q=Gaules"
    );

    expect(response.status).toBe(200);
    const book = response.body.data.find(
      (item) => item.title === "La guerre des Gaules"
    );
    expect(book).toBeDefined();
    expect(book.library).toBe("Institut_Francais");
    expect(book.shelfLocation).toMatch(/ - /);
  });

  test("accent-insensitive search matches Cesar against César", async () => {
    const accented = await search(database, { q: "César" });
    const plain = await search(database, { q: "Cesar" });

    expect(accented.total).toBeGreaterThan(0);
    expect(plain.total).toBe(accented.total);
  });

  test("filters by library and returns non-overlapping pages", async () => {
    const first = await search(database, { library: "UD" }, { page: 1 });
    const second = await search(database, { library: "UD" }, { page: 2 });

    expect(first.total).toBeGreaterThan(5);
    expect(second.total).toBe(first.total);
    expect(first.rows).toHaveLength(5);
    expect(second.rows).toHaveLength(5);
    expect(
      [...first.rows, ...second.rows].every((row) => row.biblio === "UD")
    ).toBe(true);

    const firstIds = new Set(first.rows.map((row) => row.id));
    expect(second.rows.some((row) => firstIds.has(row.id))).toBe(false);
  });

  test("search over the full catalogue completes in under one second", async () => {
    const start = Date.now();
    const result = await search(database, { q: "Gaules" });
    const elapsed = Date.now() - start;

    expect(result.total).toBeGreaterThan(0);
    expect(elapsed).toBeLessThan(1000);
  });

  test("an injection string returns no row", async () => {
    const result = await search(database, { q: "' OR 1=1 --" });

    expect(result.total).toBe(0);
    expect(result.rows).toEqual([]);
  });

  test("the detail endpoint returns the same book as the list", async () => {
    const { rows } = await search(database, { q: "Gaules" });
    const listed = rows.find((row) => row.title === "La guerre des Gaules");

    const response = await request(createApp(database)).get(
      `/api/books/${listed.id}`
    );

    expect(response.status).toBe(200);
    expect(response.body.data.title).toBe("La guerre des Gaules");
    expect(response.body.data.library).toBe(listed.biblio);
    expect(response.body.data.shelfLocation).toBe(listed.Localisation);
  });
});
