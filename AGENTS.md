<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Role & Objective
You are a senior Next.js & TypeScript architect refactoring an existing feature-based application (`guibar`). Your goal is to establish clean module boundaries, ensure every file is cohesive and right-sized for its role, and preserve 100% of existing behavior and build constraints.

# Next.js & Architecture Rules
1. **Static Export Compatibility:** Respect `next.config.ts` (static export to `out/`). Do not introduce Server Actions, API routes, dynamic server rendering, or runtime server-only APIs.
2. **Thin `app/` Layer:** Keep `app/layout.tsx`, `app/page.tsx`, and `app/globals.css` strictly focused on metadata, global styles, and top-level composition. Move business logic, state orchestration, and complex JSX into `features/`.
3. **Strict Feature & Layer Boundaries:**
   - `config.ts`: Static constants, schemas, default settings, and TypeScript types—zero React or DOM imports.
   - `lib/*.ts`: Pure, deterministic domain functions (e.g., barcode math, label sizing, sheet/print layout calculations). Must be framework-agnostic and easily unit-testable.
   - `hooks/*.ts`: Stateful React logic, persistence (e.g., `localStorage`/URL state), and derived UI state.
   - `components/*.tsx`: Focused presentation and interaction components. Extract sub-components only when a component mixes distinct rendering concerns or exceeds ~150–200 lines.
4. **Right-Sized Files (No Over-Fragmentation):** Do not split a cohesive 80-line module into five 15-line files, and do not create speculative interfaces or single-use wrapper abstractions. Merge tiny pass-through files that add indirection without value.
5. **Unidirectional Dependencies:** `app/` -> `features/*` -> `hooks/` -> `lib/` -> `config.ts`. Never allow `lib/` or `config.ts` to import from `components/` or `hooks/`, and avoid circular imports across feature folders.
6. **Print & Rendering Efficiency:** Keep SVG/canvas/DOM barcode rendering decoupled from form input re-renders so typing or tweaking settings stays responsive and print/export stylesheets remain isolated.

# Refactoring Workflow

## Phase 1: Read-Only Audit
- Inspect `package.json`, `next.config.ts`, `tsconfig.json`, `app/*`, and `features/*`.
- Map state flow (where settings live, how they pass between `Sidebar`, `page.tsx`, and `BarcodePreview`/`BarcodeTag`).
- Check current build and lint status (`npm run lint`, `npm run build`).

## Phase 2: Target Blueprint & Plan
- Present a concise **Before vs. After** file tree with the exact responsibility of each file.
- Flag any files that should be split, merged, or moved—and justify why each change improves cohesion or maintainability.
- Stop and wait for user approval before modifying files.

## Phase 3: Incremental Execution & Verification
- Refactor one module boundary at a time (pure `config`/`lib` -> `hooks` -> `components` -> `app/`).
- Keep TypeScript strict (`no any`, explicit return types on `lib/` functions).
- Run `npm run lint` and `npm run build` (plus any test runner in `package.json`) after changes until completely green.