import { describe, expect, it } from "vitest";
import {
  scanDiffForSecrets,
  validateCommitMessage,
} from "../.githooks/lib.mjs";
import {
  buildCommitMessage,
  classifyPath,
  groupChangesByArea,
  hasGitOperationInProgress,
  parseAutocommitConfig,
  parseGitStatus,
} from "./autocommit-lib.mjs";

describe("autocommit path classification and grouping", () => {
  it("maps Eigenfolio paths to Conventional Commit areas", () => {
    expect(classifyPath("src/scenes/EigenScene.tsx").key).toBe("feat:scenes");
    expect(classifyPath("src/plates/pca/PcaPlate.tsx").key).toBe("feat:scenes");
    expect(classifyPath("src/engine/math/linalg.ts").key).toBe("feat:engine");
    expect(classifyPath("src/styles/tokens.css").key).toBe("style:tokens");
    expect(classifyPath("services/api/src/eigenfolio_api/main.py").key).toBe(
      "feat:api",
    );
    expect(classifyPath("src/engine/math/linalg.test.ts").key).toBe("test");
    expect(classifyPath("services/api/tests/test_api.py").key).toBe("test");
    expect(classifyPath("docs/ARCHITECTURE.md").key).toBe("docs");
    expect(classifyPath(".github/workflows/ci.yml").key).toBe("ci");
    expect(classifyPath("pnpm-lock.yaml").key).toBe("chore:deps");
    expect(classifyPath("tsconfig.json").key).toBe("chore:config");
  });

  it("splits mixed changes into one commit group per area", () => {
    const { changes } = parseGitStatus(
      " M src/engine/math/linalg.ts\n M docs/ARCHITECTURE.md\n?? src/scenes/TestScene.tsx\n",
    );
    const groups = groupChangesByArea(changes);
    expect(groups.map((g) => g.key)).toEqual([
      "feat:engine",
      "docs",
      "feat:scenes",
    ]);
  });

  it("generates valid Conventional Commit messages under 72 chars", () => {
    const groups = groupChangesByArea([
      { status: "M", path: "src/engine/math/linalg.ts" },
      { status: "A", path: "src/engine/math/stats.ts" },
    ]);
    const msg = buildCommitMessage(groups[0]);
    const header = msg.split("\n")[0];
    expect(header).toBe("feat(engine): update linalg and stats");
    expect(validateCommitMessage(msg).valid).toBe(true);
    expect(msg).toContain("- M src/engine/math/linalg.ts");
    expect(msg).toContain("- A src/engine/math/stats.ts");
  });
});

describe("autocommit safety checks", () => {
  it("detects merge/rebase operations in progress", () => {
    expect(hasGitOperationInProgress([])).toBe(false);
    expect(hasGitOperationInProgress(["MERGE_HEAD"])).toBe(true);
    expect(hasGitOperationInProgress(["rebase-merge"])).toBe(true);
    expect(hasGitOperationInProgress(["CHERRY_PICK_HEAD"])).toBe(true);
  });

  it("detects unresolved conflicts in git status", () => {
    const parsed = parseGitStatus("UU src/engine/math/linalg.ts\n");
    expect(parsed.hasConflicts).toBe(true);
  });

  it("parses NUL-separated -z output including files in new folders and renames", () => {
    const nulOut =
      "?? src/newdir/file a.ts\0R  src/new name.ts\0src/old name.ts\0 M src/app.ts\0";
    const parsed = parseGitStatus(nulOut);
    expect(parsed.hasConflicts).toBe(false);
    expect(parsed.changes).toEqual([
      { status: "A", path: "src/newdir/file a.ts" },
      { status: "R", path: "src/new name.ts" },
      { status: "M", path: "src/app.ts" },
    ]);
  });

  it("blocks secrets and .env files while allowing .env.example", () => {
    const fakeKey = ["ANTHROPIC", "_API_KEY=sk-ant-", "test12345"].join("");
    const bad = scanDiffForSecrets(`+++ b/.env\n+${fakeKey}\n`, [".env"]);
    expect(bad.ok).toBe(false);

    const ok = scanDiffForSecrets("+++ b/.env.example\n+ANTHROPIC_API_KEY=\n", [
      ".env.example",
    ]);
    expect(ok.ok).toBe(true);
  });

  it("parses CLI flags and env vars", () => {
    const cfg = parseAutocommitConfig(["--dry-run", "--once", "--verbose"], {
      AUTOCOMMIT_INTERVAL: "120",
      AUTOCOMMIT_QUIET: "10",
      AUTOCOMMIT_PUSH_EVERY: "1",
    });
    expect(cfg.dryRun).toBe(true);
    expect(cfg.once).toBe(true);
    expect(cfg.verbose).toBe(true);
    expect(cfg.intervalMs).toBe(120_000);
    expect(cfg.quietMs).toBe(10_000);
    expect(cfg.pushEvery).toBe(1);
  });
});
