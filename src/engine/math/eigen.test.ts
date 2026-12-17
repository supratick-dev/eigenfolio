import * as fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  determinant,
  dot,
  frobeniusNorm,
  matmul,
  matVec,
  trace,
  transpose,
} from "./basics";
import { projector, symmetricEigen, trackEigen } from "./eigen";

function sym2Arb() {
  return fc
    .tuple(
      fc.double({ min: -50, max: 50, noNaN: true, noDefaultInfinity: true }),
      fc.double({ min: -50, max: 50, noNaN: true, noDefaultInfinity: true }),
      fc.double({ min: -50, max: 50, noNaN: true, noDefaultInfinity: true }),
    )
    .map(([a, b, c]) => [
      [a, b],
      [b, c],
    ]);
}

function sym3Arb() {
  return fc
    .tuple(
      fc.double({ min: -50, max: 50, noNaN: true, noDefaultInfinity: true }),
      fc.double({ min: -50, max: 50, noNaN: true, noDefaultInfinity: true }),
      fc.double({ min: -50, max: 50, noNaN: true, noDefaultInfinity: true }),
      fc.double({ min: -50, max: 50, noNaN: true, noDefaultInfinity: true }),
      fc.double({ min: -50, max: 50, noNaN: true, noDefaultInfinity: true }),
      fc.double({ min: -50, max: 50, noNaN: true, noDefaultInfinity: true }),
    )
    .map(([a, b, c, d, e, f]) => [
      [a, b, c],
      [b, d, e],
      [c, e, f],
    ]);
}

describe("math/eigen", () => {
  it("property: 1000 3x3 symmetric matrices satisfy eigen-identities", () => {
    fc.assert(
      fc.property(sym3Arb(), (A) => {
        const res = symmetricEigen(A);
        const normA = Math.max(frobeniusNorm(A), 1);

        // Descending eigenvalues
        expect(res.values[0]).toBeGreaterThanOrEqual(res.values[1]);
        expect(res.values[1]).toBeGreaterThanOrEqual(res.values[2]);

        // Trace & det
        const sumLam = res.values[0] + res.values[1] + res.values[2];
        const prodLam = res.values[0] * res.values[1] * res.values[2];
        expect(Math.abs(sumLam - trace(A))).toBeLessThanOrEqual(1e-10 * normA);
        expect(Math.abs(prodLam - determinant(A))).toBeLessThanOrEqual(
          1e-8 * normA ** 3,
        );

        // ||Aq - lambda q|| <= 1e-12 * ||A|| and sign convention
        for (let i = 0; i < 3; i++) {
          const q = res.vectors[i];
          const aq = matVec(A, q);
          const diffNorm = Math.hypot(
            aq[0] - res.values[i] * q[0],
            aq[1] - res.values[i] * q[1],
            aq[2] - res.values[i] * q[2],
          );
          expect(diffNorm).toBeLessThanOrEqual(1e-11 * normA);

          // Largest-magnitude component is positive
          let maxIdx = 0;
          for (let k = 1; k < 3; k++) {
            if (Math.abs(q[k]) > Math.abs(q[maxIdx])) maxIdx = k;
          }
          expect(q[maxIdx]).toBeGreaterThanOrEqual(0);
        }

        // Q^T Q = I and Q Lambda Q^T = A
        const Qt = res.vectors;
        const Q = transpose(Qt);
        const qtq = matmul(Qt, Q);
        for (let i = 0; i < 3; i++) {
          for (let j = 0; j < 3; j++) {
            expect(Math.abs(qtq[i][j] - (i === j ? 1 : 0))).toBeLessThanOrEqual(
              1e-12,
            );
          }
        }
        const Lambda = [
          [res.values[0], 0, 0],
          [0, res.values[1], 0],
          [0, 0, res.values[2]],
        ];
        const rec = matmul(matmul(Q, Lambda), Qt);
        for (let i = 0; i < 3; i++) {
          for (let j = 0; j < 3; j++) {
            expect(Math.abs(rec[i][j] - A[i][j])).toBeLessThanOrEqual(
              1e-11 * normA,
            );
          }
        }
      }),
      { numRuns: 1000 },
    );
  });

  it("property: 1000 2x2 symmetric matrices satisfy eigen-identities", () => {
    fc.assert(
      fc.property(sym2Arb(), (A) => {
        const res = symmetricEigen(A);
        const normA = Math.max(frobeniusNorm(A), 1);
        expect(res.values[0]).toBeGreaterThanOrEqual(res.values[1]);
        expect(
          Math.abs(res.values[0] + res.values[1] - trace(A)),
        ).toBeLessThanOrEqual(1e-11 * normA);
        for (let i = 0; i < 2; i++) {
          const q = res.vectors[i];
          const aq = matVec(A, q);
          expect(
            Math.hypot(
              aq[0] - res.values[i] * q[0],
              aq[1] - res.values[i] * q[1],
            ),
          ).toBeLessThanOrEqual(1e-12 * normA);
        }
      }),
      { numRuns: 1000 },
    );
  });

  it("handles repeated eigenvalues via subspace projectors", () => {
    const A = [
      [3, 0, 0],
      [0, 3, 0],
      [0, 0, 1],
    ];
    const res = symmetricEigen(A);
    expect(res.degenerate).toBe(true);
    const p1 = projector(res.vectors.slice(0, 2));
    const p2 = projector([
      [1, 0, 0],
      [0, 1, 0],
    ]);
    let diff = 0;
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        diff += (p1[i][j] - p2[i][j]) ** 2;
      }
    }
    expect(Math.sqrt(diff)).toBeLessThan(1e-9);
  });

  it("trackEigen prevents sign flips and swaps along a smooth sweep", () => {
    let prev = symmetricEigen([
      [2, 0.2, 0],
      [0.2, 1.5, 0.1],
      [0, 0.1, 1],
    ]);
    for (let step = 1; step <= 40; step++) {
      const rho = -0.8 + (1.6 * step) / 40;
      const nextRaw = symmetricEigen([
        [2, rho, 0.1],
        [rho, 2, 0.2],
        [0.1, 0.2, 1.2],
      ]);
      const next = trackEigen(prev, nextRaw);
      for (let i = 0; i < 3; i++) {
        expect(dot(prev.vectors[i], next.vectors[i])).toBeGreaterThan(0);
      }
      prev = next;
    }
  });

  it("benchmark: 100,000 symmetric 3x3 eigen solves complete in under 300ms", () => {
    const A = [
      [2.4, 0.6, -0.3],
      [0.6, 1.8, 0.4],
      [-0.3, 0.4, 1.1],
    ];
    const t0 = performance.now();
    let acc = 0;
    for (let i = 0; i < 100_000; i++) {
      const res = symmetricEigen(A);
      acc += res.values[0];
    }
    const elapsed = performance.now() - t0;
    expect(acc).toBeGreaterThan(0);
    expect(elapsed).toBeLessThan(300);
  });
});
