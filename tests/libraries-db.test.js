import request from "supertest";
import { createApp } from "../src/app.js";
import { createPool } from "../src/db.js";

const runDbTests = process.env.RUN_DB_TESTS === "1";
const describeDb = runDbTests ? describe : describe.skip;

describeDb("libraries against the migrated test database", () => {
  let database;

  beforeAll(() => {
    database = createPool();
  });

  afterAll(async () => {
    if (database) {
      await database.end();
    }
  });

  test("lists the placeholder libraries from the migration", async () => {
    const response = await request(createApp(database)).get("/api/libraries");

    expect(response.status).toBe(200);
    const codes = response.body.data.map((library) => library.code);
    expect(codes).toEqual(["Institut_Francais", "UD"]);
    expect(response.body.data[0].name).toBe("Institut Français (à confirmer)");
    expect(response.body.data[0].isConfirmed).toBe(false);
  });

  test("returns one library by id", async () => {
    const list = await request(createApp(database)).get("/api/libraries");
    const first = list.body.data[0];

    const response = await request(createApp(database)).get(
      `/api/libraries/${first.id}`
    );

    expect(response.status).toBe(200);
    expect(response.body.data.code).toBe("Institut_Francais");
  });
});
