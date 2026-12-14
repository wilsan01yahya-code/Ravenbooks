import { spawn } from "node:child_process";
import { createWriteStream, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import mysql from "mysql2/promise";
import { loadConfig } from "../src/config.js";

export const ALLOWED_DATABASES = ["ravenbooks_dev", "ravenbooks_test"];
export const MIGRATION_NAME = "001_create_libraries";
export const INDEX_NAME = "idx_books_biblio";
export const FOREIGN_KEY_NAME = "fk_books_biblio_libraries_code";

export const STATEMENTS = {
  createLibrariesTable:
    "CREATE TABLE IF NOT EXISTS `libraries` (`id` int(11) NOT NULL AUTO_INCREMENT, `code` varchar(200) NOT NULL, `name` varchar(255) DEFAULT NULL, `city` varchar(255) DEFAULT NULL, `address` varchar(255) DEFAULT NULL, `map_url` varchar(255) DEFAULT NULL, `opening_hours` varchar(255) DEFAULT NULL, `phone` varchar(255) DEFAULT NULL, `email` varchar(255) DEFAULT NULL, `is_confirmed` tinyint(4) NOT NULL DEFAULT 0, `created_at` timestamp NOT NULL DEFAULT current_timestamp(), PRIMARY KEY (`id`), UNIQUE KEY `uq_libraries_code` (`code`)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci",
  insertPlaceholderLibraries:
    "INSERT IGNORE INTO `libraries` (`code`, `name`, `city`, `address`, `map_url`, `opening_hours`, `phone`, `email`, `is_confirmed`) VALUES ('Institut_Francais', 'Institut Français (à confirmer)', NULL, NULL, NULL, NULL, NULL, NULL, 0), ('UD', 'UD (à confirmer)', NULL, NULL, NULL, NULL, NULL, NULL, 0)",
  createIndex: "CREATE INDEX `idx_books_biblio` ON `Books` (`biblio`)",
  addForeignKey:
    "ALTER TABLE `Books` ADD CONSTRAINT `fk_books_biblio_libraries_code` FOREIGN KEY (`biblio`) REFERENCES `libraries` (`code`) ON DELETE RESTRICT",
  createSchemaMigrationsTable:
    "CREATE TABLE IF NOT EXISTS `schema_migrations` (`id` int(11) NOT NULL AUTO_INCREMENT, `name` varchar(255) NOT NULL, `applied_at` timestamp NOT NULL DEFAULT current_timestamp(), PRIMARY KEY (`id`), UNIQUE KEY `uq_schema_migrations_name` (`name`)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci",
  recordMigration:
    "INSERT IGNORE INTO `schema_migrations` (`name`) VALUES ('001_create_libraries')"
};

const INDEX_EXISTS_SQL =
  "SELECT 1 AS found FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'Books' AND INDEX_NAME = ?";
const FOREIGN_KEY_EXISTS_SQL =
  "SELECT 1 AS found FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'Books' AND CONSTRAINT_NAME = ?";

export function assertAllowedDatabase(databaseName) {
  if (!ALLOWED_DATABASES.includes(databaseName)) {
    throw new Error(
      `Refused: migration target "${databaseName ?? ""}" is not in the allowlist (${ALLOWED_DATABASES.join(", ")}).`
    );
  }
}

export function parseMigrationArgs(argv) {
  return { apply: argv.includes("--apply") };
}

export function buildMigrationPlan() {
  return [
    { id: "create-libraries-table", sql: STATEMENTS.createLibrariesTable },
    {
      id: "insert-placeholder-libraries",
      sql: STATEMENTS.insertPlaceholderLibraries
    },
    {
      id: "create-books-biblio-index",
      sql: STATEMENTS.createIndex,
      guardedBy: "index-exists"
    },
    {
      id: "add-books-biblio-foreign-key",
      sql: STATEMENTS.addForeignKey,
      guardedBy: "foreign-key-exists"
    },
    {
      id: "create-schema-migrations-table",
      sql: STATEMENTS.createSchemaMigrationsTable
    },
    { id: "record-migration", sql: STATEMENTS.recordMigration }
  ];
}

async function exists(connection, sql, params) {
  const [rows] = await connection.query(sql, params);
  return rows.length > 0;
}

export async function runMigration({
  apply,
  databaseName,
  backup,
  createConnection
}) {
  assertAllowedDatabase(databaseName);
  const plan = buildMigrationPlan();

  if (!apply) {
    return { dryRun: true, databaseName, statements: plan, executed: [] };
  }

  if (typeof backup !== "function") {
    throw new Error("Refused: --apply requires a database backup first.");
  }
  await backup();

  const connection = await createConnection();
  const executed = [];
  try {
    for (const step of plan) {
      if (step.guardedBy === "index-exists") {
        if (await exists(connection, INDEX_EXISTS_SQL, [INDEX_NAME])) {
          continue;
        }
      }
      if (step.guardedBy === "foreign-key-exists") {
        if (
          await exists(connection, FOREIGN_KEY_EXISTS_SQL, [FOREIGN_KEY_NAME])
        ) {
          continue;
        }
      }
      await connection.query(step.sql);
      executed.push(step.id);
    }
  } finally {
    await connection.end?.();
  }

  return { dryRun: false, databaseName, statements: plan, executed };
}

export function createBackup({
  host,
  user,
  password,
  databaseName,
  backupDir,
  mysqldumpPath
}) {
  return () =>
    new Promise((resolve, reject) => {
      if (!mysqldumpPath || !existsSync(mysqldumpPath)) {
        reject(new Error("Refused: mysqldump not found (set MYSQLDUMP_PATH)."));
        return;
      }
      if (!backupDir) {
        reject(new Error("Refused: BACKUP_DIR is not set."));
        return;
      }
      mkdirSync(backupDir, { recursive: true });
      const stamp = new Date().toISOString().replaceAll(":", "-");
      const backupPath = join(backupDir, `${databaseName}-${stamp}.sql`);
      const output = createWriteStream(backupPath);
      const child = spawn(
        mysqldumpPath,
        [`--host=${host}`, `--user=${user}`, databaseName],
        { env: { ...process.env, MYSQL_PWD: password ?? "" } }
      );
      child.stderr.on("data", () => {});
      child.on("error", reject);
      child.stdout.pipe(output);
      child.on("close", (code) => {
        output.end();
        if (code === 0) {
          resolve(backupPath);
        } else {
          reject(
            new Error(`Refused: mysqldump failed with exit code ${code}.`)
          );
        }
      });
    });
}

async function main() {
  const { apply } = parseMigrationArgs(process.argv.slice(2));
  const config = loadConfig();
  const databaseName = config.dbName;
  const migrateUser = process.env.MIGRATE_DB_USER;
  const migratePassword = process.env.MIGRATE_DB_PASSWORD ?? "";

  const backup = createBackup({
    host: config.dbHost,
    user: migrateUser,
    password: migratePassword,
    databaseName,
    backupDir: process.env.BACKUP_DIR,
    mysqldumpPath: process.env.MYSQLDUMP_PATH
  });
  const createConnection = () =>
    mysql.createConnection({
      host: config.dbHost,
      user: migrateUser,
      password: migratePassword,
      database: databaseName
    });

  const result = await runMigration({
    apply,
    databaseName,
    backup,
    createConnection
  });

  if (result.dryRun) {
    console.log(`Dry run: database "${databaseName}" — nothing executed.`);
    for (const step of result.statements) {
      console.log(
        `-- ${step.id}${step.guardedBy ? ` (guarded by ${step.guardedBy})` : ""}`
      );
      console.log(`${step.sql};`);
    }
    console.log("Re-run with --apply to execute (backup taken first).");
    return;
  }

  console.log(`Migration applied to "${databaseName}":`);
  for (const step of result.statements) {
    const status = result.executed.includes(step.id) ? "executed" : "skipped";
    console.log(`- ${step.id}: ${status}`);
  }
}

const isMain =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
