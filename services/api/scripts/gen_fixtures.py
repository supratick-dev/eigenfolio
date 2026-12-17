"""Generate cross-language reference fixtures for src/engine/math/__fixtures__/reference.json."""

import json
from pathlib import Path

import numpy as np

from eigenfolio_api.math_ref import eig_symmetric_desc, pca_ref, svd_ref

ROOT = Path(__file__).resolve().parents[3]
OUT_PATH = ROOT / "src" / "engine" / "math" / "__fixtures__" / "reference.json"


def _to_list(arr: np.ndarray) -> list[list[float]]:
    return [[float(x) for x in row] for row in arr]


def main() -> None:
    rng = np.random.default_rng(42)

    sym_matrices: list[tuple[str, np.ndarray]] = [
        ("identity_3x3", np.eye(3)),
        ("zero_3x3", np.zeros((3, 3))),
        ("diagonal_3x3", np.diag([5.0, 2.0, -1.0])),
        ("repeated_3x3", np.array([[3.0, 0.0, 0.0], [0.0, 3.0, 0.0], [0.0, 0.0, 1.0]])),
        ("negative_definite_3x3", -np.array([[4.0, 1.0, 0.0], [1.0, 3.0, 0.5], [0.0, 0.5, 2.0]])),
        ("rank_deficient_3x3", np.array([[2.0, 2.0, 0.0], [2.0, 2.0, 0.0], [0.0, 0.0, 0.0]])),
    ]

    # High condition number up to 1e8
    q, _ = np.linalg.qr(rng.standard_normal((3, 3)))
    ill = q @ np.diag([1e8, 1e4, 1.0]) @ q.T
    sym_matrices.append(("ill_conditioned_1e8", 0.5 * (ill + ill.T)))

    # Random symmetric 2x2 and 3x3
    for i in range(5):
        m2 = rng.standard_normal((2, 2))
        sym_matrices.append((f"random_sym_2x2_{i}", 0.5 * (m2 + m2.T)))
        m3 = rng.standard_normal((3, 3))
        sym_matrices.append((f"random_sym_3x3_{i}", 0.5 * (m3 + m3.T)))

    sym_cases = []
    for name, mat in sym_matrices:
        res = eig_symmetric_desc(mat)
        sym_cases.append(
            {
                "name": name,
                "matrix": _to_list(mat),
                "eigenvalues": res.values,
                "eigenvectors": res.vectors,
                "degenerate": res.degenerate,
            }
        )

    svd_matrices: list[tuple[str, np.ndarray]] = [
        ("zero_2x2", np.zeros((2, 2))),
        ("rank_deficient_3x3", np.array([[1.0, 2.0, 3.0], [2.0, 4.0, 6.0], [0.0, 0.0, 0.0]])),
        ("tall_3x2_a", rng.standard_normal((3, 2))),
        ("tall_3x2_b", rng.standard_normal((3, 2))),
        ("random_3x3_a", rng.standard_normal((3, 3))),
        ("random_2x2_a", rng.standard_normal((2, 2))),
    ]

    svd_cases = []
    for name, mat in svd_matrices:
        u, s, v = svd_ref(mat)
        svd_cases.append({"name": name, "matrix": _to_list(mat), "U": u, "s": s, "V": v})

    pca_cases = []
    for i in range(3):
        samples = rng.standard_normal((25, 3)) @ np.array(
            [[1.0, 0.4, 0.1], [0.4, 0.8, 0.2], [0.1, 0.2, 0.5]]
        )
        res = pca_ref(samples)
        pca_cases.append({"name": f"random_returns_{i}", "samples": _to_list(samples), **res})

    payload = {
        "notes": {
            "nonSymmetricRotation": (
                "2D/3D rotations have complex eigenvalues and are unsupported "
                "by the symmetric solver."
            ),
        },
        "symmetricEigen": sym_cases,
        "svd": svd_cases,
        "pca": pca_cases,
    }
    OUT_PATH.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {OUT_PATH}")


if __name__ == "__main__":
    main()
