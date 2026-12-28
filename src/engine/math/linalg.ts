import { symmetricEigen, trackEigen } from "./eigen";

export { trackEigen };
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

/**
 * Computes eigenvalues (descending) and sign-normalised unit eigenvectors
 * for a symmetric 2x2 or 3x3 matrix.
 */
export function eigSymmetric(
  a: Matrix,
  tolerance = SYMMETRY_EPS,
): EigenDecomposition {
  assertSquareSymmetric(a, tolerance);
  const { values, vectors } = symmetricEigen(a, tolerance);
  return { values, vectors };
}
