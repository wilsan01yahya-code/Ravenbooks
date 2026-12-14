import {
  buildBooksFilter,
  findBookById,
  listBooks
} from "../src/services/books.js";

describe("buildBooksFilter", () => {
  test("returns no clause when no filter is given", () => {
    expect(buildBooksFilter()).toEqual({ where: "", params: [] });
  });

  test("searches title, authors, and ISBN with one pattern per column", () => {
    const { where, params } = buildBooksFilter({ q: "Gaules" });

    expect(where).toContain("title LIKE ?");
    expect(where).toContain("authors LIKE ?");
    expect(where).toContain("isbn LIKE ?");
    expect(where.match(/\?/g)).toHaveLength(3);
    expect(params).toEqual(["%Gaules%", "%Gaules%", "%Gaules%"]);
  });

  test("escapes LIKE wildcards in the search term", () => {
    const { params } = buildBooksFilter({ q: "100%_\\" });

    expect(params).toEqual([
      "%100\\%\\_\\\\%",
      "%100\\%\\_\\\\%",
      "%100\\%\\_\\\\%"
    ]);
  });

  test("combines filters with AND in a stable order", () => {
    const { where, params } = buildBooksFilter({
      q: "Gaules",
      library: "UD",
      language: "fr",
      category: "Roman",
      section: "Adulte"
    });

    expect(where).toBe(
      "WHERE (title LIKE ? ESCAPE '\\\\' OR authors LIKE ? ESCAPE '\\\\' OR isbn LIKE ? ESCAPE '\\\\') AND biblio = ? AND language = ? AND categories = ? AND (Localisation = ? OR Localisation LIKE ? ESCAPE '\\\\')"
    );
    expect(params).toEqual([
      "%Gaules%",
      "%Gaules%",
      "%Gaules%",
      "UD",
      "fr",
      "Roman",
      "Adulte",
      "Adulte - %"
    ]);
  });

  test("escapes wildcards in the section prefix", () => {
    const { params } = buildBooksFilter({ section: "Fonds_local" });

    expect(params).toEqual(["Fonds_local", "Fonds\\_local - %"]);
  });
});

describe("listBooks", () => {
  test("counts and pages with parameterised SQL", async () => {
    const calls = [];
    const database = {
      query: async (sql, params) => {
        calls.push({ sql, params });
        return sql.includes("COUNT(*)") ? [[{ total: 42 }]] : [[{ id: 1 }]];
      }
    };

    const result = await listBooks(database, {
      where: "WHERE biblio = ?",
      params: ["UD"],
      page: 3,
      limit: 10
    });

    expect(result).toEqual({ rows: [{ id: 1 }], total: 42 });
    expect(calls).toHaveLength(2);
    expect(calls[0]).toEqual({
      sql: "SELECT COUNT(*) AS total FROM Books WHERE biblio = ?",
      params: ["UD"]
    });
    expect(calls[1].sql).toContain("ORDER BY id ASC LIMIT ? OFFSET ?");
    expect(calls[1].params).toEqual(["UD", 10, 20]);
  });

  test("omits the WHERE clause when there is no filter", async () => {
    const calls = [];
    const database = {
      query: async (sql, params) => {
        calls.push({ sql, params });
        return sql.includes("COUNT(*)") ? [[{ total: 0 }]] : [[]];
      }
    };

    await listBooks(database, {
      where: "",
      params: [],
      page: 1,
      limit: 20
    });

    expect(calls[0].sql).toBe("SELECT COUNT(*) AS total FROM Books");
    expect(calls[1].sql).toContain("FROM Books ORDER BY id ASC");
    expect(calls[1].params).toEqual([20, 0]);
  });

  test("falls back to zero when the count query returns no row", async () => {
    const database = {
      query: async () => [[]]
    };

    const result = await listBooks(database, {
      where: "",
      params: [],
      page: 1,
      limit: 20
    });

    expect(result.total).toBe(0);
  });
});

describe("findBookById", () => {
  test("queries one book by id", async () => {
    const row = { id: 7, title: "La guerre des Gaules" };
    const calls = [];
    const database = {
      query: async (sql, params) => {
        calls.push({ sql, params });
        return [[row]];
      }
    };

    await expect(findBookById(database, 7)).resolves.toBe(row);
    expect(calls[0].sql).toContain("FROM Books WHERE id = ? LIMIT 1");
    expect(calls[0].params).toEqual([7]);
  });

  test("returns null when the book does not exist", async () => {
    const database = { query: async () => [[]] };

    await expect(findBookById(database, 999)).resolves.toBeNull();
  });
});
