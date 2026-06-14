# Plan: GUI Spreadsheet Grid

## Task 1: Save spec documentation ✅

Create `agent-os/specs/2026-06-13-1700-gui-spreadsheet-grid/`.

---

## Task 2: Extend core with write path

- [x] Create `src/core/write.ts`
  - `setCell(doc, row, column, value)` — mutates `doc.rows`, returns `{ previous }`
  - `saveCsvFile(doc)` — Papa.unparse + write to `doc.filePath`
- [x] Export from `src/core/index.ts`
- [x] Add unit-style smoke test via a small script or manual check with `fixtures/sample.csv` copy

---

## Task 3: Define shared RPC schema

- [x] Create `src/shared/rpc.ts` with `CsvRPC` type (`openFileDialog`, `loadFile`, `setCell`)
- [x] Use `{ ok, data } | { ok, error }` wrapper types for responses

---

## Task 4: Wire Bun main process

- [x] Update `src/bun/index.ts`:
  - Hold module-level `currentDoc: CsvDocument | null`
  - `BrowserView.defineRPC` handlers for the three methods
  - `openFileDialog` → `Utils.openFileDialog({ allowedFileTypes: "csv", ... })`
  - `loadFile` → `loadCsvFile` → store `currentDoc` → return columns + rows
  - `setCell` → validate → `setCell` + `saveCsvFile` on `currentDoc`
- [x] Pass `rpc` into `BrowserWindow` constructor

---

## Task 5: Wire React renderer (Electroview)

- [x] Update `src/mainview/main.tsx` — instantiate `Electroview` with matching RPC handlers (empty webview handlers OK)
- [x] Create `src/mainview/lib/rpc.ts` — typed helper to call `electroview.rpc.request.*`
- [x] Ensure Vite resolves `src/shared/` imports (add alias if needed)

---

## Task 6: Build grid UI

- [x] Add shadcn `table` component to `components/ui/`
- [x] Create `src/mainview/components/CsvGrid.tsx`
  - Renders header + body from `columns` and `rows`
  - Click cell → inline `<input>`; blur/Enter → `setCell` RPC
  - Show file path in toolbar
- [x] Create `src/mainview/components/EmptyState.tsx` — title + Open CSV button
- [x] Update `App.tsx` — empty state vs grid based on loaded document state

---

## Task 7: Verify and document

- [ ] Manual test flow:
  1. `bun start` (or `dev:hmr`)
  2. Click Open CSV → pick `fixtures/sample.csv`
  3. Grid renders 3 rows × 3 columns
  4. Edit a cell → confirm file on disk updated (`bun run cli -- rows ...`)
- [x] Run `bun run lint`
- [x] Update README status + GUI usage note

---

## Acceptance criteria

1. User can open a CSV via native file dialog and see a spreadsheet grid
2. Editing a cell persists immediately to the file on disk
3. `setCell` RPC returns `previous` and `current` values
4. Core write logic has no React/Electrobun imports
5. Empty state shown when no file is open

---

## Follow-up specs

- Drag-and-drop open
- Mutating CLI (`get`, `set`, `add-row`, `delete-row`)
- Attach mode + session registry
- Keyboard navigation, row add/delete from GUI
