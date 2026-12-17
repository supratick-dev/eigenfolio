import {
  assertFiniteMatrix,
  assertFiniteVector,
  inverse,
  type Matrix,
  matVec,
  type Vector,
} from "./basics";
import { symmetricEigen } from "./eigen";

export interface CovarianceOptions {
  population?: boolean;
}

export type MinVarianceResult =
  | { ok: true; weights: Vector; variance: number; volatility: number }
  | { ok: false; reason: string };

export interface PcaResult {
  covariance: Matrix;
  values: number[];
  vectors: Vector[];
  explainedVarianceRatios: number[];
}

export interface ValidationResult {
  ok: boolean;
  reason?: string;
}

export function covariance(
  samples: readonly (readonly number[])[],
  options: CovarianceOptions = {},
): Matrix {
  const { rows, cols } = assertFiniteMatrix(samples, "samples");
  const ddof = options.population ? 0 : 1;
  if (rows <= ddof) {
    throw new Error(`Expected at least ${ddof + 1} samples, got ${rows}`);
  }

  const means = new Array<number>(cols).fill(0);
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      means[j] += samples[i][j];
    }
  }
  for (let j = 0; j < cols; j++) means[j] /= rows;

  const cov: Matrix = Array.from({ length: cols }, () =>
    new Array<number>(cols).fill(0),
  );
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const dj = samples[i][j] - means[j];
      for (let k = j; k < cols; k++) {
        cov[j][k] += dj * (samples[i][k] - means[k]);
      }
    }
  }
  const denom = rows - ddof;
  for (let j = 0; j < cols; j++) {
    for (let k = j; k < cols; k++) {
      const val = cov[j][k] / denom;
      cov[j][k] = val;
      cov[k][j] = val;
    }
  }
  return cov;
}

export function correlation(samples: readonly (readonly number[])[]): Matrix {
  const cov = covariance(samples);
  const n = cov.length;
  const stds = cov.map((row, i) => Math.sqrt(Math.max(0, row[i])));
  const corr: Matrix = Array.from({ length: n }, () =>
    new Array<number>(n).fill(0),
  );
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (i === j) {
        corr[i][j] = 1;
      } else if (stds[i] > 1e-15 && stds[j] > 1e-15) {
        corr[i][j] = cov[i][j] / (stds[i] * stds[j]);
      }
    }
  }
  return corr;
}

export function covarianceFromVolCorr(
  volatilities: readonly number[],
  corr: readonly (readonly number[])[],
): Matrix {
  assertFiniteVector(volatilities, "volatilities");
  const { rows, cols } = assertFiniteMatrix(corr, "correlation matrix");
  if (rows !== cols || rows !== volatilities.length) {
    throw new Error("Volatilities length must match square correlation matrix");
  }
  return Array.from({ length: rows }, (_, i) =>
    Array.from(
      { length: cols },
      (__, j) => volatilities[i] * volatilities[j] * corr[i][j],
    ),
  );
}

export function portfolioVariance(
  weights: readonly number[],
  sigma: readonly (readonly number[])[],
): number {
  assertFiniteVector(weights, "weights");
  const sw = matVec(sigma, weights);
  let v = 0;
  for (let i = 0; i < weights.length; i++) {
    v += weights[i] * sw[i];
  }
  return v;
}

export function portfolioVolatility(
  weights: readonly number[],
  sigma: readonly (readonly number[])[],
): number {
  return Math.sqrt(Math.max(0, portfolioVariance(weights, sigma)));
}

export function minVarianceWeights(
  sigma: readonly (readonly number[])[],
): MinVarianceResult {
  const invRes = inverse(sigma);
  if (!invRes.ok) {
    return { ok: false, reason: invRes.reason };
  }
  const n = sigma.length;
  const ones = new Array<number>(n).fill(1);
  const x = matVec(invRes.matrix, ones);
  let denom = 0;
  for (let i = 0; i < n; i++) denom += x[i];
  if (Math.abs(denom) <= 1e-15) {
    return {
      ok: false,
      reason: "Minimum-variance denominator is numerically zero",
    };
  }
  const weights = x.map((xi) => xi / denom);
  const variance = portfolioVariance(weights, sigma);
  return {
    ok: true,
    weights,
    variance,
    volatility: Math.sqrt(Math.max(0, variance)),
  };
}

export function pca(samples: readonly (readonly number[])[]): PcaResult {
  const cov = covariance(samples);
  const eig = symmetricEigen(cov);
  const pos = eig.values.map((v) => Math.max(0, v));
  const total = pos.reduce((a, b) => a + b, 0);
  const explainedVarianceRatios =
    total > 0 ? pos.map((v) => v / total) : pos.map(() => 1 / pos.length);

  return {
    covariance: cov,
    values: eig.values,
    vectors: eig.vectors,
    explainedVarianceRatios,
  };
}

export function isPositiveSemidefinite(
  sigma: readonly (readonly number[])[],
  tol = 1e-12,
): boolean {
  const eig = symmetricEigen(sigma);
  const smallest = eig.values[eig.values.length - 1];
  return smallest >= -tol;
}

export function validateCorrelationMatrix(
  corr: readonly (readonly number[])[],
  tol = 1e-9,
): ValidationResult {
  const { rows, cols } = assertFiniteMatrix(corr, "correlation matrix");
  if (rows !== cols) {
    return { ok: false, reason: "Correlation matrix must be square" };
  }
  for (let i = 0; i < rows; i++) {
    if (Math.abs(corr[i][i] - 1) > tol) {
      return { ok: false, reason: `Diagonal entry (${i}, ${i}) must be 1` };
    }
    for (let j = i + 1; j < rows; j++) {
      if (Math.abs(corr[i][j] - corr[j][i]) > tol) {
        return { ok: false, reason: `Matrix is not symmetric at (${i}, ${j})` };
      }
      if (Math.abs(corr[i][j]) > 1 + tol) {
        return {
          ok: false,
          reason: `Correlation entry (${i}, ${j}) out of [-1, 1]`,
        };
      }
    }
  }
  if (!isPositiveSemidefinite(corr, tol)) {
    return {
      ok: false,
      reason: "Correlation matrix is not positive semidefinite",
    };
  }
  return { ok: true };
}
