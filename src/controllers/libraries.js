import { findLibraryById, listLibraries } from "../services/libraries.js";

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

class RequestError extends Error {
  constructor(message) {
    super(message);
    this.status = 400;
  }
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

function toLibrary(row) {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    city: row.city,
    address: row.address,
    mapUrl: row.map_url,
    openingHours: row.opening_hours,
    phone: row.phone,
    email: row.email,
    isConfirmed: Boolean(row.is_confirmed),
    createdAt: row.created_at
  };
}

function sendError(response, error) {
  if (error instanceof RequestError) {
    response.status(400).json({ data: null, error: error.message });
    return;
  }

  response.status(500).json({ data: null, error: "Erreur interne" });
}

export function createLibrariesController(database) {
  return {
    async list(request, response) {
      try {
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

        const { rows, total } = await listLibraries(database, { page, limit });
        const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

        response.status(200).json({
          data: rows.map(toLibrary),
          error: null,
          pagination: { page, limit, total, totalPages }
        });
      } catch (error) {
        sendError(response, error);
      }
    },

    async getById(request, response) {
      try {
        const id = readPositiveInteger(request.params.id, "id");
        const row = await findLibraryById(database, id);

        if (!row) {
          response.status(404).json({
            data: null,
            error: "Bibliothèque introuvable"
          });
          return;
        }

        response.status(200).json({ data: toLibrary(row), error: null });
      } catch (error) {
        sendError(response, error);
      }
    }
  };
}
