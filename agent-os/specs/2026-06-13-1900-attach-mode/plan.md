# Plan: Attach Mode

## Task 1: Save spec documentation ✅

Create `agent-os/specs/2026-06-13-1900-attach-mode/`.

---

## Task 2: Extract shared CLI command runner

- [x] Create `src/cli/commands.ts` — `runCommand(args: ParsedArgs): Promise<RpcResult<unknown>>`
  - Move command dispatch + core calls out of `src/cli/index.ts`
  - Returns `{ ok, data }` object (not printed)
- [x] Refactor `src/cli/index.ts` to call `runCommand` + print result
- [x] No behavior change — existing CLI tests still pass

---

## Task 3: Session registry module

- [x] Create `src/core/sessions.ts` (or `src/bun/sessions.ts`):
  - `registerSession(filePath, { port, pid })`
  - `unregisterSession(filePath)`
  - `lookupSession(filePath)` → `{ port, pid } | null`
  - Read/write `~/.csv007/sessions.json` (create dir if needed)
- [x] Normalize paths with `path.resolve()`

---

## Task 4: Attach HTTP server in Bun

- [x] Create `src/bun/attach-server.ts`:
  - `startAttachServer()` — `Bun.serve` on port `0` (OS-assigned) or fixed range
  - `POST /cli` → parse body → validate file matches `currentDoc.filePath` → `runCommand` → JSON response
  - On mutation commands: notify GUI (Task 5)
- [x] Wire into `src/bun/index.ts` — start server on app launch
- [x] On `loadFile` success: register session with port + `process.pid`
- [x] On loading a different file: unregister previous path first

---

## Task 5: GUI refresh on attach mutations

- [x] Add `documentUpdated` to `CsvRpcType` webview messages
- [x] Bun: after attach mutation, `win.webview.rpc.send.documentUpdated({ ... })` with current doc snapshot
- [x] React: subscribe in `App.tsx` / `electroview.ts` — update grid state when file matches

---

## Task 6: CLI attach client

- [x] Create `src/cli/attach.ts`:
  - `tryAttachCommand(args: ParsedArgs)` — lookup session, POST to localhost, return result or `null` (fallback)
- [x] Update `src/cli/index.ts`:
  - Resolve file path before running
  - Try attach first, then headless `runCommand`

---

## Task 7: Verify and document

- [x] Manual test:
  1. `bun start` → open `fixtures/sample.csv` in GUI
  2. `bun run cli -- set --file fixtures/sample.csv --row 0 --column name --value "FromCLI"` (from another terminal)
  3. Grid updates without reload; file on disk updated
  4. `bun run cli -- schema --file fixtures/sample.csv` returns attach response while app open
  5. Close app → CLI falls back to headless
- [x] Run `bun run lint`
- [x] Update README status (attach mode done)

---

## Acceptance criteria

1. CLI commands auto-route to GUI session when file is open in app
2. Mutations via attach update grid + disk
3. Headless fallback works when app is closed or file not open
4. Session registry reflects open file path
5. No duplicate command logic between CLI and attach server

---

## Follow-up specs

- Drag-and-drop file open
- Multi-tab / multi-file sessions
- `--headless` flag to bypass attach
- GUI row add/delete buttons
