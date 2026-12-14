import {
  buildBooksFilter,
  findBookById,
  listBooks
} from "../services/books.js";
import { buildBookLocation } from "../services/location.js";

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;
const FILTER_PARAMETERS = ["q", "library", "language", "category", "section"];

class RequestError extends Error {
  constructor(message) {
    super(message);
    this.status = 400;
  }
}

function readString(value, name) {
  if (value === undefined) {
    return undefined;
  }

  if (typeof value !== "string") {
    throw new RequestError(`Paramètre invalide : ${name}`);
  }

  const trimmed = value.trim();
  return trimmed === "" ? undefined : trimmed;
}

function readPositiveInteger(value, name, fallback) {
  if (value === undefined) {
    return fallback;
  }

  if (typeof value !== "string" || !/^\d+$/.test(value)) {
    throw new RequestError(`Paramètre invalide : ${name}`);
  }

  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < 1) {
    throw new RequestError(`Paramètre invalide : ${name}`);
  }

  return parsed;
}

function readId(value) {
  const id = readPositiveInteger(value, "id");
  if (id === undefined) {
    throw new RequestError("Paramètre invalide : id");
  }

  return id;
}

function readFilters(query) {
  const filters = {};

  for (const name of FILTER_PARAMETERS) {
    const value = readString(query[name], name);
    if (value !== undefined) {
      filters[name] = value;
    }
  }

  return filters;
}

function toBook(row) {
  const location = buildBookLocation({
    library: row.biblio,
    shelfLocation: row.Localisation
  });

  return {
    id: row.id,
    title: row.title,
    authors: row.authors,
    publisher: row.publisher,
    publishedDate: row.publishedDate,
    description: row.description,
    pageCount: row.pageCount,
    categories: row.categories,
    language: row.language,
    isbn: row.isbn,
    library: row.biblio,
    shelfLocation: row.Localisation,
    location,
    coverUrl: row.cover_url,
    addedAt: row.added_at,
    views: row.views,
    likes: row.likes
  };
}

function sendError(response, error) {
  if (error instanceof RequestError) {
    response.status(400).json({ data: null, error: error.message });
    return;
  }

  response.status(500).json({ data: null, error: "Erreur interne" });
}

export function createBooksController(database) {
  return {
    async list(request, response) {
      try {
        const filters = readFilters(request.query);
        const page = readPositiveInteger(
          request.query.page,
          "page",
          DEFAULT_PAGE
        );
        const limit = readPositiveInteger(
          request.query.limit,
          "limit",
          DEFAULT_LIMIT
        );

        if (limit > MAX_LIMIT) {
          throw new RequestError(
            `Paramètre invalide : limit (maximum ${MAX_LIMIT})`
          );
        }

        if (!Number.isSafeInteger((page - 1) * limit)) {
          throw new RequestError("Paramètre invalide : page");
        }

        const { where, params } = buildBooksFilter(filters);
        const { rows, total } = await listBooks(database, {
          where,
          params,
          page,
          limit
        });
        const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

        response.status(200).json({
          data: rows.map(toBook),
          error: null,
          pagination: { page, limit, total, totalPages }
        });
      } catch (error) {
        sendError(response, error);
      }
    },

    async getById(request, response) {
      try {
        const id = readId(request.params.id);
        const row = await findBookById(database, id);

        if (!row) {
          response.status(404).json({
            data: null,
            error: "Livre introuvable"
          });
          return;
        }

        response.status(200).json({ data: toBook(row), error: null });
      } catch (error) {
        sendError(response, error);
      }
    }
  };
}
