import {
  buildBooksFilter,
  findBookById,
  listBooks
} from "../services/books.js";
import { findLibraryByCode, listLibraries } from "../services/libraries.js";
import { buildBookLocation } from "../services/location.js";
import { escapeHtml } from "../services/escape.js";
import { httpUrl } from "../services/httpUrl.js";
import { layout } from "../services/layout.js";
import { getShowcaseBooks } from "../services/showcase.js";

const RESULTS_PER_PAGE = 20;
let librariesMissingWarned = false;

function sendHtml(response, status, html) {
  return response.status(status).type("html").send(html);
}

function searchForm({ query, library, libraries = [] }) {
  const options = [
    `<option value=""${library ? "" : " selected"}>Toutes les bibliothèques</option>`,
    ...libraries.map(
      (entry) =>
        `<option value="${escapeHtml(entry.code)}"${entry.code === library ? " selected" : ""}>${escapeHtml(entry.name ?? entry.code)}</option>`
    )
  ].join("");

  return `<form class="search-page-form" method="get" action="/recherche" role="search">
<div class="field">
<label for="q">Rechercher un livre</label>
<input id="q" name="q" type="search" value="${escapeHtml(query)}" placeholder="Titre, auteur ou ISBN" autocomplete="off">
</div>
<div class="field">
<label for="library">Bibliothèque</label>
<select id="library" name="library">
${options}
</select>
</div>
<button type="submit">Rechercher</button>
</form>`;
}

function homeSearchBlock(query) {
  return `<div class="hero__search">
  <h1>Trouver un livre à Djibouti</h1>
  <p class="lead">Recherchez un titre, un auteur ou un ISBN pour savoir quelle bibliothèque a le livre et où il se trouve sur l'étagère.</p>
  <form class="hero-form" method="get" action="/recherche" role="search">
    <label for="q">Rechercher un livre</label>
    <div class="hero-form-row">
      <input id="q" name="q" type="search" value="${escapeHtml(query)}" placeholder="Titre, auteur ou ISBN" autocomplete="off">
      <button type="submit">Rechercher</button>
    </div>
  </form>
</div>`;
}

function firstAuthor(authors) {
  if (typeof authors !== "string") {
    return "";
  }
  return authors.split(/[,;]/)[0]?.trim() ?? "";
}

function initialPos(index, total) {
  if (index === 0) return "0";
  if (index === 1) return "1";
  if (index === 2) return "2";
  if (index === total - 1) return "-1";
  if (index === total - 2) return "-2";
  return "hidden";
}

function showcaseSlide(book, index, total) {
  const author = firstAuthor(book.authors);
  const pos = initialPos(index, total);
  const active = index === 0 ? " is-active" : "";
  const loading = index <= 2 || index >= total - 2 ? "eager" : "lazy";
  const alt = author
    ? `Couverture de ${escapeHtml(book.title)} par ${escapeHtml(author)}`
    : `Couverture de ${escapeHtml(book.title)}`;
  return `<a class="coverflow-slide${active}" data-index="${index}" data-pos="${pos}" href="/livre/${escapeHtml(book.id)}" aria-label="Voir ${alt}" aria-hidden="${index === 0 ? "false" : "true"}">
  <span class="coverflow-cover-wrap">
    <img class="coverflow-cover" src="${escapeHtml(book.cover_url)}" alt="${alt}" width="400" height="600" loading="${loading}" decoding="async" referrerpolicy="no-referrer">
  </span>
</a>`;
}

