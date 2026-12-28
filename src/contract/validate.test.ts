import { describe, expect, it } from "vitest";
import { parseSceneSpec, safeParseSceneSpec } from "./validate";

describe("SceneSpec runtime validation", () => {
  it("accepts a valid SceneSpec", () => {
    const valid = {
      version: "1.0",
      title: "Portfolio Variance",
      beats: [
        {
          id: "beat-1",
          title: "Covariance Ellipse",
          caption: "Principal axes show uncorrelated risk factors.",
          visible_object_ids: ["cov-ellipsoid", "weight-slider"],
        },
      ],
      objects: [
        {
          id: "cov-ellipsoid",
          type: "ellipsoid",
          label: "Risk ellipsoid",
          role: "risk",
          center: [0, 0, 0],
          covariance: [
            [0.04, 0.01],
            [0.01, 0.09],
          ],
        },
        {
          id: "weight-slider",
          type: "slider",
          label: "Asset weight",
          role: "control",
          min: 0,
          max: 1,
          step: 0.01,
          value: 0.5,
        },
      ],
    };

    const parsed = parseSceneSpec(valid);
    expect(parsed.title).toBe("Portfolio Variance");
    expect(parsed.objects).toHaveLength(2);
  });

  it("rejects an invalid SceneSpec", () => {
    const invalid = {
      version: "1.0",
      title: "",
      objects: [{ id: "bad", type: "unknown_type" }],
    };

    const result = safeParseSceneSpec(invalid);
    expect(result.success).toBe(false);
  });

  it("rejects a scene object with no type", () => {
    const missingType = {
      version: "1.0",
      title: "Missing Type",
      objects: [{ id: "vec-1", coordinates: [1, 0, 0] }],
    };

    const result = safeParseSceneSpec(missingType);
    expect(result.success).toBe(false);
  });

  it("rejects ragged matrices, slider min > max, and references to missing ids", () => {
    const raggedMatrix = {
      version: "1.0",
      title: "Ragged",
      objects: [
        {
          id: "mat-1",
          type: "matrix_transform",
          matrix: [
            [1, 0],
            [0, 1, 2],
          ],
        },
      ],
    };
    expect(safeParseSceneSpec(raggedMatrix).success).toBe(false);

    const raggedCov = {
      version: "1.0",
      title: "Ragged Cov",
      objects: [
        {
          id: "ell-1",
          type: "ellipsoid",
          covariance: [[1, 0], [0]],
        },
      ],
    };
    expect(safeParseSceneSpec(raggedCov).success).toBe(false);

    const badSlider = {
      version: "1.0",
      title: "Bad Slider",
      objects: [
        {
          id: "sl-1",
          type: "slider",
          label: "Weight",
          min: 2,
          max: 1,
          value: 1.5,
        },
      ],
    };
    expect(safeParseSceneSpec(badSlider).success).toBe(false);

    const missingRef = {
      version: "1.0",
      title: "Missing Ref",
      beats: [
        {
          id: "b-1",
          title: "Beat 1",
          visible_object_ids: ["does-not-exist"],
        },
      ],
      objects: [
        {
          id: "vec-1",
          type: "vector",
          coordinates: [1, 0, 0],
        },
      ],
    };
    expect(safeParseSceneSpec(missingRef).success).toBe(false);
  });
});
