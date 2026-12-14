# Ravenbooks

Ravenbooks est un catalogue web pour trouver les livres disponibles dans les bibliothèques de Djibouti.

## Prérequis

- Node.js 24 ou plus récent
- MySQL ou MariaDB

## Installation

```powershell
npm install
Copy-Item .env.example .env
```

Renseignez les variables de `.env`:

```text
DB_HOST=127.0.0.1
DB_USER=ravenbooks
DB_PASSWORD=votre-mot-de-passe-local-fictif
DB_NAME=ravenbooks
PORT=3000
```

`DB_PASSWORD` doit être le mot de passe que vous définirez pour l’utilisateur MySQL `ravenbooks` à l’étape suivante.

## Importer les données locales

Si PowerShell indique que `mysql` est introuvable, le client MySQL n’est pas installé ou son dossier `bin` n’est pas dans `PATH`. Installez MySQL Server (qui fournit `mysql.exe`) ou utilisez le client livré avec votre installation, puis définissez son chemin. Par exemple, adaptez la version si nécessaire:

```powershell
$mysql = "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe"
```

Avec XAMPP, utilisez plutôt:

```powershell
$mysql = "C:\xampp\mysql\bin\mysql.exe"
```

Vérifiez que le chemin existe et que le service MySQL/MariaDB est démarré:

```powershell
Test-Path $mysql
& $mysql --version
```

Créez ensuite la base vide et importez uniquement les données nettoyées:

```powershell
& $mysql -u root -p -e "CREATE DATABASE ravenbooks CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
Get-Content db/seed.sql -Raw | & $mysql -u root -p ravenbooks
```

Créez un utilisateur limité à cette base. Remplacez `mot-de-passe-local` par le même mot de passe que `DB_PASSWORD` dans `.env`:

```powershell
& $mysql -u root -p -e "CREATE USER 'ravenbooks'@'127.0.0.1' IDENTIFIED BY 'mot-de-passe-local'; GRANT ALL PRIVILEGES ON ravenbooks.* TO 'ravenbooks'@'127.0.0.1';"
```

## How to migrate

Les migrations sont dans `db/migrations/` et s’exécutent avec le script Node `scripts/migrate.js`. Par défaut, la commande est un **dry-run** : elle affiche la base cible et chaque instruction SQL sans rien exécuter.

```powershell
$env:DB_NAME = "ravenbooks_test"
npm run migrate
```

Pour appliquer réellement la migration, ajoutez `--apply`. La base cible doit être `ravenbooks_dev` ou `ravenbooks_test` (toute autre base, dont `ravenbooks`, est refusée). Avant d’appliquer, le script sauvegarde la base avec `mysqldump` dans `BACKUP_DIR` (un dossier hors du dépôt) et s’arrête si la sauvegarde échoue ou si `mysqldump` est introuvable (`MYSQLDUMP_PATH`). Les identifiants d’administration viennent de `MIGRATE_DB_USER` et `MIGRATE_DB_PASSWORD` dans `.env` (jamais commité). Le script est idempotent : il peut être relancé sans danger.

## Démarrer l’application

```powershell
npm start
```

Vérifiez `http://localhost:3000/health`.

## API du catalogue

### `GET /api/books`

Recherche paginée dans le catalogue. Tous les paramètres sont facultatifs.

| Paramètre  | Effet                                                                      |
| ---------- | -------------------------------------------------------------------------- |
| `q`        | Recherche partielle dans le titre, les auteurs ou l’ISBN (accents ignorés) |
| `library`  | Filtre sur la bibliothèque (`Institut_Francais` ou `UD`)                   |
| `language` | Filtre sur le code de langue (`fr`, `en`, …)                               |
| `category` | Filtre exact sur la catégorie                                              |
| `section`  | Filtre sur le début de la cote (`Adulte`, `Jeunesse`, …)                   |
| `page`     | Page à partir de 1 (défaut : 1)                                            |
| `limit`    | Résultats par page, de 1 à 100 (défaut : 20)                               |

Exemple :

```powershell
Invoke-RestMethod "http://localhost:3000/api/books?q=Gaules&library=Institut_Francais&limit=10"
```

La réponse contient `data` (liste de livres), `error` et `pagination` (`page`, `limit`, `total`, `totalPages`). Les champs de la base sont renommés : `biblio` devient `library` et `Localisation` devient `shelfLocation`.

### `GET /api/books/:id`

Retourne un livre avec sa bibliothèque et sa cote. Une réponse `404` signifie que le livre n’existe pas ; un identifiant non numérique renvoie `400`.

## Tests

```powershell
npm test
npm run lint
npm run format:check
npm run validate
```

Les comptes fictifs sont `admin@example.test` avec `TestAdmin123!` et `member@example.test` avec `TestMember123!`.

Les tests d’intégration en lecture seule s’exécutent contre la base complète quand la variable `RUN_DB_TESTS` vaut `1` (MySQL démarré et `.env` configuré) :

```powershell
$env:RUN_DB_TESTS = "1"
npm test
Remove-Item Env:RUN_DB_TESTS
```
