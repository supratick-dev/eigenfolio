import { describe, expect, it } from "vitest";
import { determinant, eigSymmetric, matmul, transpose } from "./linalg";

describe("linalg", () => {
  it("transposes rectangular matrices", () => {
    expect(
      transpose([
        [1, 2, 3],
        [4, 5, 6],
      ]),
    ).toEqual([
      [1, 4],
      [2, 5],
      [3, 6],
    ]);
  });

  it("multiplies compatible matrices", () => {
    const a = [
      [1, 2],
      [3, 4],
    ];
    const b = [
      [2, 0],
      [1, 2],
    ];
    expect(matmul(a, b)).toEqual([
      [4, 4],
      [10, 8],
    ]);
  });

  it("computes determinants for 2x2 and 3x3 matrices", () => {
    expect(
      determinant([
        [3, 1],
        [1, 3],
      ]),
    ).toBeCloseTo(8, 12);
    expect(
      determinant([
        [2, -1, 0],
        [-1, 2, -1],
        [0, -1, 2],
      ]),
    ).toBeCloseTo(4, 12);
  });

  it("decomposes a symmetric 2x2 matrix into orthonormal eigenpairs", () => {
    const a = [
      [2, 1],
      [1, 2],
    ];
    const { values, vectors } = eigSymmetric(a);
    expect(values[0]).toBeCloseTo(1, 12);
    expect(values[1]).toBeCloseTo(3, 12);

    for (let i = 0; i < 2; i++) {
      const v = vectors[i];
      const av = matmul(a, [[v[0]], [v[1]]]).map((row) => row[0]);
      expect(av[0]).toBeCloseTo(values[i] * v[0], 10);
      expect(av[1]).toBeCloseTo(values[i] * v[1], 10);
    }
  });

  it("decomposes a symmetric 3x3 matrix including degenerate eigenvalues", () => {
    const a = [
      [2, 0, 0],
      [0, 3, 1],
      [0, 1, 3],
    ];
    const { values, vectors } = eigSymmetric(a);
    expect(values[0]).toBeCloseTo(2, 10);
    expect(values[1]).toBeCloseTo(2, 10);
    expect(values[2]).toBeCloseTo(4, 10);

    for (let i = 0; i < 3; i++) {
      const v = vectors[i];
      const norm = Math.hypot(v[0], v[1], v[2]);
      expect(norm).toBeCloseTo(1, 10);
      const av = matmul(a, [[v[0]], [v[1]], [v[2]]]).map((row) => row[0]);
      expect(av[0]).toBeCloseTo(values[i] * v[0], 10);
      expect(av[1]).toBeCloseTo(values[i] * v[1], 10);
      expect(av[2]).toBeCloseTo(values[i] * v[2], 10);
    }
  });

  it("rejects non-symmetric matrices", () => {
    expect(() =>
      eigSymmetric([
        [1, 2],
        [0, 1],
      ]),
    ).toThrow(/symmetric/i);
  });

  it("rejects non-finite (NaN/Infinity) matrices", () => {
    expect(() =>
      eigSymmetric([
        [Number.NaN, 0],
        [0, 1],
      ]),
    ).toThrow(/finite/i);
    expect(() =>
      eigSymmetric([
        [Number.POSITIVE_INFINITY, 0],
        [0, 1],
      ]),
    ).toThrow(/finite/i);
  });
});
