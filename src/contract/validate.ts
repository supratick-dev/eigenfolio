import { z } from "zod";
import type { SceneSpec } from "./scene-spec.generated";
import rawSchema from "./schema.json";

export type { SceneSpec } from "./scene-spec.generated";

const sceneSpecSchema = z.fromJSONSchema(
  rawSchema as Parameters<typeof z.fromJSONSchema>[0],
);

export function parseSceneSpec(input: unknown): SceneSpec {
  return sceneSpecSchema.parse(input) as SceneSpec;
}

export function safeParseSceneSpec(input: unknown) {
  return sceneSpecSchema.safeParse(input);
}
