# Plan: Core + Headless CLI (schema, rows)

## Task 1: Save spec documentation ✅

Create `agent-os/specs/2026-06-13-1600-core-cli-read/` with plan, shape, standards, references.

---

## Task 2: Add Papa Parse and core module

- [x] `bun add papaparse` and `bun add -d @types/papaparse`
- [x] Create `src/core/types.ts` — `CsvSchema`, `CsvRow`, `CsvDocument`, parse options
- [x] Create `src/core/parse.ts` — `loadCsvFile(path, { header: boolean })` using Papa Parse
- [x] Create `src/core/schema.ts` — `getSchema(doc)` returns column names + row count
- [x] Create `src/core/rows.ts` — `getRows(doc, { limit, offset })` returns sliced data rows
- [x] Create `src/core/index.ts` — re-exports public API

### Core API (target)

```ts
loadCsvFile(filePath: string, options?: { header?: boolean }): CsvDocument
getSchema(doc: CsvDocument): { columns: string[]; rowCount: number }
getRows(doc: CsvDocument, options?: { limit?: number; offset?: number }): CsvRow[]
```

When `header: false`, columns are `col0`, `col1`, … derived from first row width.

---

## Task 3: Build CLI foundation

- [x] Create `src/cli/output.ts` — `printSuccess(data)`, `printError(code, message)`, always JSON + newline
- [x] Create `src/cli/args.ts` — parse `--file`, `--no-header`, `--limit`, `--offset`, command name
- [x] Create `src/cli/index.ts` — dispatch on command; exit 1 on error
- [x] Add `"cli": "bun src/cli/index.ts"` to `package.json` scripts

---

## Task 4: Implement `schema` command

- [x] Load file via core
- [x] Output:

```json
{
  "ok": true,
  "data": {
    "file": "/absolute/path/to/file.csv",
    "header": true,
    "columns": ["name", "email"],
    "rowCount": 42
  }
}
```

---

## Task 5: Implement `rows` command

- [ ] Load file via core
- [x] Apply `--limit` (default: all rows) and `--offset` (default: 0)
- [ ] Output:

```json
{
  "ok": true,
  "data": {
    "file": "/absolute/path/to/file.csv",
    "header": true,
    "columns": ["name", "email"],
    "offset": 0,
    "limit": 10,
    "rows": [
      { "row": 0, "values": { "name": "Alice", "email": "a@example.com" } }
    ]
  }
}
```

With `--no-header`, `values` uses `col0`, `col1`, … keys.

---

## Task 6: Test fixture and manual verification

- [x] Add `fixtures/sample.csv` (header row + a few data rows)
- [x] Verify:

```bash
bun run cli -- schema --file fixtures/sample.csv
bun run cli -- rows --file fixtures/sample.csv --limit 2
bun run cli -- rows --file fixtures/sample.csv --no-header
bun run cli -- schema --file missing.csv   # → ok: false, exit 1
```

- [x] Run `bun run lint`

---

## Task 7: Update docs

- [x] README **Status** — core + read CLI done; grid and mutating commands pending
- [x] README add CLI usage examples

---

## Acceptance criteria

1. `bun run cli -- schema --file <path>` returns valid JSON with columns and row count
2. `bun run cli -- rows --file <path>` returns paginated rows with stable shape
3. `--no-header` switches to `colN` column keys
4. Errors are JSON with non-zero exit code
5. Core module has no CLI or ElectroBun imports (usable from GUI later)

---

## Follow-up specs (not this PR)

- Mutating CLI commands (`get`, `set`, `add-row`, `delete-row`) + write-through
- Attach mode + `~/.csv007/sessions.json`
- GUI open file + spreadsheet grid wired to core
