# GUI Spreadsheet Grid — Shaping Notes

## Scope

First human-facing slice: **open a CSV and edit cells in a spreadsheet grid**, wired to `src/core/` with immediate write-through to disk.

**In scope**
- Electrobun RPC between React (webview) and Bun (main process)
- Native file picker via `Utils.openFileDialog`
- Load CSV through existing `loadCsvFile` (headers on by default)
- Spreadsheet grid UI (header row + data rows)
- Click-to-edit cells, save on blur/Enter
- Core write helpers: `setCell`, `saveCsvFile` (Papa Parse unparse)
- Empty state with “Open CSV” button (existing placeholder → real flow)

**Out of scope (later specs)**
- Drag-and-drop file open
- Attach mode / session registry
- Mutating CLI commands
- Arrow-key navigation, undo, column resize, add/delete rows
- Multi-file tabs

## Decisions

- **RPC for all file I/O** — React never reads disk directly; Bun owns the open document and writes
- **Single open file** — one in-memory `CsvDocument` in the main process for v1
- **Write-through on edit** — each cell commit calls `setCell` → `saveCsvFile` immediately; response includes `previous` value (last-write-wins)
- **Grid UI** — shadcn `Table` + simple `<input>` on active cell (no heavy grid library for v1)
- **Headers** — always treat row 1 as column names in GUI (matches product default; no toggle in UI yet)
- **Electroview required** — wire `Electroview` in `main.tsx`; pass `rpc` to `BrowserWindow`
- **Shared RPC types** — `src/shared/rpc.ts` imported by both `src/bun/` and `src/mainview/`

## Context

- **Visuals:** None — standard spreadsheet table layout
- **References:** `src/core/` read API, ElectroBun RPC + `Utils.openFileDialog` docs, placeholder `App.tsx`
- **Product alignment:** Roadmap GUI MVP; immediate write-through; spreadsheet grid for humans

## Standards Applied

- CLI JSON envelope from prior spec — N/A for GUI, but RPC responses use same `{ ok, data | error }` shape for consistency
