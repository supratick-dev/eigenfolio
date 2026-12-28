"""Reference math implementations using NumPy as ground truth."""

from dataclasses import dataclass

import numpy as np
from numpy.typing import ArrayLike

SYMMETRY_ATOL = 1e-9


@dataclass(frozen=True)
class EigenResult:
    """Symmetric eigen-decomposition result."""

    values: list[float]
    vectors: list[list[float]]
    degenerate: bool = False


def _as_square_float_array(matrix: ArrayLike) -> np.ndarray:
    arr = np.asarray(matrix, dtype=np.float64)
    if arr.ndim != 2 or arr.shape[0] == 0 or arr.shape[0] != arr.shape[1]:
        raise ValueError(f"Expected a non-empty square 2D matrix, got shape {arr.shape}")
    if not np.all(np.isfinite(arr)):
        raise ValueError("Matrix must contain only finite numbers")
    return arr


def _sign_normalise(vec: np.ndarray) -> list[float]:
    idx = int(np.argmax(np.abs(vec)))
    if vec[idx] < 0:
        vec = -vec
    return [float(x) for x in vec]


def assert_symmetric(matrix: ArrayLike, atol: float = SYMMETRY_ATOL) -> np.ndarray:
    """Validate that a matrix is square and symmetric within tolerance."""
    arr = _as_square_float_array(matrix)
    if not np.allclose(arr, arr.T, rtol=0.0, atol=atol):
        raise ValueError("Matrix is not symmetric")
    return 0.5 * (arr + arr.T)


def eig_symmetric(matrix: ArrayLike, atol: float = SYMMETRY_ATOL) -> EigenResult:
    """Compute eigenvalues (descending) and sign-normalised unit eigenvectors."""
    return eig_symmetric_desc(matrix, atol=atol)


def track_eigen(previous: EigenResult, nxt: EigenResult) -> EigenResult:
    """Match next eigenpairs to previous by maximum absolute dot product."""
    n = len(previous.vectors)
    if len(nxt.vectors) != n:
        raise ValueError("track_eigen requires matching dimensions")
    used = [False] * n
    out_values = [0.0] * n
    out_vectors: list[list[float]] = [[] for _ in range(n)]

    for i in range(n):
        prev_v = np.asarray(previous.vectors[i], dtype=np.float64)
        best_j = -1
        best_abs = -1.0
        best_dot = 0.0
        for j in range(n):
            if used[j]:
                continue
            d = float(np.dot(prev_v, np.asarray(nxt.vectors[j], dtype=np.float64)))
            ad = abs(d)
            if ad > best_abs:
                best_abs = ad
                best_j = j
                best_dot = d
        used[best_j] = True
        out_values[i] = nxt.values[best_j]
        vec = nxt.vectors[best_j]
        out_vectors[i] = [-x for x in vec] if best_dot < 0 else list(vec)

    return EigenResult(values=out_values, vectors=out_vectors, degenerate=nxt.degenerate)


def eig_symmetric_desc(matrix: ArrayLike, atol: float = SYMMETRY_ATOL) -> EigenResult:
    """Compute eigenvalues (descending) and sign-normalised unit eigenvectors."""
    sym = assert_symmetric(matrix, atol=atol)
    vals, vecs = np.linalg.eigh(sym)
    order = np.argsort(vals)[::-1]
    sorted_vals = [float(vals[i]) for i in order]
    sorted_vecs = [_sign_normalise(vecs[:, i]) for i in order]
    max_mag = max((abs(v) for v in sorted_vals), default=0.0)
    tol_deg = 1e-10 * max(max_mag, 1.0)
    degenerate = any(
        abs(sorted_vals[i] - sorted_vals[i + 1]) < tol_deg
        for i in range(len(sorted_vals) - 1)
    )
    return EigenResult(values=sorted_vals, vectors=sorted_vecs, degenerate=degenerate)


def svd_ref(matrix: ArrayLike) -> tuple[list[list[float]], list[float], list[list[float]]]:
    """Compute thin SVD A = U diag(s) V^T using NumPy."""
    arr = np.asarray(matrix, dtype=np.float64)
    if arr.ndim != 2 or arr.shape[0] == 0 or arr.shape[1] == 0:
        raise ValueError("Expected non-empty 2D matrix")
    if not np.all(np.isfinite(arr)):
        raise ValueError("Matrix must contain only finite numbers")
    u, s, vt = np.linalg.svd(arr, full_matrices=False)
    return (
        [[float(x) for x in row] for row in u],
        [float(x) for x in s],
        [[float(x) for x in row] for row in vt.T],
    )


def determinant(matrix: ArrayLike) -> float:
    """Compute the determinant of a square matrix."""
    arr = _as_square_float_array(matrix)
    return float(np.linalg.det(arr))


def covariance(samples: ArrayLike, ddof: int = 1) -> list[list[float]]:
    """Compute sample covariance matrix for observations (rows = samples, cols = features)."""
    arr = np.asarray(samples, dtype=np.float64)
    if arr.ndim != 2 or arr.shape[0] < 2 or arr.shape[1] == 0:
        raise ValueError("Expected at least 2 samples and 1 feature")
    if not np.all(np.isfinite(arr)):
        raise ValueError("Samples must contain only finite numbers")
    cov = np.cov(arr, rowvar=False, ddof=ddof)
    cov_2d = np.atleast_2d(cov)
    return [[float(x) for x in row] for row in cov_2d]


def min_variance_weights(sigma: ArrayLike) -> list[float]:
    """Compute minimum-variance portfolio weights w* = Sigma^-1 1 / (1^T Sigma^-1 1)."""
    sym = assert_symmetric(sigma)
    ones = np.ones(sym.shape[0], dtype=np.float64)
    x = np.linalg.solve(sym, ones)
    w = x / float(ones @ x)
    return [float(v) for v in w]


def pca_ref(samples: ArrayLike) -> dict[str, object]:
    """Compute PCA on sample covariance with descending explained variance ratios."""
    cov = np.asarray(covariance(samples), dtype=np.float64)
    res = eig_symmetric_desc(cov)
    total = sum(max(0.0, v) for v in res.values)
    ratios = [max(0.0, v) / total if total > 0 else 1.0 / len(res.values) for v in res.values]
    return {
        "covariance": [[float(x) for x in row] for row in cov],
        "values": res.values,
        "vectors": res.vectors,
        "explainedVarianceRatios": ratios,
    }
