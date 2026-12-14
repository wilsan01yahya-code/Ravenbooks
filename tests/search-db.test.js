import request from "supertest";
import { createApp } from "../src/app.js";
import { createPool } from "../src/db.js";

const runDbTests = process.env.RUN_DB_TESTS === "1";
const describeDb = runDbTests ? describe : describe.skip;

describeDb("search page against the test database", () => {
  let database;

  beforeAll(() => {
    database = createPool();
  });

  afterAll(async () => {
    if (database) {
      await database.end();
    }
  });

  test("accent search Cesar finds César in the rendered HTML", async () => {
    const response = await request(createApp(database)).get(
      "/recherche?q=Cesar"
    );

    expect(response.status).toBe(200);
    expect(response.text).toContain("César");
    expect(response.text).toContain("La guerre des Gaules");
  });

  test("library filter only shows books from that library", async () => {
    const response = await request(createApp(database)).get(
      "/recherche?library=UD"
    );

    expect(response.status).toBe(200);
    expect(response.text).toContain("Mémoire universitaire");
    expect(response.text).not.toContain("La guerre des Gaules");
  });

  test("page 2 shows the second page of results with pagination links", async () => {
    const response = await request(createApp(database)).get(
      "/recherche?page=2"
    );

    expect(response.status).toBe(200);
    expect(response.text).toContain("Portraits de famille");
    expect(response.text).not.toContain("La guerre des Gaules");
    expect(response.text).toContain("Précédent");
    expect(response.text).toContain("Suivant");
  });

  test("a page beyond the last shows the not-exists message", async () => {
    const response = await request(createApp(database)).get(
      "/recherche?q=Gaules&page=999"
    );

    expect(response.status).toBe(200);
    expect(response.text).toContain("Cette page n’existe pas");
    expect(response.text).toContain("/recherche?q=Gaules&amp;page=1");
    expect(response.text).not.toContain("1 livre trouvé");
  });
});
