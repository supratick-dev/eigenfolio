import * as fc from "fast-check";
import { describe, expect, it } from "vitest";
import { determinant, frobeniusNorm, matmul, transpose } from "./basics";
import { symmetricEigen } from "./eigen";
import { svd } from "./svd";

function matArb(rows: number, cols: number) {
  return fc.array(
    fc.array(
      fc.double({ min: -20, max: 20, noNaN: true, noDefaultInfinity: true }),
      { minLength: cols, maxLength: cols },
    ),
    { minLength: rows, maxLength: rows },
  );
}

describe("math/svd (one-sided Jacobi)", () => {
  it("property: 1000 3x3 matrices satisfy SVD reconstruction, orthonormality, and A^T A spectra", () => {
    fc.assert(
      fc.property(matArb(3, 3), (A) => {
        const res = svd(A);
        const normA = Math.max(frobeniusNorm(A), 1);

        // Non-negative descending singular values
        expect(res.s[0]).toBeGreaterThanOrEqual(res.s[1]);
        expect(res.s[1]).toBeGreaterThanOrEqual(res.s[2]);
        expect(res.s[2]).toBeGreaterThanOrEqual(0);

        // U and V orthonormal
        const utu = matmul(transpose(res.U), res.U);
        const vtv = matmul(transpose(res.V), res.V);
        for (let i = 0; i < 3; i++) {
          for (let j = 0; j < 3; j++) {
            expect(Math.abs(utu[i][j] - (i === j ? 1 : 0))).toBeLessThanOrEqual(
              1e-11,
            );
            expect(Math.abs(vtv[i][j] - (i === j ? 1 : 0))).toBeLessThanOrEqual(
              1e-11,
            );
          }
        }

        // U Sigma V^T = A
        const Sigma = [
          [res.s[0], 0, 0],
          [0, res.s[1], 0],
          [0, 0, res.s[2]],
        ];
        const rec = matmul(matmul(res.U, Sigma), transpose(res.V));
        for (let i = 0; i < 3; i++) {
          for (let j = 0; j < 3; j++) {
            expect(Math.abs(rec[i][j] - A[i][j])).toBeLessThanOrEqual(
              1e-10 * normA,
            );
          }
        }

        // |det A| = prod(s)
        const prodS = res.s[0] * res.s[1] * res.s[2];
        expect(Math.abs(Math.abs(determinant(A)) - prodS)).toBeLessThanOrEqual(
          1e-8 * normA ** 3,
        );

        // s_i^2 = eig(A^T A)
        const ata = matmul(transpose(A), A);
        const eigAta = symmetricEigen(ata);
        for (let i = 0; i < 3; i++) {
          expect(
            Math.abs(res.s[i] * res.s[i] - Math.max(0, eigAta.values[i])),
          ).toBeLessThanOrEqual(1e-8 * normA ** 2);
        }
      }),
      { numRuns: 1000 },
    );
  });

  it("property: 1000 tall 3x2 matrices satisfy SVD reconstruction and orthonormality", () => {
    fc.assert(
      fc.property(matArb(3, 2), (A) => {
        const res = svd(A);
        const normA = Math.max(frobeniusNorm(A), 1);
        expect(res.s).toHaveLength(2);
        expect(res.s[0]).toBeGreaterThanOrEqual(res.s[1]);
        expect(res.s[1]).toBeGreaterThanOrEqual(0);

        const utu = matmul(transpose(res.U), res.U);
        const vtv = matmul(transpose(res.V), res.V);
        for (let i = 0; i < 2; i++) {
          for (let j = 0; j < 2; j++) {
            expect(Math.abs(utu[i][j] - (i === j ? 1 : 0))).toBeLessThanOrEqual(
              1e-11,
            );
            expect(Math.abs(vtv[i][j] - (i === j ? 1 : 0))).toBeLessThanOrEqual(
              1e-11,
            );
          }
        }

        const Sigma = [
          [res.s[0], 0],
          [0, res.s[1]],
        ];
        const rec = matmul(matmul(res.U, Sigma), transpose(res.V));
        for (let i = 0; i < 3; i++) {
          for (let j = 0; j < 2; j++) {
            expect(Math.abs(rec[i][j] - A[i][j])).toBeLessThanOrEqual(
              1e-10 * normA,
            );
          }
        }
      }),
      { numRuns: 1000 },
    );
  });

  it("handles rank-deficient and zero matrices without NaN", () => {
    const zero = svd([
      [0, 0],
      [0, 0],
    ]);
    expect(zero.s).toEqual([0, 0]);
    expect(Number.isNaN(zero.U[0][0])).toBe(false);

    const rank1 = svd([
      [1, 2, 3],
      [2, 4, 6],
      [0, 0, 0],
    ]);
    expect(rank1.s[0]).toBeCloseTo(Math.hypot(1, 2, 3) * Math.sqrt(5), 10);
    expect(rank1.s[1]).toBeCloseTo(0, 10);
    expect(rank1.s[2]).toBeCloseTo(0, 10);
  });
});
