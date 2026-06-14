# References for Core + Headless CLI (schema, rows)

## Product docs

### agent-os/product/roadmap.md

- **Relevance:** Defines MVP CLI commands and shared behavior
- **Key patterns:** `schema`, `rows --limit --offset`; headers default; JSON output

### agent-os/product/tech-stack.md

- **Relevance:** Papa Parse in `src/core/`; CLI as plain Bun entrypoint
- **Key patterns:** Two entrypoints sharing core; no database

## External

### Papa Parse

- **Location:** https://www.papaparse.com/docs
- **Relevance:** Parse CSV strings/files with header support
- **Key patterns:** `Papa.parse(text, { header: true, skipEmptyLines: true })`

### Prior scaffold spec

- **Location:** `agent-os/specs/2026-06-13-1500-scaffold-react-vite-shadcn/`
- **Relevance:** Established project layout; `src/core/` and `src/cli/` not yet created

## Current codebase

- **Location:** `src/bun/index.ts`, `src/mainview/`
- **Relevance:** GUI exists but does not import core yet — no changes needed in this slice
