# Changelog

All notable user-visible changes to Ravenbooks are recorded here. Add an entry in the same pull request as the change.

Format: [Keep a Changelog](https://keepachangelog.com). Sections per release: Added, Changed, Fixed, Removed, Security.

## [Unreleased]

### Added
- Project documentation for the AI-assisted workflow: `AGENTS.md`, `SPEC.md`, `ROADMAP.md`, `TASKS.md`.
- Added the Loop 0 Node.js foundation, health endpoint, seed data, validation gate, and Linux/Windows CI workflow.
- Read-only catalogue API: paginated `GET /api/books` with `q`, `library`, `language`, `category`, and `section` filters, plus `GET /api/books/:id`.
- Libraries API: paginated `GET /api/libraries` and `GET /api/libraries/:id`, backed by a new `libraries` table linked to `Books.biblio` by foreign key (migration `001_create_libraries`, run with `npm run migrate`).
- Public home page (`GET /`) in French with a search form, served as a lightweight server-rendered page (Loop 3 frontend decision recorded in `SPEC.md` section 6).
- Search results page (`GET /recherche`) with accent-insensitive search, library filter, pagination, and a clear empty state.
- Book page (`GET /livre/:id`) with a “Où le trouver” block (library, section, shelf code, “Emplacement non renseigné” fallback) and graceful fallbacks for missing cover, ISBN, language, and description; search result titles now link to it.
- Security headers on every response (Content-Security-Policy, X-Frame-Options, X-Content-Type-Options, Referrer-Policy; no X-Powered-By), with all dynamic HTML output escaped through one shared function; unmatched routes now get a static “Page introuvable” HTML 404 page.
- Home page “À découvrir” showcase: eight randomly chosen books with a usable cover, shown as a 3D-style coverflow carousel (vanilla JS, self-contained) with prev/next arrows, dots, keyboard, drag/swipe, wrap-around, and reduced-motion support; each book links to `/livre/:id`. CSP updated to allow the inline carousel script. The home page renders unchanged when the showcase cannot be built. Note: this replaces the previous no-JS showcase; SPEC.md F11/AGENTS “no JavaScript” constraint needs a human decision to update.
- Home hero restructured: search (right) and showcase (left) share one row on desktop (>=900px); stacked on mobile with search first. Carousel uses container queries to adapt to the narrower hero column.

### Changed
- Search results now use accessible book cards with cover thumbnails or letter placeholders, library badges, shelf-code chips, and full-size pagination controls; the book page leads with an “Où le trouver” card and keeps book details below.
- Redesigned the home page with a shared server-rendered layout: design tokens in one inline `<style>` block, navy header with site-wide search, footer confirmation note, light/dark modes, and logical CSS properties. The same layout now wraps error and 404 pages.
- Made the site responsive: one shared container and search bar, compact header, stacked-to-two-column result cards, and a book page that becomes two columns on desktop while keeping “Où le trouver” first in the HTML.
- Fixed the duplicated book page content and oversized header search control: each book page now has one title, one “Où le trouver” card and one cover, and the header form stays in a single row with 2.75rem controls.
- Book API responses now include a parsed `location` object (library, section, classification, author code, raw shelf code) and a clear "Emplacement non renseigné" label when no shelf location is recorded.
- `db/seed.sql` now mirrors the production dump's table structure (column names, keys, constraints, collation) while keeping 50 fictional books and two fake accounts.
