---
name: math-fixture
description: >-
  Add a new reference math case in Python (math_ref.py + gen_fixtures.py) and
  the matching TypeScript cross-check assertion in Vitest. Use when adding or
  verifying client-side numerical algorithms.
---

# Math Fixture

## Steps

1. **Add or verify the Python reference function** in `services/api/src/eigenfolio_api/math_ref.py` using NumPy/SciPy, with a corresponding `pytest` unit test in `services/api/tests/test_math_ref.py`.
2. **Add the fixture test case** to `scripts/gen_fixtures.py`.
3. **Regenerate the JSON fixtures** from the repo root:

   ```sh
   make fixtures
   ```
4. **Add or update the Vitest assertion** in `src/engine/math/linalg.fixtures.test.ts` (or the corresponding `*.fixtures.test.ts` file) comparing TypeScript output against the NumPy fixture within explicit tolerance (comparing eigenvectors up to sign).
5. **Verify both sides**:

   ```sh
   make verify
   ```
