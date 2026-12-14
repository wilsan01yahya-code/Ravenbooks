import { mkdirSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { findTrackedPrivateFiles } from "../scripts/check-private-files.js";

describe("private-file validation", () => {
  test("fails when a dummy .env is tracked", () => {
    const directory = mkdtempSync(join(tmpdir(), "ravenbooks-"));

    try {
      spawnSync("git", ["init", "-q"], { cwd: directory });
      writeFileSync(join(directory, ".env"), "DB_PASSWORD=fake");
      spawnSync("git", ["add", ".env"], { cwd: directory });

      expect(findTrackedPrivateFiles(directory)).toContain(".env");
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  test("allows migration files but still flags other tracked sql dumps", () => {
    const directory = mkdtempSync(join(tmpdir(), "ravenbooks-"));

    try {
      spawnSync("git", ["init", "-q"], { cwd: directory });
      mkdirSync(join(directory, "db", "migrations"), { recursive: true });
      writeFileSync(
        join(directory, "db", "migrations", "001_example.sql"),
        "-- migration"
      );
      writeFileSync(join(directory, "Ravenbooks.sql"), "-- dump");
      spawnSync(
        "git",
        ["add", "db/migrations/001_example.sql", "Ravenbooks.sql"],
        { cwd: directory }
      );

      const flagged = findTrackedPrivateFiles(directory);
      expect(flagged).toContain("Ravenbooks.sql");
      expect(flagged).not.toContain("db/migrations/001_example.sql");
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
});
