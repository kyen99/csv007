# Core + Headless CLI (schema, rows) — Shaping Notes

## Scope

Add the shared CSV engine (`src/core/`) and a headless CLI (`src/cli/`) with read-only commands **`schema`** and **`rows`**. Agents can inspect CSV files from the terminal with JSON output.

**In scope:** Papa Parse wrapper, file loading, header handling, CLI arg parsing, JSON responses, sample fixture for manual testing.

**Out of scope (later specs):** attach mode, mutating commands (`get`, `set`, `add-row`, `delete-row`), GUI integration, spreadsheet grid.

## Decisions

- **Headless only for this slice** — attach mode and session registry come in a follow-up spec
- **Papa Parse** — parse/unparse via `papaparse`; core is a thin wrapper, not hand-rolled CSV
- **JSON always on stdout** — errors also JSON; non-zero exit code on failure
- **Response envelope** — `{ ok, data }` on success, `{ ok, error: { code, message } }` on failure
- **Headers default on** — row 0 = column names; `--no-header` uses `col0`, `col1`, …
- **`--file` required** — absolute or relative path; core resolves to absolute path in responses
- **Row indexing** — data rows are 0-based in API output (first data row = 0, excluding header)
- **CLI entry** — `bun run cli -- <command> [flags]` via package.json script; no global bin yet
- **Read-only** — no write-through in this slice (read commands only)

## Context

- **Visuals:** None
- **References:** `agent-os/product/roadmap.md`, `agent-os/product/tech-stack.md`, prior grill-me decisions
- **Product alignment:** Proves the agent path early; GUI and attach build on this core later

## Standards Applied

None — `agent-os/standards/index.yml` is empty.