function showcaseSection(books) {
  if (!Array.isArray(books) || books.length < 4) {
    return "";
  }
  const total = books.length;
  const slides = books
    .map((book, index) => showcaseSlide(book, index, total))
    .join("");
  const dots = books
    .map(
      (_, index) =>
        `<button class="coverflow-dot${index === 0 ? " is-active" : ""}" type="button" aria-label="Aller au livre ${index + 1}"${index === 0 ? ' aria-current="true"' : ""}><span class="coverflow-dot-inner"></span></button>`
    )
    .join("");
  const first = books[0];
  const firstAuthorName = firstAuthor(first.authors);
  const firstDesc =
    typeof first.description === "string" ? first.description : "";
  const data = JSON.stringify(
    books.map((b) => ({
      id: b.id,
      title: b.title ?? "",
      author: firstAuthor(b.authors),
      description: typeof b.description === "string" ? b.description : ""
    }))
  ).replace(/</g, "\\u003c");
  return `<section class="coverflow" role="region" aria-roledescription="carousel" aria-label="À découvrir" data-coverflow>
  <p class="coverflow-eyebrow">À découvrir</p>
  <div class="coverflow-stage">
    <button class="coverflow-arrow coverflow-arrow-prev" type="button" aria-label="Livre précédent">
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"></polyline></svg>
    </button>
    <div class="coverflow-viewport">
      <div class="coverflow-track">${slides}</div>
    </div>
    <button class="coverflow-arrow coverflow-arrow-next" type="button" aria-label="Livre suivant">
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 6 15 12 9 18"></polyline></svg>
    </button>
  </div>
  <div class="coverflow-caption" aria-live="off">
    <a class="coverflow-title-link" id="coverflow-title-link" href="/livre/${escapeHtml(first.id)}">
      <span class="coverflow-title" id="coverflow-title">${escapeHtml(first.title ?? "")}</span>
    </a>
    <p class="coverflow-author" id="coverflow-author">${escapeHtml(firstAuthorName)}</p>
    <p class="coverflow-desc" id="coverflow-desc">${escapeHtml(firstDesc)}</p>
  </div>
  <div class="coverflow-dots" aria-label="Choisir un livre">${dots}</div>
  <p id="coverflow-live" class="coverflow-sr" aria-live="polite" aria-atomic="true"></p>
  <script type="application/json" id="coverflow-data">${data}</script>
  <script>
(function(){
  var root=document.querySelector('[data-coverflow]');
  if(!root) return;
  var dataEl=document.getElementById('coverflow-data');
  var items=[];
  try{ items=JSON.parse(dataEl?dataEl.textContent:'[]'); }catch(e){ items=[]; }
  var slides=[].slice.call(root.querySelectorAll('.coverflow-slide'));
  var dots=[].slice.call(root.querySelectorAll('.coverflow-dot'));
  var prev=root.querySelector('.coverflow-arrow-prev');
  var next=root.querySelector('.coverflow-arrow-next');
  var live=document.getElementById('coverflow-live');
  var titleLink=document.getElementById('coverflow-title-link');
  var titleEl=document.getElementById('coverflow-title');
  var authorEl=document.getElementById('coverflow-author');
  var descEl=document.getElementById('coverflow-desc');
  var caption=root.querySelector('.coverflow-caption');
  var total=slides.length;
  var active=0;
  var pointerDown=false, startX=0, deltaX=0, dragged=false;
  function mod(n,m){ return ((n%m)+m)%m; }
  function offsetFor(i){ var d=i-active; if(d> total/2) d-=total; if(d<-total/2) d+=total; return d; }
  function posFor(i){ var d=offsetFor(i); if(d===0) return '0'; if(d===-1) return '-1'; if(d===1) return '1'; if(d===-2) return '-2'; if(d===2) return '2'; return 'hidden'; }
  function setCaption(i){ var item=items[i]||{}; if(!caption) return; caption.classList.add('is-changing'); window.setTimeout(function(){ if(titleLink) titleLink.href='/livre/'+encodeURIComponent(item.id||''); if(titleEl) titleEl.textContent=item.title||''; if(authorEl) authorEl.textContent=item.author||''; if(descEl){ descEl.textContent=item.description||''; } caption.classList.remove('is-changing'); }, 120); }
  function update(){ for(var i=0;i<total;i++){ var d=offsetFor(i); var p=posFor(i); slides[i].style.setProperty('--d', d); slides[i].style.setProperty('--abs-d', Math.abs(d)); slides[i].setAttribute('data-pos', p); var isActive=p==='0'; slides[i].classList.toggle('is-active', isActive); slides[i].setAttribute('aria-hidden', isActive ? 'false' : 'true'); slides[i].tabIndex = isActive ? 0 : -1; var img=slides[i].querySelector('img'); if(img && p!=='hidden') img.loading='eager'; } for(var j=0;j<dots.length;j++){ var on=j===active; dots[j].classList.toggle('is-active', on); if(on) dots[j].setAttribute('aria-current','true'); else dots[j].removeAttribute('aria-current'); } var item=items[active]||{}; if(live) live.textContent='Livre '+(active+1)+' sur '+total+' : '+(item.title||''); setCaption(active); }
  function goTo(i){ active=mod(i,total); update(); }
  function goNext(){ goTo(active+1); }
  function goPrev(){ goTo(active-1); }
  prev.addEventListener('click', function(){ goPrev(); });
  next.addEventListener('click', function(){ goNext(); });
  for(var k=0;k<dots.length;k++){ (function(idx){ dots[idx].addEventListener('click', function(){ goTo(idx); }); })(k); }
  for(var s=0;s<slides.length;s++){ (function(idx){ slides[idx].addEventListener('click', function(e){ if(dragged){ e.preventDefault(); return; } if(idx!==active){ e.preventDefault(); goTo(idx); } }); slides[idx].addEventListener('keydown', function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); if(idx!==active) goTo(idx); else window.location.href='/livre/'+encodeURIComponent((items[idx]||{}).id||''); } }); })(s); }
  root.addEventListener('keydown', function(e){ if(e.key==='ArrowLeft'){ e.preventDefault(); goPrev(); } else if(e.key==='ArrowRight'){ e.preventDefault(); goNext(); } else if(e.key==='Home'){ e.preventDefault(); goTo(0); } else if(e.key==='End'){ e.preventDefault(); goTo(total-1); } });
  var viewport=root.querySelector('.coverflow-viewport');
  function onPointerDown(e){ if(e.target.closest('button') && !e.target.closest('.coverflow-slide')) return; pointerDown=true; dragged=false; startX=e.clientX; deltaX=0; if(viewport.setPointerCapture) viewport.setPointerCapture(e.pointerId); }
  function onPointerMove(e){ if(!pointerDown) return; deltaX=e.clientX-startX; if(Math.abs(deltaX)>8) dragged=true; }
  function onPointerUp(){ if(!pointerDown) return; pointerDown=false; if(Math.abs(deltaX)>40){ if(deltaX<0) goNext(); else goPrev(); } setTimeout(function(){ dragged=false; }, 0); }
  viewport.addEventListener('pointerdown', onPointerDown); viewport.addEventListener('pointermove', onPointerMove); viewport.addEventListener('pointerup', onPointerUp); viewport.addEventListener('pointercancel', onPointerUp); viewport.addEventListener('pointerleave', function(){ if(pointerDown) onPointerUp(); });
  for(var i=0;i<total;i++){ var d=offsetFor(i); var p=posFor(i); slides[i].style.setProperty('--d', d); slides[i].style.setProperty('--abs-d', Math.abs(d)); slides[i].setAttribute('data-pos', p); var isActive=p==='0'; slides[i].classList.toggle('is-active', isActive); slides[i].setAttribute('aria-hidden', isActive ? 'false' : 'true'); slides[i].tabIndex = isActive ? 0 : -1; }
  for(var j=0;j<dots.length;j++){ var on=j===active; dots[j].classList.toggle('is-active', on); if(on) dots[j].setAttribute('aria-current','true'); else dots[j].removeAttribute('aria-current'); }
  var first=items[0]||{}; if(live) live.textContent='Livre 1 sur '+total+' : '+(first.title||'');
})();
</script>
</section>`;
}

