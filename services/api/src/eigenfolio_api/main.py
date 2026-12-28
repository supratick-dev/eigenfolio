"""FastAPI application for Eigenfolio."""

import math
import os
from typing import Any

from fastapi import FastAPI, HTTPException, Request
from fastapi.encoders import jsonable_encoder
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field, field_validator

from eigenfolio_api.math_ref import assert_symmetric, eig_symmetric


def _get_cors_origins() -> list[str]:
    raw = os.getenv(
        "CORS_ORIGINS",
        "https://eigenfolio-83ox9w1co-supraticksaharoy45-1391s-projects.vercel.app",
    )
    return [origin.strip() for origin in raw.split(",") if origin.strip()]


app = FastAPI(title="Eigenfolio API", version="0.1.0")


def _sanitize_json(value: Any) -> Any:
    if isinstance(value, float) and not math.isfinite(value):
        return str(value)
    if isinstance(value, list):
        return [_sanitize_json(item) for item in value]
    if isinstance(value, tuple):
        return [_sanitize_json(item) for item in value]
    if isinstance(value, dict):
        return {k: _sanitize_json(v) for k, v in value.items()}
    return value


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(
    _request: Request, exc: RequestValidationError
) -> JSONResponse:
    return JSONResponse(
        status_code=422,
        content={"detail": jsonable_encoder(_sanitize_json(exc.errors()))},
    )

app.add_middleware(
    CORSMiddleware,
    allow_origins=_get_cors_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class EigRequest(BaseModel):
    matrix: list[list[float]] = Field(..., min_length=1)

    @field_validator("matrix")
    @classmethod
    def validate_square_and_symmetric(cls, value: list[list[float]]) -> list[list[float]]:
        rows = len(value)
        if any(len(row) != rows for row in value):
            raise ValueError("Matrix must be square (NxN with uniform row lengths)")
        try:
            assert_symmetric(value)
        except ValueError as exc:
            raise ValueError(str(exc)) from exc
        return value


class EigResponse(BaseModel):
    values: list[float]
    vectors: list[list[float]]


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/v1/math/eig", response_model=EigResponse)
def compute_eig(payload: EigRequest) -> EigResponse:
    try:
        result = eig_symmetric(payload.matrix)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    return EigResponse(values=result.values, vectors=result.vectors)
