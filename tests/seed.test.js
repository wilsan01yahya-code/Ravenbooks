import { readFileSync } from "node:fs";

const seed = readFileSync(new URL("../db/seed.sql", import.meta.url), "utf8");

function tableDefinition(name) {
  const marker = `CREATE TABLE IF NOT EXISTS \`${name}\``;
  const start = seed.indexOf(marker);
  const end = seed.indexOf(";", start);
  return start >= 0 && end > start ? seed.slice(start, end) : "";
}

describe("seed schema", () => {
  test.each([
    [
      "Books",
      [
        "authors",
        "publishedDate",
        "pageCount",
        "categories",
        "added_at",
        "views"
      ]
    ],
    ["user", ["username", "email", "created_at", "updated_at"]],
    ["comments", ["book_id", "uid", "date", "message"]],
    ["contact_messages", ["phone", "subject", "submitted_at"]],
    ["likes", ["user_id", "book_id", "created_at"]],
    ["wishlist", ["user_id", "book_id"]],
    [
      "Books_IF",
      ["Titre", "Auteur_principal", "Annee_edition", "localisation"]
    ],
    [
      "libraries",
      [
        "code",
        "name",
        "city",
        "address",
        "map_url",
        "opening_hours",
        "is_confirmed",
        "created_at"
      ]
    ]
  ])("%s mirrors the production dump columns", (name, columns) => {
    const definition = tableDefinition(name);

    expect(definition).not.toBe("");
    for (const column of columns) {
      expect(definition).toContain(`\`${column}\``);
    }
  });

  test("contains 50 sample books from both libraries", () => {
    const start = seed.indexOf("INSERT INTO `Books`");
    const end = seed.indexOf("INSERT INTO `user`", start);
    const books = seed.slice(start, end);

    expect(books.match(/\n  \('/g) ?? []).toHaveLength(50);
    expect(books).toContain("'Institut_Francais'");
    expect(books).toContain("'UD'");
  });
});
