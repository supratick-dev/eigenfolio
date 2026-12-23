.PHONY: setup web api test schema fixtures verify

setup:
	pnpm install
	uv sync --directory services/api
	git config core.hooksPath .githooks

web:
	pnpm dev

api:
	uv run --directory services/api uvicorn eigenfolio_api.main:app --reload --port 8000

test:
	pnpm test
	uv run --directory services/api pytest

schema:
	pnpm schema

fixtures:
	uv run --directory services/api python ../../scripts/gen_fixtures.py
	pnpm exec biome format --write src/engine/math/__fixtures__/linalg.json

verify:
	pnpm verify
	uv run --directory services/api ruff check .
	uv run --directory services/api pytest
