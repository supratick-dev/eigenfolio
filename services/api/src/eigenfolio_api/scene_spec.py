"""Shared SceneSpec contract for Eigenfolio plates."""

from typing import Annotated, Literal

from pydantic import BaseModel, Field

SemanticRole = Literal["control", "result", "risk", "neutral"]


class VectorObject(BaseModel):
    id: str = Field(..., min_length=1)
    type: Literal["vector"] = "vector"
    label: str | None = None
    role: SemanticRole = "control"
    coordinates: tuple[float, float, float]


class MatrixTransformObject(BaseModel):
    id: str = Field(..., min_length=1)
    type: Literal["matrix_transform"] = "matrix_transform"
    label: str | None = None
    role: SemanticRole = "result"
    matrix: list[list[float]]


class SurfaceObject(BaseModel):
    id: str = Field(..., min_length=1)
    type: Literal["surface"] = "surface"
    label: str | None = None
    role: SemanticRole = "result"
    expression: str


class PointCloudObject(BaseModel):
    id: str = Field(..., min_length=1)
    type: Literal["point_cloud"] = "point_cloud"
    label: str | None = None
    role: SemanticRole = "neutral"
    points: list[tuple[float, float, float]]


class EllipsoidObject(BaseModel):
    id: str = Field(..., min_length=1)
    type: Literal["ellipsoid"] = "ellipsoid"
    label: str | None = None
    role: SemanticRole = "risk"
    center: tuple[float, float, float] = (0.0, 0.0, 0.0)
    covariance: list[list[float]]


class SliderObject(BaseModel):
    id: str = Field(..., min_length=1)
    type: Literal["slider"] = "slider"
    label: str
    role: SemanticRole = "control"
    min: float
    max: float
    step: float = Field(default=0.01, gt=0)
    value: float


SceneObject = Annotated[
    VectorObject
    | MatrixTransformObject
    | SurfaceObject
    | PointCloudObject
    | EllipsoidObject
    | SliderObject,
    Field(discriminator="type"),
]


class Beat(BaseModel):
    id: str = Field(..., min_length=1)
    title: str = Field(..., min_length=1)
    caption: str = ""
    visible_object_ids: list[str] = Field(default_factory=list)


class SceneSpec(BaseModel):
    version: Literal["1.0"] = "1.0"
    title: str = Field(..., min_length=1)
    beats: list[Beat] = Field(default_factory=list)
    objects: list[SceneObject] = Field(default_factory=list)
