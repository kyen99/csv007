# Standards for Mutating CLI Commands

Extends `agent-os/specs/2026-06-13-1600-core-cli-read/standards.md`.

## JSON response envelope

Unchanged: `{ ok: true, data }` / `{ ok: false, error: { code, message } }`, exit 1 on error.

## Commands

```bash
bun run cli -- get  --file path.csv --row 0 --column name
bun run cli -- set  --file path.csv --row 0 --column name --value "Alice"
bun run cli -- add-row --file path.csv --values '{"name":"Dan","email":"d@x.com","city":"NYC"}'
bun run cli -- delete-row --file path.csv --row 1
```

All accept `--no-header` (column keys become `colN`).

## Response shapes

### get

```json
{
  "ok": true,
  "data": {
    "file": "/abs/path.csv",
    "row": 0,
    "column": "name",
    "value": "Alice"
  }
}
```

### set

```json
{
  "ok": true,
  "data": {
    "file": "/abs/path.csv",
    "row": 0,
    "column": "name",
    "previous": "Alice",
    "current": "Alicia"
  }
}
```

### add-row

```json
{
  "ok": true,
  "data": {
    "file": "/abs/path.csv",
    "row": 3,
    "values": { "name": "Dan", "email": "d@x.com", "city": "NYC" }
  }
}
```

### delete-row

```json
{
  "ok": true,
  "data": {
    "file": "/abs/path.csv",
    "row": 1,
    "deleted": { "name": "Bob", "email": "bob@example.com", "city": "Seattle" }
  }
}
```

## Error codes (added)

| Code | When |
| --- | --- |
| `INVALID_CELL` | Bad row/column on get/set/delete |
| `INVALID_VALUES` | Malformed or incomplete `--values` JSON for add-row |

## Core API (new)

```ts
getCell(doc, row, column): string
addRow(doc, values: Record<string, string>): { row: number }
deleteRow(doc, row): { deleted: Record<string, string> }
```

Each mutating CLI command: load → mutate → `saveCsvFile` → respond.
