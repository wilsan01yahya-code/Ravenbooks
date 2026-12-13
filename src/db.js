import mysql from "mysql2/promise";
import { loadConfig } from "./config.js";

export function createPool(config = loadConfig()) {
  return mysql.createPool({
    host: config.dbHost,
    user: config.dbUser,
    password: config.dbPassword,
    database: config.dbName,
    waitForConnections: true,
    connectionLimit: 10,
    namedPlaceholders: true
  });
}

export async function testDatabaseConnection(database) {
  const [rows] = await database.query("SELECT 1 AS ok");
  return rows[0]?.ok === 1;
}
