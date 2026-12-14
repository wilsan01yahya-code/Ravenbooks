const LIBRARY_COLUMNS = [
  "id",
  "code",
  "name",
  "city",
  "address",
  "map_url",
  "opening_hours",
  "phone",
  "email",
  "is_confirmed",
  "created_at"
].join(", ");

export async function listLibraries(database, { page, limit }) {
  const [countRows] = await database.query(
    "SELECT COUNT(*) AS total FROM libraries"
  );
  const total = Number(countRows[0]?.total ?? 0);
  const offset = (page - 1) * limit;
  const [rows] = await database.query(
    `SELECT ${LIBRARY_COLUMNS} FROM libraries ORDER BY id ASC LIMIT ? OFFSET ?`,
    [limit, offset]
  );

  return { rows, total };
}

export async function findLibraryByCode(database, code) {
  const [rows] = await database.query(
    `SELECT ${LIBRARY_COLUMNS} FROM libraries WHERE code = ? LIMIT 1`,
    [code]
  );

  return rows[0] ?? null;
}

export async function findLibraryById(database, id) {
  const [rows] = await database.query(
    `SELECT ${LIBRARY_COLUMNS} FROM libraries WHERE id = ? LIMIT 1`,
    [id]
  );

  return rows[0] ?? null;
}
