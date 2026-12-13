import "dotenv/config";

const requiredVariables = ["DB_HOST", "DB_USER", "DB_PASSWORD", "DB_NAME"];

export function loadConfig() {
  const missing = requiredVariables.filter((name) => !process.env[name]);

  if (missing.length > 0) {
    throw new Error(
      `Configuration manquante: ${missing.join(", ")}. Copiez .env.example vers .env et renseignez les variables.`
    );
  }

  const portText = process.env.PORT ?? "3000";
  const port = Number(portText);
  if (
    !/^\d+$/.test(portText) ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535
  ) {
    throw new Error(
      "Configuration invalide: PORT doit être un entier compris entre 1 et 65535."
    );
  }

  return {
    dbHost: process.env.DB_HOST,
    dbUser: process.env.DB_USER,
    dbPassword: process.env.DB_PASSWORD,
    dbName: process.env.DB_NAME,
    port
  };
}
