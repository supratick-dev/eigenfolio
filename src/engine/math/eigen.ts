import { assertFiniteMatrix, dot, type Matrix, type Vector } from "./basics";

export interface SymmetricEigenResult {
  /** Eigenvalues sorted descending. */
  values: number[];
  /** Unit eigenvectors corresponding to each eigenvalue, sign-normalised. */
  vectors: Vector[];
  /** True when any two eigenvalues differ by less than 1e-10 * max(|lambda|, 1). */
  degenerate: boolean;
}

const SYMMETRY_EPS = 1e-9;

function signNormalise(v: Vector): Vector {
  let maxIdx = 0;
  for (let i = 1; i < v.length; i++) {
    if (Math.abs(v[i]) > Math.abs(v[maxIdx])) {
      maxIdx = i;
    }
  }
  if (v[maxIdx] < 0) {
    return v.map((x) => -x);
  }
  return v;
}

function isDegenerate(values: number[]): boolean {
  let maxMag = 0;
  for (let i = 0; i < values.length; i++) {
    const m = Math.abs(values[i]);
    if (m > maxMag) maxMag = m;
  }
  const tol = 1e-10 * Math.max(maxMag, 1);
  for (let i = 0; i < values.length - 1; i++) {
    if (Math.abs(values[i] - values[i + 1]) < tol) {
      return true;
    }
  }
  return false;
}

function eig2x2Desc(a: readonly (readonly number[])[]): SymmetricEigenResult {
  const m00 = a[0][0];
  const m01 = 0.5 * (a[0][1] + a[1][0]);
  const m11 = a[1][1];

  const tr = m00 + m11;
  const diff = m00 - m11;
  const disc = Math.hypot(diff, 2 * m01);
  const lMax = 0.5 * (tr + disc);
  const lMin = 0.5 * (tr - disc);

  let vMax: Vector;
  let vMin: Vector;

  if (Math.abs(m01) <= 1e-15 * Math.max(Math.abs(m00), Math.abs(m11), 1)) {
    if (m00 >= m11) {
      vMax = [1, 0];
      vMin = [0, 1];
    } else {
      vMax = [0, 1];
      vMin = [1, 0];
    }
  } else {
    if (Math.abs(m00 - lMax) >= Math.abs(m11 - lMax)) {
      const r0 = m01;
      const r1 = lMax - m00;
      const n = Math.hypot(r0, r1);
      vMax = [r0 / n, r1 / n];
    } else {
      const r0 = lMax - m11;
      const r1 = m01;
      const n = Math.hypot(r0, r1);
      vMax = [r0 / n, r1 / n];
    }
    vMin = [-vMax[1], vMax[0]];
  }

  const values = [lMax, lMin];
  return {
    values,
    vectors: [signNormalise(vMax), signNormalise(vMin)],
    degenerate: isDegenerate(values),
  };
}

// Pre-allocated scratch buffers for zero-allocation 3x3 cyclic Jacobi
const M3 = new Float64Array(9);
const V3 = new Float64Array(9);

