import request from "supertest";
import { createApp } from "../src/app.js";

describe("GET /health", () => {
  test("returns 200 when the database is up", async () => {
    const database = {
      query: async () => [[{ ok: 1 }]]
    };

    const response = await request(createApp(database)).get("/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      data: { status: "ok", database: "up" },
      error: null
    });
  });

  test("returns 503 when the database is down", async () => {
    const database = {
      query: async () => {
        throw new Error("connection refused");
      }
    };

    const response = await request(createApp(database)).get("/health");

    expect(response.status).toBe(503);
    expect(response.body).toEqual({
      data: null,
      error: "Database unavailable"
    });
  });
});
