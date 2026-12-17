# Phase 01 — Design System in Code

Branch: `phase/01-design-system`  
Figma source: `https://www.figma.com/design/Efcc1YM7Owk3z38SJBjhcv`

## What was built

- **Design tokens (`src/styles/tokens.css`, `src/styles/global.css`):**
  - Day and Night colour tokens switched via `data-theme` on `<html>`, exposed to Tailwind v4 `@theme`.
  - 4px-base spacing scale (`4` to `96`), role-based radii (`6px` input/button, `10px` panel, `16px` canvas, `9999px` handle), full type scale (`Display` 56/60 through `Micro` 12/16), motion durations/spring easing, and `--ef-shadow-predict`.
  - `@media (prefers-reduced-motion: reduce)` rule capping transition/animation durations at `0.01ms`.
- **Theme store (`src/stores/theme.ts`, `index.html`):**
  - `useThemeStore` supporting `mode: "system" | "day" | "night"`, persisted in `localStorage` (`eigenfolio-theme`), with live `prefers-color-scheme` listener when `mode === "system"`.
  - Pre-hydration no-flash script in `index.html`.
- **Typography & `Num` (`src/components/Num.tsx`):**
  - Self-hosted Hanken Grotesk and IBM Plex Mono via `@fontsource`.
  - `Num` and `formatNumeric` for locale-independent, finite-safe mono numeral formatting.
- **Owl & UI Components (`src/components/`):**
  - `Owl` (`mark`, `guide`, `camera` left/centre/right, `blink` 3 frames) and `OwlThemeSwitch` (40x28 Day half-lidded / Night glowing control-blue pupils) using clean inline SVG with `currentColor` and token variables.
  - `Button` (`primary`, `quiet`), `Toggle`, `Slider`, `LegendChip`, `ValueChip`, `Tooltip`, `ScrubField` (`role="spinbutton"`, pointer drag, Arrow/Shift/Alt steps, text entry validation, finite/clamped formatting), `Handle2D` (`rest`, `hover`, `dragging`), `PerchStep` (`done`, `current`, `upcoming`), and `PredictCard`.
- **System showcase (`src/pages/SystemPage.tsx` at `/dev/system`):**
  - Interactive showcase of all semantic tokens, typography scale, Owl variants, controls, and PredictCard in Day and Night themes.

## Test results

| Check | Command | Status |
|---|---|---|
| Docs & token contract | `pnpm docs:check` | PASS |
| Biome lint & format | `pnpm lint` | PASS |
| TypeScript check | `pnpm typecheck` | PASS |
| Vitest unit, property, contrast & token guard | `pnpm test` | PASS (9 files, 37 tests) |
| Vite production build | `pnpm build` | PASS |
| Playwright E2E, axe-core, reduced motion, baselines | `pnpm exec playwright test` | PASS (7 tests) |
| Python Ruff & Pytest | `uv run --directory services/api ruff check . && uv run --directory services/api pytest` | PASS (8 tests) |
| Schema drift check | `pnpm schema && git diff --exit-code src/contract/` | PASS |

## Deviations & deferred items

- **Figma MCP live parity export (`docs/phases/assets/01/`):** Deferred because the Starter-plan Figma MCP tool call limit was reached during Phase 01 input inspection. Proceeding with Option 2 was approved by the owner; tokens, type scale, Owl geometry, and component specs were implemented from `docs/PRODUCT-DECISIONS.md` and the `Eigenfolio, design v1` Figma build.
- **Contrast note:** Per D-07 and WCAG AA checks, `result` (`#D98A00`) is never used as text on light grounds (enforced by `src/styles/contrast.test.ts`), and `risk` (`#D6402F`) is paired with labels or placed on `surface` (`#FFFFFF`, ≥ 4.5:1).

## Baselines

- `tests/e2e/system.spec.ts-snapshots/system-desktop-day-chromium-darwin.png`
- `tests/e2e/system.spec.ts-snapshots/system-desktop-night-chromium-darwin.png`
- `tests/e2e/system.spec.ts-snapshots/system-mobile-day-chromium-darwin.png`
- `tests/e2e/system.spec.ts-snapshots/system-mobile-night-chromium-darwin.png`
