import request from "supertest";
import { createApp } from "../src/app.js";

function bytes(text) {
  return Buffer.byteLength(text, "utf8");
}

function createSearchDatabase() {
  return {
    query: async (sql) => {
      if (sql.includes("FROM libraries")) {
        return [[]];
      }
      if (sql.includes("COUNT(*)")) {
        return [[{ total: 0 }]];
      }
      return [[]];
    }
  };
}

describe("design foundation (3.6a)", () => {
  test("home, 404 and error pages include lang fr, viewport meta and no external script", async () => {
    const app = createApp(createSearchDatabase());
    const pages = [
      await request(app).get("/"),
      await request(app).get("/missing-page"),
      await request(app).get("/recherche?page=abc")
    ];

    for (const response of pages) {
      expect(response.text).toContain('<html lang="fr">');
      expect(response.text).toContain('name="viewport"');
      // No external scripts on any page. The home page may contain a
      // self-contained inline coverflow script (no src attribute).
      expect(response.text).not.toMatch(/<script[^>]+src=/i);
    }
    // 404 and error pages have no scripts at all.
    expect(pages[1].text).not.toMatch(/<script\b/i);
    expect(pages[2].text).not.toMatch(/<script\b/i);
  });

  test("home, 404 and error pages stay under 50 KB", async () => {
    const app = createApp(createSearchDatabase());
    const home = await request(app).get("/");
    const notFound = await request(app).get("/missing-page");
    const errorPage = await request(app).get("/recherche?page=abc");

    expect(bytes(home.text)).toBeLessThan(50 * 1024);
    expect(bytes(notFound.text)).toBeLessThan(50 * 1024);
    expect(bytes(errorPage.text)).toBeLessThan(50 * 1024);
  });

  test("layout CSS uses only logical properties", async () => {
    const response = await request(createApp(createSearchDatabase())).get("/");
    const style = response.text.match(/<style>([\s\S]*?)<\/style>/)?.[1] ?? "";

    expect(style).not.toMatch(/\bmargin-left\b/);
    expect(style).not.toMatch(/\bmargin-right\b/);
    expect(style).not.toMatch(/\bpadding-left\b/);
    expect(style).not.toMatch(/\bpadding-right\b/);
    expect(style).not.toMatch(/text-align\s*:\s*(left|right)\b/);
    expect(style).toContain("margin-inline");
    expect(style).toContain("padding-inline");
  });
});
