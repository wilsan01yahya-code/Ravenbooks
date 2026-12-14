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

- [x] **3.1 Layout and home page.** Frontend decided (recorded in `SPEC.md` section 6: server-rendered Express pages, no new dependency); lightweight French home page at `GET /` with a mobile-first search form. *Done when:* page tests cover the form and escaping of echoed text, the rendered page is checked at phone width, and `npm run validate` passes. *Status:* local on `loop-3/home-search-shell`; not pushed/merged.
  - Owner check 2026-12-14: home page checked on a real phone — passed (no sideways scrolling, readable text, tappable search).
- [x] **3.2 Search results.** Server-rendered results for `GET /recherche`: accent-insensitive search, filter by library, pagination with working page links, and a clear empty state when nothing matches. *Done when:* page tests on the rendered HTML cover found, empty, filtered, and paginated results, and `npm run validate` passes. *Status:* local on `loop-3/search-results`; not pushed/merged.
  - Measured on ravenbooks_dev (13,528 books), first/second run: le 91/28 ms, Gaules 57/54 ms, Hugo 42/37 ms, e 18/21 ms, César 59/53 ms, le+UD 9/5 ms, le page 2 22/30 ms; EXPLAIN: COUNT full scan ~13,000 rows, SELECT via PRIMARY index (20 rows) — all under 1 second.
  - Evidence (2026-12-14): `npm run validate` passes (93 passed, 12 skipped); DB tests on ravenbooks_test pass (105 passed, 0 failed, 0 skipped).
  - Done-when mapping: found → `tests/pages.test.js` “shows the matching book with escaped text” + `tests/search-db.test.js` “accent search Cesar finds César in the rendered HTML”; empty → `tests/pages.test.js` “shows a clear empty state when nothing matches”; filtered → `tests/pages.test.js` “filters by library and marks the selected option” + `tests/search-db.test.js` “library filter only shows books from that library”; paginated → `tests/pages.test.js` “links to the next page, then back to the previous page” + `tests/search-db.test.js` “page 2 shows the second page of results with pagination links”; beyond-last-page → `tests/pages.test.js` “shows a page-does-not-exist message beyond the last page” + `tests/search-db.test.js` “a page beyond the last shows the not-exists message”; zero-results-high-page → `tests/pages.test.js` “shows only the empty state for a high page with zero results”.
- [x] **3.3 Book page "Où le trouver".** Server-rendered book page: title, authors, publisher, year, language, description, cover, plus a "Où le trouver" block showing the library, section, and raw shelf code, with fallbacks — "Emplacement non renseigné" for a missing shelf code, a placeholder for a missing cover or ISBN or language, and a not-recorded note for a missing description. *Done when:* page tests cover a complete book, each missing-value fallback, and 404, and `npm run validate` passes. *Status:* local on `loop-3/book-page`; not pushed/merged.
  - Evidence (2026-12-14): `npm run validate` passes (100 passed, 24 skipped); DB tests on ravenbooks_test pass (124 passed, 0 failed, 0 skipped).
  - Done-when mapping: complete book → `tests/pages.test.js` “shows a complete book with a confirmed Où le trouver block” + `tests/book-db.test.js` “shows a normal book with its Où le trouver block”; missing shelf (UD NULL) → `tests/book-db.test.js` “shows Emplacement non renseigné for a UD book with a NULL shelf”; missing cover → `tests/book-db.test.js` “shows a text placeholder when the book has no cover”; missing language → `tests/book-db.test.js` “shows Langue non renseignée when language is NULL”; ISBN 0 hidden → `tests/book-db.test.js` “hides the ISBN when it is 0”; missing description/publisher/year → `tests/pages.test.js` “escapes a script tag in the title and shows every fallback”; 404 → `tests/pages.test.js` “returns 404 for an unknown id” + `tests/book-db.test.js` “returns 404 for an unknown book id”; invalid id 400 → `tests/pages.test.js` “returns 400 for invalid id %s” + `tests/book-db.test.js` “returns 400 for invalid book id %s”.
  - Shape mapping: `tests/book-db.test.js` “shows the Jeunesse - BD ADE 2 shelf code”, “shows the Adolescent - Périodique shelf code”, “shows the Bibliothèque de l'apprenant - C PAT shelf code”, “escapes a script tag in the seeded title”; unconfirmed library details hidden → `tests/pages.test.js` “hides unconfirmed library details and map link”; libraries table missing → `tests/pages.test.js` “falls back to the biblio code when the libraries table is missing”.
  - Owner phone check: pending.
- [x] **3.4 Rendering security.** One shared escape function used for every dynamic value rendered into HTML, security headers on page responses, and a test proving a `<script>` tag in book data is escaped in the output. *Done when:* no page template interpolates unescaped dynamic values, the script-tag test passes, and `npm run validate` passes. *Status:* local on `loop-3/rendering-security`; not pushed/merged.
  - Evidence (2026-12-14): `npm run validate` passes (112 passed, 24 skipped); DB tests on ravenbooks_test pass (136 passed, 0 failed, 0 skipped).
  - CSP decision: default-src 'none' (stricter than 'self'; pages load nothing from the site) and img-src http: https: (4,167 of 4,271 real cover URLs are http://books.google.com).
  - Done-when mapping: shared escape → `tests/escape.test.js` “escapes HTML metacharacters”; security headers → `tests/pages.test.js` “sets security headers on page and error responses” + `tests/security-headers.test.js` “sets security headers on /, /recherche?q=le, /livre/1, /api/books and /health”, “sets security headers on error pages and 404 responses”, “does not send X-Powered-By on any response”, “CSP contains frame-ancestors 'none', base-uri 'none' and form-action 'self'”, “no rendered page contains a script tag”; script tag escaped → `tests/pages.test.js` “escapes a script tag in the title and shows every fallback” + `tests/book-db.test.js` “escapes a script tag in the seeded title”; single escaper → `tests/escaper-only.test.js` “shared escapeHtml is the only HTML escaper”; 404 echo → `tests/404-echo.test.js` “404 page does not echo the requested path”.
- [ ] **3.5 Route tests on rendered HTML.** Tests that drive every Loop 3 page route (home, search results, book page) through the real router and assert status, content type, key French text, and escaped output in the HTML. *Done when:* each route has rendered-HTML tests for its success and error cases, and `npm run validate` passes.
- [ ] **3.6 Accessibility and performance.** `html lang="fr"` on every page, sufficient text contrast, full keyboard use (visible focus, logical order), alt text on cover images, a throttled-network load check, and a page-weight budget of at most 50 KB of HTML/CSS per page (uncompressed, no render-blocking external assets). *Done when:* the checks are recorded with real measurements against the budget, and `npm run validate` passes.

Deferred out of Loop 3:

- Library pages (F4): excluded from Loop 3 until libraries task B (table + API) is merged — B is merged to `main` at `630f7e6`, so schedule F4 separately after 3.6.
- Contact form (F8): excluded from Loop 3 — proposed for Loop 4, where submission belongs with server-side validation, rate limiting, and the retention policy (`SPEC.md` section 5); admins reading messages stays in Loop 6.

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
