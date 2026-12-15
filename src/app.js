import express from "express";
import { createBooksRouter } from "./routes/books.js";
import { createLibrariesRouter } from "./routes/libraries.js";
import { createPagesRouter } from "./routes/pages.js";
import { testDatabaseConnection } from "./db.js";
import { layout } from "./services/layout.js";

const SECURITY_HEADERS = {
  // CSP decisions: default-src 'none' (stricter than 'self'; pages load
  // nothing from the site) and img-src http: https: (4,167 of 4,271 real
  // cover URLs are http://books.google.com). script-src allows the
  // self-contained inline coverflow carousel script only.
  "Content-Security-Policy":
    "default-src 'none'; img-src http: https:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer"
};

export function createApp(database) {
  const app = express();
  app.disable("x-powered-by");
  app.use((_request, response, next) => {
    response.set(SECURITY_HEADERS);
    next();
  });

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

  app.use((_request, response) => {
    response
      .status(404)
      .type("html")
      .send(
        layout(
          "Page introuvable — Ravenbooks",
          `<h1>Page introuvable</h1>
<p>La page demandée n'existe pas.</p>
<p><a href="/">Retour à l'accueil</a></p>`
        )
      );
  });

  return app;
}
