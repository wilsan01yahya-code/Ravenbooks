import { createApp } from "./app.js";
import { loadConfig } from "./config.js";
import { createPool } from "./db.js";

const config = loadConfig();
const database = createPool(config);
const app = createApp(database);

const server = app.listen(config.port, () => {
  console.log(`Ravenbooks listening on port ${config.port}`);
});

process.on("SIGTERM", async () => {
  await database.end();
  server.close();
});
