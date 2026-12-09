import math

import numpy as np
import pytest

from eigenfolio_api.math_ref import covariance, determinant, eig_symmetric


def test_eig_symmetric_2x2() -> None:
    res = eig_symmetric([[2.0, 1.0], [1.0, 2.0]])
    assert res.values == pytest.approx([1.0, 3.0], abs=1e-12)
    for val, vec in zip(res.values, res.vectors, strict=True):
        v = np.array(vec)
        assert np.linalg.norm(v) == pytest.approx(1.0, abs=1e-12)
        assert np.array([[2.0, 1.0], [1.0, 2.0]]) @ v == pytest.approx(val * v, abs=1e-12)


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
