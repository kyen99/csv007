# Plan: Scaffold React + Vite + Tailwind + shadcn

## Task 1: Save spec documentation ✅

Create `agent-os/specs/2026-06-13-1500-scaffold-react-vite-shadcn/` with plan, shape, standards, references.

---

## Task 2: Add Vite + React + Tailwind dependencies and config

- [x] Add deps from `react-tailwind-vite` template: `react`, `react-dom`, `vite`, `@vitejs/plugin-react`, `tailwindcss`, `postcss`, `autoprefixer`, `concurrently`, `@types/react`, `@types/react-dom`, `typescript`
- [x] Add `vite.config.ts` (root `src/mainview`, outDir `../../dist`)
- [x] Add `tailwind.config.js` (content paths include `components/**`)
- [x] Add `postcss.config.js`
- [x] Add `dist/` to `.gitignore`

## Task 3: Migrate renderer to React

- [x] Remove vanilla files: `src/mainview/index.ts`
- [x] Add `src/mainview/index.html`, `main.tsx`, `App.tsx`, `index.css` (Tailwind directives)
- [x] Replace `App.tsx` with minimal csv007 placeholder shell

## Task 4: Update ElectroBun main process and config

- [x] Rewrite `electrobun.config.ts`:
  - App name `csv007`, identifier `dev.csv007.app`
  - Remove `views.mainview.entrypoint` and old copy paths
  - Copy from `dist/index.html` and `dist/assets`
  - Add `watchIgnore: ["dist/**"]`
- [x] Update `src/bun/index.ts` with Vite HMR URL detection (from template)
- [x] Window title: `csv007`

## Task 5: Update package.json scripts

- [x] `"start": "vite build && electrobun dev"`
- [x] `"dev": "electrobun dev --watch"`
- [x] `"dev:hmr": "concurrently \"bun run hmr\" \"bun run start\""`
- [x] `"hmr": "vite --port 5173"`
- [x] `"build": "vite build && electrobun build"`

## Task 6: Init shadcn/ui

- [x] Add shadcn deps: `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`, `@radix-ui/react-slot`
- [x] Add `@/` path alias in `vite.config.ts` and `tsconfig.json`
- [x] Add `src/mainview/lib/utils.ts` (`cn` helper)
- [x] Add `components.json` configured for `src/mainview`
- [x] Extend `tailwind.config.js` + `index.css` with shadcn CSS variables theme
- [x] Add `src/mainview/components/ui/button.tsx` (shadcn Button)
- [x] Use Button in `App.tsx` to verify setup

## Task 7: Verify and update docs

- [x] Run `bun install`
- [x] Run `bun start` — app opens with bundled view (no HMR)
- [ ] Run `bun run dev:hmr` — HMR works, edit `App.tsx` and see live update
- [x] Update README **Status** section to reflect new stack baseline

---

## Acceptance criteria

1. `bun start` opens csv007 window with React + Tailwind UI
2. `bun run dev:hmr` enables Vite hot reload on `src/mainview/**`
3. shadcn Button renders correctly with theme tokens
4. No leftover hello-world vanilla renderer files
5. Product docs unchanged except README status
