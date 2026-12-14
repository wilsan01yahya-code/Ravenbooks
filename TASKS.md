# TASKS.md — Ravenbooks

Current loop: **Loop 1 — Read-only catalogue API** (see `ROADMAP.md`).

Give the agent **one task at a time**. Each task is one branch and one pull request. Tick the box only after the checks pass and the pull request is merged.

> Loop 1 tasks 1.1–1.5 are ticked after local verification; the pull request, merge, and PR CI remain pending (see the review checklist). Loop 0 task 0.12 still needs a pull-request run.

## Loop 1 tasks

- [x] **1.1 Catalogue service.** `src/services/books.js` with parameterised search (`q`), filters (`library`, `language`, `category`, `section`), pagination, and field mapping. *Done when:* unit tests cover clause building, LIKE escaping, and page offsets.
- [x] **1.2 List endpoint.** `GET /api/books` with default page 1, default limit 20, maximum 100, and a `pagination` block. *Done when:* API tests cover normal, filtered, empty, and invalid input.
- [x] **1.3 Detail endpoint.** `GET /api/books/:id` with 404 for a missing book and 400 for an invalid id. *Done when:* API tests cover found, missing, and invalid ids.
- [x] **1.4 Verify against the full catalogue.** Accent-insensitive search, SQL injection, pagination, and search time on the local dump. *Done when:* the opt-in database suite passes against the full catalogue.
- [x] **1.5 Documentation.** README API section, CHANGELOG entry, and this task list. *Done when:* the documented parameters and responses match the code.

## Loop 2 tasks

- [x] **2.A Shelf-code parser and location object (no schema).** Add `src/services/location.js` to parse shelf codes defensively (keep raw value), and include a `location` object in every book API response. Missing shelf code returns a clear "Emplacement non renseigné" label. *Done when:* parser tests cover >=10 real examples (including missing/odd values), API tests cover missing location, and `npm run validate` passes. *Status:* merged to `main` at `fbded7a`.

## Loop 3 tasks

- [x] **3.1 Frontend decision and home/search shell.** Decide the frontend (recorded in `SPEC.md` section 6: server-rendered Express pages, no new dependency) and serve a lightweight French home page at `GET /` with a mobile-first search form. *Done when:* page tests cover the form and escaping of echoed text, the rendered page is checked at phone width, and `npm run validate` passes. *Status:* local on `loop-3/home-search-shell`; not pushed/merged.
- [ ] **3.2 Search results page.** Server-rendered results for `GET /recherche` using the catalogue service (accent-insensitive search, filters, pagination): escaped titles/authors, cover placeholder when `cover_url` is empty, lazy-loaded images, and prev/next pagination links. *Done when:* page tests cover found, empty, and invalid input, and `npm run validate` passes.
- [ ] **3.3 Book page.** Server-rendered book page with a "Where to find it" block: library name (linking to the library page), city/address or "à confirmer" placeholder, section, raw shelf code, the not-recorded label when missing, and a map link only when one is confirmed. *Done when:* page tests cover found, missing shelf code, and 404, and `npm run validate` passes.
- [ ] **3.4 Library pages.** Server-rendered library pages listing confirmed details or "à confirmer" placeholders, linking to that library's books. *Done when:* page tests cover list/detail/404 and `npm run validate` passes.
- [ ] **3.5 Contact form page.** Server-rendered contact form storing a message after server-side validation and escaping. *Done when:* page/API tests cover valid, invalid, and oversized input, and `npm run validate` passes.

## Loop 1 review checklist

- [x] Acceptance criteria 1 and 3 in `SPEC.md` pass at API level.
- [x] Pagination defaults and maximum are enforced.
- [x] Tests cover empty results, bad input, accents, injection, and full-catalogue timing.
- [x] Independent review completed; the offset-overflow finding was fixed and re-checked.
- [x] `npm run validate` passes.
- [ ] Merge to `main` via pull request and confirm the PR CI run (branch pushed; push CI is green on `main`).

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

## Loop 0 review checklist (still open)

- [ ] All exit criteria in `ROADMAP.md` Loop 0 are true.
- [ ] `npm run validate` passes on the latest commit, locally and in CI.
- [ ] `git log` contains no secrets and no database dump.
- [ ] Retrospective line added to `ROADMAP.md`.
- [ ] `CHANGELOG.md` updated.

## Next loop preview (do not start yet)

Loop 2: a `libraries` table, `GET /api/libraries`, and library plus parsed shelf-code details in book responses.
