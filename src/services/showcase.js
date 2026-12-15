import { httpUrl } from "./httpUrl.js";

export const SHOWCASE_CACHE_MS = 5 * 60 * 1000;
const SHOWCASE_ERROR_LOG_MS = 60 * 1000;
const SHOWCASE_SQL =
  "SELECT id, title, authors, cover_url FROM Books WHERE cover_url LIKE 'http%' AND title IS NOT NULL AND title <> '' ORDER BY RAND() LIMIT 8";

let cache = null;
let lastErrorLogAt = null;

function logShowcaseError(error, nowMs) {
  if (
    lastErrorLogAt !== null &&
    nowMs - lastErrorLogAt < SHOWCASE_ERROR_LOG_MS
  ) {
    return;
  }
  lastErrorLogAt = nowMs;
  const code = error?.code ?? "unknown";
  const message = String(error?.message ?? "")
    .replace(/\s+/g, " ")
    .trim();
  console.error(`showcase: ${code} ${message}`);
}

function toShowcaseBook(row) {
  const coverUrl = httpUrl(row?.cover_url);
  if (!coverUrl || typeof row?.title !== "string" || row.title.trim() === "") {
    return null;
  }
  return {
    id: row.id,
    title: row.title,
    authors: row.authors,
    cover_url: coverUrl
  };
}

export function resetShowcaseCache() {
  cache = null;
  lastErrorLogAt = null;
}

export async function getShowcaseBooks(
  database,
  { now = () => Date.now() } = {}
) {
  const nowMs = now();
  if (cache && nowMs < cache.expiresAt) {
    return cache.books;
  }

  try {
    const [rows] = await database.query(SHOWCASE_SQL);
    const seen = new Set();
    const books = [];
    for (const row of rows ?? []) {
      const book = toShowcaseBook(row);
      if (!book || seen.has(book.id)) {
        continue;
      }
      seen.add(book.id);
      books.push(book);
    }
    cache = { books, expiresAt: nowMs + SHOWCASE_CACHE_MS };
    return books;
  } catch (error) {
    logShowcaseError(error, nowMs);
    return [];
  }
}