function coverPlaceholder(title) {
  const first = [...title.trim()][0] ?? "?";
  return `<div class="cover-placeholder" aria-hidden="true">${escapeHtml(first)}</div>`;
}

function resultCard(book) {
  const coverUrl = httpUrl(book.cover_url);
  const cover = coverUrl
    ? `<img loading="lazy" referrerpolicy="no-referrer" alt="Couverture de ${escapeHtml(book.title)}" src="${escapeHtml(coverUrl)}">`
    : coverPlaceholder(book.title);
  const authors = book.authors ? ` — ${escapeHtml(book.authors)}` : "";
  const published = book.publishedDate
    ? ` (${escapeHtml(book.publishedDate)})`
    : "";
  const shelf = book.Localisation
    ? `<span class="chip">${escapeHtml(book.Localisation)}</span>`
    : `<span class="chip chip-muted">Emplacement non renseigné</span>`;

  return `<li class="result-card">
${cover}
<div>
<h2><a href="/livre/${escapeHtml(book.id)}">${escapeHtml(book.title)}</a></h2>
<p class="result-meta">${authors}${published}</p>
<span class="badge badge-unconfirmed">Bibliothèque : ${escapeHtml(book.biblio)}</span>
${shelf}
</div>
</li>`;
}

function searchHref({ query, library, page }) {
  const params = new URLSearchParams();
  if (query) {
    params.set("q", query);
  }
  if (library) {
    params.set("library", library);
  }
  params.set("page", String(page));
  return `/recherche?${params.toString()}`;
}

