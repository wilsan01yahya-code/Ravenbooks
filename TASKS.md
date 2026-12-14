# TASKS.md — Ravenbooks

Current loop: **Loop 0 — Foundations** (see `ROADMAP.md`).

Give the agent **one task at a time**. Each task is one branch and one pull request. Tick the box only after the checks pass and the pull request is merged.

## Loop 0 tasks

- [x] **0.1 Protect secrets.** Create `.gitignore` (`node_modules/`, `.env`, `*.log`, `*.sql` except `db/seed.sql`). Confirm `Ravenbooks.sql` is not tracked. *Done when:* `git status` shows no dump or `.env`. *Status:* removed from `origin/main` on 2026-12-14; GitHub may retain the old blob by SHA until garbage collection or support intervention.
- [x] **0.2 Create the Node project.** `package.json` with the current LTS in `engines`, ES modules, folders `src/` and `tests/`. *Done when:* `npm install` runs cleanly.
- [x] **0.3 Add linting and formatting.** ESLint and Prettier with `npm run lint`. *Done when:* the command passes on an empty project.
- [x] **0.4 Add the test runner.** Jest and Supertest with `npm test` and one trivial passing test. *Done when:* `npm test` passes.
- [x] **0.5 Environment config.** `.env.example` with fake values (`DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `PORT`) and a config module that reads them. *Done when:* the app fails with a clear message if a variable is missing.
- [x] **0.6 Create sanitised seed data.** `db/seed.sql` with the real table structure (copy from the dump), about 50 sample books from both libraries, no real users (one fake admin and one fake member with a known test password). *Done when:* it imports into an empty local database without errors.
- [x] **0.7 Database connection.** `src/db.js` using `mysql2` with a connection pool. *Done when:* a test runs `SELECT 1`.
- [x] **0.8 Health endpoint.** `GET /health` returns 200 and `{ data: { status: "ok", database: "up" } }`; returns 503 if the database is down. *Done when:* tests cover both cases.
- [x] **0.9 README.** How to install, configure `.env`, import the seed, run the app, run the tests. *Done when:* someone else can follow it from a clean machine.
- [x] **0.10 Single validation gate.** Add `npm run validate` that runs lint, tests, the build (if any), and a cross-platform Node script that fails if Git tracks `.env`, any `.sql` file except `db/seed.sql`, `*.log`, or `node_modules/`. *Done when:* it passes on the clean repo and a test proves it fails when a dummy `.env` is tracked.
- [x] **0.11 Update `AGENTS.md`.** Check that the "Checks" section matches the real `npm run validate` behaviour. *Done when:* the commands in the file match `package.json`.
- [ ] **0.12 Add CI.** A GitHub Actions workflow that runs `npm run validate` on every pull request and push to `main`, on both Linux and Windows, with minimal job permissions. *Done when:* a pull request shows green checks. *Status:* green on push to `main` on Linux and Windows (run 49241461292); the pull-request run is still to verify.

## Completion rule

Tick a task only after its "Done when" condition and `npm run validate` pass. Settings outside the code (GitHub rules, hosting, changes to a real database) stay unticked until verified on the live system.

## Loop 0 review checklist (before moving to Loop 1)

- [ ] All exit criteria in `ROADMAP.md` Loop 0 are true.
- [ ] `npm run validate` passes on the latest commit, locally and in CI.
- [ ] `git log` contains no secrets and no database dump.
- [ ] Retrospective line added to `ROADMAP.md`.
- [ ] `CHANGELOG.md` updated.

## Next loop preview (do not start yet)

Loop 1: paginated and searchable `GET /api/books`, and `GET /api/books/:id`.
