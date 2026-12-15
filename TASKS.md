# TASKS.md — Ravenbooks

Current loop: **Loop 3 — Public website** (see `ROADMAP.md`).

Give the agent **one task at a time**. Each task is one branch and one pull request. Tick the box only after the checks pass and the pull request is merged.

> Loop 3 is current: 3.1–3.4, 3.6a and 3.6b are merged; 3.5 and 3.7 remain open. Branch protection on `main` is still unverified.

## Loop 1 tasks

- [x] **1.1 Catalogue service.** `src/services/books.js` with parameterised search (`q`), filters (`library`, `language`, `category`, `section`), pagination, and field mapping. *Done when:* unit tests cover clause building, LIKE escaping, and page offsets.
- [x] **1.2 List endpoint.** `GET /api/books` with default page 1, default limit 20, maximum 100, and a `pagination` block. *Done when:* API tests cover normal, filtered, empty, and invalid input.
- [x] **1.3 Detail endpoint.** `GET /api/books/:id` with 404 for a missing book and 400 for an invalid id. *Done when:* API tests cover found, missing, and invalid ids.
- [x] **1.4 Verify against the full catalogue.** Accent-insensitive search, SQL injection, pagination, and search time on the local dump. *Done when:* the opt-in database suite passes against the full catalogue.
- [x] **1.5 Documentation.** README API section, CHANGELOG entry, and this task list. *Done when:* the documented parameters and responses match the code.

## Loop 2 tasks

- [x] **2.A Shelf-code parser and location object (no schema).** Add `src/services/location.js` to parse shelf codes defensively (keep raw value), and include a `location` object in every book API response. Missing shelf code returns a clear "Emplacement non renseigné" label. *Done when:* parser tests cover >=10 real examples (including missing/odd values), API tests cover missing location, and `npm run validate` passes. *Status:* merged to `main` at `fbded7a` via PR #2.
- [x] **2.B Libraries table and API (migration + `GET /api/libraries`).** Paginated `GET /api/libraries` and `GET /api/libraries/:id`, backed by a `libraries` table linked to `Books.biblio` by foreign key (migration `001_create_libraries`). *Done when:* `npm run validate` passes and the migration runs with `npm run migrate`. *Status:* commits `c6024ba`, `c5239d6`, `6d7e54a`, `630f7e6` reached `main` without a pull request.

## Loop 3 tasks

- [ ] **3.5 Route tests audit.** List what already exists from 3.2 to 3.4 (home page, search results, book page with escaper/404/security headers; see committed test files `tests/pages.test.js`, `tests/search-db.test.js`, `tests/book-db.test.js`, `tests/404-echo.test.js`, `tests/escape.test.js`, `tests/escaper-only.test.js`, `tests/security-headers.test.js`). Add only the rendered-HTML route tests that are missing: home page and search results and book page each with success and error cases through the real router, asserting status, content type, key French text, and escaped output in the HTML. *Done when:* every Loop 3 page route has a rendered-HTML test, and `npm run validate` passes.
- [x] **3.6a design foundation.** Tokens (CSS variables for colour and spacing), shared layout with inline `<style>`, header with site name and search box, footer with confirmation note. *Done when:* `docs/design-brief.md` is written, layout and components are scaffolding in `src/`, and `npm run validate` passes. *Status:* merged via PR #8 (71e3f1b); PR CI green on Linux and Windows.
  - Evidence (2026-12-14): `npm run validate` passes (118 passed, 24 skipped); DB tests on ravenbooks_test pass (142 passed, 0 failed, 0 skipped). Page weights: `/` 5105 bytes, 404 4725 bytes, error 4641 bytes.
  - Done-when mapping: inline shared layout, tokens, header, footer, French home headline/search/explanation, light/dark modes, logical CSS → `tests/design-foundation.test.js` “home, 404 and error pages include lang fr, viewport meta and no script”, “home, 404 and error pages stay under 50 KB”, “layout CSS uses only logical properties”; home page remains lightweight with search form → `tests/pages.test.js` “returns a lightweight French home page with a search form”; book-details ISBN assertions scoped and proven → `tests/pages.test.js` “book details show the ISBN when the book has one”, “escapes a script tag in the title and shows every fallback”.
- [x] **3.6b result cards, pagination and the book page design.** Result card (cover thumbnail or colour placeholder, title first letter, title, authors, library badge, shelf-code chip), pagination controls, empty state, book page with prominent "Où le trouver" card first then details. *Done when:* components match the design brief, no new dependency, and `npm run validate` passes. *Status:* merged via PR #9 (6395c6a); PR CI green on Linux and Windows (run 49346222573). Visual check at 375 px light/dark not done; tracked in 3.7.
  - Evidence: `npm run validate` passes (125 passed, 24 skipped); DB tests on ravenbooks_test pass (149 passed, 0 failed, 0 skipped). Page weights: `/` 7659 bytes, 404 7279 bytes, error 7195 bytes, 20-card results 15642 bytes.
  - Done-when mapping: result-card list styling and 20-card budget → `tests/design-pages.test.js` “a results page of 20 cards stays under 50 KB”; cover thumbnail placeholder for missing/rejected URLs → “a book without a cover shows the placeholder”; shelf-code chip and muted fallback → “result cards show a shelf chip and the muted fallback”; current page, disabled states and links → “pagination shows the current page and disabled states”; book-page order → “the Où le trouver card comes before the details in the HTML”; confirmed/unconfirmed badges → “confirmed and unconfirmed library badges use different classes”; logical CSS → “CSS has no physical margin or padding properties”; existing results pagination/book cover assertions preserved → `tests/pages.test.js` “links to the next page, then back to the previous page”, “shows a complete book with a confirmed Où le trouver block”.
