import request from "supertest";
import { createApp } from "../src/app.js";

describe("GET / (home page)", () => {
  test("returns a lightweight French home page with a search form", async () => {
    const response = await request(createApp({})).get("/");

    expect(response.status).toBe(200);
    expect(response.headers["content-type"]).toContain("text/html");
    expect(response.text).toContain('<html lang="fr">');
    expect(response.text).toContain("<title>Ravenbooks");
    expect(response.text).toContain('action="/recherche"');
    expect(response.text).toContain('name="q"');
    expect(response.text).not.toContain('name="library"');
    expect(response.text.length).toBeLessThan(50000);
  });

  test("escapes the echoed search text", async () => {
    const response = await request(createApp({})).get(
      "/?q=%3Cscript%3Ealert(1)%3C/script%3E"
    );

    expect(response.status).toBe(200);
    expect(response.text).not.toContain("<script>alert(1)</script>");
    expect(response.text).toContain("&lt;script&gt;");
  });
});

const bookRow = {
  id: 7,
  title: "<script>alert(1)</script> Gaules",
  authors: "César Jules",
  publisher: "Editions Exemple",
  publishedDate: 2020,
  description: null,
  pageCount: null,
  categories: "Histoire",
  language: "fr",
  isbn: null,
  biblio: "Institut_Francais",
  Localisation: "Adulte - 001 MOZ",
  cover_url: null,
  added_at: "2024-01-01T00:00:00.000Z",
  views: 0,
  likes: 0
};

const libraryRows = [
  { id: 1, code: "Institut_Francais", name: "Institut Français (à confirmer)" },
  { id: 2, code: "UD", name: "UD (à confirmer)" }
];

function createSearchDatabase({
  total = 0,
  rows = [],
  failLibraries = false,
  libraryErrorCode = "ER_NO_SUCH_TABLE"
} = {}) {
  const calls = [];

  return {
    calls,
    query: async (sql, params) => {
      calls.push({ sql, params });

      if (failLibraries && sql.includes("FROM libraries")) {
        const error = new Error("libraries query failed");
        error.code = libraryErrorCode;
        throw error;
      }

      if (sql.includes("FROM libraries") && sql.includes("COUNT(*)")) {
        return [[{ total: libraryRows.length }]];
      }
      if (sql.includes("FROM libraries")) {
        return [libraryRows];
      }
      if (sql.includes("COUNT(*)")) {
        return [[{ total }]];
      }
      return [rows];
    }
  };
}

