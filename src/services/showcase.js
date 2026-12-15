import { httpUrl } from "./httpUrl.js";

export const SHOWCASE_CACHE_MS = 5 * 60 * 1000;
const SHOWCASE_ERROR_LOG_MS = 60 * 1000;
const SHOWCASE_COLUMNS = "id, title, authors, cover_url, description";
const SHOWCASE_WHERE =
  "cover_url LIKE 'http%' AND title IS NOT NULL AND title <> ''";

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

function oneLine(text) {
  if (typeof text !== "string") {
    return "";
  }
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) {
    return "";
  }
  return clean.length > 120 ? `${clean.slice(0, 117).trimEnd()}...` : clean;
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
    cover_url: coverUrl,
    description: oneLine(row?.description)
  };
}

// Random-start scan: ORDER BY RAND() measured over 150 ms cold on
// ravenbooks_dev, so pick a random id and take the next books with a
// cover, wrapping around once. Uses the primary index, no filesort.
async function fetchShowcaseRows(database) {
  const [[range]] = await database.query(
    "SELECT MIN(id) AS minId, MAX(id) AS maxId FROM Books"
  );
  if (range?.minId == null || range?.maxId == null) {
    return [];
  }
  const startId =
    range.minId + Math.floor(Math.random() * (range.maxId - range.minId + 1));
  const [first] = await database.query(
    `SELECT ${SHOWCASE_COLUMNS} FROM Books WHERE id >= ? AND ${SHOWCASE_WHERE} ORDER BY id LIMIT 8`,
    [startId]
  );
  if (first.length >= 8) {
    return first;
  }
  const [rest] = await database.query(
    `SELECT ${SHOWCASE_COLUMNS} FROM Books WHERE id < ? AND ${SHOWCASE_WHERE} ORDER BY id LIMIT ?`,
    [startId, 8 - first.length]
  );
  return [...first, ...rest];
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
    const rows = await fetchShowcaseRows(database);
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
