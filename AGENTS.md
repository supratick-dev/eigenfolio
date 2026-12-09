# Eigenfolio

Interactive 3D visualiser that teaches the mathematics behind ML and data science through finance. Each lesson is a "plate": a live 3D scene where dragging a handle updates the equation and editing the equation updates the scene.

## Stack

- **Web:** Vite, React 19, TypeScript, React Router, Three.js (`@react-three/fiber`, `@react-three/drei`), Tailwind CSS v4, zustand, zod, mathjs, KaTeX, Hanken Grotesk, IBM Plex Mono.
- **Quality (Web):** pnpm, Node 22, Biome, Vitest.
- **API (`services/api`):** Python 3.12, uv, FastAPI, Pydantic v2, NumPy, SciPy, SymPy, pytest, Ruff.

## Commands

- `make setup` — install web (`pnpm install`) and Python (`uv sync`) dependencies.
- `make web` / `pnpm dev` — start the Vite dev server (`http://localhost:5173`).
- `make api` — start the FastAPI server (`http://localhost:8000`).
- `pnpm schema` — export `SceneSpec` JSON Schema from Pydantic and regenerate TypeScript types.
- `make fixtures` — regenerate NumPy reference math fixtures.
- `make verify` — run Biome, TypeScript, Vitest, Vite build, Ruff, and pytest.

## Architecture Principle

**Live math runs in the browser at full frame rate.** Never make a network call on pointer drag or slider scrub. Python handles heavy solving, reference math (`math_ref.py`), verification, and future LLM scene compilation.

## Do Not

- Do not build a chat UI or answer-generator UI — the visuals are the product.
- Do not hard-code hex colours, spacing, or radii in `src/`; use `src/styles/tokens.css`.
- Do not commit secrets or read/print/edit `.env` files.
- Do not edit `src/contract/schema.json` or `src/contract/scene-spec.generated.ts` by hand; run `pnpm schema`.
