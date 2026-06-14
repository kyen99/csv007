# Tech Stack

## Runtime & Language

- **Bun** — JavaScript/TypeScript runtime for CLI and main process
- **TypeScript** — project language

## Desktop Framework

- **Electrobun 1.x** — cross-platform desktop shell (macOS, Windows, Linux)
- Main process entry: `src/bun/index.ts`
- Bundled via `electrobun dev` / `electrobun build`

## Frontend (GUI)

- **React** — spreadsheet grid UI
- **Vite** — renderer bundling and hot module reload during development
- **Tailwind CSS** — styling
- **shadcn/ui** — component primitives (`components/ui/`)
- View source in `src/mainview/`, loaded via `views://` URLs configured in `electrobun.config.ts`

## CLI

- **Plain Bun entrypoint** — `src/cli/index.ts`, separate from the packaged `.app`
- JSON stdout for all commands (`--pretty` optional later)
- Attach mode via local HTTP to running GUI + session registry at `~/.csv007/sessions.json`

## Shared Core

- **CSV engine** — `src/core/` shared by CLI and GUI (thin wrapper, not hand-rolled parsing)
- **[Papa Parse](https://www.papaparse.com/)** (`papaparse`) — parse/unparse CSV; works in Bun and the browser
- Schema (headers), row/cell mutations, and write-through persistence live in `src/core/` on top of Papa Parse

## Database

N/A — file-based; CSV on disk is the source of truth.

## Build & Dev Tools

- `bun install` — dependency management
- **Biome** — linting and formatting (`bun run lint`, `bun run lint:fix`)
- **Vite** — HMR for the React renderer during development
- `electrobun dev` / `electrobun dev --watch` — desktop shell + main process
- `electrobun build` — production packaging

## Other

- No cloud dependency — local-first desktop app
- IPC: `Bun.serve` HTTP for attach-mode CLI ↔ GUI communication
