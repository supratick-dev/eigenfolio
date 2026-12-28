---
name: add-plate
description: >-
  Create a new Eigenfolio interactive plate end to end: scene spec, pure scene
  component, zustand store wiring, Vitest unit test, and Python math fixture
  if new client-side math is introduced. Use when adding a new lesson plate.
---

# Add Plate

## Steps

1. **Define the plate folder** under `src/plates/<plate-slug>/`:
   - `spec.ts`: export a `SceneSpec` object validated with `parseSceneSpec` from `@/contract/validate`.
   - `<PlateName>Plate.tsx`: pure React component combining the 3D scene and parameter bindings.
2. **Add pure math (if needed)** in `src/engine/<domain>/`:
   - Keep all frame-rate calculations free of React imports.
   - If introducing a new numerical algorithm, follow the `math-fixture` skill to cross-check it against `services/api/src/eigenfolio_api/math_ref.py`.
3. **Add 3D scene primitives (if needed)** in `src/scenes/`:
   - Respect `20-react-three.md` (handles are the only interactive elements, respect `prefers-reduced-motion`, low geometry count).
4. **Wire state** in `src/stores/` with zustand so handle drags and equation edits stay synchronized without network calls.
5. **Write Vitest tests** in `src/plates/<plate-slug>/<plate-slug>.test.ts` verifying spec validation and engine state updates.
6. **Verify** by running `pnpm verify`.
