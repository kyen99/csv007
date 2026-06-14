# Mutating CLI Commands — Shaping Notes

## Scope

Complete the **headless agent write path**: CLI commands `get`, `set`, `add-row`, and `delete-row` with immediate write-through to disk.

**In scope**
- Core helpers: `getCell`, `addRow`, `deleteRow` (reuse existing `setCell`, `saveCsvFile`)
- Extend CLI arg parsing (`--row`, `--column`, `--value`, `--values`)
- Headless mutations only — load file, mutate, save, print JSON
- Mutating responses include `previous` where applicable (last-write-wins)
- Manual verification against `fixtures/sample.csv`

**Out of scope (follow-up spec)**
- Attach mode / session registry
- GUI changes (already has cell edit via RPC)
- Drag-and-drop, keyboard nav, undo

## Decisions

- **Headless-only** — attach routing deferred; same flags will work later when attach lands
- **Reuse core write path** — same functions GUI RPC uses; no duplicate mutation logic in CLI
- **Column addressing** — `--column name` with headers (default); `col0`, `col1` with `--no-header`
- **Row indexing** — 0-based data rows (same as `rows` command output)
- **`add-row` values** — `--values '{"name":"Dan","email":"d@x.com"}'` JSON object keyed by column name
- **`delete-row`** — `--row N` removes data row at index N
- **`get`** — read-only, no `previous` field
- **`set`** — returns `{ row, column, previous, current, file }` matching GUI RPC shape
- **Error code** — reuse `INVALID_CELL` from GUI spec for bad row/column

## Context

- **Visuals:** None
- **References:** `src/core/write.ts`, `src/cli/` read commands, GUI RPC `setCell` handler
- **Product alignment:** Roadmap CLI MVP; immediate write-through; JSON always

## Standards Applied

- CLI JSON envelope from `2026-06-13-1600-core-cli-read/standards.md`
- RPC/CLI shared mutation response shape from GUI spec
