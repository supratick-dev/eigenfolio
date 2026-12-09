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


def _as_square_float_array(matrix: ArrayLike) -> np.ndarray:
    arr = np.asarray(matrix, dtype=np.float64)
    if arr.ndim != 2 or arr.shape[0] == 0 or arr.shape[0] != arr.shape[1]:
        raise ValueError(f"Expected a non-empty square 2D matrix, got shape {arr.shape}")
    if not np.all(np.isfinite(arr)):
        raise ValueError("Matrix must contain only finite numbers")
    return arr


def assert_symmetric(matrix: ArrayLike, atol: float = SYMMETRY_ATOL) -> np.ndarray:
    """Validate that a matrix is square and symmetric within tolerance."""
    arr = _as_square_float_array(matrix)
    if not np.allclose(arr, arr.T, rtol=0.0, atol=atol):
        raise ValueError("Matrix is not symmetric")
    return 0.5 * (arr + arr.T)


def eig_symmetric(matrix: ArrayLike, atol: float = SYMMETRY_ATOL) -> EigenResult:
    """Compute eigenvalues (ascending) and unit eigenvectors of a symmetric matrix."""
    sym = assert_symmetric(matrix, atol=atol)
    vals, vecs = np.linalg.eigh(sym)
    # np.linalg.eigh returns eigenvectors as columns vecs[:, i]; transpose to list of vectors
    return EigenResult(
        values=[float(v) for v in vals],
        vectors=[[float(x) for x in vecs[:, i]] for i in range(vecs.shape[1])],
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
