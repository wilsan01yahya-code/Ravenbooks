import request from "supertest";
import { createApp } from "../src/app.js";
import { createPool } from "../src/db.js";

const runDbTests = process.env.RUN_DB_TESTS === "1";
const describeDb = runDbTests ? describe : describe.skip;

describeDb("book page against the test database", () => {
  let database;
  let app;

  beforeAll(() => {
    database = createPool();
    app = createApp(database);
  });

  afterAll(async () => {
    if (database) {
      await database.end();
    }
  });

  async function findBookId(title) {
    const query = title.split(" ")[0].replace("<", "");
    const response = await request(app).get(
      `/api/books?q=${encodeURIComponent(query)}&limit=100`
    );
    const book = response.body.data.find((entry) => entry.title === title);
    expect(book).toBeDefined();
    return book.id;
  }

  async function bookPage(title) {
    const id = await findBookId(title);
    return request(app).get(`/livre/${id}`);
  }

  test("shows a normal book with its Où le trouver block", async () => {
    const response = await bookPage("La guerre des Gaules");

    expect(response.status).toBe(200);
    expect(response.text).toContain("La guerre des Gaules");
    expect(response.text).toContain("Où le trouver");
    expect(response.text).toContain("Institut Français (à confirmer)");
    expect(response.text).toContain("Section : Adulte");
    expect(response.text).toContain("Cote : Adulte - 001 MOZ");
    expect(response.text).toContain("Langue : Français");
    expect(response.text).toContain("Retour à la recherche");
  });

  test("shows Emplacement non renseigné for a UD book with a NULL shelf", async () => {
    const response = await bookPage("Introduction au droit");

    expect(response.status).toBe(200);
    expect(response.text).toContain("Emplacement non renseigné");
    expect(response.text).toContain("UD (à confirmer)");
  });

  test("shows the Jeunesse - BD ADE 2 shelf code", async () => {
    const response = await bookPage("La mer rouge");

    expect(response.status).toBe(200);
    expect(response.text).toContain("Cote : Jeunesse - BD ADE 2");
  });

  test("shows the Adolescent - Périodique shelf code", async () => {
    const response = await bookPage("La science au quotidien");

    expect(response.status).toBe(200);
    expect(response.text).toContain("Cote : Adolescent - Périodique");
  });

  test("shows the Bibliothèque de l'apprenant - C PAT shelf code", async () => {
    const response = await bookPage("Voyage sur les routes");

    expect(response.status).toBe(200);
    expect(response.text).toContain(
      "Cote : Bibliothèque de l&#39;apprenant - C PAT"
    );
  });

  test("shows a text placeholder when the book has no cover", async () => {
    const response = await bookPage("Histoire ancienne");

    expect(response.status).toBe(200);
    expect(response.text).toContain("Couverture non disponible");
    expect(response.text).not.toMatch(/<img/);
  });

  test("shows Langue non renseignée when language is NULL", async () => {
    const response = await bookPage("La mer rouge");

    expect(response.status).toBe(200);
    expect(response.text).toContain("Langue : Langue non renseignée");
  });

  test("hides the ISBN when it is 0", async () => {
    const response = await bookPage("Histoire ancienne");

    expect(response.status).toBe(200);
    expect(response.text).not.toContain("ISBN :");
  });

  test("escapes a script tag in the seeded title", async () => {
    const response = await request(app).get(
      `/api/books?q=${encodeURIComponent("alert")}&limit=100`
    );
    const book = response.body.data.find((entry) =>
      entry.title.includes("<script>")
    );
    expect(book).toBeDefined();

    const page = await request(app).get(`/livre/${book.id}`);

    expect(page.status).toBe(200);
    expect(page.text).not.toContain("<script>alert(1)</script>");
    expect(page.text).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
  });

  test.each(["0", "abc"])("returns 400 for invalid book id %s", async (id) => {
    const response = await request(app).get(`/livre/${id}`);

    expect(response.status).toBe(400);
    expect(response.text).toContain("Paramètre invalide : id");
  });

  test("returns 404 for an unknown book id", async () => {
    const response = await request(app).get("/livre/999999");

    expect(response.status).toBe(404);
    expect(response.text).toContain("Livre introuvable");
  });
});
