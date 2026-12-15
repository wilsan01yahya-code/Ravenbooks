# SPEC.md — Ravenbooks

Defines what the project must do. Items marked **TODO** or **CONFIRM** need a human decision before the related phase starts.

## 1. Problem and users

People in Djibouti cannot easily find out whether a book exists in a local library, which library has it, or where to find it on the shelf. Ravenbooks is a searchable online catalogue that answers: *Which library has this book, and where is it?*

Users:

| User | Needs |
|---|---|
| Visitor (no account) | Search the catalogue, open a book page, see where it is held |
| Registered member | Everything a visitor can do, plus like books, keep a wishlist, and comment |
| Admin | Manage books and libraries, moderate comments, read contact messages |

## 2. Scope

### In scope (version 1)
- Search and browse the catalogue by title, author, ISBN, category, language, and library.
- A book page showing details and **where the book is held**: library name, city or district, address, shelf section, and shelf code.
- Library pages: name, address, opening hours, map link.
- Accounts: register, log in, log out.
- Likes, wishlist, and comments for logged-in members.
- Contact form.
- Admin area for managing books, libraries, comments, and messages.
- Works well on a phone with a slow connection.

### Non-goals (not in version 1)
- Borrowing, reservations, or loan status. **The database has no loan or availability data**, so the site must show "held at" and never promise "available now".
- Online payment or e-books.
- Importing live data from the libraries' own systems.
- Native mobile apps.

## 3. Data

Source: `Ravenbooks.sql` (MySQL/MariaDB dump, charset utf8mb4). Counts below were measured from the dump and are approximate.

### 3.1 Tables

| Table | Purpose | Notes |
|---|---|---|
| `Books` | Main catalogue (about 13,500 rows) | Source of truth for the site |
| `Books_IF` | Older Institut Français catalogue (about 13,100 rows) | Appears to be the legacy source of the Institut Français rows in `Books`. Do not use it for the site. **CONFIRM** it can be archived. |
| `user` | Accounts | `role` is `admin` or `user`; passwords are bcrypt hashes |
| `likes` | Member likes a book | Composite key (`user_id`, `book_id`) |
| `wishlist` | Member saves a book | Composite key (`user_id`, `book_id`) |
| `comments` | Comments on a book | `book_id` has a foreign key; `uid` does not (see 3.4) |
| `contact_messages` | Contact form submissions | Standalone |

### 3.2 Relationships

- `user` 1—N `likes` N—1 `Books`
- `user` 1—N `wishlist` N—1 `Books`
- `Books` 1—N `comments`

### 3.3 How location works today

Each `Books` row has two location fields:

- `biblio` — which library holds the book. Current values: `Institut_Francais` (about 13,100 books) and `UD` (about 420 books).
- `Localisation` — the shelf position inside that library, written as `<Section> - <classification> <author code>`, for example `Adulte - 001 MOZ` or `Fonds local - FL 916.76 PAR`.

Sections seen in the data (Institut Français): Adulte, Jeunesse, Adolescent, Manga, Fonds local, Scolaire, Comics, Fonds Anglais. The number is a Dewey-style classification and the letters are the first letters of the author's surname.

UD rows use values like `UD-Balballa`, and about 270 of the roughly 420 UD books have **no** location.

**CONFIRM** with the libraries:
- What `UD` stands for (most likely Université de Djibouti) and its full name, address, and opening hours.
- The full name, address, and opening hours of the Institut Français.
- Whether other libraries should be added.
- The meaning of every section code, and how patrons should read a shelf code.

### 3.4 Known data problems to fix or work around

1. `comments.uid` is text (`varchar`) with no foreign key to `user.id`. It must become an integer foreign key to `user.id`.
2. `Books.likes` is a stored counter that can drift from the `likes` table. Compute the count from `likes`, or keep the counter in sync inside a transaction.
3. `comments.book_id` and `wishlist.user_id` have no `ON DELETE` rule, so deleting a book or user can fail.
4. There is no `libraries` table; libraries exist only as text in `Books.biblio`. Create one and link `Books` to it (a migration needing human approval). *In progress (Loop 2 B1): `db/migrations/001_create_libraries.sql` adds `libraries` and a `Books.biblio` foreign key; approved for `ravenbooks_test`/`ravenbooks_dev` only.*
5. Many `description` values are generic publisher boilerplate, many `cover_url` values are empty, and some ISBNs are `0` or missing. Handle all of these gracefully in the UI.
6. Column naming is inconsistent between tables.
7. Existing password hashes use the `$2y$` bcrypt prefix (from PHP). The login code must be tested against them before replacing the old system.

### 3.5 Real data vs seed

`db/seed.sql` mirrors the real table structure but holds only invented data: 50 books (25 `Institut_Francais`, 25 `UD`) and 2 fake users; `Books_IF`, `likes`, `wishlist`, `comments`, and `contact_messages` are empty. The real catalogue has about 13,500 books.

Real-data facts (measured from the dump, approximate) that the seed now approximates:

- `language` holds ISO codes (`fr` 6,381; `en` 835; `de` 50; `es` 36; `ar` 12) and is `NULL` for about 6,176 books (46%). The seed previously used "Français"/"Anglais" and never `NULL`; it now uses ISO codes with some `NULL`s.
- `isbn` is missing, empty, or `0` for about 3,260 books (24%); `cover_url` is empty for about 9,250 (68%).
- Real shelf codes include: `Adulte - 001 MOZ`, `Adolescent - 001.015 NES`, `Adulte - 070.570 6 GUI`, `Jeunesse - A ABI` (most common, about 5,700), `Jeunesse - BD ADE 2`, `Fonds Anglais - E A BEA`, `Fonds local - FL D 307.7 CHI`, `BD Adulte - BD ABD`, `Adolescent - Périodique`, `Bibliothèque de l'apprenant - C PAT`, `UD-Balballa` (no ` - ` separator, 157 UD books), and `NULL` (267 UD books).
- There are at least 15 sections (also `Première Lecture`, `Fonds arabe`, `Tous publics`, `Young Adult`, `BD Jeunesse/ADO`, `BD Adulte`). Do not hard-code a section list: the section is the text before ` - `.

