# References for Attach Mode

## Codebase

### src/bun/index.ts

- **Relevance:** Owns `currentDoc`, RPC handlers, window lifecycle
- **Key patterns:** `loadFile` sets doc; `setCell` mutates + saves; add attach server + session register here

### src/cli/index.ts

- **Relevance:** All command implementations to extract into shared runner
- **Key patterns:** `loadCsvFile` headless path; JSON stdout

### src/mainview/App.tsx + CsvGrid.tsx

- **Relevance:** Must react to `documentUpdated` message from Bun
- **Key patterns:** React state holds `LoadedCsv`; refresh rows on external mutation

### src/shared/rpc.ts

- **Relevance:** Extend webview messages with `documentUpdated`

### Prior specs

- `2026-06-13-1600-core-cli-read` — CLI envelope
- `2026-06-13-1700-gui-spreadsheet-grid` — RPC + write path
- `2026-06-13-1800-cli-mutate-commands` — full command set

## Product docs

- README attach architecture (`~/.csv007/sessions.json`, localhost HTTP)
- Roadmap shared behavior: attach by file path, last-write-wins

## External

- Electrobun `Bun.serve` (already used internally for webview RPC sockets)
- Electrobun webview RPC messages (browser ← bun push)