describe("GET /recherche (search results)", () => {
  test("shows the matching book with escaped text", async () => {
    const database = createSearchDatabase({ total: 1, rows: [bookRow] });

    const response = await request(createApp(database)).get(
      "/recherche?q=Gaules"
    );

    expect(response.status).toBe(200);
    expect(response.text).toContain("1 livre trouvé");
    expect(response.text).toContain(
      "&lt;script&gt;alert(1)&lt;/script&gt; Gaules"
    );
    expect(response.text).not.toContain("<script>alert(1)</script>");
    expect(response.text).toContain("César Jules");
    expect(response.text).toContain("Adulte - 001 MOZ");
    expect(response.text).toContain('value="Gaules"');
  });

  test("shows a clear empty state when nothing matches", async () => {
    const database = createSearchDatabase({ total: 0, rows: [] });

    const response = await request(createApp(database)).get(
      "/recherche?q=introuvable"
    );

    expect(response.status).toBe(200);
    expect(response.text).toContain("Aucun livre trouvé");
  });

  test("filters by library and marks the selected option", async () => {
    const database = createSearchDatabase({ total: 0, rows: [] });

    const response = await request(createApp(database)).get(
      "/recherche?library=UD"
    );

    expect(response.status).toBe(200);
    const bookCall = database.calls.find((call) =>
      call.sql.includes("FROM Books")
    );
    expect(bookCall.sql).toContain("biblio = ?");
    expect(bookCall.params).toContain("UD");
    expect(response.text).toContain('<option value="UD" selected>');
  });

  test("links to the next page, then back to the previous page", async () => {
    const firstPage = createSearchDatabase({ total: 25, rows: [bookRow] });
    const firstResponse = await request(createApp(firstPage)).get(
      "/recherche?q=Gaules"
    );

    expect(firstResponse.text).toContain("25 livres trouvés");
    expect(firstResponse.text).toContain("/recherche?q=Gaules&amp;page=2");
    expect(firstResponse.text).toContain("Suivant");

    const secondPage = createSearchDatabase({ total: 25, rows: [bookRow] });
    const secondResponse = await request(createApp(secondPage)).get(
      "/recherche?q=Gaules&page=2"
    );

    expect(secondResponse.text).toContain("/recherche?q=Gaules&amp;page=1");
    expect(secondResponse.text).toContain("Précédent");
    expect(secondResponse.text).not.toContain("Suivant");
  });

  test("shows a page-does-not-exist message beyond the last page", async () => {
    const database = createSearchDatabase({ total: 1, rows: [] });

    const response = await request(createApp(database)).get(
      "/recherche?q=Gaules&page=999"
    );

    expect(response.status).toBe(200);
    expect(response.text).toContain("Cette page n’existe pas");
    expect(response.text).toContain("/recherche?q=Gaules&amp;page=1");
    expect(response.text).not.toContain("1 livre trouvé");
  });

  test("shows only the empty state for a high page with zero results", async () => {
    const database = createSearchDatabase({ total: 0, rows: [] });

    const response = await request(createApp(database)).get(
      "/recherche?q=zzz&page=5"
    );

    expect(response.status).toBe(200);
    expect(response.text).toContain("Aucun livre trouvé");
    expect(response.text).not.toContain("Cette page n’existe pas");
    expect(response.text).not.toContain("Précédent");
    expect(response.text).not.toContain("Suivant");
  });

  test("still searches when the libraries table is unavailable", async () => {
    const originalWarn = console.warn;
    const warnings = [];
    console.warn = (...args) => warnings.push(args);
    const database = createSearchDatabase({
      total: 1,
      rows: [bookRow],
      failLibraries: true
    });

    try {
      const response = await request(createApp(database)).get(
        "/recherche?q=Gaules"
      );

      expect(response.status).toBe(200);
      expect(response.text).toContain("César Jules");
      expect(response.text).toContain("Toutes les bibliothèques");
      expect(warnings).toEqual([
        ["libraries table missing: library filter hidden; apply migration 001"]
      ]);
    } finally {
      console.warn = originalWarn;
    }
  });

  test("returns 500 when the libraries query fails for another reason", async () => {
    const database = createSearchDatabase({
      total: 1,
      rows: [bookRow],
      failLibraries: true,
      libraryErrorCode: "ER_ACCESS_DENIED_ERROR"
    });

    const response = await request(createApp(database)).get(
      "/recherche?q=Gaules"
    );

    expect(response.status).toBe(500);
    expect(response.text).toContain("Erreur interne");
  });

  test("returns 400 for an invalid page", async () => {
    const database = createSearchDatabase();

    const response = await request(createApp(database)).get(
      "/recherche?page=abc"
    );

    expect(response.status).toBe(400);
    expect(response.text).toContain("Paramètre invalide : page");
  });
});

function createBookDatabase({
  book = null,
  library = null,
  failLibraries = false
} = {}) {
  return {
    query: async (sql) => {
      if (sql.includes("FROM libraries")) {
        if (failLibraries) {
          const error = new Error("Table 'x.libraries' doesn't exist");
          error.code = "ER_NO_SUCH_TABLE";
          throw error;
        }
        return [library ? [library] : []];
      }
      if (sql.includes("WHERE id = ?")) {
        return [book ? [book] : []];
      }
      return [[]];
    }
  };
}

const completeBook = {
  ...bookRow,
  id: 7,
  title: "La guerre des Gaules",
  language: "fr",
  isbn: "9780000000001",
  cover_url: "https://example.test/cover.jpg",
  description: "Description complète."
};

const confirmedLibrary = {
  id: 1,
  code: "Institut_Francais",
  name: "Institut Français",
  city: "Djibouti",
  address: "Rue de test",
  map_url: "https://example.test/map",
  opening_hours: "8h-18h",
  phone: "0102030405",
  email: null,
  is_confirmed: 1
};

