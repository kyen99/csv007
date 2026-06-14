# Standards for Attach Mode

## Session registry

**Path:** `~/.csv007/sessions.json`

```json
{
  "/absolute/path/to/file.csv": {
    "port": 4747,
    "pid": 12345
  }
}
```

- Written when GUI loads a file via `loadFile`
- Removed when file is closed or replaced (or app exits)
- Keys are absolute paths from `path.resolve()`

## Attach HTTP API

**Endpoint:** `POST http://127.0.0.1:{port}/cli`

**Request body:**
```json
{
  "command": "set",
  "file": "/absolute/path/to/file.csv",
  "header": true,
  "row": 0,
  "column": "name",
  "value": "Alice"
}
```

Fields mirror CLI parsed args (`limit`, `offset`, `values`, etc. as needed).

**Response:** Same JSON envelope as CLI stdout (HTTP 200 always; check `ok` field).

## CLI attach resolution

1. Resolve `--file` to absolute path
2. Read `~/.csv007/sessions.json`
3. If entry exists for path → `POST /cli` to `{ port }`
4. Else → existing headless path
5. If attach request fails (connection refused) → fall back to headless

## GUI push message

Extend `CsvRpcType` webview messages:

```ts
documentUpdated: {
  file: string;
  columns: string[];
  rowCount: number;
  rows: Record<string, string>[];
}
```

Sent after any attach-server mutation when the affected file is the open document.

## Error codes (added)

| Code | When |
| --- | --- |
| `ATTACH_MISMATCH` | Attach request file path doesn't match open document |
| `NO_SESSION` | Internal — registry miss (CLI falls back silently to headless) |
