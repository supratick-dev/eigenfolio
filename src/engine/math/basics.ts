export type Matrix = number[][];
export type Vector = number[];

export interface NormaliseResult {
  vector: Vector;
  norm: number;
  isZero: boolean;
}

export type InverseResult =
  | { ok: true; matrix: Matrix; conditionEstimate: number }
  | { ok: false; reason: string; conditionEstimate: number };

const ZERO_TOL = 1e-15;

export function assertFiniteVector(
  v: readonly number[],
  name = "vector",
): void {
  if (v.length === 0) {
    throw new Error(`${name} must not be empty`);
  }
  for (let i = 0; i < v.length; i++) {
    if (!Number.isFinite(v[i])) {
      throw new Error(`${name} must contain only finite numbers`);
    }
  }
}

export function assertFiniteMatrix(
  a: readonly (readonly number[])[],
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

export function dot(a: readonly number[], b: readonly number[]): number {
  assertFiniteVector(a, "left vector");
  assertFiniteVector(b, "right vector");
  if (a.length !== b.length) {
    throw new Error(`Vector length mismatch: ${a.length} vs ${b.length}`);
  }
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += a[i] * b[i];
  }
  return sum;
}

export function cross(a: readonly number[], b: readonly number[]): Vector {
  assertFiniteVector(a, "left vector");
  assertFiniteVector(b, "right vector");
  if (a.length !== 3 || b.length !== 3) {
    throw new Error("Cross product requires 3D vectors");
  }
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

export function norm(v: readonly number[]): number {
  assertFiniteVector(v);
  let sumSq = 0;
  for (let i = 0; i < v.length; i++) {
    sumSq += v[i] * v[i];
  }
  return Math.sqrt(sumSq);
}

export function normalise(v: readonly number[]): NormaliseResult {
  const n = norm(v);
  if (n <= ZERO_TOL) {
    return {
      vector: new Array<number>(v.length).fill(0),
      norm: 0,
      isZero: true,
    };
  }
  return {
    vector: v.map((x) => x / n),
    norm: n,
    isZero: false,
  };
}

export function frobeniusNorm(a: readonly (readonly number[])[]): number {
  const { rows, cols } = assertFiniteMatrix(a);
  let sumSq = 0;
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      sumSq += a[i][j] * a[i][j];
    }
  }
  return Math.sqrt(sumSq);
}

export function transpose(a: readonly (readonly number[])[]): Matrix {
  const { rows, cols } = assertFiniteMatrix(a);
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

export function matVec(
  a: readonly (readonly number[])[],
  v: readonly number[],
): Vector {
  const { rows, cols } = assertFiniteMatrix(a, "matrix");
  assertFiniteVector(v, "vector");
  if (cols !== v.length) {
    throw new Error(
      `Incompatible dimensions for matVec: ${rows}x${cols} and ${v.length}`,
    );
  }
  const out = new Array<number>(rows).fill(0);
  for (let i = 0; i < rows; i++) {
    let s = 0;
    for (let j = 0; j < cols; j++) {
      s += a[i][j] * v[j];
    }
    out[i] = s;
  }
  return out;
}

export function matmul(
  a: readonly (readonly number[])[],
  b: readonly (readonly number[])[],
): Matrix {
  const dimA = assertFiniteMatrix(a, "left matrix");
  const dimB = assertFiniteMatrix(b, "right matrix");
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

export function trace(a: readonly (readonly number[])[]): number {
  const { rows, cols } = assertFiniteMatrix(a);
  if (rows !== cols) {
    throw new Error(`Expected square matrix, got ${rows}x${cols}`);
  }
  let s = 0;
  for (let i = 0; i < rows; i++) {
    s += a[i][i];
  }
  return s;
}

export function determinant(a: readonly (readonly number[])[]): number {
  const { rows, cols } = assertFiniteMatrix(a);
  if (rows !== cols) {
    throw new Error(`Expected square matrix, got ${rows}x${cols}`);
  }
  if (rows === 1) return a[0][0];
  if (rows === 2) return a[0][0] * a[1][1] - a[0][1] * a[1][0];
  if (rows === 3) {
    return (
      a[0][0] * (a[1][1] * a[2][2] - a[1][2] * a[2][1]) -
      a[0][1] * (a[1][0] * a[2][2] - a[1][2] * a[2][0]) +
      a[0][2] * (a[1][0] * a[2][1] - a[1][1] * a[2][0])
    );
  }
  const m = a.map((row) => [...row]);
  let det = 1;
  for (let i = 0; i < rows; i++) {
    let pivot = i;
    for (let r = i + 1; r < rows; r++) {
      if (Math.abs(m[r][i]) > Math.abs(m[pivot][i])) pivot = r;
    }
    if (Math.abs(m[pivot][i]) === 0) return 0;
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

export function inverse(a: readonly (readonly number[])[]): InverseResult {
  const { rows, cols } = assertFiniteMatrix(a);
  if (rows !== cols) {
    throw new Error(`Expected square matrix, got ${rows}x${cols}`);
  }
  if (rows !== 2 && rows !== 3) {
    throw new Error(
      `Closed-form inverse supports 2x2 and 3x3 matrices, got ${rows}x${rows}`,
    );
  }
  const normA = frobeniusNorm(a);
  const det = determinant(a);
  const scale = Math.max(normA, 1) ** rows;
  if (Math.abs(det) <= 1e-12 * scale) {
    return {
      ok: false,
      reason: "Matrix is numerically singular",
      conditionEstimate: Number.POSITIVE_INFINITY,
    };
  }

  let inv: Matrix;
  if (rows === 2) {
    inv = [
      [a[1][1] / det, -a[0][1] / det],
      [-a[1][0] / det, a[0][0] / det],
    ];
  } else {
    const [r0, r1, r2] = a;
    inv = [
      [
        (r1[1] * r2[2] - r1[2] * r2[1]) / det,
        (r0[2] * r2[1] - r0[1] * r2[2]) / det,
        (r0[1] * r1[2] - r0[2] * r1[1]) / det,
      ],
      [
        (r1[2] * r2[0] - r1[0] * r2[2]) / det,
        (r0[0] * r2[2] - r0[2] * r2[0]) / det,
        (r0[2] * r1[0] - r0[0] * r1[2]) / det,
      ],
      [
        (r1[0] * r2[1] - r1[1] * r2[0]) / det,
        (r0[1] * r2[0] - r0[0] * r2[1]) / det,
        (r0[0] * r1[1] - r0[1] * r1[0]) / det,
      ],
    ];
  }

  const normInv = frobeniusNorm(inv);
  return {
    ok: true,
    matrix: inv,
    conditionEstimate: normA * normInv,
  };
}
