---
name: csv007
description: Operate csv007 CSV viewer/editor via CLI for agent workflows. Use when creating, opening, reading, or editing CSV files with csv007, when the user wants data visible in the csv007 GUI, or when using attach mode and csv007 CLI commands.
---

# csv007 Agent Workflow

## When to use

The user wants CSV data visible in csv007, or asks you to create/edit a CSV for human review and revision.

## Workflow

1. **Write** the CSV to disk (create or extract).
2. **Open in GUI** so the human can see it:
   ```bash
   cd /path/to/csv007
   bun run cli -- open --file /absolute/path/to/file.csv
   ```
3. Human reviews in the spreadsheet grid.
4. **Revise** via CLI — when the file is open, changes go to the edit buffer; run **`save`** to persist.

## CLI commands

Run from the csv007 repo root. All stdout is JSON.

```bash
bun run cli -- status
bun run cli -- open --file /path/to/file.csv
bun run cli -- schema --file /path/to/file.csv
bun run cli -- rows --file /path/to/file.csv --limit 10 --offset 0
bun run cli -- get --file /path/to/file.csv --row 0 --column colname
bun run cli -- set --file /path/to/file.csv --row 0 --column colname --value "new"
bun run cli -- add-row --file /path/to/file.csv --values '{"col":"val"}'
bun run cli -- delete-row --file /path/to/file.csv --row 0
bun run cli -- save --file /path/to/file.csv
```

Response shape: `{ "ok": true, "data": ... }` or `{ "ok": false, "error": { "code", "message" } }`.

## Rules

- Use **absolute file paths** for `--file` (attach matches resolved paths).
- Rows are **0-based** (`--row 0` = first data row below headers).
- Row 1 is column headers by default; pass `--no-header` for raw indices.
- Mutations update the **edit buffer** when the file is open in the GUI; run **`save`** to write to disk.
- When the file is **not** open in the GUI, mutations write directly to disk.
- If the app is not running, `open` launches `csv007.app` (build first: `bun run build`).
- When the file is open in the GUI, other commands attach via `~/.csv007/sessions.json` — no extra flag.
- Run **`status`** (no `--file`) to see whether the app is running and which CSV is open.

## App location

Optional `~/.csv007/config.json`:

```json
{ "appPath": "/Applications/csv007.app" }
```

Default when unset: `build/dev-macos-arm64/csv007-dev.app` inside the csv007 repo.
