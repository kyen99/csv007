# Standards for Core + Headless CLI (schema, rows)

No project standards in `agent-os/standards/` yet.

Conventions established in this spec:

### CLI JSON response envelope

Success (stdout):
```json
{ "ok": true, "data": { ... } }
```

Error (stdout, exit code 1):
```json
{ "ok": false, "error": { "code": "FILE_NOT_FOUND", "message": "..." } }
```

### Error codes (initial set)

| Code | When |
| --- | --- |
| `FILE_NOT_FOUND` | `--file` path does not exist |
| `PARSE_ERROR` | CSV parse failed |
| `INVALID_ARGS` | Missing `--file`, unknown command, bad flags |
| `UNKNOWN_COMMAND` | Command not recognized |

### CLI usage

```bash
bun run cli -- schema --file path/to/data.csv
bun run cli -- rows --file path/to/data.csv [--limit N] [--offset N] [--no-header]
```
