# Standards for GUI Spreadsheet Grid

## RPC response envelope

Match CLI conventions for predictable agent/human tooling later:

Success:
```json
{ "ok": true, "data": { ... } }
```

Error:
```json
{ "ok": false, "error": { "code": "...", "message": "..." } }
```

## RPC methods (Bun handlers)

| Method | Params | Response `data` |
| --- | --- | --- |
| `openFileDialog` | `{}` | `{ cancelled: boolean, file?: string }` |
| `loadFile` | `{ file: string }` | `{ file, columns, rowCount, rows }` — rows paginated optional later; send all rows for v1 |
| `setCell` | `{ row: number, column: string, value: string }` | `{ row, column, previous, current, file }` |

## Error codes

| Code | When |
| --- | --- |
| `NO_FILE_OPEN` | `setCell` called before a file is loaded |
| `INVALID_CELL` | Row or column out of range |
| `FILE_NOT_FOUND` | Path missing on load |
| `PARSE_ERROR` | CSV parse/write failed |
| `DIALOG_CANCELLED` | Not an error — `openFileDialog` returns `{ cancelled: true }` |

## Core write API (new)

```ts
setCell(doc: CsvDocument, row: number, column: string, value: string): { previous: string }
saveCsvFile(doc: CsvDocument): Promise<void>
```

## UI conventions

- shadcn components in `src/mainview/components/ui/`
- Feature components in `src/mainview/components/`
