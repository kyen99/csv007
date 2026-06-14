# References for Mutating CLI Commands

## Codebase

### src/core/write.ts

- **Relevance:** `setCell`, `saveCsvFile` already implemented for GUI
- **Key patterns:** Mutate doc in memory → `saveCsvFile`; `CsvParseError` for invalid row/column

### src/core/rows.ts + schema.ts

- **Relevance:** Row indexing and column names for `get` command
- **Key patterns:** 0-based rows, header columns from doc

### src/cli/

- **Location:** `index.ts`, `args.ts`, `output.ts`
- **Relevance:** Extend read-only CLI pattern for mutations
- **Key patterns:** `parseArgs`, `printSuccess`/`printError`, `--file` required

### src/bun/index.ts (GUI RPC)

- **Location:** `setCell` handler
- **Relevance:** Response shape to mirror for CLI `set` command

### Prior specs

- `agent-os/specs/2026-06-13-1600-core-cli-read/` — read CLI conventions
- `agent-os/specs/2026-06-13-1700-gui-spreadsheet-grid/` — write path + error codes

## Product docs

- `agent-os/product/roadmap.md` — remaining CLI commands list
