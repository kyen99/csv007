# Scaffold React + Vite + Tailwind + shadcn — Shaping Notes

## Scope

Replace the hello-world vanilla renderer with the ElectroBun **react-tailwind-vite** stack, then add **shadcn/ui**. Outcome: a running csv007 desktop app with React HMR, Tailwind styling, and shadcn components in `components/ui/`.

Not in scope: CSV core, CLI, spreadsheet grid, attach server.

## Decisions

- **Base from official template** — adopt `react-tailwind-vite` patterns rather than wiring Vite manually from scratch
- **Vite builds to `dist/`** — ElectroBun copies `dist/index.html` and `dist/assets` into the bundle (`electrobun.config.ts`)
- **HMR via Vite dev server** — `bun run dev:hmr` runs Vite on `:5173`; main process loads `http://localhost:5173` when available in dev channel
- **shadcn path** — `src/mainview/components/ui/` with `@/` alias → `src/mainview/`
- **Placeholder UI** — minimal csv007 shell (title + shadcn Button) to prove the stack; grid comes in a later spec
- **Preserve product docs** — keep `agent-os/product/`, README vision; update README status only

## Context

- **Visuals:** None
- **References:** ElectroBun `react-tailwind-vite` template (studied in `/tmp/eb-rtv-scaffold`)
- **Product alignment:** Matches `agent-os/product/tech-stack.md` frontend section

## Standards Applied

None — `agent-os/standards/index.yml` is empty.
