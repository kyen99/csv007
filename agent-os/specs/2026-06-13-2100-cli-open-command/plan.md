# Plan: CLI `open` Command

## Task 1: Save spec documentation ✅

Create `agent-os/specs/2026-06-13-2100-cli-open-command/`.

---

## Task 2: App registry ✅

- [x] `src/core/app-registry.ts` — `app.json`, `registerApp`, `lookupApp`, `waitForApp`, `clearApp`, `readConfig`, `resolveDefaultAppPath`
- [x] Register on attach server start in `src/bun/index.ts`
- [x] Clear on `before-quit`

---

## Task 3: Attach server — handle `open` ✅

- [x] Bypass `NO_FILE_OPEN` / `ATTACH_MISMATCH` for `command === "open"`
- [x] `openFileByPath` injected from `src/bun/index.ts`
- [x] Returns `{ ok, data: LoadedCsv }`, notifies GUI via `documentOpened`

---

## Task 4: CLI `open` command + auto-spawn ✅

- [x] `src/cli/open.ts` — lookup app, spawn `.app` if needed, POST open
- [x] `src/cli/index.ts` — route `open` before attach/headless
- [x] `src/cli/args.ts` — add `open` to commands + validation

---

## Task 5: Error codes + README ✅

- [x] `APP_NOT_FOUND`, `SPAWN_FAILED`, `OPEN_FAILED` in `src/cli/output.ts`
- [x] README agent workflow section

---

## Task 6: Manual verification

- [x] App running → `open --file fixtures/sample.csv` → returns LoadedCsv
- [x] Fix race: `configureAttachServer` before `registerApp` (open works immediately on spawn)
- [ ] Rebuild `.app` (`bun run build`) then test cold spawn (app quit → `open` launches `.app`)
- [ ] After open → `set` via attach updates grid
