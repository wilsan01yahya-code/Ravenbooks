describe("loadConfig", () => {
  test("fails clearly when a required variable is missing", async () => {
    const previous = { ...process.env };
    delete process.env.DB_HOST;
    delete process.env.DB_USER;
    delete process.env.DB_PASSWORD;
    delete process.env.DB_NAME;

    const { loadConfig } = await import("../src/config.js");

    expect(() => loadConfig()).toThrow(/Configuration manquante.*DB_HOST/s);

    process.env = previous;
  });

  test("fails clearly when PORT is invalid", async () => {
    const previous = { ...process.env };
    process.env.DB_HOST = "127.0.0.1";
    process.env.DB_USER = "ravenbooks";
    process.env.DB_PASSWORD = "fake";
    process.env.DB_NAME = "ravenbooks";
    process.env.PORT = "3000abc";

    const { loadConfig } = await import("../src/config.js");

    expect(() => loadConfig()).toThrow(/PORT.*1.*65535/);

    process.env = previous;
  });
});
