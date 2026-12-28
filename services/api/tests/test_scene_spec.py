import pytest
from pydantic import ValidationError

from eigenfolio_api.scene_spec import SceneSpec


def test_scene_spec_rejects_ragged_matrix_and_covariance() -> None:
    with pytest.raises(ValidationError, match="ragged|rectangular|uniform"):
        SceneSpec.model_validate(
            {
                "version": "1.0",
                "title": "Ragged Matrix",
                "objects": [
                    {
                        "id": "m1",
                        "type": "matrix_transform",
                        "matrix": [[1, 0], [0, 1, 2]],
                    }
                ],
            }
        )

    with pytest.raises(ValidationError, match="square|ragged|uniform"):
        SceneSpec.model_validate(
            {
                "version": "1.0",
                "title": "Ragged Cov",
                "objects": [
                    {
                        "id": "e1",
                        "type": "ellipsoid",
                        "covariance": [[1, 0], [0]],
                    }
                ],
            }
        )


def test_scene_spec_rejects_slider_min_gt_max() -> None:
    with pytest.raises(ValidationError, match="min"):
        SceneSpec.model_validate(
            {
                "version": "1.0",
                "title": "Bad Slider",
                "objects": [
                    {
                        "id": "s1",
                        "type": "slider",
                        "label": "Weight",
                        "min": 5.0,
                        "max": 1.0,
                        "value": 2.0,
                    }
                ],
            }
        )


def test_scene_spec_rejects_missing_object_references() -> None:
    with pytest.raises(ValidationError, match="missing|unknown"):
        SceneSpec.model_validate(
            {
                "version": "1.0",
                "title": "Missing Ref",
                "beats": [
                    {
                        "id": "b1",
                        "title": "Beat 1",
                        "visible_object_ids": ["ghost-id"],
                    }
                ],
                "objects": [
                    {"id": "v1", "type": "vector", "coordinates": [1.0, 0.0, 0.0]}
                ],
            }
        )
