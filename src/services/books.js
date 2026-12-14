const BOOK_COLUMNS = [
  "id",
  "title",
  "authors",
  "publisher",
  "publishedDate",
  "description",
  "pageCount",
  "categories",
  "language",
  "isbn",
  "biblio",
  "Localisation",
  "cover_url",
  "added_at",
  "views",
  "likes"
].join(", ");

function escapeLike(value) {
  return value.replace(/[\\%_]/g, "\\$&");
}

export function buildBooksFilter({
  q,
  library,
  language,
  category,
  section
} = {}) {
  const clauses = [];
  const params = [];

  if (q) {
    const pattern = `%${escapeLike(q)}%`;
    clauses.push(
      "(title LIKE ? ESCAPE '\\\\' OR authors LIKE ? ESCAPE '\\\\' OR isbn LIKE ? ESCAPE '\\\\')"
    );
    params.push(pattern, pattern, pattern);
  }

  if (library) {
    clauses.push("biblio = ?");
    params.push(library);
  }

  if (language) {
    clauses.push("language = ?");
    params.push(language);
  }

  if (category) {
    clauses.push("categories = ?");
    params.push(category);
  }

  if (section) {
    clauses.push("(Localisation = ? OR Localisation LIKE ? ESCAPE '\\\\')");
    params.push(section, `${escapeLike(section)} - %`);
  }

  return {
    where: clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "",
    params
  };
}

export async function listBooks(database, { where, params, page, limit }) {
  const from = where ? `FROM Books ${where}` : "FROM Books";
  const [countRows] = await database.query(
    `SELECT COUNT(*) AS total ${from}`,
    params
  );
  const total = Number(countRows[0]?.total ?? 0);
  const offset = (page - 1) * limit;
  const [rows] = await database.query(
    `SELECT ${BOOK_COLUMNS} ${from} ORDER BY id ASC LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );

  return { rows, total };
}

export async function findBookById(database, id) {
  const [rows] = await database.query(
    `SELECT ${BOOK_COLUMNS} FROM Books WHERE id = ? LIMIT 1`,
    [id]
  );

  return rows[0] ?? null;
}
