import { loadConfig } from "../src/config.js";

describe("loadConfig", () => {
  test("fails clearly when a required variable is missing", () => {
    const previous = { ...process.env };

    try {
      delete process.env.DB_HOST;
      delete process.env.DB_USER;
      delete process.env.DB_PASSWORD;
      delete process.env.DB_NAME;

      expect(() => loadConfig()).toThrow(/Configuration manquante.*DB_HOST/s);
    } finally {
      process.env = previous;
    }
  });

  test("fails clearly when PORT is invalid", () => {
    const previous = { ...process.env };

    try {
      process.env.DB_HOST = "127.0.0.1";
      process.env.DB_USER = "ravenbooks";
      process.env.DB_PASSWORD = "fake";
      process.env.DB_NAME = "ravenbooks";
      process.env.PORT = "3000abc";

      expect(() => loadConfig()).toThrow(/PORT.*1.*65535/);
    } finally {
      process.env = previous;
    }
  });
});
