# References for GUI Spreadsheet Grid

## Codebase

### src/core/ (read path)

- **Location:** `src/core/parse.ts`, `rows.ts`, `schema.ts`
- **Relevance:** `loadCsvFile`, `getSchema`, `getRows` — extend with write path
- **Key patterns:** Papa Parse, `CsvDocument` type, header mode default true

### src/cli/

- **Location:** `src/cli/output.ts`, `args.ts`
- **Relevance:** JSON `{ ok, data | error }` envelope — mirror in RPC responses
- **Key patterns:** Error codes `FILE_NOT_FOUND`, `PARSE_ERROR`

### Placeholder UI

- **Location:** `src/mainview/App.tsx`
- **Relevance:** “Open CSV” button becomes RPC trigger

### Prior spec

- **Location:** `agent-os/specs/2026-06-13-1600-core-cli-read/`
- **Relevance:** Established core + CLI read conventions

## External

### Electrobun RPC

- **Location:** llms.txt — RPC section
- **Key patterns:** `BrowserView.defineRPC` / `Electroview.defineRPC`, shared type in `src/shared/`

### Electrobun Utils.openFileDialog

- **Location:** llms.txt — Utils section
- **Key patterns:** `allowedFileTypes: "csv"` or `"*"`, returns chosen paths array

### shadcn Table

- **Location:** `src/mainview/components/ui/` (add `table.tsx`)
- **Relevance:** Grid layout with Tailwind

## Product docs

- **Location:** `agent-os/product/roadmap.md` — GUI MVP bullets
- **Location:** `agent-os/product/mission.md` — human grid + agent CLI parity (GUI first in this slice)
