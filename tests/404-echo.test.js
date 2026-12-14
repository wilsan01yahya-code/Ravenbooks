import request from "supertest";
import { createApp } from "../src/app.js";

test("404 page does not echo the requested path", async () => {
  const app = createApp({ query: async () => [[]] });
  for (const path of ["/<script>alert(1)</script>xyz", "/x%3Cb%3E"]) {
    const response = await request(app).get(path);
    expect(response.status).toBe(404);
    expect(response.text).not.toContain(path);
    expect(response.text).not.toContain("<script");
  }
});
