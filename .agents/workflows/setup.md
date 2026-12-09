---

## description: Install web and Python dependencies for Eigenfolio

1. Install Node dependencies from the repository root:
   `pnpm install`
2. Sync Python 3.12 dependencies in `services/api`:
   `uv sync --directory services/api`
3. Confirm both environments are healthy by running `make verify`.
