"""Export SceneSpec Pydantic JSON Schema to src/contract/schema.json."""

import json
from pathlib import Path

from eigenfolio_api.scene_spec import SceneSpec

ROOT = Path(__file__).resolve().parent.parent
OUT_PATH = ROOT / "src" / "contract" / "schema.json"


def main() -> None:
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    schema = SceneSpec.model_json_schema()
    OUT_PATH.write_text(json.dumps(schema, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    print(f"Wrote {OUT_PATH.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