function sendErrorPage(response, status, message) {
  sendHtml(
    response,
    status,
    layout("Erreur — Ravenbooks", `<p>${escapeHtml(message)}</p>`)
  );
}

function readPage(value) {
  if (value === undefined) {
    return 1;
  }
  if (typeof value !== "string" || !/^\d+$/.test(value)) {
    return null;
  }
  const page = Number(value);
  return Number.isSafeInteger(page) && page >= 1 ? page : null;
}

const LANGUAGE_NAMES = {
  fr: "Français",
  en: "Anglais",
  ar: "Arabe",
  de: "Allemand",
  es: "Espagnol",
  it: "Italien",
  tr: "Turc"
};

function languageLabel(code) {
  const trimmed = typeof code === "string" ? code.trim() : "";
  if (!trimmed) {
    return "Langue non renseignée";
  }
  return LANGUAGE_NAMES[trimmed.toLowerCase()] ?? trimmed;
}

function usableIsbn(isbn) {
  const trimmed = typeof isbn === "string" ? isbn.trim() : "";
  return trimmed && trimmed !== "0" ? trimmed : null;
}

async function loadLibraryByCode(database, code) {
  try {
    return await findLibraryByCode(database, code);
  } catch (error) {
    if (error.code !== "ER_NO_SUCH_TABLE") {
      throw error;
    }
    if (!librariesMissingWarned) {
      librariesMissingWarned = true;
      console.warn(
        "libraries table missing: library filter hidden; apply migration 001"
      );
    }
    return null;
  }
}

