---

## description: Run all phase gate checks, print a pass/fail table, and refuse to promote on any failure

1. Run each verification command and record its exit status:
   - `pnpm docs:check`
   - `pnpm verify`
   - `uv run --directory services/api ruff check .`
   - `uv run --directory services/api pytest`
   - `pnpm schema && git diff --exit-code src/contract/`
2. Print a Markdown table with columns `Check | Command | Status (PASS/FAIL)`.
3. If **any** check fails, refuse to promote to `main` and report the failing check(s).
4. Only if every check passes, proceed with the `promote` workflow (fast-forward `main` to `dev` and tag `phase-NN-complete`).
