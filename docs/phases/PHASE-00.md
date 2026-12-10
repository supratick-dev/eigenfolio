# Phase 0: Install the Knowledge Base

## What Was Built

- **`scripts/check-docs.mjs` & `scripts/check-docs.test.ts`**: Dependency-free Node script (with 5 Vitest unit tests) that:
  1. Verifies `docs/PRODUCT-DECISIONS.md`, `docs/CONSTITUTION.md`, and `docs/CURRICULUM.md` exist and contain their required headings.
  2. Parses the `<!-- TOKENS:BEGIN -->` ... `<!-- TOKENS:END -->` table in `docs/PRODUCT-DECISIONS.md` and compares every Day and Night hex value against `src/styles/tokens.css`, failing with a readable diff on mismatch.
  3. Validates `docs/claims.json` (`{ "claims": [...] }` where each claim has string `id`, `statement`, `source`, `verifiedBy`).
  4. Scans comments in `src/` and `services/` for `D-nn` references and verifies every referenced ID exists in the `PRODUCT-DECISIONS.md` ledger.
- **`docs/claims.json`, `docs/phases/.gitkeep`, `docs/derivations/.gitkeep`**: Initialized the claims registry and phase/derivation directories.
- **Agent & CI wiring**:
  - Added `pnpm docs:check` to `package.json`, included it in `pnpm verify`, and added it to `.github/workflows/ci.yml`.
  - Updated `AGENTS.md` with the **Read first** section referencing the three documents in order and the phase protocol.
  - Added `.agents/rules/01-constitution.md` (`always_on`) and `.agents/workflows/phase-gate.md`.

## Why

To make `PRODUCT-DECISIONS.md`, `CONSTITUTION.md`, and `CURRICULUM.md` the enforced, mechanically checked source of truth for the repository, preventing token drift, undocumented mathematical claims, and stale decision references.

## Test Results

| Check | Command | Result |
|---|---|---|
| Knowledge base & token check | `pnpm docs:check` | PASS |
| Token mutation failure check | Mutated `--ef-ground` to `#111111` | FAIL (expected) → reverted → PASS |
| Biome lint | `pnpm lint` | PASS (62 files) |
| TypeScript check | `pnpm typecheck` | PASS |
| Vitest suite | `pnpm test` | PASS (5 files, 26 tests) |
| Vite production build | `pnpm build` | PASS |
| Ruff check | `uv run --directory services/api ruff check .` | PASS |
| Pytest suite | `uv run --directory services/api pytest` | PASS (8 tests) |

## Decisions & Deviations

- `src/styles/tokens.css` already matched the `PRODUCT-DECISIONS.md` token table across all 8 Day and Night values (Biome normalized hex to lowercase; `check-docs.mjs` compares hex case-insensitively).
- `check-docs.mjs` scans comments in `src/` and `services/` (rather than test fixtures in `scripts/`) so synthetic test strings like `D-99` in `scripts/check-docs.test.ts` do not trigger false positives.

## Open Questions

- None.
