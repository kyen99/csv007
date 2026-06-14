# Standards for CLI `open` Command

The following standards apply to this work (from prior CLI/GUI specs; agent-os standards index is empty).

---

## CLI JSON envelope

All CLI output uses `{ ok: true, data }` or `{ ok: false, error: { code, message } }`.

New error codes: `APP_NOT_FOUND`, `SPAWN_FAILED`, `OPEN_FAILED`.

---

## Attach HTTP transport

`POST /cli` with JSON body mirroring parsed CLI args. Response = same envelope as headless CLI.

---

## GUI RPC messages

Bun → webview `documentOpened` with `LoadedCsv` snapshot after successful open.
