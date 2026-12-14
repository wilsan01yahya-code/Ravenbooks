import {
  ALLOWED_DATABASES,
  assertAllowedDatabase,
  buildMigrationPlan,
  parseMigrationArgs,
  runMigration
} from "../scripts/migrate.js";

function fakeConnection({
  indexExists = false,
  foreignKeyExists = false
} = {}) {
  const queries = [];
  return {
    queries,
    query: async (sql, params) => {
      queries.push({ sql, params });
      if (sql.includes("information_schema.STATISTICS")) {
        return [indexExists ? [{ found: 1 }] : []];
      }
      if (sql.includes("information_schema.KEY_COLUMN_USAGE")) {
        return [foreignKeyExists ? [{ found: 1 }] : []];
      }
      return [[]];
    },
    end: async () => {}
  };
}

describe("migration allowlist", () => {
  test("allows exactly ravenbooks_dev and ravenbooks_test", () => {
    expect(ALLOWED_DATABASES).toEqual(["ravenbooks_dev", "ravenbooks_test"]);
    expect(() => assertAllowedDatabase("ravenbooks_dev")).not.toThrow();
    expect(() => assertAllowedDatabase("ravenbooks_test")).not.toThrow();
  });

  test.each(["ravenbooks", "ravenbooks_seed_test", "", undefined])(
    "refuses %p even with --apply planned",
    async (databaseName) => {
      let backupCalled = false;
      let connectionCalled = false;

      await expect(
        runMigration({
          apply: true,
          databaseName,
          backup: async () => {
            backupCalled = true;
          },
          createConnection: async () => {
            connectionCalled = true;
          }
        })
      ).rejects.toThrow(/not in the allowlist/);

      expect(backupCalled).toBe(false);
      expect(connectionCalled).toBe(false);
    }
  );
});

describe("parseMigrationArgs", () => {
  test("defaults to dry-run and requires the explicit --apply flag", () => {
    expect(parseMigrationArgs([])).toEqual({ apply: false });
    expect(parseMigrationArgs(["--apply"])).toEqual({ apply: true });
  });
});

describe("dry-run", () => {
  test("prints a plan and executes nothing without --apply", async () => {
    let backupCalled = false;
    let connectionCalled = false;

    const result = await runMigration({
      apply: false,
      databaseName: "ravenbooks_test",
      backup: async () => {
        backupCalled = true;
      },
      createConnection: async () => {
        connectionCalled = true;
      }
    });

    expect(result.dryRun).toBe(true);
    expect(result.executed).toEqual([]);
    expect(backupCalled).toBe(false);
    expect(connectionCalled).toBe(false);

    const sql = result.statements.map((step) => step.sql).join(";\n");
    expect(sql).toContain("CREATE TABLE IF NOT EXISTS `libraries`");
    expect(sql).toContain("INSERT IGNORE INTO `libraries`");
    expect(sql).toContain("ON DELETE RESTRICT");
    expect(sql).not.toMatch(/\bDROP\b|\bTRUNCATE\b|\bDELETE\s+FROM\b/i);
    expect(sql).not.toMatch(/UPDATE\s+`?Books\b/i);
  });
});

describe("apply", () => {
  test("backs up before executing, then adds index and foreign key", async () => {
    const events = [];
    const connection = fakeConnection();
    const innerQuery = connection.query;
    connection.query = async (sql, params) => {
      events.push("query");
      return innerQuery(sql, params);
    };

    const result = await runMigration({
      apply: true,
      databaseName: "ravenbooks_test",
      backup: async () => {
        events.push("backup");
      },
      createConnection: async () => connection
    });

    expect(events[0]).toBe("backup");
    expect(result.executed).toContain("create-books-biblio-index");
    expect(result.executed).toContain("add-books-biblio-foreign-key");
  });

  test("skips the index and foreign key when information_schema shows them", async () => {
    const connection = fakeConnection({
      indexExists: true,
      foreignKeyExists: true
    });

    const result = await runMigration({
      apply: true,
      databaseName: "ravenbooks_test",
      backup: async () => {},
      createConnection: async () => connection
    });

    const executedSql = connection.queries.map((call) => call.sql).join(";\n");
    expect(result.executed).not.toContain("create-books-biblio-index");
    expect(result.executed).not.toContain("add-books-biblio-foreign-key");
    expect(executedSql).not.toContain("CREATE INDEX");
    expect(executedSql).not.toContain("ADD CONSTRAINT");
  });

  test("refuses to apply without a backup step", async () => {
    await expect(
      runMigration({
        apply: true,
        databaseName: "ravenbooks_test",
        createConnection: async () => fakeConnection()
      })
    ).rejects.toThrow(/backup/);
  });
});

describe("buildMigrationPlan", () => {
  test("guards the index and foreign key steps", () => {
    const guarded = buildMigrationPlan().filter((step) => step.guardedBy);
    expect(guarded.map((step) => step.guardedBy)).toEqual([
      "index-exists",
      "foreign-key-exists"
    ]);
  });
});
