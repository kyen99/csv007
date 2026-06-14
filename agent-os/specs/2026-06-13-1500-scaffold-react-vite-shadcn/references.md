# References for Scaffold React + Vite + Tailwind + shadcn

## Similar Implementations

### ElectroBun react-tailwind-vite template

- **Location:** Official template via `bunx electrobun init react-tailwind-vite`
- **Relevance:** Canonical Vite + React + Tailwind integration for Electrobun
- **Key patterns:**
  - `vite.config.ts` — root `src/mainview`, outDir `../../dist`
  - `electrobun.config.ts` — no `views.entrypoint`; copies from `dist/` instead
  - `src/bun/index.ts` — `getMainViewUrl()` probes Vite on port 5173 in dev
  - `package.json` — `dev:hmr` uses `concurrently` for Vite + electrobun

### Current csv007 hello-world (to replace)

- **Location:** `src/mainview/index.ts`, `index.html`, `index.css`
- **Relevance:** Legacy vanilla renderer; delete after React migration
- **Key patterns:** Old `views.entrypoint` + manual copy in `electrobun.config.ts` — remove

### shadcn/ui + Vite

- **Location:** [shadcn Vite docs](https://ui.shadcn.com/docs/installation/vite)
- **Relevance:** `components.json`, Tailwind CSS variables, `@/` path alias, `lib/utils.ts`
