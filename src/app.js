import express from "express";
import { testDatabaseConnection } from "./db.js";

export function createApp(database) {
  const app = express();
  app.disable("x-powered-by");

  app.get("/health", async (_request, response) => {
    try {
      const isUp = await testDatabaseConnection(database);
      if (!isUp) {
        throw new Error("Database check returned no result");
      }

      response.status(200).json({
        data: { status: "ok", database: "up" },
        error: null
      });
    } catch (_error) {
      response.status(503).json({
        data: null,
        error: "Database unavailable"
      });
    }
  });

  return app;
}
