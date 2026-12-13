# AGENTS.md — Ravenbooks

Rules for any AI coding agent working in this repository. Read this file, then `SPEC.md`, then the current phase in `ROADMAP.md` and the open items in `TASKS.md`, before changing anything.

## Project in one paragraph

Ravenbooks is a web catalogue that tells people in Djibouti which library holds a book and where to find it on the shelf. The data comes from two libraries and lives in a MySQL/MariaDB database (see `SPEC.md`, section "Data"). Stack: Node.js, Express, MySQL (`mysql2`), Jest.

## Operating principles

- Working code only. Plausibility is not correctness; verify before reporting
  done.
- Never fabricate file paths, APIs, commit hashes, command output, or test
  results. Read the file, run the command, or say what is unknown.
- Say when a premise appears wrong before implementing around it.
- Ask before proceeding only when a request has multiple plausible
  interpretations and the choice materially affects the result.
- Touch only what the task requires. Avoid drive-by refactors, formatting, or
  cleanup.
- Keep communication direct and concise. Skip flattery, filler, ceremonial
  openings, and emoji.

## How to work

1. Do one small task at a time. One task from `TASKS.md` equals one branch and one pull request.
2. Read a file before editing it. Never rewrite a whole file when a small edit will do.
3. Keep changes focused. Do not refactor, rename, or reformat code unrelated to the task.
4. Preserve other people's work: never delete or overwrite files you did not create for this task.
5. Write or update a test for every behaviour change. If a test is not possible, say why.
6. Before saying a task is done, run the checks below and report the real output. Never claim a check passed without running it.
7. When the task is finished, reply with a short summary: what changed, which files, which checks passed. No filler.
8. If a requirement is unclear or two requirements conflict, stop and ask. Do not guess.

## Checks (run all before finishing a task)

> TODO: fill in the real commands once Loop 0 sets up the tooling.

```
git diff --check
npm run lint
npm test
npm run build   # only if a build step exists
```

## Stop and ask first

Stop and ask the human before you:

- change the database schema, add a migration, or run anything that deletes or alters data
- add, remove, or upgrade a dependency
- run destructive commands (`rm`, `del`, `DROP`, `TRUNCATE`, `git reset --hard`, force-push)
- touch authentication, sessions, or password handling
- change `SPEC.md` acceptance criteria or `ROADMAP.md` phases

## Security rules (non-negotiable)

- Never commit secrets. Database credentials, session secrets, and API keys live in `.env`, which is git-ignored. Provide a `.env.example` with fake values only.
- Never commit `Ravenbooks.sql` or any database dump. It contains real user emails and password hashes. Use `db/seed.sql` (sanitised sample data) for development and tests.
- Every SQL query must be parameterised (`?` placeholders). Never build SQL by concatenating user input.
- Never return `password` or password hashes in any API response or log line.
- Escape or sanitise user-generated text (comments, contact messages) before rendering.
- Hash passwords with bcrypt. Never store or log plain-text passwords.

## Code conventions

- Node.js: current LTS (verify on nodejs.org; pin it in `package.json` `engines`). ES modules. `async`/`await`, no callbacks.
- Structure: `src/routes`, `src/controllers`, `src/services` (database access and business logic), `src/middleware`, `tests/`.
- Responses are JSON with a consistent shape: `{ data, error }`. Use correct HTTP status codes.
- List endpoints are always paginated (default 20, max 100). The `Books` table has about 13,500 rows; never return all of it.
- Database column names are inconsistent (`Localisation` vs `localisation`, `Titre` vs `title`). Use the names exactly as in the schema, and map them to clean field names in the API layer.
- User-facing text is French first. Keep all strings in one place so translation is possible later.

## Git and pull requests

- Branch names: `loop-<n>/<short-task>` (example: `loop-1/books-search`).
- Commit messages: imperative, short (example: `Add paginated books endpoint`).
- Never commit directly to `main`. Open a pull request, even working alone.
- A pull request should be small enough to review in about 20 minutes. If it is bigger, split it.

## Notes for small local models

If you are a small local model (about 7B parameters):

- Work on exactly one file or function at a time and ask for the files you need.
- Do not guess table or column names; read `SPEC.md` (Data) or ask.
- If a tool call fails twice, stop and report instead of retrying in a loop.

## Improving these rules

If the agent repeats the same mistake, add a precise rule here. If a rule is never useful, delete it.
