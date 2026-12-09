# Architecture

## Overview

Eigenfolio is split into two cooperating halves connected by a typed `SceneSpec` contract:

1. **Web app (`src/`)**: Vite, React 19, TypeScript, React Three Fiber, Tailwind CSS v4, Zustand, Zod, mathjs, and KaTeX.
2. **Python service (`services/api/`)**: Python 3.12, FastAPI, Pydantic v2, NumPy, SciPy, and SymPy.

## Client-Side Live Math Principle

**Live math runs in the browser at full frame rate.** Dragging a 3D handle or scrubbing a parameter never issues a network request. All interactive linear algebra, geometry, and equation updates live in `src/engine/` as pure TypeScript modules and are cross-checked against NumPy ground-truth fixtures (`scripts/gen_fixtures.py` → `src/engine/math/__fixtures__/linalg.json`).

Python (`services/api/src/eigenfolio_api/math_ref.py`) is reserved for:

- Heavy numerical solving and symbolic verification
- Reference ground-truth implementations
- Future LLM-backed problem compilation

## Scene-Spec Contract

`services/api/src/eigenfolio_api/scene_spec.py` is the single source of truth for the `SceneSpec` contract (`version`, `title`, ordered `beats`, and typed `objects`: `vector`, `matrix_transform`, `surface`, `point_cloud`, `ellipsoid`, `slider`).

`pnpm schema` runs `scripts/export_schema.py` to emit `src/contract/schema.json` and generates `src/contract/scene-spec.generated.ts`. Runtime validation in the browser uses Zod 4's `z.fromJSONSchema` (`src/contract/validate.ts`).

## Future "Bring a Problem" Pipeline

When implemented, user-submitted problems will flow through:

1. **Parse** — extract entities, constraints, and financial/ML framing.
2. **Map to concept graph** — identify the underlying mathematical structures (eigen-decomposition, covariance, optimisation, etc.).
3. **Solve in Python** — compute exact or numerical reference values in `math_ref.py`.
4. **Plan a scene spec** — compile a valid `SceneSpec` targeting the concept's visual primitives.
5. **Script the beats** — order pedagogical beats and initial handle states.
6. **Render** — load the `SceneSpec` into the browser's React Three Fiber engine.
7. **Verify** — validate the spec against the JSON Schema and check client-side numbers against Python reference outputs.
