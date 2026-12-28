export type Matrix = number[][];
export type Vector = number[];

export interface EigenDecomposition {
  /** Eigenvalues sorted in ascending order. */
  values: number[];
  /** Unit eigenvectors corresponding to each eigenvalue (columns / basis vectors). */
  vectors: Vector[];
}

const SYMMETRY_EPS = 1e-9;

function assertNonEmptyMatrix(
  a: Matrix,
  name = "matrix",
): { rows: number; cols: number } {
  const rows = a.length;
  if (rows === 0) {
    throw new Error(`${name} must not be empty`);
  }
  const cols = a[0].length;
  if (cols === 0) {
    throw new Error(`${name} must have at least one column`);
  }
  for (let i = 0; i < rows; i++) {
    if (a[i].length !== cols) {
      throw new Error(`${name} has ragged rows`);
    }
    for (let j = 0; j < cols; j++) {
      if (!Number.isFinite(a[i][j])) {
        throw new Error(`${name} must contain only finite numbers`);
      }
    }
  }
  return { rows, cols };
}

function assertSquareSymmetric(a: Matrix, tolerance = SYMMETRY_EPS): number {
  const { rows, cols } = assertNonEmptyMatrix(a);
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
  return rows;
}

/** Returns the transpose of a matrix. */
export function transpose(a: Matrix): Matrix {
  const { rows, cols } = assertNonEmptyMatrix(a);
  const out: Matrix = Array.from(
    { length: cols },
    () => new Array<number>(rows),
  );
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      out[j][i] = a[i][j];
    }
  }
  return out;
}

/** Multiplies two compatible matrices A (m x k) and B (k x n). */
export function matmul(a: Matrix, b: Matrix): Matrix {
  const dimA = assertNonEmptyMatrix(a, "left matrix");
  const dimB = assertNonEmptyMatrix(b, "right matrix");
  if (dimA.cols !== dimB.rows) {
    throw new Error(
      `Incompatible dimensions for matmul: ${dimA.rows}x${dimA.cols} and ${dimB.rows}x${dimB.cols}`,
    );
  }
  const out: Matrix = Array.from({ length: dimA.rows }, () =>
    new Array<number>(dimB.cols).fill(0),
  );
  for (let i = 0; i < dimA.rows; i++) {
    for (let k = 0; k < dimA.cols; k++) {
      const aik = a[i][k];
      for (let j = 0; j < dimB.cols; j++) {
        out[i][j] += aik * b[k][j];
      }
    }
  }
  return out;
}

/** Computes the determinant of a square matrix. */
export function determinant(a: Matrix): number {
  const { rows, cols } = assertNonEmptyMatrix(a);
  if (rows !== cols) {
    throw new Error(`Expected square matrix, got ${rows}x${cols}`);
  }
  if (rows === 1) {
    return a[0][0];
  }
  if (rows === 2) {
    return a[0][0] * a[1][1] - a[0][1] * a[1][0];
  }
  if (rows === 3) {
    return (
      a[0][0] * (a[1][1] * a[2][2] - a[1][2] * a[2][1]) -
      a[0][1] * (a[1][0] * a[2][2] - a[1][2] * a[2][0]) +
      a[0][2] * (a[1][0] * a[2][1] - a[1][1] * a[2][0])
    );
  }

  // Gaussian elimination with partial pivoting for n >= 4
  const m = a.map((row) => [...row]);
  let det = 1;
  for (let i = 0; i < rows; i++) {
    let pivot = i;
    for (let r = i + 1; r < rows; r++) {
      if (Math.abs(m[r][i]) > Math.abs(m[pivot][i])) {
        pivot = r;
      }
    }
    if (Math.abs(m[pivot][i]) === 0) {
      return 0;
    }
    if (pivot !== i) {
      [m[i], m[pivot]] = [m[pivot], m[i]];
      det = -det;
    }
    const diag = m[i][i];
    det *= diag;
    for (let r = i + 1; r < rows; r++) {
      const factor = m[r][i] / diag;
      for (let c = i + 1; c < rows; c++) {
        m[r][c] -= factor * m[i][c];
      }
    }
  }
  return det;
}

