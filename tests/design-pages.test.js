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
    expect(response.text).toContain('<ul class="result-list">');
    expect(response.text.match(/class="result-card"/g)).toHaveLength(20);
    expect(Buffer.byteLength(response.text, "utf8")).toBeLessThan(50 * 1024);
  });

  test("a book without a cover shows the placeholder", async () => {
    const rows = [
      { ...baseBook, id: 1, title: "Alpha", cover_url: null },
      {
        ...baseBook,
        id: 2,
        title: "Beta",
        cover_url: "javascript:alert(1)"
      }
    ];
    const response = await request(
      createApp(createSearchDatabase({ total: 2, rows }))
    ).get("/recherche?q=alpha");

    expect(response.status).toBe(200);
    expect(response.text).toContain(
      '<div class="cover-placeholder" aria-hidden="true">A</div>'
    );
    expect(response.text).toContain(
      '<div class="cover-placeholder" aria-hidden="true">B</div>'
    );
    expect(response.text).not.toContain('src="javascript:alert(1)"');
  });

  test("result cards show a shelf chip and the muted fallback", async () => {
    const rows = [
      { ...baseBook, id: 1 },
      { ...baseBook, id: 2, title: "Sans cote", Localisation: null }
    ];
    const response = await request(
      createApp(createSearchDatabase({ total: 2, rows }))
    ).get("/recherche?q=livre");

    expect(response.text).toContain(
      '<span class="chip">Adulte - 001 MOZ</span>'
    );
    expect(response.text).toContain(
      '<span class="chip chip-muted">Emplacement non renseigné</span>'
    );
  });

  test("pagination shows the current page and disabled states", async () => {
    const database = createSearchDatabase({ total: 25, rows: [baseBook] });
    const first = await request(createApp(database)).get("/recherche?q=livre");
    const second = await request(createApp(database)).get(
      "/recherche?q=livre&page=2"
    );

    expect(first.text).toContain("Page 1 sur 2");
    expect(first.text).toContain('aria-label="Pas de page précédente"');
    expect(first.text).toContain("/recherche?q=livre&amp;page=2");
    expect(second.text).toContain("Page 2 sur 2");
    expect(second.text).toContain('aria-label="Pas de page suivante"');
  });

  test("the Où le trouver card comes before the details in the HTML", async () => {
    const response = await request(
      createApp(
        createBookDatabase({ book: baseBook, library: confirmedLibrary })
      )
    ).get("/livre/7");

    const locationIndex = response.text.indexOf('class="location-card"');
    const detailsIndex = response.text.indexOf('class="book-details"');

    expect(locationIndex).toBeGreaterThanOrEqual(0);
    expect(detailsIndex).toBeGreaterThan(locationIndex);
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