function eig3x3JacobiDesc(
  a: readonly (readonly number[])[],
): SymmetricEigenResult {
  M3[0] = a[0][0];
  M3[1] = 0.5 * (a[0][1] + a[1][0]);
  M3[2] = 0.5 * (a[0][2] + a[2][0]);
  M3[3] = M3[1];
  M3[4] = a[1][1];
  M3[5] = 0.5 * (a[1][2] + a[2][1]);
  M3[6] = M3[2];
  M3[7] = M3[5];
  M3[8] = a[2][2];

  V3[0] = 1;
  V3[1] = 0;
  V3[2] = 0;
  V3[3] = 0;
  V3[4] = 1;
  V3[5] = 0;
  V3[6] = 0;
  V3[7] = 0;
  V3[8] = 1;

  let normSq = 0;
  for (let i = 0; i < 9; i++) normSq += M3[i] * M3[i];
  const normA = Math.sqrt(normSq);
  const stopTolSq = (1e-14 * Math.max(normA, 1e-300)) ** 2;

  const pairs: readonly [number, number][] = [
    [0, 1],
    [0, 2],
    [1, 2],
  ];

  for (let sweep = 0; sweep < 50; sweep++) {
    const offSq = 2 * (M3[1] * M3[1] + M3[2] * M3[2] + M3[5] * M3[5]);
    if (offSq <= stopTolSq) break;

    for (let k = 0; k < 3; k++) {
      const p = pairs[k][0];
      const q = pairs[k][1];
      const apq = M3[p * 3 + q];
      if (Math.abs(apq) <= 1e-15 * Math.max(normA, 1e-300)) continue;

      const app = M3[p * 3 + p];
      const aqq = M3[q * 3 + q];
      const tau = (aqq - app) / (2 * apq);
      const t =
        tau >= 0
          ? 1 / (tau + Math.sqrt(1 + tau * tau))
          : -1 / (-tau + Math.sqrt(1 + tau * tau));
      const c = 1 / Math.sqrt(1 + t * t);
      const s = t * c;

      M3[p * 3 + p] = app - t * apq;
      M3[q * 3 + q] = aqq + t * apq;
      M3[p * 3 + q] = 0;
      M3[q * 3 + p] = 0;

      for (let r = 0; r < 3; r++) {
        if (r !== p && r !== q) {
          const mrp = M3[r * 3 + p];
          const mrq = M3[r * 3 + q];
          const nrp = c * mrp - s * mrq;
          const nrq = s * mrp + c * mrq;
          M3[r * 3 + p] = nrp;
          M3[p * 3 + r] = nrp;
          M3[r * 3 + q] = nrq;
          M3[q * 3 + r] = nrq;
        }
      }

      for (let r = 0; r < 3; r++) {
        const vrp = V3[r * 3 + p];
        const vrq = V3[r * 3 + q];
        V3[r * 3 + p] = c * vrp - s * vrq;
        V3[r * 3 + q] = s * vrp + c * vrq;
      }
    }
  }

  // Sort 3 indices descending
  let i0 = 0;
  let i1 = 1;
  let i2 = 2;
  if (M3[i0 * 3 + i0] < M3[i1 * 3 + i1]) [i0, i1] = [i1, i0];
  if (M3[i1 * 3 + i1] < M3[i2 * 3 + i2]) [i1, i2] = [i2, i1];
  if (M3[i0 * 3 + i0] < M3[i1 * 3 + i1]) [i0, i1] = [i1, i0];

  const values = [M3[i0 * 3 + i0], M3[i1 * 3 + i1], M3[i2 * 3 + i2]];
  const vectors = [
    signNormalise([V3[i0], V3[3 + i0], V3[6 + i0]]),
    signNormalise([V3[i1], V3[3 + i1], V3[6 + i1]]),
    signNormalise([V3[i2], V3[3 + i2], V3[6 + i2]]),
  ];

  return {
    values,
    vectors,
    degenerate: isDegenerate(values),
  };
}

/**
 * Computes symmetric eigen-decomposition A = Q Lambda Q^T with eigenvalues sorted descending.
 */
export function symmetricEigen(
  a: readonly (readonly number[])[],
  tolerance = SYMMETRY_EPS,
): SymmetricEigenResult {
  const { rows, cols } = assertFiniteMatrix(a);
  if (rows !== cols) {
    throw new Error(`Expected square matrix, got ${rows}x${cols}`);
  }
  for (let i = 0; i < rows; i++) {
    for (let j = i + 1; j < rows; j++) {
      if (Math.abs(a[i][j] - a[j][i]) > tolerance) {
        throw new Error(`Matrix is not symmetric at (${i}, ${j})`);
      }
    }
  }
  if (rows === 2) return eig2x2Desc(a);
  if (rows === 3) return eig3x3JacobiDesc(a);
  throw new Error(
    `symmetricEigen supports 2x2 and 3x3 matrices, got ${rows}x${rows}`,
  );
}

/**
 * Re-orders and re-signs `next` to match `previous` by maximum absolute dot product,
 * preventing axis swaps or sign flips across consecutive animation frames.
 */
export function trackEigen(
  previous: SymmetricEigenResult,
  next: SymmetricEigenResult,
): SymmetricEigenResult {
  const n = previous.vectors.length;
  if (next.vectors.length !== n) {
    throw new Error("trackEigen requires matching dimensions");
  }
  const used = new Array<boolean>(n).fill(false);
  const outValues = new Array<number>(n);
  const outVectors = new Array<Vector>(n);

  for (let i = 0; i < n; i++) {
    const prevVec = previous.vectors[i];
    let bestJ = -1;
    let bestAbs = -1;
    let bestDot = 0;

    for (let j = 0; j < n; j++) {
      if (used[j]) continue;
      const d = dot(prevVec, next.vectors[j]);
      const ad = Math.abs(d);
      if (ad > bestAbs) {
        bestAbs = ad;
        bestJ = j;
        bestDot = d;
      }
    }

    used[bestJ] = true;
    outValues[i] = next.values[bestJ];
    outVectors[i] =
      bestDot < 0
        ? next.vectors[bestJ].map((x) => -x)
        : [...next.vectors[bestJ]];
  }

  return {
    values: outValues,
    vectors: outVectors,
    degenerate: next.degenerate,
  };
}

/**
 * Computes the orthogonal projector P = sum(v_i v_i^T) for subspace comparison.
 */
export function projector(vectors: readonly Vector[]): Matrix {
  const d = vectors[0].length;
  const p: Matrix = Array.from({ length: d }, () =>
    new Array<number>(d).fill(0),
  );
  for (const v of vectors) {
    for (let i = 0; i < d; i++) {
      for (let j = 0; j < d; j++) {
        p[i][j] += v[i] * v[j];
      }
    }
  }
  return p;
}
