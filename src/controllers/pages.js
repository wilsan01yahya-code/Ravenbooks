import {
  buildBooksFilter,
  findBookById,
  listBooks
} from "../services/books.js";
import { findLibraryByCode, listLibraries } from "../services/libraries.js";
import { buildBookLocation } from "../services/location.js";
import { escapeHtml } from "../services/escape.js";
import { httpUrl } from "../services/httpUrl.js";
import { layout } from "../services/layout.js";
import { getShowcaseBooks } from "../services/showcase.js";

const RESULTS_PER_PAGE = 20;
let librariesMissingWarned = false;

function sendHtml(response, status, html) {
  return response.status(status).type("html").send(html);
}

function searchForm({ query, library, libraries = [] }) {
  const options = [
    `<option value=""${library ? "" : " selected"}>Toutes les bibliothèques</option>`,
    ...libraries.map(
      (entry) =>
        `<option value="${escapeHtml(entry.code)}"${entry.code === library ? " selected" : ""}>${escapeHtml(entry.name ?? entry.code)}</option>`
    )
  ].join("");

  return `<form class="search-page-form" method="get" action="/recherche" role="search">
<div class="field">
<label for="q">Rechercher un livre</label>
<input id="q" name="q" type="search" value="${escapeHtml(query)}" placeholder="Titre, auteur ou ISBN" autocomplete="off">
</div>
<div class="field">
<label for="library">Bibliothèque</label>
<select id="library" name="library">
${options}
</select>
</div>
<button type="submit">Rechercher</button>
</form>`;
}

function homeSearchForm(query) {
  return `<section class="hero">
<h1>Trouver un livre à Djibouti</h1>
<p class="lead">Recherchez un titre, un auteur ou un ISBN pour savoir quelle bibliothèque a le livre et où il se trouve sur l'étagère.</p>
<form method="get" action="/recherche" role="search">
<label for="q">Rechercher un livre</label>
<input id="q" name="q" type="search" value="${escapeHtml(query)}" placeholder="Titre, auteur ou ISBN" autocomplete="off">
<button type="submit">Rechercher</button>
</form>
</section>`;
}

function firstAuthor(authors) {
  if (typeof authors !== "string") {
    return "";
  }
  return authors.split(/[,;]/)[0]?.trim() ?? "";
}

function showcaseItem(book) {
  const author = firstAuthor(book.authors);
  return `<li class="showcase-item"><a class="showcase-link" href="/livre/${escapeHtml(book.id)}"><img src="${escapeHtml(book.cover_url)}" alt="Couverture de ${escapeHtml(book.title)}" loading="lazy" referrerpolicy="no-referrer" width="120" height="180"><span class="showcase-title">${escapeHtml(book.title)}</span>${author ? `<span class="showcase-author">${escapeHtml(author)}</span>` : ""}</a></li>`;
}

function showcaseSection(books) {
  if (!Array.isArray(books) || books.length < 4) {
    return "";
  }

  const rotating = books.length >= 8;
  const sets = rotating
    ? [books.slice(0, 4), books.slice(4, 8)]
    : [books.slice(0, 4)];
  const lists = sets
    .map(
      (set, index) =>
        `<ul class="showcase-set showcase-set-${index === 0 ? "a" : "b"}">${set.map(showcaseItem).join("")}</ul>`
    )
    .join("");

  return `<section class="showcase" aria-labelledby="showcase-title">
<h2 id="showcase-title">À découvrir</h2>${rotating ? `<input class="visually-hidden showcase-pause" id="showcase-pause" type="checkbox"><label class="showcase-pause-label" for="showcase-pause">Mettre en pause</label>` : ""}<div class="showcase-sets${rotating ? " showcase-sets-rotating" : ""}">${lists}</div>
</section>`;
}

function coverPlaceholder(title) {
  const first = [...title.trim()][0] ?? "?";
  return `<div class="cover-placeholder" aria-hidden="true">${escapeHtml(first)}</div>`;
}

