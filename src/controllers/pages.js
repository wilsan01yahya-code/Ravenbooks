import {
  buildBooksFilter,
  findBookById,
  listBooks
} from "../services/books.js";
import { findLibraryByCode, listLibraries } from "../services/libraries.js";
import { buildBookLocation } from "../services/location.js";
import { escapeHtml } from "../services/escape.js";

const RESULTS_PER_PAGE = 20;
let librariesMissingWarned = false;

const PAGE_HEADERS = {
  "Content-Security-Policy":
    "default-src 'none'; img-src http: https:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer"
};

function sendHtml(response, status, html) {
  return response.status(status).set(PAGE_HEADERS).type("html").send(html);
}

const PAGE_STYLE = `
body { font-family: system-ui, sans-serif; margin: 0 auto; max-width: 42rem; padding: 1rem; line-height: 1.5; }
h1 { font-size: 1.75rem; }
form { display: flex; flex-direction: column; gap: 0.5rem; }
input, select, button { font: inherit; padding: 0.75rem; }
button { cursor: pointer; }
nav a { margin-right: 1rem; }
img { max-width: 100%; height: auto; }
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
  sendHtml(
    response,
    status,
    layout("Erreur — Ravenbooks", `<p>${escapeHtml(message)}</p>`)
  );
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

const LANGUAGE_NAMES = {
  fr: "Français",
  en: "Anglais",
  ar: "Arabe",
  de: "Allemand",
  es: "Espagnol",
  it: "Italien",
  tr: "Turc"
};

function languageLabel(code) {
  const trimmed = typeof code === "string" ? code.trim() : "";
  if (!trimmed) {
    return "Langue non renseignée";
  }
  return LANGUAGE_NAMES[trimmed.toLowerCase()] ?? trimmed;
}

function usableIsbn(isbn) {
  const trimmed = typeof isbn === "string" ? isbn.trim() : "";
  return trimmed && trimmed !== "0" ? trimmed : null;
}

function httpUrl(value) {
  if (typeof value !== "string") {
    return null;
  }
  try {
    const url = new URL(value.trim());
    return url.protocol === "http:" || url.protocol === "https:"
      ? value.trim()
      : null;
  } catch {
    return null;
  }
}

async function loadLibraryByCode(database, code) {
  try {
    return await findLibraryByCode(database, code);
  } catch (error) {
    if (error.code !== "ER_NO_SUCH_TABLE") {
      throw error;
    }
    if (!librariesMissingWarned) {
      librariesMissingWarned = true;
      console.warn(
        "libraries table missing: library filter hidden; apply migration 001"
      );
    }
    return null;
  }
}

export function createPagesController(database) {
  return {
    home(request, response) {
      const query = request.query.q ?? "";
      sendHtml(
        response,
        200,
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
              `<li><strong><a href="/livre/${escapeHtml(book.id)}">${escapeHtml(book.title)}</a></strong>` +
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

        sendHtml(
          response,
          200,
          layout(
            "Recherche — Ravenbooks",
            `${searchForm({ query, library, libraries })}\n${summary}` +
              `${pagination.length ? `\n<nav>${pagination.join("")}</nav>` : ""}`
          )
        );
      } catch (_error) {
        sendErrorPage(response, 500, "Erreur interne");
      }
    },

    async book(request, response) {
      try {
        const id = readPage(request.params.id);
        if (id === null) {
          sendErrorPage(response, 400, "Paramètre invalide : id");
          return;
        }

        const book = await findBookById(database, id);
        if (!book) {
          sendErrorPage(response, 404, "Livre introuvable");
          return;
        }

        const location = buildBookLocation({
          library: book.biblio,
          shelfLocation: book.Localisation
        });
        const library = book.biblio
          ? await loadLibraryByCode(database, book.biblio)
          : null;
        const confirmed = Boolean(library?.is_confirmed);
        const libraryName = library?.name?.trim()
          ? library.name
          : `${book.biblio ?? ""} (à confirmer)`;
        const mapUrl = confirmed ? httpUrl(library.map_url) : null;
        const coverUrl = httpUrl(book.cover_url);
        const isbn = usableIsbn(book.isbn);

        const whereLines = [
          `<p>Bibliothèque : ${escapeHtml(libraryName)}</p>`,
          confirmed
            ? `<p>Adresse : ${escapeHtml(library.address?.trim() ? library.address : "à confirmer")}</p>` +
              `<p>Horaires : ${escapeHtml(library.opening_hours?.trim() ? library.opening_hours : "à confirmer")}</p>` +
              `<p>Téléphone : ${escapeHtml(library.phone?.trim() ? library.phone : "à confirmer")}</p>`
            : `<p>Adresse, horaires et téléphone : à confirmer</p>`,
          mapUrl
            ? `<p><a href="${escapeHtml(mapUrl)}">Voir sur la carte</a></p>`
            : "",
          location.section
            ? `<p>Section : ${escapeHtml(location.section)}</p>`
            : "",
          `<p>Cote : ${escapeHtml(location.recorded ? location.shelfCode : "Emplacement non renseigné")}</p>`
        ].join("");

        const content =
          `<p><a href="/recherche">Retour à la recherche</a></p>` +
          `<h2>${escapeHtml(book.title)}</h2>` +
          (coverUrl
            ? `<img loading="lazy" referrerpolicy="no-referrer" alt="Couverture de ${escapeHtml(book.title)}" src="${escapeHtml(coverUrl)}">`
            : `<p>Couverture non disponible</p>`) +
          `<p>Auteur : ${escapeHtml(book.authors?.trim() ? book.authors : "non renseigné")}</p>` +
          `<p>Éditeur : ${escapeHtml(book.publisher?.trim() ? book.publisher : "non renseigné")}</p>` +
          `<p>Année : ${escapeHtml(book.publishedDate ? book.publishedDate : "non renseignée")}</p>` +
          `<p>Langue : ${escapeHtml(languageLabel(book.language))}</p>` +
          (isbn ? `<p>ISBN : ${escapeHtml(isbn)}</p>` : "") +
          `<h3>Description</h3>` +
          `<p>${escapeHtml(book.description?.trim() ? book.description : "Description non renseignée")}</p>` +
          `<section><h3>Où le trouver</h3>${whereLines}</section>`;

        sendHtml(response, 200, layout(`${book.title} — Ravenbooks`, content));
      } catch (_error) {
        sendErrorPage(response, 500, "Erreur interne");
      }
    }
  };
}
