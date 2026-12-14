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
    expect(response.text.length).toBeLessThan(5000);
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
