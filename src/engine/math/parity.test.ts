import { describe, expect, it } from "vitest";
import ref from "./__fixtures__/reference.json";
import { dot, frobeniusNorm, matmul, transpose } from "./basics";
import { projector, symmetricEigen } from "./eigen";
import { covariance, pca } from "./stats";
import { svd } from "./svd";

describe("Cross-language parity against Python NumPy/SymPy reference.json", () => {
  it("matches symmetric eigen-decomposition within 1e-9", () => {
    for (const c of ref.symmetricEigen) {
      const ts = symmetricEigen(c.matrix);
      const normA = Math.max(frobeniusNorm(c.matrix), 1);

      for (let i = 0; i < c.eigenvalues.length; i++) {
        expect(Math.abs(ts.values[i] - c.eigenvalues[i])).toBeLessThanOrEqual(
          1e-9 * normA,
        );
      }

      if (!c.degenerate) {
        for (let i = 0; i < c.eigenvectors.length; i++) {
          const align = Math.abs(dot(ts.vectors[i], c.eigenvectors[i]));
          expect(Math.abs(align - 1)).toBeLessThanOrEqual(1e-9);
        }
      } else {
        // Compare subspace projectors for repeated eigenvalues
        const pTs = projector(ts.vectors);
        const pPy = projector(c.eigenvectors);
        let diff = 0;
        for (let i = 0; i < pTs.length; i++) {
          for (let j = 0; j < pTs[i].length; j++) {
            diff += (pTs[i][j] - pPy[i][j]) ** 2;
          }
        }
        expect(Math.sqrt(diff)).toBeLessThan(1e-9);
      }
    }
  });

  it("matches SVD within 1e-9", () => {
    for (const c of ref.svd) {
      const ts = svd(c.matrix);
      const normA = Math.max(frobeniusNorm(c.matrix), 1);
      for (let i = 0; i < c.s.length; i++) {
        expect(Math.abs(ts.s[i] - c.s[i])).toBeLessThanOrEqual(1e-9 * normA);
      }
      const Sigma = ts.s.map((val, i) =>
        ts.s.map((_, j) => (i === j ? val : 0)),
      );
      const rec = matmul(matmul(ts.U, Sigma), transpose(ts.V));
      for (let i = 0; i < c.matrix.length; i++) {
        for (let j = 0; j < c.matrix[0].length; j++) {
          expect(Math.abs(rec[i][j] - c.matrix[i][j])).toBeLessThanOrEqual(
            1e-9 * normA,
          );
        }
      }
    }
  });

  it("matches covariance and PCA within 1e-9", () => {
    for (const c of ref.pca) {
      const covTs = covariance(c.samples);
      for (let i = 0; i < covTs.length; i++) {
        for (let j = 0; j < covTs[i].length; j++) {
          expect(
            Math.abs(covTs[i][j] - c.covariance[i][j]),
          ).toBeLessThanOrEqual(1e-9);
        }
      }
      const pcaTs = pca(c.samples);
      for (let i = 0; i < c.explainedVarianceRatios.length; i++) {
        expect(
          Math.abs(
            pcaTs.explainedVarianceRatios[i] - c.explainedVarianceRatios[i],
          ),
        ).toBeLessThanOrEqual(1e-9);
      }
    }
  });
});
