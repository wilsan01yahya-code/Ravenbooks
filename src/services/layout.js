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
.hero {
  --hero-gap: clamp(32px, 5vw, 72px);
  --hero-min-height: 480px;
  display: grid;
  grid-template-columns: 1fr;
  row-gap: 40px;
  padding-block: clamp(24px, 4vw, 48px);
  align-items: start;
}
.hero__search { grid-column: 1; grid-row: 1; min-inline-size: 0; }
.hero__showcase { grid-column: 1; grid-row: 2; min-inline-size: 0; container-type: inline-size; contain: layout; min-block-size: var(--showcase-height, auto); }
.hero h1 { font-size: clamp(1.75rem, 1.2rem + 2vw, 2.5rem); margin-block-end: var(--space-3); }
.hero .lead { font-size: var(--text-md); color: var(--color-muted); max-inline-size: 44ch; margin-block-end: var(--space-4); }
.hero-form { max-inline-size: 44rem; }
.hero-form-row { display: flex; gap: var(--space-2); align-items: stretch; flex-wrap: wrap; }
.hero-form-row input { flex: 1 1 14rem; min-inline-size: 0; font-size: 16px; min-block-size: 48px; }
.hero-form-row button { flex: 0 0 auto; min-block-size: 48px; white-space: nowrap; }
@media (max-width: 419px) {
  .hero-form-row button { flex: 1 1 100%; inline-size: 100%; }
}
@media (min-width: 600px) and (max-width: 899px) {
  .hero__search { max-inline-size: 560px; margin-inline: auto; text-align: center; }
  .hero-form { margin-inline: auto; }
  .hero-form label { text-align: start; }
  .hero .lead { margin-inline: auto; }
}
@media (max-width: 599px) {
  .hero__search { text-align: start; }
}
@media (min-width: 900px) {
  .hero {
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
    column-gap: var(--hero-gap);
    row-gap: 0;
    align-items: start;
    min-block-size: var(--hero-min-height);
  }
  .hero__showcase { grid-column: 1; grid-row: 1; }
  .hero__search { grid-column: 2; grid-row: 1; padding-block-start: clamp(24px, 6vw, 72px); }
  .hero-form-row { flex-wrap: nowrap; }
}