function resultCard(book) {
  const coverUrl = httpUrl(book.cover_url);
  const cover = coverUrl
    ? `<img loading="lazy" referrerpolicy="no-referrer" alt="Couverture de ${escapeHtml(book.title)}" src="${escapeHtml(coverUrl)}">`
    : coverPlaceholder(book.title);
  const authors = book.authors ? ` — ${escapeHtml(book.authors)}` : "";
  const published = book.publishedDate
    ? ` (${escapeHtml(book.publishedDate)})`
    : "";
  const shelf = book.Localisation
    ? `<span class="chip">${escapeHtml(book.Localisation)}</span>`
    : `<span class="chip chip-muted">Emplacement non renseigné</span>`;

  return `<li class="result-card">
${cover}
<div>
<h2><a href="/livre/${escapeHtml(book.id)}">${escapeHtml(book.title)}</a></h2>
<p class="result-meta">${authors}${published}</p>
<span class="badge badge-unconfirmed">Bibliothèque : ${escapeHtml(book.biblio)}</span>
${shelf}
</div>
</li>`;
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
    async home(request, response) {
      const query = request.query.q ?? "";
      let showcase = "";
      try {
        showcase = showcaseSection(await getShowcaseBooks(database));
      } catch {
        showcase = "";
      }
      sendHtml(
        response,
        200,
        layout(
          "Ravenbooks — Catalogue des bibliothèques de Djibouti",
          `${homeSearchForm(query)}${showcase ? `\n${showcase}` : ""}`,
          { searchValue: query, showHeaderSearch: false }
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

        const items = rows.map(resultCard).join("\n");

        const lastPage = Math.ceil(total / RESULTS_PER_PAGE);
        const beyondLastPage = total > 0 && page > lastPage;

        const summary = beyondLastPage
          ? `<p>Cette page n’existe pas. <a href="${escapeHtml(searchHref({ query, library, page: 1 }))}">Aller à la première page</a></p>`
          : total === 0
            ? `<p>Aucun livre trouvé. Vérifiez l'orthographe ou élargissez votre recherche.</p>`
            : `<p>${total === 1 ? "1 livre trouvé" : `${escapeHtml(total)} livres trouvés`}</p>` +
              `<ul class="result-list">\n${items}\n</ul>`;

        const previous =
          total > 0 && !beyondLastPage && page > 1
            ? `<a href="${escapeHtml(searchHref({ query, library, page: page - 1 }))}">Précédent</a>`
            : `<span class="disabled" aria-label="Pas de page précédente"></span>`;
        const next =
          total > 0 && !beyondLastPage && page * RESULTS_PER_PAGE < total
            ? `<a href="${escapeHtml(searchHref({ query, library, page: page + 1 }))}">Suivant</a>`
            : `<span class="disabled" aria-label="Pas de page suivante"></span>`;
        const pagination =
          total > 0 && !beyondLastPage
            ? `<nav class="pagination" aria-label="Pagination">${previous}<span>Page ${page} sur ${lastPage}</span>${next}</nav>`
            : "";

        sendHtml(
          response,
          200,
          layout(
            "Recherche — Ravenbooks",
            `${searchForm({ query, library, libraries })}\n${summary}` +
              `${pagination ? `\n${pagination}` : ""}`,
            { searchValue: query, showHeaderSearch: false }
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
          `<p><span class="badge ${confirmed ? "badge-confirmed" : "badge-unconfirmed"}">Bibliothèque : ${escapeHtml(libraryName)}</span></p>`,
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

        const cover = coverUrl
          ? `<img loading="lazy" referrerpolicy="no-referrer" alt="Couverture de ${escapeHtml(book.title)}" src="${escapeHtml(coverUrl)}">`
          : `<p class="cover-missing">Couverture non disponible</p>`;

        const content =
          `<p><a href="/recherche">Retour à la recherche</a></p>` +
          `<h1>${escapeHtml(book.title)}</h1>` +
          `<section class="location-card"><h2>Où le trouver</h2>${whereLines}</section>` +
          `<section class="book-details">` +
          `<div class="book-details-grid">` +
          `<div class="book-cover">${cover}</div>` +
          `<div class="book-info">` +
          `<p>Auteur : ${escapeHtml(book.authors?.trim() ? book.authors : "non renseigné")}</p>` +
          `<p>Éditeur : ${escapeHtml(book.publisher?.trim() ? book.publisher : "non renseigné")}</p>` +
          `<p>Année : ${escapeHtml(book.publishedDate ? book.publishedDate : "non renseignée")}</p>` +
          `<p>Langue : ${escapeHtml(languageLabel(book.language))}</p>` +
          (isbn ? `<p>ISBN : ${escapeHtml(isbn)}</p>` : "") +
          `<h3>Description</h3>` +
          `<p>${escapeHtml(book.description?.trim() ? book.description : "Description non renseignée")}</p>` +
          `</div>` +
          `</div>` +
          `</section>`;

        sendHtml(response, 200, layout(`${book.title} — Ravenbooks`, content));
      } catch (_error) {
        sendErrorPage(response, 500, "Erreur interne");
      }
    }
  };
}
