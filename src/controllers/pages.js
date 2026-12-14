import { buildBooksFilter, listBooks } from "../services/books.js";
import { listLibraries } from "../services/libraries.js";

const RESULTS_PER_PAGE = 20;
let librariesMissingWarned = false;

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const PAGE_STYLE = `
body { font-family: system-ui, sans-serif; margin: 0 auto; max-width: 42rem; padding: 1rem; line-height: 1.5; }
h1 { font-size: 1.75rem; }
form { display: flex; flex-direction: column; gap: 0.5rem; }
input, select, button { font: inherit; padding: 0.75rem; }
button { cursor: pointer; }
nav a { margin-right: 1rem; }
`;

function layout(title, content) {
  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>${PAGE_STYLE}</style>
</head>
<body>
<header>
<h1>Ravenbooks</h1>
<p>Trouvez dans quelle bibliothèque à Djibouti se trouve un livre, et où le trouver sur l’étagère.</p>
</header>
<main>
${content}
</main>
</body>
</html>
`;
}

function searchForm({ query, library, libraries = [] }) {
  const options = [
    `<option value=""${library ? "" : " selected"}>Toutes les bibliothèques</option>`,
    ...libraries.map(
      (entry) =>
        `<option value="${escapeHtml(entry.code)}"${entry.code === library ? " selected" : ""}>${escapeHtml(entry.name ?? entry.code)}</option>`
    )
  ].join("");

  return `<form method="get" action="/recherche" role="search">
<label for="q">Rechercher un livre</label>
<input id="q" name="q" type="search" value="${escapeHtml(query)}" placeholder="Titre, auteur ou ISBN" autocomplete="off">
<label for="library">Bibliothèque</label>
<select id="library" name="library">
${options}
</select>
<button type="submit">Rechercher</button>
</form>`;
}

function homeSearchForm(query) {
  return `<form method="get" action="/recherche" role="search">
<label for="q">Rechercher un livre</label>
<input id="q" name="q" type="search" value="${escapeHtml(query)}" placeholder="Titre, auteur ou ISBN" autocomplete="off">
<button type="submit">Rechercher</button>
</form>`;
}

function searchHref({ query, library, page }) {
  const params = new URLSearchParams();
  if (query) {
    params.set("q", query);
  }
  if (library) {
    params.set("library", library);
  }
  params.set("page", String(page));
  return `/recherche?${params.toString()}`;
}

function sendErrorPage(response, status, message) {
  response
    .status(status)
    .type("html")
    .send(layout("Erreur — Ravenbooks", `<p>${escapeHtml(message)}</p>`));
}

function readPage(value) {
  if (value === undefined) {
    return 1;
  }
  if (typeof value !== "string" || !/^\d+$/.test(value)) {
    return null;
  }
  const page = Number(value);
  return Number.isSafeInteger(page) && page >= 1 ? page : null;
}

export function createPagesController(database) {
  return {
    home(request, response) {
      const query = request.query.q ?? "";
      response
        .status(200)
        .type("html")
        .send(
          layout(
            "Ravenbooks — Catalogue des bibliothèques de Djibouti",
            homeSearchForm(query)
          )
        );
    },

    async search(request, response) {
      try {
        const page = readPage(request.query.page);
        const query =
          typeof request.query.q === "string" ? request.query.q.trim() : "";
        const library =
          typeof request.query.library === "string"
            ? request.query.library.trim()
            : "";

        if (page === null) {
          sendErrorPage(response, 400, "Paramètre invalide : page");
          return;
        }

        let libraries = [];
        try {
          ({ rows: libraries } = await listLibraries(database, {
            page: 1,
            limit: 100
          }));
        } catch (error) {
          if (error.code !== "ER_NO_SUCH_TABLE") {
            throw error;
          }
          // Library options are optional on an unmigrated database
          // without a libraries table; the search itself must still work.
          if (!librariesMissingWarned) {
            librariesMissingWarned = true;
            console.warn(
              "libraries table missing: library filter hidden; apply migration 001"
            );
          }
          libraries = [];
        }
        const filter = buildBooksFilter({
          q: query || undefined,
          library: library || undefined
        });
        const { rows, total } = await listBooks(database, {
          where: filter.where,
          params: filter.params,
          page,
          limit: RESULTS_PER_PAGE
        });

        const items = rows
          .map(
            (book) =>
              `<li><strong>${escapeHtml(book.title)}</strong>` +
              `${book.authors ? ` — ${escapeHtml(book.authors)}` : ""}` +
              `${book.publishedDate ? ` (${escapeHtml(book.publishedDate)})` : ""}` +
              `<br>Bibliothèque : ${escapeHtml(book.biblio)}` +
              `${book.Localisation ? `<br>Cote : ${escapeHtml(book.Localisation)}` : ""}</li>`
          )
          .join("\n");

        const lastPage = Math.ceil(total / RESULTS_PER_PAGE);
        const beyondLastPage = total > 0 && page > lastPage;

        const summary = beyondLastPage
          ? `<p>Cette page n’existe pas. <a href="${escapeHtml(searchHref({ query, library, page: 1 }))}">Aller à la première page</a></p>`
          : total === 0
            ? `<p>Aucun livre trouvé. Vérifiez l’orthographe ou élargissez votre recherche.</p>`
            : `<p>${total === 1 ? "1 livre trouvé" : `${escapeHtml(total)} livres trouvés`}</p>` +
              `<ul>\n${items}\n</ul>`;

        const pagination = [];
        if (total > 0 && !beyondLastPage && page > 1) {
          pagination.push(
            `<a href="${escapeHtml(searchHref({ query, library, page: page - 1 }))}">Précédent</a>`
          );
        }
        if (page * RESULTS_PER_PAGE < total) {
          pagination.push(
            `<a href="${escapeHtml(searchHref({ query, library, page: page + 1 }))}">Suivant</a>`
          );
        }

        response
          .status(200)
          .type("html")
          .send(
            layout(
              "Recherche — Ravenbooks",
              `${searchForm({ query, library, libraries })}\n${summary}` +
                `${pagination.length ? `\n<nav>${pagination.join("")}</nav>` : ""}`
            )
          );
      } catch (_error) {
        sendErrorPage(response, 500, "Erreur interne");
      }
    }
  };
}
