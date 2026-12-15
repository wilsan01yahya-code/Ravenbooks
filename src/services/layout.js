import { escapeHtml } from "./escape.js";

export const PAGE_STYLE = `
:root {
  color-scheme: light dark;
  --color-bg: #f7f4ef;
  --color-surface: #fffdfa;
  --color-text: #1f2937;
  --color-muted: #5b6472;
  --color-header-bg: #16324f;
  --color-header-text: #f7f4ef;
  --color-accent: #6cb4e8;
  --color-accent-strong: #3f8fc9;
  --color-border: #d8d2c8;
  --color-focus: #1f7acb;
  --color-badge-ok-bg: #dcefe3;
  --color-badge-ok-text: #1f5f3a;
  --color-badge-warn-bg: #f6e7c8;
  --color-badge-warn-text: #7a5600;
  --color-placeholder: #d9e7f5;
  --color-muted-surface: #e9e5df;
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 0.75rem;
  --space-4: 1rem;
  --space-5: 1.5rem;
  --space-6: 2rem;
  --radius: 0.5rem;
  --text-sm: 1rem;
  --text-md: 1.125rem;
  --text-lg: 1.5rem;
  --text-xl: 2rem;
  --measure: 60rem;
}
@media (prefers-color-scheme: dark) {
  :root {
    --color-bg: #111922;
    --color-surface: #182331;
    --color-text: #edf2f7;
    --color-muted: #c3ccd8;
    --color-header-bg: #0f2238;
    --color-header-text: #f4f7fb;
    --color-accent: #8bc7f2;
    --color-accent-strong: #a9d8f7;
    --color-border: #334558;
    --color-focus: #8bc7f2;
    --color-badge-ok-bg: #1f3a2d;
    --color-badge-ok-text: #cfead9;
    --color-badge-warn-bg: #3d3218;
    --color-badge-warn-text: #f3dea8;
    --color-placeholder: #29435e;
    --color-muted-surface: #273342;
  }
}
* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  font-size: var(--text-sm);
  line-height: 1.5;
  background: var(--color-bg);
  color: var(--color-text);
}
a { color: var(--color-accent-strong); }
a:focus-visible, input:focus-visible, select:focus-visible, button:focus-visible {
  outline: 3px solid var(--color-focus);
  outline-offset: 2px;
}
.site-header {
  background: var(--color-header-bg);
  color: var(--color-header-text);
  padding-block: var(--space-3);
}
.container {
  max-inline-size: var(--measure);
  margin-inline: auto;
  padding-inline: clamp(1rem, 4vw, 2rem);
  inline-size: 100%;
}
.site-header-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2) var(--space-4);
}
.brand {
  display: inline-block;
  color: var(--color-header-text);
  text-decoration: none;
  font-size: var(--text-lg);
  font-weight: 700;
  flex: 0 0 auto;
}
.header-search {
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
  gap: var(--space-2);
  align-items: center;
  flex: 1 1 100%;
  min-inline-size: 0;
}
.header-search .field { display: flex; flex: 1 1 12rem; min-inline-size: 0; }
.header-search input { flex: 1 1 12rem; min-inline-size: 0; block-size: 2.75rem; }
.header-search button { flex: 0 0 auto; block-size: 2.75rem; }
.visually-hidden {
  position: absolute;
  inline-size: 1px;
  block-size: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
main {
  padding-block: var(--space-5);
}
h1, h2, h3 { line-height: 1.2; margin-block-start: 0; }
h1 { font-size: var(--text-xl); margin-block-end: var(--space-3); }
h2 { font-size: var(--text-lg); margin-block-end: var(--space-3); }
p { margin-block: 0 var(--space-4); }
form { display: flex; flex-direction: column; gap: var(--space-3); }
label { font-weight: 600; }
input, select, button {
  font: inherit;
  font-size: var(--text-sm);
  min-block-size: 44px;
  padding-block: var(--space-3);
  padding-inline: var(--space-3);
  border-radius: var(--radius);
  border: 1px solid var(--color-border);
}
input, select { background: var(--color-surface); color: var(--color-text); inline-size: 100%; min-inline-size: 0; }
button {
  background: var(--color-accent);
  color: #102133;
  border-color: var(--color-accent-strong);
  font-weight: 700;
  cursor: pointer;
  inline-size: fit-content;
  max-inline-size: 100%;
}
.hero { padding-block: var(--space-4); }
.hero .lead { font-size: var(--text-md); color: var(--color-muted); max-inline-size: 32rem; }
.hero form { max-inline-size: 32rem; }
.showcase { margin-block-start: var(--space-5); }
.showcase-pause-label {
  display: inline-flex;
  align-items: center;
  min-block-size: 44px;
  padding-block: var(--space-2);
  padding-inline: var(--space-3);
  margin-block-end: var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  background: var(--color-surface);
  cursor: pointer;
}
.showcase-pause:focus-visible + .showcase-pause-label {
  outline: 3px solid var(--color-focus);
  outline-offset: 2px;
}
.showcase-sets { display: grid; }
.showcase-set {
  grid-area: 1 / 1;
  list-style: none;
  margin: 0;
  padding-inline-start: 0;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-3);
}
.showcase-item { min-inline-size: 0; }
.showcase-link {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  min-block-size: 44px;
  color: var(--color-text);
  text-decoration: none;
}
.showcase-link img {
  inline-size: 120px;
  block-size: 180px;
  max-inline-size: 100%;
  object-fit: cover;
  border-radius: var(--radius);
}
.showcase-title { font-weight: 600; overflow-wrap: anywhere; }
.showcase-author { color: var(--color-muted); overflow-wrap: anywhere; }
.showcase-sets-rotating .showcase-set { animation: showcase-cycle 16s linear infinite; }
.showcase-set-b { animation-delay: -8s; }
@keyframes showcase-cycle {
  0% { opacity: 1; visibility: visible; }
  45% { opacity: 1; visibility: visible; }
  50% { opacity: 0; visibility: hidden; }
  95% { opacity: 0; visibility: hidden; }
  100% { opacity: 1; visibility: visible; }
}
.showcase:hover .showcase-set,
.showcase:focus-within .showcase-set,
.showcase-pause:checked ~ .showcase-sets .showcase-set {
  animation-play-state: paused;
}
@media (prefers-reduced-motion: reduce) {
  .showcase-sets-rotating .showcase-set { animation: none; }
  .showcase-set-a { opacity: 1; visibility: visible; }
  .showcase-set-b { display: none; }
}
.search-page-form {
  display: grid;
  gap: var(--space-3);
  margin-block-end: var(--space-4);
}
.search-page-form .field { display: flex; flex-direction: column; gap: var(--space-1); min-inline-size: 0; }
.search-page-form button { inline-size: 100%; }
.result-list {
  list-style: none;
  padding-inline-start: 0;
  margin: 0;
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-3);
}
.result-card {
  display: grid;
  grid-template-columns: 64px minmax(0, 1fr);
  gap: var(--space-3);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  padding-block: var(--space-3);
  padding-inline: var(--space-3);
  min-inline-size: 0;
}
.result-card > div { min-inline-size: 0; }
.result-card img, .cover-placeholder {
  inline-size: 64px;
  block-size: 96px;
  border-radius: var(--radius);
  object-fit: cover;
}
.cover-placeholder {
  display: grid;
  place-items: center;
  background: var(--color-placeholder);
  color: var(--color-text);
  font-size: var(--text-xl);
  font-weight: 700;
}
.result-card h2 { font-size: var(--text-md); margin-block-end: var(--space-1); overflow-wrap: anywhere; }
.result-card a { overflow-wrap: anywhere; }
.result-meta { color: var(--color-muted); margin-block-end: var(--space-2); overflow-wrap: anywhere; }
.badge, .chip {
  display: inline-block;
  border-radius: var(--radius);
  font-size: var(--text-sm);
  margin-block-end: var(--space-2);
  margin-inline-end: var(--space-2);
  padding-block: var(--space-1);
  padding-inline: var(--space-2);
}
.badge-confirmed { background: var(--color-badge-ok-bg); color: var(--color-badge-ok-text); }
.badge-unconfirmed { background: var(--color-badge-warn-bg); color: var(--color-badge-warn-text); }
.chip { background: var(--color-placeholder); color: var(--color-text); }
.chip-muted { background: var(--color-muted-surface); color: var(--color-muted); }
.empty-state, .page-not-found { color: var(--color-muted); }
.pagination {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  align-items: center;
  margin-block-start: var(--space-4);
}
.pagination a, .pagination span {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-block-size: 44px;
  min-inline-size: 44px;
  padding-block: var(--space-2);
  padding-inline: var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
}
.pagination .disabled { color: var(--color-muted); background: var(--color-muted-surface); }
.location-card, .book-details {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  margin-block-end: var(--space-4);
  padding-block: var(--space-4);
  padding-inline: var(--space-4);
  min-inline-size: 0;
}
.location-card { border-inline-start: 4px solid var(--color-accent); }
.book-details img { inline-size: 96px; block-size: 144px; object-fit: cover; }
.cover-missing { margin: 0; color: var(--color-muted); }
.book-details h2, .book-details p, .location-card p { overflow-wrap: anywhere; }
.book-details-grid { display: grid; gap: var(--space-4); align-items: start; }
.book-cover { min-inline-size: 0; }
.book-info { min-inline-size: 0; }
.site-footer {
  border-block-start: 1px solid var(--color-border);
  padding-block: var(--space-4);
  color: var(--color-muted);
}
.site-footer p { margin: 0; font-size: var(--text-sm); }
nav a { margin-inline-end: var(--space-4); }
img { max-inline-size: 100%; block-size: auto; }
@media (min-width: 40em) {
  .site-header-inner { flex-wrap: nowrap; }
  .header-search { flex: 0 1 28rem; margin-inline-start: auto; }
  .search-page-form {
    grid-template-columns: minmax(0, 1fr) minmax(10rem, 16rem) auto;
    align-items: end;
  }
  .search-page-form button { inline-size: auto; }
  .result-list { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .showcase-set { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}
@media (min-width: 64em) {
  .book-details-grid {
    grid-template-columns: auto minmax(0, 1fr);
  }
}
`;

export function layout(
  title,
  content,
  { searchValue = "", showHeaderSearch = true } = {}
) {
  const headerSearch = showHeaderSearch
    ? `<form class="header-search" method="get" action="/recherche" role="search">
      <div class="field">
        <label class="visually-hidden" for="site-q">Rechercher un livre</label>
        <input id="site-q" name="q" type="search" value="${escapeHtml(searchValue)}" placeholder="Titre, auteur ou ISBN" autocomplete="off">
      </div>
      <button type="submit">Rechercher</button>
    </form>`
    : "";

  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>${PAGE_STYLE}</style>
</head>
<body>
<header class="site-header">
  <div class="container site-header-inner">
    <a class="brand" href="/">Ravenbooks</a>
    ${headerSearch}
  </div>
</header>
<main>
  <div class="container">
${content}
  </div>
</main>
<footer class="site-footer">
  <div class="container site-footer-inner">
    <p>Les informations sur les biblioth?ques sont en cours de confirmation.</p>
  </div>
</footer>
</body>
</html>
`;
}
