import math

import numpy as np
import pytest
import sympy as sp
from hypothesis import given, settings
from hypothesis import strategies as st

from eigenfolio_api.math_ref import (
    EigenResult,
    covariance,
    determinant,
    eig_symmetric,
    eig_symmetric_desc,
    min_variance_weights,
    pca_ref,
    svd_ref,
    track_eigen,
)


def test_eig_symmetric_2x2() -> None:
    res = eig_symmetric([[2.0, 1.0], [1.0, 2.0]])
    assert res.values == pytest.approx([3.0, 1.0], abs=1e-12)
    for val, vec in zip(res.values, res.vectors, strict=True):
        v = np.array(vec)
        assert np.linalg.norm(v) == pytest.approx(1.0, abs=1e-12)
        assert np.array([[2.0, 1.0], [1.0, 2.0]]) @ v == pytest.approx(val * v, abs=1e-12)
        max_idx = int(np.argmax(np.abs(v)))
        assert v[max_idx] > 0


def test_track_eigen_preserves_order_and_sign() -> None:
    prev = EigenResult(values=[3.0, 1.0], vectors=[[-1.0, 0.0], [0.0, -1.0]])
    nxt = EigenResult(values=[3.1, 0.9], vectors=[[0.0, 1.0], [1.0, 0.0]])
    tracked = track_eigen(prev, nxt)
    assert tracked.values == [0.9, 3.1]
    assert tracked.vectors == [[-1.0, 0.0], [0.0, -1.0]]


def test_eig_symmetric_rejects_non_symmetric() -> None:
    with pytest.raises(ValueError, match="symmetric"):
        eig_symmetric([[1.0, 2.0], [0.0, 1.0]])


def test_determinant() -> None:
    assert determinant([[3.0, 1.0], [1.0, 3.0]]) == pytest.approx(8.0, abs=1e-12)
    assert determinant([[2.0, -1.0, 0.0], [-1.0, 2.0, -1.0], [0.0, -1.0, 2.0]]) == pytest.approx(
        4.0, abs=1e-12
    )


def test_covariance() -> None:
    samples = [[1.0, 2.0], [2.0, 4.0], [3.0, 6.0]]
    cov = covariance(samples)
    assert cov[0][0] == pytest.approx(1.0, abs=1e-12)
    assert cov[0][1] == pytest.approx(2.0, abs=1e-12)
    assert cov[1][1] == pytest.approx(4.0, abs=1e-12)
    assert math.isclose(cov[0][1], cov[1][0], abs_tol=1e-12)


@given(
    a=st.integers(-20, 20),
    b=st.integers(-20, 20),
    c=st.integers(-20, 20),
)
@settings(max_examples=50)
def test_sympy_exact_2x2_eigenvalues(a: int, b: int, c: int) -> None:
    mat_sp = sp.Matrix([[a, b], [b, c]])
    exact_vals = sorted([float(ev.evalf()) for ev in mat_sp.eigenvals()], reverse=True)
    if len(exact_vals) == 1:
        exact_vals = [exact_vals[0], exact_vals[0]]
    num_res = eig_symmetric_desc([[float(a), float(b)], [float(b), float(c)]])
    assert num_res.values == pytest.approx(exact_vals, abs=1e-12)


def test_sympy_jacobi_rotation_annihilates_off_diagonal() -> None:
    app, aqq, apq, theta = sp.symbols("app aqq apq theta", real=True)
    c = sp.cos(theta)
    s = sp.sin(theta)
    rot = sp.Matrix([[c, -s], [s, c]])
    a_mat = sp.Matrix([[app, apq], [apq, aqq]])
    rotated = sp.simplify(rot.T * a_mat * rot)
    off_diag = sp.simplify(rotated[0, 1])
    # Verify off-diagonal = (aqq - app)*sin(2*theta)/2 + apq*cos(2*theta)
    expected = (aqq - app) * sp.sin(2 * theta) / 2 + apq * sp.cos(2 * theta)
    assert sp.simplify(off_diag - expected) == 0


@given(
    entries=st.lists(
        st.floats(min_value=-20.0, max_value=20.0, allow_nan=False, allow_infinity=False),
        min_size=6,
        max_size=6,
    )
)
@settings(max_examples=100)
def test_svd_ref_tall_3x2(entries: list[float]) -> None:
    mat = [entries[0:2], entries[2:4], entries[4:6]]
    u, s, v = svd_ref(mat)
    assert s[0] >= s[1] >= 0.0
    rec = np.array(u) @ np.diag(s) @ np.array(v).T
    assert np.allclose(rec, np.array(mat), atol=1e-10)


def test_pca_and_min_variance() -> None:
    p = pca_ref([[1.0, 2.0], [2.0, 4.0], [3.0, 5.0], [4.0, 8.0]])
    assert sum(p["explainedVarianceRatios"]) == pytest.approx(1.0, abs=1e-12)

    w = min_variance_weights([[0.04, 0.01], [0.01, 0.02]])
    assert sum(w) == pytest.approx(1.0, abs=1e-12)
