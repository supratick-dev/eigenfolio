---

trigger: glob
globs: "services/**/*.py"
description: "Coding standards for the Python FastAPI and math reference service."
---

# Python Service Standards

- **Type hints:** All functions, parameters, and return types must be annotated (Python 3.12+ union syntax `X | Y`).
- **Pydantic at the boundary:** Validate all API payloads and `SceneSpec` contracts with Pydantic v2 models.
- **NumPy for numerics:** Use NumPy/SciPy for numerical computation and keep ground-truth reference implementations in `services/api/src/eigenfolio_api/math_ref.py`.
- **Quality:** Keep `uv run ruff check .` clean and write `pytest` tests for every endpoint and reference math function.
