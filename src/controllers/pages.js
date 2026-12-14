import {
  buildBooksFilter,
  findBookById,
  listBooks
} from "../services/books.js";
import { findLibraryByCode, listLibraries } from "../services/libraries.js";
import { buildBookLocation } from "../services/location.js";
import { escapeHtml } from "../services/escape.js";
import { layout } from "../services/layout.js";

const RESULTS_PER_PAGE = 20;
let librariesMissingWarned = false;

function sendHtml(response, status, html) {
  return response.status(status).type("html").send(html);
}

function searchForm({ query, library, libraries = [] }) {
  const options = [
    `<option value=""${library ? "" : " selected"}>Toutes les biblioth��ques</option>`,
    ...libraries.map(
      (entry) =>
        `<option value="${escapeHtml(entry.code)}"${entry.code === library ? " selected" : ""}>${escapeHtml(entry.name ?? entry.code)}</option>`
    )
  ].join("");

  return `<form method="get" action="/recherche" role="search">
<label for="q">Rechercher un livre</label>
<input id="q" name="q" type="search" value="${escapeHtml(query)}" placeholder="Titre, auteur ou ISBN" autocomplete="off">
<label for="library">Biblioth��que</label>
<select id="library" name="library">
${options}
</select>
<button type="submit">Rechercher</button>
</form>`;
}

function homeSearchForm(query) {
  return `<section class="hero">
<h1>Trouver un livre �� Djibouti</h1>
<p class="lead">Recherchez un titre, un auteur ou un ISBN pour savoir quelle biblioth��que a le livre et o�� il se trouve sur l�?TǸtag��re.</p>
<form method="get" action="/recherche" role="search">
<label for="q">Rechercher un livre</label>
<input id="q" name="q" type="search" value="${escapeHtml(query)}" placeholder="Titre, auteur ou ISBN" autocomplete="off">
<button type="submit">Rechercher</button>
</form>
</section>`;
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
    layout("Erreur �?" Ravenbooks", `<p>${escapeHtml(message)}</p>`)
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
  fr: "Fran��ais",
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
    return "Langue non renseignǸe";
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
          "Ravenbooks �?" Catalogue des biblioth��ques de Djibouti",
          homeSearchForm(query),
          { searchValue: query }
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
          sendErrorPage(response, 400, "Param��tre invalide : page");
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
              `${book.authors ? ` �?" ${escapeHtml(book.authors)}` : ""}` +
              `${book.publishedDate ? ` (${escapeHtml(book.publishedDate)})` : ""}` +
              `<br>Biblioth��que : ${escapeHtml(book.biblio)}` +
              `${book.Localisation ? `<br>Cote : ${escapeHtml(book.Localisation)}` : ""}</li>`
          )
          .join("\n");

        const lastPage = Math.ceil(total / RESULTS_PER_PAGE);
        const beyondLastPage = total > 0 && page > lastPage;

        const summary = beyondLastPage
          ? `<p>Cette page n�?Texiste pas. <a href="${escapeHtml(searchHref({ query, library, page: 1 }))}">Aller �� la premi��re page</a></p>`
          : total === 0
            ? `<p>Aucun livre trouvǸ. VǸrifiez l�?Torthographe ou Ǹlargissez votre recherche.</p>`
            : `<p>${total === 1 ? "1 livre trouvǸ" : `${escapeHtml(total)} livres trouvǸs`}</p>` +
              `<ul>\n${items}\n</ul>`;

        const pagination = [];
        if (total > 0 && !beyondLastPage && page > 1) {
          pagination.push(
            `<a href="${escapeHtml(searchHref({ query, library, page: page - 1 }))}">PrǸcǸdent</a>`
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
            "Recherche �?" Ravenbooks",
            `${searchForm({ query, library, libraries })}\n${summary}` +
              `${pagination.length ? `\n<nav>${pagination.join("")}</nav>` : ""}`,
            { searchValue: query }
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
          sendErrorPage(response, 400, "Param��tre invalide : id");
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
          : `${book.biblio ?? ""} (�� confirmer)`;
        const mapUrl = confirmed ? httpUrl(library.map_url) : null;
        const coverUrl = httpUrl(book.cover_url);
        const isbn = usableIsbn(book.isbn);

        const whereLines = [
          `<p>Biblioth��que : ${escapeHtml(libraryName)}</p>`,
          confirmed
            ? `<p>Adresse : ${escapeHtml(library.address?.trim() ? library.address : "�� confirmer")}</p>` +
              `<p>Horaires : ${escapeHtml(library.opening_hours?.trim() ? library.opening_hours : "�� confirmer")}</p>` +
              `<p>TǸlǸphone : ${escapeHtml(library.phone?.trim() ? library.phone : "�� confirmer")}</p>`
            : `<p>Adresse, horaires et tǸlǸphone : �� confirmer</p>`,
          mapUrl
            ? `<p><a href="${escapeHtml(mapUrl)}">Voir sur la carte</a></p>`
            : "",
          location.section
            ? `<p>Section : ${escapeHtml(location.section)}</p>`
            : "",
          `<p>Cote : ${escapeHtml(location.recorded ? location.shelfCode : "Emplacement non renseignǸ")}</p>`
        ].join("");

        const content =
          `<p><a href="/recherche">Retour �� la recherche</a></p>` +
          `<h2>${escapeHtml(book.title)}</h2>` +
          (coverUrl
            ? `<img loading="lazy" referrerpolicy="no-referrer" alt="Couverture de ${escapeHtml(book.title)}" src="${escapeHtml(coverUrl)}">`
            : `<p>Couverture non disponible</p>`) +
          `<p>Auteur : ${escapeHtml(book.authors?.trim() ? book.authors : "non renseignǸ")}</p>` +
          `<p>�%diteur : ${escapeHtml(book.publisher?.trim() ? book.publisher : "non renseignǸ")}</p>` +
          `<p>AnnǸe : ${escapeHtml(book.publishedDate ? book.publishedDate : "non renseignǸe")}</p>` +
          `<p>Langue : ${escapeHtml(languageLabel(book.language))}</p>` +
          (isbn ? `<p>ISBN : ${escapeHtml(isbn)}</p>` : "") +
          `<h3>Description</h3>` +
          `<p>${escapeHtml(book.description?.trim() ? book.description : "Description non renseignǸe")}</p>` +
          `<section><h3>O�� le trouver</h3>${whereLines}</section>`;

        sendHtml(response, 200, layout(`${book.title} �?" Ravenbooks`, content));
      } catch (_error) {
        sendErrorPage(response, 500, "Erreur interne");
      }
    }
  };
}
