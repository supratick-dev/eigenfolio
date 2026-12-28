"""Shared SceneSpec contract for Eigenfolio plates."""

from typing import Annotated, Literal

from pydantic import BaseModel, Field, field_validator, model_validator

SemanticRole = Literal["control", "result", "risk", "neutral"]


class VectorObject(BaseModel):
    id: str = Field(..., min_length=1)
    type: Literal["vector"]
    label: str | None = None
    role: SemanticRole = "control"
    coordinates: tuple[float, float, float]


class MatrixTransformObject(BaseModel):
    id: str = Field(..., min_length=1)
    type: Literal["matrix_transform"]
    label: str | None = None
    role: SemanticRole = "result"
    matrix: list[list[float]]

    @field_validator("matrix")
    @classmethod
    def validate_rectangular_matrix(cls, value: list[list[float]]) -> list[list[float]]:
        if not value or not value[0]:
            raise ValueError("Matrix must be non-empty")
        cols = len(value[0])
        if any(len(row) != cols for row in value):
            raise ValueError("Matrix must be rectangular (no ragged rows)")
        return value


class SurfaceObject(BaseModel):
    id: str = Field(..., min_length=1)
    type: Literal["surface"]
    label: str | None = None
    role: SemanticRole = "result"
    expression: str


class PointCloudObject(BaseModel):
    id: str = Field(..., min_length=1)
    type: Literal["point_cloud"]
    label: str | None = None
    role: SemanticRole = "neutral"
    points: list[tuple[float, float, float]]


class EllipsoidObject(BaseModel):
    id: str = Field(..., min_length=1)
    type: Literal["ellipsoid"]
    label: str | None = None
    role: SemanticRole = "risk"
    center: tuple[float, float, float] = (0.0, 0.0, 0.0)
    covariance: list[list[float]]

    @field_validator("covariance")
    @classmethod
    def validate_square_covariance(cls, value: list[list[float]]) -> list[list[float]]:
        rows = len(value)
        if rows == 0 or any(len(row) != rows for row in value):
            raise ValueError("Covariance matrix must be non-empty and square")
        return value


class SliderObject(BaseModel):
    id: str = Field(..., min_length=1)
    type: Literal["slider"]
    label: str
    role: SemanticRole = "control"
    min: float
    max: float
    step: float = Field(default=0.01, gt=0)
    value: float

    @model_validator(mode="after")
    def validate_min_le_max(self) -> "SliderObject":
        if self.min > self.max:
            raise ValueError("Slider min must be <= max")
        return self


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

    @model_validator(mode="after")
    def validate_beat_references(self) -> "SceneSpec":
        known_ids = {obj.id for obj in self.objects}
        for beat in self.beats:
            for ref_id in beat.visible_object_ids:
                if ref_id not in known_ids:
                    raise ValueError(
                        f"Beat '{beat.id}' references missing object id '{ref_id}'"
                    )
        return self
