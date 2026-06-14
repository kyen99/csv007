# CLI `open` Command — Shaping Notes

## Scope

Add `open --file path.csv` so agents can push a CSV into the running GUI (or auto-launch the `.app` if none is running), completing the agent-write → human-review → agent-revise loop.

**In scope**
- `~/.csv007/app.json` app registry (`{ port, pid }`) registered on app launch
- Attach server handles `open` command (bypasses NO_FILE_OPEN / ATTACH_MISMATCH guards)
- CLI `open` command: find app → POST open, or spawn `.app` then POST open
- GUI sync via existing `documentOpened` RPC message
- Auto-spawn via `open -a <csv007.app>` (not dev:hmr)

**Out of scope**
- Drag-and-drop
- `--launch` flag (always spawn when needed)
- Multi-file tabs
- Attaching to Vite dev server

## Decisions

- **Agent testing uses `.app`** — not `dev:hmr`; human dev stays separate
- **App not running** — auto-spawn `.app`, poll `app.json` up to 60s
- **File already open** — replace (same as File → Open)
- **Default app path** — `build/dev-macos-arm64/csv007-dev.app`; override via `~/.csv007/config.json` → `appPath`
- **Spawn command** — macOS `open -a <path>` (Launch Services)

## Context

- **Visuals:** None
- **References:** attach-mode spec, `src/bun/index.ts` openFileByPath, `src/core/sessions.ts`
- **Product alignment:** Dual-audience agent→human handoff — agent creates CSV, opens in GUI, human reviews, agent revises via attach

## Standards Applied

- CLI JSON envelope (prior specs)
- GUI RPC `documentOpened` message pattern
