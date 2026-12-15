# AGENTS.md — Ravenbooks

Rules for any AI coding agent in this repository.

## Project

Ravenbooks is a web catalogue that tells people in Djibouti which library holds a book and where to find it on the shelf. Stack: Node.js, Express, MySQL (`mysql2`), Jest.

## Operating principles

- Working code only. Plausibility is not correctness; verify before reporting done.
- Never fabricate file paths, APIs, commit hashes, command output, or test results. Read the file, run the command, or say what is unknown.
- Say when a premise appears wrong before implementing around it.
- Ask before proceeding only when a request has multiple plausible interpretations and the choice materially affects the result. The "Stop and ask first" list below always applies, even when the interpretation seems clear.
- Touch only what the task requires. No drive-by refactors, formatting, renames, or cleanup.
- Keep communication direct and concise. No flattery, filler, ceremonial openings, or emoji.

## Documentation routing

Read only the documents the task needs. Do not read all of them at the start.

- `SPEC.md`: requirements, data model, acceptance criteria. Read for any feature or database question.
- `ROADMAP.md`: loop goals, risks, exit criteria. Read when starting or finishing a loop.
- `TASKS.md`: the current task list. Read to find your task and mark it done.
- `CHANGELOG.md`: update for every user-visible change.

## Before editing

- State the plan and success criteria in at most five lines, including the verification you expect to run.
- Read the files you will touch and the nearby callers, consumers, or tests that define their behavior.
- Match existing project patterns, naming, layout, and style.
- Resolve ambiguity by reading code or running commands when practical. State assumptions that affect the result.
- One task from `TASKS.md` equals one branch and one pull request, small enough to review in about 20 minutes.

## Editing

- Use the minimum code or documentation change that solves the stated problem. Prefer a small edit over rewriting a file.
- No speculative features, abstractions, configurability, or hooks.
- Clean up orphans created by your own change (unused imports, obsolete helpers).
- Do not delete pre-existing dead code unless asked; mention it in the summary if it matters.
- Never delete or overwrite files you did not create for this task.
- Write or update a test for every behaviour change. If a test is impossible, say why.

## Verification

- Prefer running code, tests, linters, and checks over guessing.
- Run the smallest meaningful check while iterating, and all checks below before reporting done. Report the real result.
- If a check fails, fix the cause. Never weaken, skip, or delete a check to make it pass.
- For UI changes, verify visually (screenshot or rendered output), on a phone-sized width as well.

`npm run validate` is the single gate: lint, Prettier format check, tests, and a check that no private file (`.env`, database dump, logs, `node_modules`) is tracked by Git.

```
npm run validate
```

A task is done only when `npm run validate` passes and its "Done when" condition in `TASKS.md` is met. Settings outside the code (GitHub rules, hosting, real databases) stay pending until verified on the live system.

### Review loop (non-trivial changes)

After the checks pass, get an independent review: a fresh agent session with no memory of the work, a review bot, or the human. Verify every finding against the current diff, fix only real defects, rerun affected checks, and repeat until no actionable findings remain. The session that wrote the code does not review its own work.

## Token and context efficiency

Context is limited, especially for small local models.

**Reading**
- Search first (`grep`, file search), then read only the needed line ranges. Do not open a whole file longer than about 200 lines unless you must edit it broadly.
- Never read: `node_modules/`, lockfiles, `dist/`, `build/`, `coverage/`, images, and any `.sql` dump (`Ravenbooks.sql` is about 10 MB). Use `db/seed.sql` or `SPEC.md` for schema questions.
- Do not re-read a file already in context unless it changed.
- Run independent reads and commands together in one step.

**Output**
- Read the full error message and the relevant stack frames before fixing. Trim only noise: use `tail` or `head` on very long logs, and `git diff --stat` before a full diff.
- Every database query in scripts or tests uses `LIMIT`. Never print whole tables.
- Run the focused test while working; run the full suite once before finishing.

**Writing**
- Show only changed hunks, never a whole file you just edited.
- Do not restate the task or narrate what you are about to do.
- Final report: at most five lines (what changed, which files, which checks passed, anything unresolved).

**Sessions**
- One task per session. Start a fresh session for the next task and rely on the repo files, not chat history.
- If the same step fails twice, stop and report instead of retrying in a loop.

## Stop and ask first

Stop and ask the human before you:

- change the database schema, add a migration, or run anything that alters or deletes data
- add, remove, or upgrade a dependency (check the current version; do not trust memory)
- run destructive commands (`rm`, `del`, `DROP`, `TRUNCATE`, `git reset --hard`, force-push)
- touch authentication, sessions, or password handling
- change acceptance criteria in `SPEC.md` or phases in `ROADMAP.md`
- If a required value is a placeholder or missing (a path, a password, a name), stop and ask; never substitute your own guess.

## Security (non-negotiable)

- Keep credentials, tokens, sessions, logs, and runtime databases out of the repository. Secrets live in `.env` (git-ignored); keep a `.env.example` with fake values only.
- Never commit `Ravenbooks.sql` or any dump: it holds real emails and password hashes. Develop and test with `db/seed.sql`.
- Every SQL query is parameterised (`?`). Never build SQL by concatenating input.
- Never return or log password hashes. Hash passwords with bcrypt; never store plain text.
- Escape user-generated text (comments, contact messages) before rendering.

## Code conventions

- Node.js current LTS (verify on nodejs.org, pin in `package.json` `engines`). ES modules, `async`/`await`.
- Layout: `src/routes`, `src/controllers`, `src/services` (database and logic), `src/middleware`, `tests/`.
- JSON responses use `{ data, error }` with correct HTTP status codes.
- List endpoints are paginated (default 20, max 100). `Books` has about 13,500 rows.
- Use column names exactly as in the schema (naming is inconsistent: `Localisation` vs `localisation`); map them to clean field names in the API layer.
- User-facing text is French first, kept in one place for later translation.
- Write files with the editor tools, never PowerShell redirects (> or Out-File), which corrupt accented characters; after writing a file with accents, search it for U+FFFD.

## Git

- Branches: `loop-<n>/<short-task>`. Commits: short, imperative. Never commit directly to `main`.
- You may commit your own finished task locally. Never push, open a pull request, merge, or change GitHub settings unless explicitly asked.

## Small local models

- Work on one file or function at a time and ask for the files you need.
- Do not guess table or column names; check `SPEC.md` or ask.

## Maintenance

- Keep this file short; every line costs tokens on every task. Add a rule only when it prevents a real repeated mistake.
- When the user corrects an approach, tighten the relevant rule instead of adding a vague warning.
- Put each rule in one place only: cross-project habits in your global agent instructions, project behavior here or in `SPEC.md`, reusable workflows in a skill.
