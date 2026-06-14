# Plan: Mutating CLI Commands

## Task 1: Save spec documentation ✅

Create `agent-os/specs/2026-06-13-1800-cli-mutate-commands/`.

---

## Task 2: Extend core mutation API

- [x] Create `src/core/cell.ts` — `getCell(doc, row, column): string`
- [x] Add to `src/core/write.ts` (or new `rows-mutate.ts`):
  - `addRow(doc, values)` — append row, fill missing columns with `""`, return `{ row }`
  - `deleteRow(doc, row)` — splice row, return `{ deleted }`
- [x] Export from `src/core/index.ts`
- [x] Reuse `CsvParseError` for invalid row/column/values

---

## Task 3: Extend CLI arg parsing

- [x] Add to `ParsedArgs`: `row`, `column`, `value`, `values` (parsed JSON string)
- [x] Parse flags: `--row`, `--column`, `--value`, `--values`
- [x] Add `validateCommandArgs(command, args)` — per-command required flags
- [x] Update usage string to list all commands

---

## Task 4: Implement `get` command

- [x] Load file → `getCell` → print JSON (no write)
- [x] Verify with fixtures

---

## Task 5: Implement `set` command

- [x] Load file → `setCell` → `saveCsvFile` → print JSON with `previous` + `current`
- [x] Verify file on disk via `bun run cli -- rows ...`

---

## Task 6: Implement `add-row` and `delete-row`

- [x] `add-row` — parse `--values` JSON, validate keys against columns, append, save
- [x] `delete-row` — remove row at index, save, return deleted values
- [x] Verify row count changes via `schema` command

---

## Task 7: Verify and document

- [x] Run full manual test script on `fixtures/sample.csv` (copy to `/tmp` to avoid dirtying fixture)
- [x] Run `bun run lint`
- [x] Update README CLI section with new commands
- [x] Update README status

---

## Acceptance criteria

1. All four mutating/read cell commands work headless with JSON output
2. Every mutation writes to disk immediately
3. `set` returns `previous` value
4. `delete-row` returns deleted row data
5. Core mutations shared with GUI (no CLI-only write logic)

---

## Follow-up specs

- Attach mode (`~/.csv007/sessions.json` + HTTP client in CLI)
- Drag-and-drop file open in GUI
- CLI `get`/`set` routing to open GUI session when file is attached
