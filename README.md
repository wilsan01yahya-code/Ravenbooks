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

## Importer les données locales

Créez une base vide, puis importez uniquement les données nettoyées:

```powershell
mysql -u root -p -e "CREATE DATABASE ravenbooks CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
Get-Content db/seed.sql -Raw | mysql -u root -p ravenbooks
```

## Démarrer l’application

```powershell
npm start
```

Vérifiez `http://localhost:3000/health`.

## Tests

```powershell
npm test
npm run lint
npm run format:check
npm run validate
```

Les comptes fictifs sont `admin@example.test` avec `TestAdmin123!` et `member@example.test` avec `TestMember123!`.
