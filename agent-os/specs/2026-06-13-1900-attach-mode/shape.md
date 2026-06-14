# Attach Mode — Shaping Notes

## Scope

Wire **CLI ↔ GUI** so when a CSV is open in the app, CLI commands against that file hit the **in-memory document** (and update the grid), instead of re-reading from disk.

**In scope**
- Session registry at `~/.csv007/sessions.json` (absolute file path → `{ port, pid }`)
- Attach HTTP server in Bun process (`Bun.serve` on localhost)
- CLI auto-detects attach session by resolved `--file` path; falls back to headless
- All existing CLI commands work in attach mode (`schema`, `rows`, `get`, `set`, `add-row`, `delete-row`)
- GUI grid refreshes when attach CLI mutates the open file
- Register on `loadFile`, unregister on close/replace

**Out of scope**
- Drag-and-drop open
- Multi-file tabs / multiple simultaneous open files
- Auth beyond localhost binding
- `--force-headless` flag (can add later if needed)

## Decisions

- **Auto-attach** — no extra flag; if `--file` matches a registered session, use attach
- **Routing key** — absolute normalized file path (same as `doc.filePath` from core)
- **HTTP transport** — `POST /cli` with JSON body mirroring parsed CLI args; response = same `{ ok, data | error }` envelope
- **Shared command runner** — extract headless command logic from `src/cli/index.ts` into `src/cli/commands.ts` reused by attach server
- **Single open doc** — one `currentDoc` in Bun (matches current GUI); registry has at most one entry per path
- **GUI sync** — Bun sends webview RPC **message** `documentUpdated` after attach mutations; React replaces grid state
- **Write-through unchanged** — attach mutations still call `saveCsvFile`; GUI and disk stay aligned
- **Stale sessions** — CLI treats missing/dead server as headless fallback (optional cleanup of registry entry)

## Context

- **Visuals:** None
- **References:** `src/bun/index.ts` (currentDoc + RPC), `src/cli/index.ts`, product attach design from grill-me + README
- **Product alignment:** Dual-channel CSV editing — human sees grid update when agent runs CLI

## Standards Applied

- CLI JSON envelope (all prior CLI specs)
- GUI RPC `{ ok, data | error }` pattern
