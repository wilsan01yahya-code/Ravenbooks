import { testDatabaseConnection } from "../src/db.js";
import { readFileSync } from "node:fs";
import bcrypt from "bcryptjs";

describe("testDatabaseConnection", () => {
  test("runs SELECT 1", async () => {
    const database = {
      query: async (sql) => {
        expect(sql).toBe("SELECT 1 AS ok");
        return [[{ ok: 1 }]];
      }
    };

    await expect(testDatabaseConnection(database)).resolves.toBe(true);
  });
});

describe("seed accounts", () => {
  test("fake passwords match the seeded bcrypt hashes", () => {
    const seed = readFileSync(
      new URL("../db/seed.sql", import.meta.url),
      "utf8"
    );
    const adminHash = seed.match(/\$2b\$12\$[^']+/)?.[0];
    const memberHash = seed.match(/\$2b\$12\$[^']+/g)?.[1];

    expect(bcrypt.compareSync("TestAdmin123!", adminHash)).toBe(true);
    expect(bcrypt.compareSync("TestMember123!", memberHash)).toBe(true);
  });
});
