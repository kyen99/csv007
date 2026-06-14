# Product Roadmap

## Phase 1: MVP

### GUI
- Open a CSV via file dialog or drag-and-drop
- Spreadsheet grid with header row
- Click and keyboard cell editing

### CLI (JSON output, write-through persistence)
- `schema` — column names
- `rows --limit --offset` — read data
- `get --column --row` — single cell
- `set --column --row --value` — single cell
- `add-row`, `delete-row`

### Shared behavior
- Headless mode: `--file path.csv` operates on disk directly
- Attach mode: same flags route to the GUI session when that file is open (lookup by absolute file path)
- Row 1 treated as column headers by default (`--no-header` for raw indices)
- Last write wins; mutating responses include the previous value
- Headless CLI: mutations write to disk immediately
- GUI open: mutations update the edit buffer; explicit save required (⌘S or `save` CLI)
- Prompt on close/quit when the edit buffer is dirty

### Architecture (MVP)
- `src/core/` — CSV engine via Papa Parse, shared by CLI and GUI
- `src/cli/index.ts` — headless + attach client
- `src/bun/index.ts` — ElectroBun main process, GUI + attach HTTP server
- `src/mainview/` — React + Vite spreadsheet grid UI (Tailwind, shadcn/ui)
- Session registry at `~/.csv007/sessions.json` for attach routing

## Phase 2: Post-Launch

- Undo/redo
- Multi-file tabs
- Add/delete columns
- Column type coercion and inference
- Large-file streaming
- CLI `--pretty` flag for human-readable terminal output
