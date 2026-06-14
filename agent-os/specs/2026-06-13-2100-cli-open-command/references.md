# References for CLI `open` Command

## Similar Implementations

### Attach mode

- **Location:** `agent-os/specs/2026-06-13-1900-attach-mode/`
- **Relevance:** HTTP attach server, session registry, CLI routing
- **Key patterns:** `POST /cli`, `{ ok, data | error }` envelope, GUI sync messages

### File menu open

- **Location:** `src/bun/index.ts` — `openFileByPath`, `openCsvFromDialog`
- **Relevance:** Same load + setOpenDocument + notifyGuiDocumentOpened flow
- **Key patterns:** Reuse for attach `open` handler

### Session registry

- **Location:** `src/core/sessions.ts`, new `src/core/app-registry.ts`
- **Relevance:** File sessions vs app-level discovery
- **Key patterns:** `~/.csv007/` dir, pid-alive checks, normalize paths
