# Decision Records

## 1. Stack Selection

- **Decision:** Vite + React 19 + TypeScript + React Three Fiber + Tailwind CSS v4 + Zustand + Zod + mathjs + KaTeX for the web; Python 3.12 + uv + FastAPI + Pydantic v2 + NumPy/SciPy/SymPy for the API.
- **Rationale:** Keeps 60fps interactive 3D rendering and live math in the browser while leveraging Python's scientific stack for ground-truth verification and future problem compilation.

## 2. Single-Repo Contract (`src/contract/`) vs. Workspace Package

- **Decision:** Export `SceneSpec` JSON Schema directly to `src/contract/schema.json` and generate `src/contract/scene-spec.generated.ts`, validated at runtime with Zod 4 (`z.fromJSONSchema`).
- **Rationale:** Avoids pnpm workspace/package-build indirection during early foundation work while keeping a strict, CI-enforced single source of truth in `scene_spec.py`. Can be promoted to `packages/scene-spec/` later without changing the schema format.

## 3. Daylight Instrument Design Token System

- **Decision:** Store all colour, spacing, and radius tokens in `src/styles/tokens.css` as CSS custom properties under `[data-theme="day"]` and `[data-theme="night"]`, exposed to Tailwind CSS v4 via `@theme`.
- **Rationale:** Ensures zero runtime CSS-in-JS overhead, prevents theme flash via an inline pre-paint script in `index.html`, and guarantees semantic colour consistency (`control` blue, `result` amber, `risk` red).

## 4. Branching & Auto-Checkpoint Workflow

- **Decision:** Keep `main` stable and fast-forward-only from `dev`; run day-to-day work on `dev` or `feat/*` with `.githooks/` and `scripts/autocommit.mjs`.
- **Rationale:** Produces a granular, secret-free Conventional Commit history while keeping `main` verified before promotion.