describe("GET /livre/:id (book page)", () => {
  test("shows a complete book with a confirmed Où le trouver block", async () => {
    const database = createBookDatabase({
      book: completeBook,
      library: confirmedLibrary
    });

    const response = await request(createApp(database)).get("/livre/7");

    expect(response.status).toBe(200);
    expect(response.text).toContain("La guerre des Gaules");
    expect(response.text).toContain("Où le trouver");
    expect(response.text).toContain("Institut Français");
    expect(response.text).toContain("Rue de test");
    expect(response.text).toContain("Section : Adulte");
    expect(response.text).toContain("Adulte - 001 MOZ");
    expect(response.text).toContain('href="https://example.test/map"');
    expect(response.text).toContain('<img loading="lazy"');
    expect(response.text).toContain('referrerpolicy="no-referrer"');
    expect(response.text).toContain('alt="Couverture de La guerre des Gaules"');
    expect(response.text).toContain("Français");
    expect(response.text).toContain("9780000000001");
    expect(response.text).toContain("Retour à la recherche");
    expect(response.text.length).toBeLessThan(50000);
  });

  test("book details show the ISBN when the book has one", async () => {
    const database = createBookDatabase({
      book: completeBook,
      library: confirmedLibrary
    });

    const response = await request(createApp(database)).get("/livre/7");
    const details = response.text.match(/<main>[\s\S]*?<\/main>/)?.[0] ?? "";

    expect(details).toContain("ISBN : 9780000000001");
  });

  test("escapes a script tag in the title and shows every fallback", async () => {
    const book = {
      ...completeBook,
      title: "<script>alert(1)</script>",
      authors: null,
      publisher: null,
      publishedDate: null,
      description: "",
      language: null,
      isbn: "0",
      cover_url: "javascript:alert(1)",
      biblio: "UD",
      Localisation: null
    };
    const database = createBookDatabase({ book, library: null });

    const response = await request(createApp(database)).get("/livre/7");

    expect(response.status).toBe(200);
    expect(response.text).not.toContain("<script>alert(1)</script>");
    expect(response.text).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
    expect(response.text).toContain("Langue non renseignée");
    expect(response.text).toContain("Description non renseignée");
    expect(response.text).toContain("Couverture non disponible");
    expect(response.text).not.toMatch(/<img/);
    const details = response.text.match(/<main>[\s\S]*?<\/main>/)?.[0] ?? "";
    expect(details).not.toContain("ISBN");
    expect(response.text).toContain("UD (à confirmer)");
    expect(response.text).toContain("Emplacement non renseigné");
  });

  test("hides unconfirmed library details and map link", async () => {
    const library = {
      ...confirmedLibrary,
      is_confirmed: 0,
      name: "Institut Français (à confirmer)"
    };
    const database = createBookDatabase({ book: completeBook, library });

    const response = await request(createApp(database)).get("/livre/7");

    expect(response.status).toBe(200);
    expect(response.text).not.toContain("Rue de test");
    expect(response.text).not.toContain("example.test/map");
    expect(response.text).toContain("à confirmer");
  });

  test("falls back to the biblio code when the libraries table is missing", async () => {
    const database = createBookDatabase({
      book: completeBook,
      failLibraries: true
    });

    const response = await request(createApp(database)).get("/livre/7");

    expect(response.status).toBe(200);
    expect(response.text).toContain("Institut_Francais (à confirmer)");
  });

  test.each(["0", "abc"])("returns 400 for invalid id %s", async (id) => {
    const database = createBookDatabase({ book: completeBook });

    const response = await request(createApp(database)).get(`/livre/${id}`);

    expect(response.status).toBe(400);
    expect(response.text).toContain("Paramètre invalide : id");
  });

  test("sets security headers on page and error responses", async () => {
    const home = await request(createApp({})).get("/");
    const invalid = await request(createApp({})).get("/recherche?page=abc");
    const missing = await request(
      createApp(createBookDatabase({ book: null }))
    ).get("/livre/999999");

    for (const response of [home, invalid, missing]) {
      expect(response.headers["content-security-policy"]).toContain(
        "default-src 'none'"
      );
      expect(response.headers["content-security-policy"]).toContain(
        "img-src http: https:"
      );
      expect(response.headers["content-security-policy"]).toContain(
        "form-action 'self'"
      );
      expect(response.headers["x-content-type-options"]).toBe("nosniff");
      expect(response.headers["referrer-policy"]).toBe("no-referrer");
    }
  });

  test("returns 404 for an unknown id", async () => {
    const database = createBookDatabase({ book: null });

    const response = await request(createApp(database)).get("/livre/999999");

    expect(response.status).toBe(404);
    expect(response.text).toContain("Livre introuvable");
  });
});
