import { describe, expect, it } from "vitest";
import {
  cross,
  determinant,
  dot,
  inverse,
  matmul,
  matVec,
  norm,
  normalise,
  trace,
  transpose,
} from "./basics";

describe("math/basics", () => {
  it("computes dot, cross, norm, and normalise including zero vector", () => {
    expect(dot([1, 2, 3], [4, -5, 6])).toBe(12);
    expect(cross([1, 0, 0], [0, 1, 0])).toEqual([0, 0, 1]);
    expect(norm([3, 4])).toBeCloseTo(5, 12);

    const n = normalise([3, 4]);
    expect(n.isZero).toBe(false);
    expect(n.vector[0]).toBeCloseTo(0.6, 12);
    expect(n.vector[1]).toBeCloseTo(0.8, 12);

    const z = normalise([0, 0, 0]);
    expect(z.isZero).toBe(true);
    expect(z.vector).toEqual([0, 0, 0]);
    expect(Number.isNaN(z.vector[0])).toBe(false);
  });

  it("computes matVec, matmul, transpose, trace, and determinant", () => {
    const a = [
      [2, 1],
      [1, 3],
    ];
    expect(matVec(a, [2, -1])).toEqual([3, -1]);
    expect(transpose(a)).toEqual(a);
    expect(trace(a)).toBe(5);
    expect(determinant(a)).toBe(5);
    expect(
      matmul(a, [
        [1, 0],
        [0, 1],
      ]),
    ).toEqual(a);
  });

  it("computes closed-form 2x2 and 3x3 inverse with condition estimate and refuses singular", () => {
    const inv2 = inverse([
      [4, 7],
      [2, 6],
    ]);
    expect(inv2.ok).toBe(true);
    if (inv2.ok) {
      expect(inv2.matrix[0][0]).toBeCloseTo(0.6, 12);
      expect(inv2.matrix[0][1]).toBeCloseTo(-0.7, 12);
      expect(inv2.matrix[1][0]).toBeCloseTo(-0.2, 12);
      expect(inv2.matrix[1][1]).toBeCloseTo(0.4, 12);
      expect(inv2.conditionEstimate).toBeGreaterThan(1);
    }

    const inv3 = inverse([
      [2, -1, 0],
      [-1, 2, -1],
      [0, -1, 2],
    ]);
    expect(inv3.ok).toBe(true);
    if (inv3.ok) {
      const prod = matmul(
        [
          [2, -1, 0],
          [-1, 2, -1],
          [0, -1, 2],
        ],
        inv3.matrix,
      );
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
          expect(prod[i][j]).toBeCloseTo(i === j ? 1 : 0, 12);
        }
      }
    }

    const sing = inverse([
      [1, 2],
      [2, 4],
    ]);
    expect(sing.ok).toBe(false);
  });

  it("rejects NaN and Infinity inputs", () => {
    expect(() => dot([Number.NaN, 1], [1, 2])).toThrow(/finite/i);
    expect(() =>
      determinant([
        [Number.POSITIVE_INFINITY, 0],
        [0, 1],
      ]),
    ).toThrow(/finite/i);
  });
});
