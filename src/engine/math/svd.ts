import { assertFiniteMatrix, frobeniusNorm, type Matrix } from "./basics";

export interface SvdResult {
  U: Matrix;
  s: number[];
  V: Matrix;
}

/**
 * Thin SVD A = U diag(s) V^T via one-sided Jacobi (Hestenes) without forming A^T A.
 * Supports 2x2, 3x3, and tall 3x2 matrices.
 */
export function svd(a: readonly (readonly number[])[]): SvdResult {
  const { rows, cols } = assertFiniteMatrix(a);
  if (
    !(
      (rows === 2 && cols === 2) ||
      (rows === 3 && cols === 3) ||
      (rows === 3 && cols === 2)
    )
  ) {
    throw new Error(
      `svd supports 2x2, 3x3, and 3x2 matrices, got ${rows}x${cols}`,
    );
  }

  const uCols: number[][] = Array.from({ length: cols }, (_, j) =>
    Array.from({ length: rows }, (__, i) => a[i][j]),
  );
  const vCols: number[][] = Array.from({ length: cols }, (_, j) =>
    Array.from({ length: cols }, (__, i) => (i === j ? 1 : 0)),
  );

  const normA = frobeniusNorm(a);
  const eps = 1e-14;

  for (let sweep = 0; sweep < 50; sweep++) {
    let converged = true;
    for (let p = 0; p < cols - 1; p++) {
      for (let q = p + 1; q < cols; q++) {
        const up = uCols[p];
        const uq = uCols[q];
        let app = 0;
        let aqq = 0;
        let apq = 0;
        for (let i = 0; i < rows; i++) {
          app += up[i] * up[i];
          aqq += uq[i] * uq[i];
          apq += up[i] * uq[i];
        }

        if (Math.abs(apq) <= eps * Math.sqrt(app * aqq)) continue;
        converged = false;

        const tau = (aqq - app) / (2 * apq);
        const t =
          tau >= 0
            ? 1 / (tau + Math.sqrt(1 + tau * tau))
            : -1 / (-tau + Math.sqrt(1 + tau * tau));
        const c = 1 / Math.sqrt(1 + t * t);
        const s = t * c;

        for (let i = 0; i < rows; i++) {
          const xp = up[i];
          const xq = uq[i];
          up[i] = c * xp - s * xq;
          uq[i] = s * xp + c * xq;
        }
        const vp = vCols[p];
        const vq = vCols[q];
        for (let i = 0; i < cols; i++) {
          const yp = vp[i];
          const yq = vq[i];
          vp[i] = c * yp - s * yq;
          vq[i] = s * yp + c * yq;
        }
      }
    }
    if (converged) break;
  }

  // Extract singular values and sort descending
  const items = uCols.map((col, j) => {
    let sumSq = 0;
    for (let i = 0; i < rows; i++) sumSq += col[i] * col[i];
    return { sigma: Math.sqrt(sumSq), u: col, v: vCols[j] };
  });
  items.sort((x, y) => y.sigma - x.sigma);

  // Normalise U columns, completing orthonormal basis for zero / rank-deficient columns
  const zeroTol = 1e-13 * Math.max(normA, 1);
  const finalU: number[][] = [];
  for (let j = 0; j < cols; j++) {
    if (items[j].sigma > zeroTol) {
      finalU.push(items[j].u.map((x) => x / items[j].sigma));
    } else {
      // Re-orthogonalised Gram-Schmidt: pick the standard basis vector with largest residual norm
      let bestCand: number[] | null = null;
      let bestNormSq = -1;
      for (let basis = 0; basis < rows; basis++) {
        const cand = new Array<number>(rows).fill(0);
        cand[basis] = 1;
        for (let pass = 0; pass < 2; pass++) {
          for (const prev of finalU) {
            let d = 0;
            for (let i = 0; i < rows; i++) d += cand[i] * prev[i];
            for (let i = 0; i < rows; i++) cand[i] -= d * prev[i];
          }
        }
        let nSq = 0;
        for (let i = 0; i < rows; i++) nSq += cand[i] * cand[i];
        if (nSq > bestNormSq) {
          bestNormSq = nSq;
          const n = Math.sqrt(nSq);
          bestCand = n > 0 ? cand.map((x) => x / n) : cand;
        }
      }
      finalU.push(bestCand ?? new Array<number>(rows).fill(0));
    }
  }

  const U: Matrix = Array.from({ length: rows }, (_, i) =>
    Array.from({ length: cols }, (__, j) => finalU[j][i]),
  );
  const V: Matrix = Array.from({ length: cols }, (_, i) =>
    Array.from({ length: cols }, (__, j) => items[j].v[i]),
  );
  const s = items.map((x) => (x.sigma <= zeroTol ? 0 : x.sigma));

  return { U, s, V };
}
