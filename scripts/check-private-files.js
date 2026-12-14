import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

export function findTrackedPrivateFiles(cwd = process.cwd()) {
  const result = spawnSync("git", ["ls-files", "-z"], {
    cwd,
    encoding: "utf8"
  });

  if (result.status !== 0) {
    throw new Error(`git ls-files failed: ${result.stderr.trim()}`);
  }

  return result.stdout
    .split("\0")
    .filter(Boolean)
    .filter((file) => {
      const normalised = file.replaceAll("\\", "/");
      const isEnv = normalised === ".env";
      const isLog = /\.log$/i.test(normalised);
      const isSql =
        /\.sql$/i.test(normalised) &&
        normalised !== "db/seed.sql" &&
        !/^db\/migrations\/[^/]+\.sql$/i.test(normalised);
      const isNodeModules =
        normalised === "node_modules" || normalised.startsWith("node_modules/");
      return isEnv || isLog || isSql || isNodeModules;
    });
}

const isMain =
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  try {
    const privateFiles = findTrackedPrivateFiles();
    if (privateFiles.length > 0) {
      console.error(`Private files are tracked: ${privateFiles.join(", ")}`);
      process.exitCode = 1;
    } else {
      console.log("Private-file check passed.");
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
