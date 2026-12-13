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