export function createPagesController(database) {
  return {
    async home(request, response) {
      const query = request.query.q ?? "";
      let showcase = "";
      try {
        showcase = showcaseSection(await getShowcaseBooks(database));
      } catch {
        showcase = "";
      }
      const showcaseBlock = showcase
        ? `<div class="hero__showcase">${showcase}</div>`
        : "";
      const content = `<section class="hero">
  ${homeSearchBlock(query)}
  ${showcaseBlock}
</section>`;
      sendHtml(
        response,
        200,
        layout(
          "Ravenbooks — Catalogue des bibliothèques de Djibouti",
          content,
          { searchValue: query, showHeaderSearch: false }
        )
      );
    },

    async search(request, response) {
      try {
        const page = readPage(request.query.page);
        const query =
          typeof request.query.q === "string" ? request.query.q.trim() : "";
        const library =
          typeof request.query.library === "string"
            ? request.query.library.trim()
            : "";

        if (page === null) {
          sendErrorPage(response, 400, "Paramètre invalide : page");
          return;
        }

        let libraries = [];
        try {
          ({ rows: libraries } = await listLibraries(database, {
            page: 1,
            limit: 100
          }));
        } catch (error) {
          if (error.code !== "ER_NO_SUCH_TABLE") {
            throw error;
          }
          // Library options are optional on an unmigrated database
          // without a libraries table; the search itself must still work.
          if (!librariesMissingWarned) {
            librariesMissingWarned = true;
            console.warn(
              "libraries table missing: library filter hidden; apply migration 001"
            );
          }
          libraries = [];
        }
        const filter = buildBooksFilter({
          q: query || undefined,
          library: library || undefined
        });
        const { rows, total } = await listBooks(database, {
          where: filter.where,
          params: filter.params,
          page,
          limit: RESULTS_PER_PAGE
        });

        const items = rows.map(resultCard).join("\n");

        const lastPage = Math.ceil(total / RESULTS_PER_PAGE);
        const beyondLastPage = total > 0 && page > lastPage;

        const summary = beyondLastPage
          ? `<p>Cette page n’existe pas. <a href="${escapeHtml(searchHref({ query, library, page: 1 }))}">Aller à la première page</a></p>`
          : total === 0
            ? `<p>Aucun livre trouvé. Vérifiez l'orthographe ou élargissez votre recherche.</p>`
            : `<p>${total === 1 ? "1 livre trouvé" : `${escapeHtml(total)} livres trouvés`}</p>` +
              `<ul class="result-list">\n${items}\n</ul>`;

        const previous =
          total > 0 && !beyondLastPage && page > 1
            ? `<a href="${escapeHtml(searchHref({ query, library, page: page - 1 }))}">Précédent</a>`
            : `<span class="disabled" aria-label="Pas de page précédente"></span>`;
        const next =
          total > 0 && !beyondLastPage && page * RESULTS_PER_PAGE < total
            ? `<a href="${escapeHtml(searchHref({ query, library, page: page + 1 }))}">Suivant</a>`
            : `<span class="disabled" aria-label="Pas de page suivante"></span>`;
        const pagination =
          total > 0 && !beyondLastPage
            ? `<nav class="pagination" aria-label="Pagination">${previous}<span>Page ${page} sur ${lastPage}</span>${next}</nav>`
            : "";

        sendHtml(
          response,
          200,
          layout(
            "Recherche — Ravenbooks",
            `${searchForm({ query, library, libraries })}\n${summary}` +
              `${pagination ? `\n${pagination}` : ""}`,
            { searchValue: query, showHeaderSearch: false }
          )
        );
      } catch (_error) {
        sendErrorPage(response, 500, "Erreur interne");
      }
    },

    async book(request, response) {
      try {
        const id = readPage(request.params.id);
        if (id === null) {
          sendErrorPage(response, 400, "Paramètre invalide : id");
          return;
        }

        const book = await findBookById(database, id);
        if (!book) {
          sendErrorPage(response, 404, "Livre introuvable");
          return;
        }

        const location = buildBookLocation({
          library: book.biblio,
          shelfLocation: book.Localisation
        });
        const library = book.biblio
          ? await loadLibraryByCode(database, book.biblio)
          : null;
        const confirmed = Boolean(library?.is_confirmed);
        const libraryName = library?.name?.trim()
          ? library.name
          : `${book.biblio ?? ""} (à confirmer)`;
        const mapUrl = confirmed ? httpUrl(library.map_url) : null;
        const coverUrl = httpUrl(book.cover_url);
        const isbn = usableIsbn(book.isbn);

        const whereLines = [
          `<p><span class="badge ${confirmed ? "badge-confirmed" : "badge-unconfirmed"}">Bibliothèque : ${escapeHtml(libraryName)}</span></p>`,
          confirmed
            ? `<p>Adresse : ${escapeHtml(library.address?.trim() ? library.address : "à confirmer")}</p>` +
              `<p>Horaires : ${escapeHtml(library.opening_hours?.trim() ? library.opening_hours : "à confirmer")}</p>` +
              `<p>Téléphone : ${escapeHtml(library.phone?.trim() ? library.phone : "à confirmer")}</p>`
            : `<p>Adresse, horaires et téléphone : à confirmer</p>`,
          mapUrl
            ? `<p><a href="${escapeHtml(mapUrl)}">Voir sur la carte</a></p>`
            : "",
          location.section
            ? `<p>Section : ${escapeHtml(location.section)}</p>`
            : "",
          `<p>Cote : ${escapeHtml(location.recorded ? location.shelfCode : "Emplacement non renseigné")}</p>`
        ].join("");

        const cover = coverUrl
          ? `<img loading="lazy" referrerpolicy="no-referrer" alt="Couverture de ${escapeHtml(book.title)}" src="${escapeHtml(coverUrl)}">`
          : `<p class="cover-missing">Couverture non disponible</p>`;

        const content =
          `<p><a href="/recherche">Retour à la recherche</a></p>` +
          `<h1>${escapeHtml(book.title)}</h1>` +
          `<section class="location-card"><h2>Où le trouver</h2>${whereLines}</section>` +
          `<section class="book-details">` +
          `<div class="book-details-grid">` +
          `<div class="book-cover">${cover}</div>` +
          `<div class="book-info">` +
          `<p>Auteur : ${escapeHtml(book.authors?.trim() ? book.authors : "non renseigné")}</p>` +
          `<p>Éditeur : ${escapeHtml(book.publisher?.trim() ? book.publisher : "non renseigné")}</p>` +
          `<p>Année : ${escapeHtml(book.publishedDate ? book.publishedDate : "non renseignée")}</p>` +
          `<p>Langue : ${escapeHtml(languageLabel(book.language))}</p>` +
          (isbn ? `<p>ISBN : ${escapeHtml(isbn)}</p>` : "") +
          `<h3>Description</h3>` +
          `<p>${escapeHtml(book.description?.trim() ? book.description : "Description non renseignée")}</p>` +
          `</div>` +
          `</div>` +
          `</section>`;

        sendHtml(response, 200, layout(`${book.title} — Ravenbooks`, content));
      } catch (_error) {
        sendErrorPage(response, 500, "Erreur interne");
      }
    }
  };
}
