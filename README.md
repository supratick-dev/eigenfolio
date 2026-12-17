# Eigenfolio

Interactive 3D visualiser that teaches the mathematics behind machine learning and data science through finance. Each lesson is a **plate**: a live 3D scene where dragging a handle updates the equation and editing the equation updates the scene.

## Live Preview

- **Web app (Vercel):** https://eigenfolio-83ox9w1co-supraticksaharoy45-1391s-projects.vercel.app
- **Design system showcase (`/dev/system`):** https://eigenfolio-83ox9w1co-supraticksaharoy45-1391s-projects.vercel.app/dev/system

## Prerequisites

- **Node.js 22+** (see `.nvmrc`) and **pnpm**
- **Python 3.12** (see `.python-version`) and **uv**

## First-time setup

```sh
make setup
cp .env.example .env
```

## Daily commands

Branching model: `main` is stable, `dev` is where day-to-day work happens, and `feat/*` branches are for focused work.

- `make web` (`pnpm dev`) — start the Vite web app (preview: https://eigenfolio-83ox9w1co-supraticksaharoy45-1391s-projects.vercel.app)
- `make api` — start the FastAPI service at `http://localhost:8000`
- `make verify` — run Biome lint, TypeScript check, Vitest, Vite build, Ruff, and pytest
- `pnpm schema` — export `SceneSpec` JSON Schema from Python and regenerate TypeScript types
- `make fixtures` — regenerate NumPy reference fixtures for TypeScript math cross-checks

## Repository map

```text
├── .agents/                  # Antigravity rules, skills, and workflows
├── .github/workflows/        # CI checks (web, python, schema drift)
├── docs/                     # Architecture, decisions, and design token docs
├── scripts/                  # Schema export and math fixture generators
├── services/api/             # Python 3.12 FastAPI + NumPy/SciPy/SymPy service
│   ├── src/eigenfolio_api/   # Endpoints, math_ref.py, scene_spec.py
│   └── tests/                # pytest suite
└── src/
    ├── contract/             # Generated schema.json, TS types, Zod validator
    ├── engine/               # Pure TypeScript math & scene logic (no React)
    ├── pages/                # Route shells (Landing, Workspace)
    ├── plates/               # Lesson plates (one folder per plate)
    ├── scenes/               # React Three Fiber 3D scene components
    ├── stores/               # Zustand state stores (including theme)
    └── styles/               # Daylight Instrument tokens.css & global.css
```
