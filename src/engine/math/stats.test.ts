import * as fc from "fast-check";
import { describe, expect, it } from "vitest";
import { matVec } from "./basics";
import { symmetricEigen } from "./eigen";
import {
  covariance,
  covarianceFromVolCorr,
  isPositiveSemidefinite,
  minVarianceWeights,
  pca,
  portfolioVariance,
  portfolioVolatility,
  validateCorrelationMatrix,
} from "./stats";

describe("math/stats", () => {
  it("property: 1000 return samples satisfy covariance, PSD, scaling, and portfolio identities", () => {
    const samplesArb = fc.array(
      fc.tuple(
        fc.double({
          min: -0.5,
          max: 0.5,
          noNaN: true,
          noDefaultInfinity: true,
        }),
        fc.double({
          min: -0.5,
          max: 0.5,
          noNaN: true,
          noDefaultInfinity: true,
        }),
      ),
      { minLength: 5, maxLength: 30 },
    );

    fc.assert(
      fc.property(samplesArb, (samples) => {
        const cov = covariance(samples);
        expect(cov[0][1]).toBeCloseTo(cov[1][0], 12);
        expect(isPositiveSemidefinite(cov, 1e-12)).toBe(true);

        const eig = symmetricEigen(cov);
        expect(eig.values[1]).toBeGreaterThanOrEqual(-1e-12);

        // cov(aX) = a^2 cov(X)
        const a = 2.5;
        const scaled = samples.map((row) => [a * row[0], a * row[1]]);
        const covScaled = covariance(scaled);
        for (let i = 0; i < 2; i++) {
          for (let j = 0; j < 2; j++) {
            expect(covScaled[i][j]).toBeCloseTo(a * a * cov[i][j], 10);
          }
        }

        // portfolioVariance >= 0
        expect(portfolioVariance([0.6, 0.4], cov)).toBeGreaterThanOrEqual(
          -1e-14,
        );
      }),
      { numRuns: 1000 },
    );
  });

  it("satisfies correlation 0, correlation 1, and minimum-variance portfolio identities", () => {
    const vols = [0.2, 0.15];
    const w = [0.6, 0.4];

    const cov0 = covarianceFromVolCorr(vols, [
      [1, 0],
      [0, 1],
    ]);
    expect(portfolioVariance(w, cov0)).toBeCloseTo(
      (w[0] * vols[0]) ** 2 + (w[1] * vols[1]) ** 2,
      12,
    );

    const cov1 = covarianceFromVolCorr(vols, [
      [1, 1],
      [1, 1],
    ]);
    expect(portfolioVolatility(w, cov1)).toBeCloseTo(
      w[0] * vols[0] + w[1] * vols[1],
      12,
    );

    const cov = covarianceFromVolCorr(vols, [
      [1, 0.35],
      [0.35, 1],
    ]);
    const mv = minVarianceWeights(cov);
    expect(mv.ok).toBe(true);
    if (mv.ok) {
      expect(mv.weights[0] + mv.weights[1]).toBeCloseTo(1, 12);
      const sw = matVec(cov, mv.weights);
      expect(sw[0]).toBeCloseTo(sw[1], 10);
    }

    expect(
      validateCorrelationMatrix([
        [1, 0.5],
        [0.5, 1],
      ]).ok,
    ).toBe(true);
    expect(
      validateCorrelationMatrix([
        [1, 1.2],
        [1.2, 1],
      ]).ok,
    ).toBe(false);
  });

  it("computes PCA with explained variance ratios summing to 1", () => {
    const res = pca([
      [1, 2],
      [2, 4],
      [3, 5],
      [4, 8],
    ]);
    const sum = res.explainedVarianceRatios.reduce((a, b) => a + b, 0);
    expect(sum).toBeCloseTo(1, 12);
    expect(res.explainedVarianceRatios[0]).toBeGreaterThanOrEqual(
      res.explainedVarianceRatios[1],
    );
  });
});
