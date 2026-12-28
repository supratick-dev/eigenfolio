import { z } from "zod";
import type { SceneSpec } from "./scene-spec.generated";
import rawSchema from "./schema.json";

export type { SceneSpec } from "./scene-spec.generated";

const baseSceneSpecSchema = z.fromJSONSchema(
  rawSchema as Parameters<typeof z.fromJSONSchema>[0],
);

function isRectangularMatrix(matrix: readonly (readonly number[])[]): boolean {
  if (matrix.length === 0 || matrix[0].length === 0) return false;
  const cols = matrix[0].length;
  return matrix.every((row) => row.length === cols);
}

function isSquareMatrix(matrix: readonly (readonly number[])[]): boolean {
  const rows = matrix.length;
  return rows > 0 && matrix.every((row) => row.length === rows);
}

const sceneSpecSchema = baseSceneSpecSchema.superRefine((raw, ctx) => {
  const spec = raw as SceneSpec;
  const objects = spec.objects ?? [];
  const beats = spec.beats ?? [];
  const knownIds = new Set(objects.map((obj) => obj.id));

  objects.forEach((obj, idx) => {
    if (obj.type === "matrix_transform" && !isRectangularMatrix(obj.matrix)) {
      ctx.addIssue({
        code: "custom",
        path: ["objects", idx, "matrix"],
        message: "Matrix must be non-empty and rectangular (no ragged rows)",
      });
    } else if (obj.type === "ellipsoid" && !isSquareMatrix(obj.covariance)) {
      ctx.addIssue({
        code: "custom",
        path: ["objects", idx, "covariance"],
        message: "Covariance matrix must be non-empty and square",
      });
    } else if (obj.type === "slider" && obj.min > obj.max) {
      ctx.addIssue({
        code: "custom",
        path: ["objects", idx, "min"],
        message: "Slider min must be <= max",
      });
    }
  });

  beats.forEach((beat, bIdx) => {
    (beat.visible_object_ids ?? []).forEach((refId, rIdx) => {
      if (!knownIds.has(refId)) {
        ctx.addIssue({
          code: "custom",
          path: ["beats", bIdx, "visible_object_ids", rIdx],
          message: `Beat '${beat.id}' references missing object id '${refId}'`,
        });
      }
    });
  });
});

export function parseSceneSpec(input: unknown): SceneSpec {
  return sceneSpecSchema.parse(input) as SceneSpec;
}

export function safeParseSceneSpec(input: unknown) {
  return sceneSpecSchema.safeParse(input);
}
