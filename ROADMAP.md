# ROADMAP.md — Ravenbooks

The project follows the **spiral model**. Each loop below passes through four steps. The riskiest work is placed in early loops.

## How to run a loop

| Spiral step | What to do in this project | Where it is written |
|---|---|---|
| 1. Objectives | Read the loop goal and its exit criteria. Turn them into small tasks. | This file, `TASKS.md` |
| 2. Risk analysis | Read the loop's risks. Build the smallest prototype or test of the riskiest item first. | "Risks" in each loop |
| 3. Develop and test | One task at a time: agent implements, local checks, pull request, CI, independent review. | `AGENTS.md` |
| 4. Review and plan | Verify manually, merge, update `SPEC.md`, `CHANGELOG.md`, and `AGENTS.md` rules. Decide: continue, change the plan, or stop. | Retrospective line at the end of each loop |

A loop is finished only when **every** exit criterion is true. Do not start the next loop early.

---

## Loop 0 — Foundations

**Goal:** a safe, testable project skeleton with a working local database.

**Depends on:** nothing.

**Tasks (summary):** Git repo and `.gitignore`; Node project; ESLint/Prettier; Jest/Supertest; `.env.example`; sanitised `db/seed.sql`; `GET /health`; a single `npm run validate` gate that includes a private-file check; CI on Linux and Windows; the real commands in `AGENTS.md`.

**Risks:**
- Real data or secrets committed by accident. *Mitigation:* `.gitignore` first; check `git status` before the first commit; seed file contains no real users.
- Local database differs from the dump. *Mitigation:* a script that imports the seed into a local MySQL/MariaDB.

**Exit criteria:**
- `npm run validate` passes locally and in CI, and fails if `.env` or a database dump is tracked by Git.
- `GET /health` returns 200 and confirms the database connection.
- A new machine can run the project from the README commands.
- `Ravenbooks.sql` and `.env` are confirmed absent from Git.

---

## Loop 1 — Read-only catalogue API

**Goal:** search and read the catalogue through JSON endpoints.

**Depends on:** Loop 0.

**Delivers:** `GET /api/books` (search, filters, pagination), `GET /api/books/:id`.

**Risks:**
- **Search is slow** on about 13,500 rows with `LIKE '%x%'`. *Mitigation:* measure first; add indexes or a FULLTEXT index (needs approval); test with the full dataset.
- SQL injection. *Mitigation:* parameterised queries only; add an injection test.
- French accents break matching. *Mitigation:* use an accent-insensitive collation or normalisation; test "Cesar" vs "César".

**Exit criteria:** acceptance criteria 1 and 3 in `SPEC.md` pass at API level; pagination limits enforced; tests cover empty results, bad input, and accents.

---

## Loop 2 — Libraries and book location

**Goal:** show *where* a book is held. This is the core value of the project.

**Depends on:** Loop 1 and the CONFIRM items in `SPEC.md` section 3.3.

**Delivers:** a `libraries` table (migration), `Books` linked to a library, `GET /api/libraries`, `GET /api/libraries/:id`, a location object in book responses, and a parser for shelf codes (section, classification, author code).

**Risks:**
- **Library details are unknown** (address, hours, full names). *Mitigation:* get them from the libraries before building; use clearly marked placeholders until then.
- Shelf codes are inconsistent and many UD books have none. *Mitigation:* parse defensively, keep the raw string, and show "Shelf location not recorded" when missing.
- Migration damages data. *Mitigation:* back up first, run on a copy, human approves the migration.

**Exit criteria:** every book response includes its library; acceptance criterion 2 passes; parser tests cover at least 10 real shelf-code examples from the data, including missing and odd values.

---

## Loop 3 — Public website

**Goal:** a usable French-language site for visitors on phones with slow connections.

**Depends on:** Loop 2.

**Delivers:** home and search page, results list, book page with the "Où le trouver" block. Library pages (F4) are excluded from Loop 3 until the libraries task B is merged.

**Status:** finished — 3.4 rendering security merged; design brief and foundation in progress; see `TASKS.md` for the task list and `docs/design-brief.md` for the design.

**Risks:**
- Slow pages on poor connections. *Mitigation:* small pages, inline CSS, test with throttled network.
- Missing or broken cover images. *Mitigation:* default placeholder.
- Frontend technology choice is undecided. *Mitigation:* decide at the start of the loop and record it in `SPEC.md`.

**Exit criteria:** page weight under 50 KB HTML/CSS; throttled-network load check; accessibility (contrast, tap targets, focus, alt text); all rendered-HTML route tests pass.

---

## Loop 4 — Accounts and security

**Goal:** members can register and log in safely.

**Depends on:** Loop 3.

**Delivers:** register, login, logout, roles, protected routes, rate limiting.

**Risks:**
- **Password and session mistakes.** *Mitigation:* bcrypt, secure cookies, no hashes in responses, tests for every protected route.
- Old `$2y$` hashes do not verify. *Mitigation:* write a test against a known sample hash first.
- Brute-force login attempts. *Mitigation:* rate limit and lockout.

**Exit criteria:** acceptance criteria 4 and 5 pass; injection and unauthorised-access tests pass; a human reviews the authentication code.

---

## Loop 5 — Likes, wishlist, comments

**Goal:** member features, with the data problems fixed.

**Depends on:** Loop 4.

**Delivers:** like/unlike, wishlist, comments, admin comment deletion; migration making `comments.uid` an integer foreign key to `user.id`; consistent like counts.

**Risks:**
- Migration of `comments.uid` fails on existing text values. *Mitigation:* inspect the data, back up, run on a copy.
- Like counter drifts. *Mitigation:* derive counts from the `likes` table or update in a transaction.
- Abusive or script-injected comments. *Mitigation:* escape output, length limits, admin moderation.

**Exit criteria:** features covered by tests; deleting a book or user behaves as designed; no XSS in comment rendering.

---

## Loop 6 — Admin area and deployment

**Goal:** the libraries can maintain the data, and the site is live.

**Depends on:** Loop 5.

**Delivers:** admin screens for books, libraries, comments, and contact messages; production configuration; HTTPS; backups; monitoring.

**Risks:**
- **Hosting cost and reliability from Djibouti.** *Mitigation:* compare options and test latency before committing.
- Data loss. *Mitigation:* automated backups and a tested restore.
- Admin account compromise. *Mitigation:* strong passwords, rate limits, audit log.

**Exit criteria:** all acceptance criteria in `SPEC.md` section 7 pass on the production site; a backup has been restored successfully at least once.

---

## Retrospective log

After each loop, add one line: what went well, what went wrong, what rule was added to `AGENTS.md`.

| Loop | Retrospective |
|---|---|
| 0 | Foundations are on `main`: seed import and live `/health` are verified, and `npm run validate` is green on Linux and Windows for push runs. `Ravenbooks.sql` was removed from `origin/main`; the old blob may remain reachable by SHA. The pull-request CI run and a clean-machine install are still unverified. |
| 1 | Implemented and pushed on `loop-1/catalogue-api`: list/detail endpoints, parameterised filters, accent-insensitive search, and pagination verified against the full 13,528-row catalogue (search under 1 s). Merge to `main` and the pull-request CI run remain pending. |
| 2 | |
| 3 | Design brief written; rendering-security PR merged; task list restructured; next loop: 3.5–3.7 audit and foundation. |
| 4 | |
| 5 | |
| 6 | |
