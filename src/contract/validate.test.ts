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
});
