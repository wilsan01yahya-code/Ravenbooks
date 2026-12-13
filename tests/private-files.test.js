import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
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
});
