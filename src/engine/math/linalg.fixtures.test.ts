import { describe, expect, it } from "vitest";
import fixtures from "./__fixtures__/linalg.json";
import { determinant, eigSymmetric, matmul } from "./linalg";

function dot(a: number[], b: number[]): number {
  return a.reduce((sum, val, idx) => sum + val * b[idx], 0);
}

describe("linalg cross-check against Python NumPy fixtures", () => {
  const tol = fixtures.tolerance;

  for (const testCase of fixtures.cases) {
    it(`matches NumPy reference for ${testCase.name}`, () => {
      const detTs = determinant(testCase.matrix);
      expect(Math.abs(detTs - testCase.determinant)).toBeLessThanOrEqual(tol);

      const eigTs = eigSymmetric(testCase.matrix);
      expect(eigTs.values).toHaveLength(testCase.eigenvalues.length);

      for (let i = 0; i < testCase.eigenvalues.length; i++) {
        expect(
          Math.abs(eigTs.values[i] - testCase.eigenvalues[i]),
        ).toBeLessThanOrEqual(tol);

        // Verify A * v = lambda * v
        const v = eigTs.vectors[i];
        const av = matmul(
          testCase.matrix,
          v.map((x) => [x]),
        ).map((row) => row[0]);
        for (let r = 0; r < v.length; r++) {
          expect(Math.abs(av[r] - eigTs.values[i] * v[r])).toBeLessThanOrEqual(
            tol,
          );
        }

        // For distinct eigenvalues, eigenvectors must match NumPy up to sign
        const isDistinct = testCase.eigenvalues.every(
          (other, j) =>
            i === j || Math.abs(other - testCase.eigenvalues[i]) > 1e-6,
        );
        if (isDistinct) {
          const alignment = Math.abs(dot(v, testCase.eigenvectors[i]));
          expect(Math.abs(alignment - 1)).toBeLessThanOrEqual(tol);
        }
      }
    });
  }
});