/* ===== Coverflow carousel (editorial, calm/warm) =====
   Tuning variables (component root .coverflow):
   --cf-max-w        stage max width (960px)
   --cf-cover-w      center cover width (clamp(180px,28vw,260px))
   --cf-gap          cover row to caption gap (32px)
   --cf-step         horizontal offset step per cover
   --cf-scale-1      immediate neighbor scale (0.86)
   --cf-scale-2      far neighbor scale (0.74)
   --cf-rotate       neighbor rotateY (22deg)
   --cf-perspective  track perspective (1400px)
   --cf-dur          transform/opacity duration (500ms)
   --cf-ease         easing (cubic-bezier(0.22,1,0.36,1))
*/
.coverflow {
  --bg: #faf9f5;
  --surface: #f0eee6;
  --text: #141413;
  --text-muted: #6b6a64;
  --border: rgba(20, 20, 19, 0.12);
  --accent: #c96442;
  --accent-hover: #b5573a;
  --dot: rgba(20, 20, 19, 0.22);
  --cf-max-w: 960px;
  --cf-cover-w: clamp(170px, 50cqw, 240px);
  --cf-gap: 24px;
  --cf-step: clamp(74px, 24cqw, 150px);
  --cf-scale-1: 0.88;
  --cf-scale-2: 0.76;
  --cf-rotate: 20deg;
  --cf-depth: 90px;
  --cf-perspective: 1400px;
  --cf-dur: 500ms;
  --cf-ease: cubic-bezier(0.22, 1, 0.36, 1);
  /* Fixed heights to prevent layout shift when sliding. */
  --cf-title-lh: 1.25em;
  --cf-title-lines: 2;
  --cf-author-h: 1.5em;
  --cf-desc-lines: 2;
  --cf-desc-lh: 1.6em;
  --cf-caption-h: calc((var(--cf-title-lh) * var(--cf-title-lines)) + 8px + var(--cf-author-h) + 8px + (var(--cf-desc-lh) * var(--cf-desc-lines)));
  --cf-stage-h: calc(var(--cf-cover-w) * 1.5 + 40px);
  --showcase-height: calc(32px + 36px + var(--cf-stage-h) + 56px + var(--cf-gap) + var(--cf-caption-h) + 24px + 44px + 32px);
  margin-block-start: 0;
  padding-block: clamp(16px, 3vw, 32px);
  padding-inline: clamp(12px, 2.5vw, 24px);
  background: var(--bg);
  color: var(--text);
  overflow-x: clip;
  border-radius: var(--radius);
  container-type: inline-size;
  min-block-size: var(--showcase-height);
  contain: layout;
}
.hero__showcase .coverflow { margin-block-start: 0; }
@media (prefers-color-scheme: dark) {
  .coverflow {
    --bg: #111922;
    --surface: #2a2927;
    --text: #faf9f5;
    --text-muted: #a8a69e;
    --border: rgba(250, 249, 245, 0.14);
    --accent: #d97757;
    --accent-hover: #e48a6c;
    --dot: rgba(250, 249, 245, 0.28);
  }
}
.coverflow-eyebrow {
  margin: 0 0 20px;
  text-align: center;
  font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
  font-size: 0.8125rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-muted);
}
.coverflow-stage {
  position: relative;
  max-inline-size: var(--cf-max-w);
  margin-inline: auto;
}
.coverflow-viewport {
  position: relative;
  overflow-x: clip;
  overflow-y: visible;
  padding-block: 28px;
  /* edge fade only; keep center fully opaque */
  -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 12%, #000 88%, transparent 100%);
  mask-image: linear-gradient(to right, transparent 0%, #000 12%, #000 88%, transparent 100%);
}
.coverflow-track {
  position: relative;
  block-size: calc(var(--cf-cover-w) * 1.5 + 40px);
  perspective: var(--cf-perspective);
  transform-style: preserve-3d;
  user-select: none;
  touch-action: pan-y;
}
.coverflow-slide {
  position: absolute;
  display: block;
  text-decoration: none;
  color: inherit;
  inset-block-start: 50%;
  inset-inline-start: 50%;
  inline-size: var(--cf-cover-w);
  aspect-ratio: 2 / 3;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
  transform-style: preserve-3d;
  transform-origin: center center;
  backface-visibility: hidden;
  transition: transform var(--cf-dur) var(--cf-ease), opacity var(--cf-dur) var(--cf-ease), filter var(--cf-dur) var(--cf-ease);
  opacity: 0;
  pointer-events: none;
}
.coverflow-slide:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 3px;
  border-radius: 6px;
}
.coverflow-cover-wrap {
  display: block;
  inline-size: 100%;
  block-size: 100%;
  border-radius: 6px;
  overflow: hidden;
  background: var(--surface);
  border: 1px solid var(--border);
  box-shadow: 0 1px 2px rgba(0,0,0,.08), 0 8px 20px -8px rgba(0,0,0,.2);
  transition: box-shadow var(--cf-dur) var(--cf-ease), transform var(--cf-dur) var(--cf-ease);
  backface-visibility: hidden;
}
.coverflow-cover {
  display: block;
  inline-size: 100%;
  block-size: 100%;
  object-fit: cover;
  backface-visibility: hidden;
}
/* Depth is driven by --d / --abs-d set from JS (real 3D Z, not z-index). */
.coverflow-slide[data-pos="0"] {
  opacity: 1;
  filter: none;
  pointer-events: auto;
  transform: translate(-50%, -50%) translateX(0) translateZ(20px) rotateY(0deg) scale(1);
}
.coverflow-slide[data-pos="0"] .coverflow-cover-wrap {
  box-shadow: 0 2px 4px rgba(0,0,0,.2), 0 18px 40px -10px rgba(0,0,0,.55);
}
.coverflow-slide[data-pos="-1"] {
  opacity: 0.85;
  pointer-events: auto;
  filter: brightness(0.8) saturate(0.85);
  transform: translate(-50%, -50%) translateX(calc(var(--cf-step) * -1)) translateZ(calc(var(--cf-depth) * -1)) rotateY(var(--cf-rotate)) scale(var(--cf-scale-1));
}
.coverflow-slide[data-pos="1"] {
  opacity: 0.85;
  pointer-events: auto;
  filter: brightness(0.8) saturate(0.85);
  transform: translate(-50%, -50%) translateX(var(--cf-step)) translateZ(calc(var(--cf-depth) * -1)) rotateY(calc(var(--cf-rotate) * -1)) scale(var(--cf-scale-1));
}
.coverflow-slide[data-pos="-2"] {
  opacity: 0.85;
  pointer-events: auto;
  filter: brightness(0.72) saturate(0.8);
  transform: translate(-50%, -50%) translateX(calc(var(--cf-step) * -2)) translateZ(calc(var(--cf-depth) * -2)) rotateY(calc(var(--cf-rotate) + 5deg)) scale(var(--cf-scale-2));
}
.coverflow-slide[data-pos="2"] {
  opacity: 0.85;
  pointer-events: auto;
  filter: brightness(0.72) saturate(0.8);
  transform: translate(-50%, -50%) translateX(calc(var(--cf-step) * 2)) translateZ(calc(var(--cf-depth) * -2)) rotateY(calc((var(--cf-rotate) + 5deg) * -1)) scale(var(--cf-scale-2));
}
.coverflow-slide[data-pos="hidden"] {
  opacity: 0;
  pointer-events: none;
  transform: translate(-50%, -50%) translateX(0) translateZ(calc(var(--cf-depth) * -3)) scale(0.7);
}
.coverflow-slide[data-pos="-1"]:hover,
.coverflow-slide[data-pos="1"]:hover,
.coverflow-slide[data-pos="-2"]:hover,
.coverflow-slide[data-pos="2"]:hover {
  opacity: 0.95;
  filter: brightness(0.9) saturate(0.92);
}
.coverflow-slide[data-pos="-1"]:hover .coverflow-cover-wrap,
.coverflow-slide[data-pos="1"]:hover .coverflow-cover-wrap,
.coverflow-slide[data-pos="-2"]:hover .coverflow-cover-wrap,
.coverflow-slide[data-pos="2"]:hover .coverflow-cover-wrap {
  transform: translateY(-4px);
}
.coverflow-caption {
  max-inline-size: 52ch;
  margin-inline: auto;
  margin-block-start: var(--cf-gap);
  text-align: center;
  block-size: var(--cf-caption-h);
  min-block-size: var(--cf-caption-h);
  overflow: hidden;
  transition: opacity 300ms ease, transform 300ms ease;
}
.coverflow-caption.is-changing {
  opacity: 0;
  transform: translateY(6px);
  transition: opacity 200ms ease, transform 200ms ease;
}
.coverflow-title-link { color: inherit; text-decoration: none; }
.coverflow-title-link:hover .coverflow-title { color: var(--accent); }
.coverflow-title-link:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; border-radius: 4px; }
.coverflow-title {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  font-family: ui-serif, Georgia, "Times New Roman", serif;
  font-weight: 500;
  font-size: clamp(1.125rem, 0.95rem + 0.8vw, 1.5rem);
  line-height: 1.25;
  min-block-size: calc(var(--cf-title-lh) * var(--cf-title-lines));
  text-wrap: balance;
  color: var(--text);
  transition: color 200ms ease;
}
.coverflow-author {
  margin: 8px 0 0;
  font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
  font-size: 0.9375rem;
  line-height: 1.5;
  block-size: var(--cf-author-h);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: var(--text-muted);
}
.coverflow-desc {
  margin: 8px 0 0;
  font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
  font-size: 0.9375rem;
  line-height: 1.6;
  min-block-size: calc(var(--cf-desc-lh) * var(--cf-desc-lines));
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  color: var(--text-muted);
}
.coverflow-arrow {
  position: absolute;
  inset-block-start: calc((var(--cf-cover-w) * 1.5) / 2 + 12px);
  translate: 0 -50%;
  z-index: 10;
  inline-size: 44px;
  block-size: 44px;
  min-inline-size: 44px;
  min-block-size: 44px;
  padding: 0;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: border-color 200ms ease, color 200ms ease, background-color 200ms ease, transform 200ms ease;
}
.coverflow-arrow:hover { border-color: var(--accent); color: var(--accent); transform: translateY(-1px); }
.coverflow-arrow:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
.coverflow-arrow-prev { inset-inline-start: 0; }
.coverflow-arrow-next { inset-inline-end: 0; }
.coverflow-dots { display: flex; justify-content: center; align-items: center; gap: 6px; margin-block-start: 24px; }
.coverflow-dot {
  inline-size: 44px;
  block-size: 44px;
  min-inline-size: 44px;
  min-block-size: 44px;
  padding: 0;
  margin: 0;
  border: 0;
  background: transparent;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
.coverflow-dot-inner {
  display: block;
  inline-size: 8px;
  block-size: 8px;
  border-radius: 999px;
  background: var(--dot);
  transition: inline-size 250ms ease, background-color 250ms ease;
}
.coverflow-dot:hover .coverflow-dot-inner { background: var(--text-muted); }
.coverflow-dot.is-active .coverflow-dot-inner,
.coverflow-dot[aria-current="true"] .coverflow-dot-inner { inline-size: 24px; background: var(--accent); }
.coverflow-dot:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; border-radius: 999px; }
.coverflow-sr {
  position: absolute !important;
  inline-size: 1px;
  block-size: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(1px, 1px, 1px, 1px);
  white-space: nowrap;
  border: 0;
}
@container (max-width: 479px) {
  .coverflow { --cf-cover-w: clamp(150px, 52cqw, 200px); --cf-step: clamp(58px, 20cqw, 92px); }
  .coverflow-viewport { margin-inline: 24px; -webkit-mask-image: linear-gradient(to right, transparent, #000 4%, #000 96%, transparent); mask-image: linear-gradient(to right, transparent, #000 4%, #000 96%, transparent); }
  .coverflow-slide[data-pos="-2"], .coverflow-slide[data-pos="2"] { opacity: 0; pointer-events: none; }
  .coverflow-arrow { background: color-mix(in srgb, var(--surface) 88%, transparent); backdrop-filter: blur(4px); }
  .coverflow-desc { font-size: 0.875rem; }
}
@container (min-width: 480px) {
  .coverflow { --cf-cover-w: clamp(160px, 36cqw, 230px); --cf-step: clamp(72px, 18cqw, 132px); }
  .coverflow-viewport { margin-inline: 40px; }
}
@media (prefers-reduced-motion: reduce) {
  .coverflow-slide, .coverflow-cover-wrap, .coverflow-caption, .coverflow-dot-inner, .coverflow-arrow { transition: opacity 200ms ease !important; }
  .coverflow-slide[data-pos="0"] { transform: translate(-50%, -50%) scale(1) !important; opacity: 1 !important; filter: none !important; }
  .coverflow-slide[data-pos="-1"],
  .coverflow-slide[data-pos="1"],
  .coverflow-slide[data-pos="-2"],
  .coverflow-slide[data-pos="2"] { filter: none; }
  .coverflow-slide[data-pos="-1"] { transform: translate(-50%, -50%) translateX(-18%) scale(0.92) !important; }
  .coverflow-slide[data-pos="1"] { transform: translate(-50%, -50%) translateX(18%) scale(0.92) !important; }
  .coverflow-slide[data-pos="-2"] { transform: translate(-50%, -50%) translateX(-32%) scale(0.86) !important; }
  .coverflow-slide[data-pos="2"] { transform: translate(-50%, -50%) translateX(32%) scale(0.86) !important; }
  .coverflow-caption.is-changing { transform: none; }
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
  .showcase-viewport { max-inline-size: 34rem; }
  .showcase-set > .showcase-item:nth-child(1) .showcase-cover,
  .showcase-set > .showcase-item:nth-child(4) .showcase-cover {
    inline-size: 6rem;
    block-size: 9rem;
  }
  .showcase-set > .showcase-item:nth-child(2) .showcase-cover,
  .showcase-set > .showcase-item:nth-child(3) .showcase-cover {
    inline-size: 9rem;
    block-size: 13.5rem;
  }
}
@media (min-width: 64em) {
  .book-details-grid {
    grid-template-columns: auto minmax(0, 1fr);
  }
  .showcase-viewport { max-inline-size: 46rem; }
  .showcase-set > .showcase-item:nth-child(1) .showcase-cover,
  .showcase-set > .showcase-item:nth-child(4) .showcase-cover {
    inline-size: 7rem;
    block-size: 10.5rem;
  }
  .showcase-set > .showcase-item:nth-child(2) .showcase-cover,
  .showcase-set > .showcase-item:nth-child(3) .showcase-cover {
    inline-size: 11rem;
    block-size: 16.5rem;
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