Seed and data hazards:

- `seed.sql` is not re-runnable: a second import duplicates the books, then fails on the unique username. Tests must start from an empty database.
- `Books.added_at` has `ON UPDATE current_timestamp()`: any `UPDATE` on a `Books` row silently overwrites it. Do not `UPDATE` `Books` rows in code or tests; fixing this needs approval.
- Real password hashes start with `$2y$10$` (from PHP); the seed users use `$2b$12$`. Noted for Loop 4; do not change now.

## 4. Functional requirements

| ID | Requirement |
|---|---|
| F1 | Search books by title, author, or ISBN, with partial matching and accent-insensitive matching (French text). |
| F2 | Filter by library, language, category, and section. Results are paginated. |
| F3 | A book page shows title, authors, publisher, year, language, cover, description, and a clear **Where to find it** block: library name, city or district, address, section, shelf code, and a map link. |
| F4 | A library page lists the library's details and links to its books. |
| F5 | Members can register, log in, and log out. |
| F6 | Members can like or unlike a book, and add or remove it from their wishlist. |
| F7 | Members can post a comment on a book; admins can delete comments. |
| F8 | Anyone can send a contact message; admins can read them. |
| F9 | Admins can add, edit, and delete books and libraries. |
| F10 | The interface is in French. English is a later addition; Arabic (right-to-left) and Somali are possible later additions. **CONFIRM** language priority. |
| F11 | The home page shows a "À découvrir" showcase of randomly chosen books that have a cover, each linking to its book page. It rotates automatically between two sets of four books, without JavaScript; it pauses on hover and keyboard focus and through a visible "Mettre en pause" control; it does not animate for visitors who prefer reduced motion. If the showcase cannot be built (database error or fewer than 4 books with a cover), the home page still renders normally without it. |

### Home showcase

The home page shows a "À découvrir" showcase of randomly chosen books that have a cover, each linking to its book page (`/livre/:id`). It rotates automatically between two sets of four books, without JavaScript; it pauses on hover and keyboard focus and through a visible "Mettre en pause" control; it does not animate for visitors who prefer reduced motion. If the showcase cannot be built (database error or fewer than 4 books with a cover), the home page still renders normally without it. Non-goals: no JavaScript, no change to the CSP, no tracking, no per-user personalisation. The acceptance criteria for this feature are criteria 10 to 15 in section 7.

## 5. Non-functional requirements

- **Performance:** search results in under 1 second on a normal connection with the full catalogue. Pages are lightweight (few images, compressed, mobile-first) because connectivity can be slow.
- **Security:** see `AGENTS.md`, "Security rules". Rate-limit login and contact endpoints. Use HTTPS in production. Validate all input on the server.
- **Privacy:** store only what is needed. Do not expose emails of other users. The contact form stores a phone number and email, so state a retention policy.
- **Accessibility:** readable on small screens, good contrast, keyboard navigable.
- **Maintainability:** every behaviour change has a test; the project runs from a clean checkout with documented commands.

## 6. Technical decisions

| Area | Decision |
|---|---|
| Runtime | Node.js, current LTS. **Verify the exact version on nodejs.org when starting and pin it in `package.json`.** |
| Web framework | Express (verify the current stable major version before installing) |
| Database | MySQL or MariaDB, matching the dump; driver `mysql2` |
| Tests | Jest and Supertest for the API |
| Lint/format | ESLint and Prettier |
| Auth | Server-side sessions or JWT with bcrypt. **TODO** decide in Loop 4. |
| Frontend | Decided (Loop 3): server-rendered pages served by Express — no separate frontend or build step, keeping pages lightweight on slow connections. |
| Hosting | **TODO** decide before Loop 6. Consider cost, uptime, and latency from Djibouti. |

Always check current versions of dependencies instead of trusting what a model remembers.

## 7. Acceptance criteria

The project is acceptable for version 1 when all of the following are true:

1. Searching "Gaules" returns *La guerre des Gaules* with its library and shelf code shown.
2. Every book page shows its library; if the shelf code is missing, the page says "Shelf location not recorded" instead of showing a blank.
3. Search over the full catalogue completes in under 1 second on the target server.
4. A visitor cannot like, wishlist, or comment; a member can; a non-admin cannot reach admin pages.
5. No API response or log contains a password hash.
6. A SQL-injection test string in search, login, and contact fields does not break or leak data.
7. All tests pass in CI on the latest commit, and a manual check on a real phone confirms the book page is usable.
8. `Ravenbooks.sql` and `.env` are not in the Git history.
9. `npm run validate` passes from a clean checkout and fails if `.env` or a database dump is tracked.
10. The home page contains a showcase of 8 distinct books, in two sets of four, each with a cover image, title and a link to /livre/:id.
11. Every showcase cover is an http(s) URL; books without a cover never appear.
12. The home page still returns 200 and shows the search form when the showcase query fails.
13. With prefers-reduced-motion the CSS has no animation.
14. The home page stays under 50 KB.
15. The showcase selection is cached in memory for 5 minutes.
