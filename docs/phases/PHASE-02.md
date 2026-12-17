# Phase 02 — Math Engine

Branch: `phase/02-math-engine`

## What was built

- **TypeScript numerical core (`src/engine/math/`):**
  - `basics.ts`: `dot`, `cross`, `norm`, `normalise` (zero-safe, no NaN), `matVec`, `matmul`, `transpose`, `trace`, `frobeniusNorm`, `determinant` (closed-form 2×2 and 3×3), `inverse` (closed-form 2×2 and 3×3 with condition estimate and singular guard), and finite-number validation.
  - `eigen.ts`: `symmetricEigen` (closed-form 2×2 and zero-allocation `Float64Array` cyclic Jacobi for 3×3, descending eigenvalues, sign-normalised eigenvectors, `degenerate` flag), `trackEigen` (maximum-absolute-dot-product matching for frame-to-frame temporal coherence), and `projector`.
  - `svd.ts`: `svd` for 2×2, 3×3, and tall 3×2 matrices via one-sided Jacobi (Hestenes), without forming $A^\top A$, with orthonormal basis completion for rank-deficient inputs.
  - `stats.ts`: `covariance` (sample and population), `correlation`, `covarianceFromVolCorr`, `portfolioVariance`, `portfolioVolatility`, `minVarianceWeights` (with singular guard), `pca`, `isPositiveSemidefinite`, and `validateCorrelationMatrix`.
- **Python reference & fixtures (`services/api/`):**
  - `math_ref.py`: `eig_symmetric_desc`, `svd_ref`, `pca_ref`, `min_variance_weights`, `covariance`, `determinant`.
  - `scripts/gen_fixtures.py`: seeded generator writing `src/engine/math/__fixtures__/reference.json`.
- **Derivations:** `docs/derivations/math-engine.md`, cross-checked with SymPy in `services/api/tests/test_math_ref.py`.

## Tolerances achieved vs targets

| Quantity | Target tolerance | Achieved in tests |
|---|---|---|
| Eigenvalue / SVD / PCA parity vs NumPy | $\le 10^{-9} \cdot \|A\|_F$ | PASS ($\le 10^{-9} \cdot \|A\|_F$, including $\kappa = 10^8$) |
| Eigenpair residual $\|Aq - \lambda q\|_2$ | $\le 10^{-11} \cdot \|A\|_F$ | PASS (1,000 random 2×2 and 3×3 cases) |
| Orthonormality $Q^\top Q = I$, $U^\top U = I$, $V^\top V = I$ | $\le 10^{-11}$ | PASS (1,000 cases each) |
| Subspace projector diff (repeated eigenvalues) | $< 10^{-9}$ | PASS ($< 10^{-9}$) |
| 100,000 3×3 symmetric eigen solves | $< 300\text{ ms}$ | PASS (observed in `eigen.test.ts` suite) |

## Verification

| Check | Command | Status |
|---|---|---|
| Docs & tokens | `pnpm docs:check` | PASS |
| Biome lint | `pnpm lint` | PASS |
| TypeScript | `pnpm typecheck` | PASS |
| Vitest (55 tests incl. property & parity) | `pnpm test` | PASS |
| Vite build | `pnpm build` | PASS |
| Python Ruff & Pytest (12 tests incl. Hypothesis & SymPy) | `uv run --directory services/api ruff check . && uv run --directory services/api pytest` | PASS |