function eigSymmetric2x2(a: Matrix): EigenDecomposition {
  const m00 = a[0][0];
  const m01 = 0.5 * (a[0][1] + a[1][0]);
  const m11 = a[1][1];

  const trace = m00 + m11;
  const diff = m00 - m11;
  const disc = Math.hypot(diff, 2 * m01);
  const lambda1 = 0.5 * (trace - disc);
  const lambda2 = 0.5 * (trace + disc);

  let v1: Vector;
  let v2: Vector;

  if (Math.abs(m01) < 1e-15) {
    if (m00 <= m11) {
      v1 = [1, 0];
      v2 = [0, 1];
    } else {
      v1 = [0, 1];
      v2 = [1, 0];
    }
  } else {
    // Use the numerically larger component to avoid cancellation
    if (m00 - lambda1 >= m11 - lambda1) {
      const raw1 = [m01, lambda1 - m00];
      const norm1 = Math.hypot(raw1[0], raw1[1]);
      v1 = [raw1[0] / norm1, raw1[1] / norm1];
    } else {
      const raw1 = [lambda1 - m11, m01];
      const norm1 = Math.hypot(raw1[0], raw1[1]);
      v1 = [raw1[0] / norm1, raw1[1] / norm1];
    }
    v2 = [-v1[1], v1[0]];
  }

  return {
    values: [lambda1, lambda2],
    vectors: [v1, v2],
  };
}

function eigSymmetricJacobi(a: Matrix, n: number): EigenDecomposition {
  const m: Matrix = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (__, j) => 0.5 * (a[i][j] + a[j][i])),
  );
  const v: Matrix = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (__, j) => (i === j ? 1 : 0)),
  );

  const maxIter = 50 * n * n;
  for (let iter = 0; iter < maxIter; iter++) {
    let p = 0;
    let q = 1;
    let maxOffDiag = 0;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const val = Math.abs(m[i][j]);
        if (val > maxOffDiag) {
          maxOffDiag = val;
          p = i;
          q = j;
        }
      }
    }
    if (maxOffDiag < 1e-14) {
      break;
    }

    const app = m[p][p];
    const aqq = m[q][q];
    const apq = m[p][q];
    const tau = (aqq - app) / (2 * apq);
    const t =
      tau >= 0
        ? 1 / (tau + Math.sqrt(1 + tau * tau))
        : -1 / (-tau + Math.sqrt(1 + tau * tau));
    const c = 1 / Math.sqrt(1 + t * t);
    const s = t * c;

    m[p][p] = app - t * apq;
    m[q][q] = aqq + t * apq;
    m[p][q] = 0;
    m[q][p] = 0;

    for (let r = 0; r < n; r++) {
      if (r !== p && r !== q) {
        const mrp = m[r][p];
        const mrq = m[r][q];
        m[r][p] = c * mrp - s * mrq;
        m[p][r] = m[r][p];
        m[r][q] = s * mrp + c * mrq;
        m[q][r] = m[r][q];
      }
    }

    for (let r = 0; r < n; r++) {
      const vrp = v[r][p];
      const vrq = v[r][q];
      v[r][p] = c * vrp - s * vrq;
      v[r][q] = s * vrp + c * vrq;
    }
  }

  const pairs = Array.from({ length: n }, (_, i) => ({
    value: m[i][i],
    vector: v.map((row) => row[i]),
  })).sort((x, y) => x.value - y.value);

  return {
    values: pairs.map((item) => item.value),
    vectors: pairs.map((item) => item.vector),
  };
}

/**
 * Computes eigenvalues (ascending) and unit eigenvectors for a symmetric 2x2 or 3x3 matrix.
 */
export function eigSymmetric(
  a: Matrix,
  tolerance = SYMMETRY_EPS,
): EigenDecomposition {
  const n = assertSquareSymmetric(a, tolerance);
  if (n !== 2 && n !== 3) {
    throw new Error(
      `eigSymmetric supports 2x2 and 3x3 matrices, got ${n}x${n}`,
    );
  }
  if (n === 2) {
    return eigSymmetric2x2(a);
  }
  return eigSymmetricJacobi(a, 3);
}
