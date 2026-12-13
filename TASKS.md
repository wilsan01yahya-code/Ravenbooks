# TASKS.md — Ravenbooks

Current loop: **Loop 0 — Foundations** (see `ROADMAP.md`).

Give the agent **one task at a time**. Each task is one branch and one pull request. Tick the box only after the checks pass and the pull request is merged.

## Loop 0 tasks

- [ ] **0.1 Protect secrets.** Create `.gitignore` (`node_modules/`, `.env`, `*.log`, `*.sql` except `db/seed.sql`). Confirm `Ravenbooks.sql` is not tracked. *Done when:* `git status` shows no dump or `.env`.
- [ ] **0.2 Create the Node project.** `package.json` with the current LTS in `engines`, ES modules, folders `src/` and `tests/`. *Done when:* `npm install` runs cleanly.
- [ ] **0.3 Add linting and formatting.** ESLint and Prettier with `npm run lint`. *Done when:* the command passes on an empty project.
- [ ] **0.4 Add the test runner.** Jest and Supertest with `npm test` and one trivial passing test. *Done when:* `npm test` passes.
- [ ] **0.5 Environment config.** `.env.example` with fake values (`DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `PORT`) and a config module that reads them. *Done when:* the app fails with a clear message if a variable is missing.
- [ ] **0.6 Create sanitised seed data.** `db/seed.sql` with the real table structure (copy from the dump), about 50 sample books from both libraries, no real users (one fake admin and one fake member with a known test password). *Done when:* it imports into an empty local database without errors.
- [ ] **0.7 Database connection.** `src/db.js` using `mysql2` with a connection pool. *Done when:* a test runs `SELECT 1`.
- [ ] **0.8 Health endpoint.** `GET /health` returns 200 and `{ data: { status: "ok", database: "up" } }`; returns 503 if the database is down. *Done when:* tests cover both cases.
- [ ] **0.9 README.** How to install, configure `.env`, import the seed, run the app, run the tests. *Done when:* someone else can follow it from a clean machine.
- [ ] **0.10 Update `AGENTS.md`.** Replace the TODO in "Checks" with the real commands. *Done when:* the commands match `package.json`.
- [ ] **0.11 Add CI.** A GitHub Actions workflow that runs lint and tests on every pull request. *Done when:* a pull request shows green checks.

## Loop 0 review checklist (before moving to Loop 1)

- [ ] All exit criteria in `ROADMAP.md` Loop 0 are true.
- [ ] `git log` contains no secrets and no database dump.
- [ ] Retrospective line added to `ROADMAP.md`.
- [ ] `CHANGELOG.md` updated.

## Next loop preview (do not start yet)

Loop 1: paginated and searchable `GET /api/books`, and `GET /api/books/:id`.
