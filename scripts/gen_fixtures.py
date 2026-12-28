"""Generate NumPy reference math fixtures for TypeScript cross-checks."""

import json
from pathlib import Path

from eigenfolio_api.math_ref import determinant, eig_symmetric

ROOT = Path(__file__).resolve().parent.parent
OUT_PATH = ROOT / "src" / "engine" / "math" / "__fixtures__" / "linalg.json"

TEST_MATRICES: list[dict[str, object]] = [
    {"name": "2x2_symmetric_basic", "matrix": [[2.0, 1.0], [1.0, 2.0]]},
    {"name": "2x2_covariance_like", "matrix": [[0.04, 0.018], [0.018, 0.09]]},
    {"name": "2x2_diagonal", "matrix": [[5.0, 0.0], [0.0, 1.5]]},
    {
        "name": "3x3_tridiagonal",
        "matrix": [[2.0, -1.0, 0.0], [-1.0, 2.0, -1.0], [0.0, -1.0, 2.0]],
    },
    {
        "name": "3x3_portfolio_cov",
        "matrix": [
            [0.04, 0.012, -0.008],
            [0.012, 0.09, 0.015],
            [-0.008, 0.015, 0.0625],
        ],
    },
    {
        "name": "3x3_degenerate",
        "matrix": [[2.0, 0.0, 0.0], [0.0, 3.0, 1.0], [0.0, 1.0, 3.0]],
    },
]


def _clean_float(x: float) -> float:
    rounded = round(float(x), 12)
    return 0.0 if rounded == 0.0 else rounded


def main() -> None:
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    cases = []
    for entry in TEST_MATRICES:
        matrix = entry["matrix"]
        eig = eig_symmetric(matrix)
        det = determinant(matrix)
        cases.append(
            {
                "name": entry["name"],
                "matrix": matrix,
                "determinant": _clean_float(det),
                "eigenvalues": [_clean_float(v) for v in eig.values],
                "eigenvectors": [
                    [_clean_float(x) for x in vec] for vec in eig.vectors
                ],
            }
        )
    payload = {"tolerance": 1e-10, "cases": cases}
    OUT_PATH.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {OUT_PATH.relative_to(ROOT)} ({len(cases)} cases)")


if __name__ == "__main__":
    main()