- [x] **3.6c Responsive layout.** Mobile-first shared layout for phones, tablets and desktop with 40em/64em breakpoints, one container and search bar, compact header, two-column result cards, and a book page whose “Où le trouver” card stays first in the HTML. *Done when:* the new responsive tests pass, `npm run validate` passes, and the owner visually checks the result. *Status:* Owner visual check: pending.
  - Evidence: `npm run validate` passes (136 passed, 26 skipped); DB tests on ravenbooks_test pass (162 passed, 0 failed, 0 skipped). Page weights: `/` 9045 bytes, 404 9034 bytes, error 8950 bytes, book 9560 bytes, 20-card results 15845 bytes.
  - Evidence (visual defects A and B): `tests/book-structure.test.js` “unit: /livre/1 renders book content exactly once”, “unit: /livre/5 renders book content exactly once”, “unit: a missing cover renders exactly one placeholder, never an image”, “db: /livre/1 renders book content exactly once”, “db: /livre/5 renders book content exactly once”, “header search form is horizontal with 2.75rem controls”; these tests cannot prove how the page looks. Owner visual check: pending.
  - Done-when mapping: viewport meta on every page type ? `tests/responsive-design.test.js` ?viewport meta is present on every page type?; breakpoint rules ? ?stylesheet contains 40em and 64em media queries?; one search bar per page ? ?all page types have exactly one q input? and ?header search is absent on home and results, present on book and 404?; logical CSS ? ?stylesheet uses no physical margin or padding properties?; result cards ? ?result cards default to one column?; page weight ? ?every page type stays under 50 KB including 20 result cards?. Owner visual check: pending.
- [ ] **3.7 accessibility and performance pass.** Page weight under 50 KB HTML/CSS (uncompressed), throttled-network load check, contrast check, `html lang="fr"` on every page, visible focus outlines, 44 px minimum tap targets, 16 px minimum text, alt text on covers. *Done when:* real measurements are recorded using real data (`ravenbooks_test` or the full dump), not a stubbed DB; a 375 px light/dark visual check is completed; and `npm run validate` passes.
- [ ] **3.8 Home showcase.** The home page shows a "À découvrir" showcase of randomly chosen books that have a cover, each linking to its book page. It rotates automatically between two sets of four books, without JavaScript; it pauses on hover and keyboard focus and through a visible "Mettre en pause" control; it does not animate for visitors who prefer reduced motion; if the showcase cannot be built, the home page still renders normally without it. *Done when:* the service, cache, markup and CSS, and tests are in place, and the review is done. Sub-steps: service; cache; markup and CSS; tests; review.
  - Evidence: `npm run validate` passes (146 passed, 26 skipped); DB tests on ravenbooks_test pass (172 passed, 0 failed, 0 skipped). Query timing on ravenbooks_dev: `ORDER BY RAND()` took 163.13 ms cold (24–70 ms warm), so the service uses a random-start id scan with wraparound instead (0.96–2.74 ms). Page weight: `/` 14986 bytes with the showcase.
  - Done-when mapping (SPEC.md F11, criteria 10 to 15): 8 distinct books in two sets of 4 with `/livre/:id` links → `tests/home-showcase.test.js` “shows 8 distinct books in two sets of 4 with book links”; http(s) covers only → “books without a cover or with a non-http(s) cover never appear”; 200 with search form when the query throws, logged once → “home page returns 200 with the search form when the showcase query throws and logs once”; reduced-motion rule and pause rules → “stylesheet contains the reduced-motion rule and the pause rules”; under 50 KB → “home page stays under 50 KB”; 5-minute cache → “showcase cache is reused within 5 minutes and refreshed after”. Also: “fewer than 4 usable books means no showcase section”, “4 to 7 books shows one set only and no rotation”, “a script tag in a showcase title is escaped”, “home page has no script tag and exactly one q input”. Owner visual check: pending. The tests cannot prove how the animation looks.

Deferred out of Loop 3:

- Library pages (F4): excluded from Loop 3 until libraries task B (table + API) is merged — B is merged to `main` at `630f7e6`, so schedule F4 separately after 3.6.
- Contact form (F8): excluded from Loop 3 — proposed for Loop 4, where submission belongs with server-side validation, rate limiting, and the retention policy (`SPEC.md` section 5); admins reading messages stays in Loop 6.

## Loop 1 review checklist

- [x] Acceptance criteria 1 and 3 in `SPEC.md` pass at API level.
- [x] Pagination defaults and maximum are enforced.
- [x] Tests cover empty results, bad input, accents, injection, and full-catalogue timing.
- [x] Independent review completed; the offset-overflow finding was fixed and re-checked.
- [x] `npm run validate` passes.
- [x] Merge to `main` via pull request and confirm the PR CI run: merged via PR #1; PR CI green on Linux and Windows (run 49243775013).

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
- [x] **0.12 Add CI.** A GitHub Actions workflow that runs `npm run validate` on every pull request and push to `main`, on both Linux and Windows, with minimal job permissions. *Done when:* a pull request shows green checks. *Status:* green on push (run 49241461292) and on pull_request for PR #8 (run 49339796923), Linux and Windows.

## Completion rule

Tick a task only after its "Done when" condition and `npm run validate` pass. Settings outside the code (GitHub rules, hosting, changes to a real database) stay unticked until verified on the live system.

## Open items

- [ ] Branch protection on main (require PR and both validate checks). GitHub setting; tick only after verified in GitHub settings.

## Loop 0 review checklist (still open)

- [ ] All exit criteria in `ROADMAP.md` Loop 0 are true.
- [ ] `npm run validate` passes on the latest commit, locally and in CI.
- [ ] `git log` contains no secrets and no database dump.
- [ ] Retrospective line added to `ROADMAP.md`.
- [ ] `CHANGELOG.md` updated.
