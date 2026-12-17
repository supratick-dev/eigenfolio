"""FastAPI application for Eigenfolio."""

import os

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator

from eigenfolio_api.math_ref import assert_symmetric, eig_symmetric


def _get_cors_origins() -> list[str]:
    raw = os.getenv(
        "CORS_ORIGINS",
        "https://eigenfolio-83ox9w1co-supraticksaharoy45-1391s-projects.vercel.app",
    )
    return [origin.strip() for origin in raw.split(",") if origin.strip()]


app = FastAPI(title="Eigenfolio API", version="0.1.0")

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
