function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const PAGE_STYLE = `
body { font-family: system-ui, sans-serif; margin: 0 auto; max-width: 42rem; padding: 1rem; line-height: 1.5; }
h1 { font-size: 1.75rem; }
form { display: flex; flex-direction: column; gap: 0.5rem; }
input, button { font: inherit; padding: 0.75rem; }
button { cursor: pointer; }
`;

export function createPagesController() {
  return {
    home(request, response) {
      const query = escapeHtml(request.query.q ?? "");
      response.status(200).type("html").send(`<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Ravenbooks — Catalogue des bibliothèques de Djibouti</title>
<style>${PAGE_STYLE}</style>
</head>
<body>
<header>
<h1>Ravenbooks</h1>
<p>Trouvez dans quelle bibliothèque à Djibouti se trouve un livre, et où le trouver sur l’étagère.</p>
</header>
<main>
<form method="get" action="/recherche" role="search">
<label for="q">Rechercher un livre</label>
<input id="q" name="q" type="search" value="${query}" placeholder="Titre, auteur ou ISBN" autocomplete="off">
<button type="submit">Rechercher</button>
</form>
</main>
</body>
</html>
`);
    }
  };
}
