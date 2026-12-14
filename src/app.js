import express from "express";
import { createBooksRouter } from "./routes/books.js";
import { createLibrariesRouter } from "./routes/libraries.js";
import { createPagesRouter } from "./routes/pages.js";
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

  app.use("/api/books", createBooksRouter(database));
  app.use("/api/libraries", createLibrariesRouter(database));
  app.use("/", createPagesRouter(database));

  return app;
}
