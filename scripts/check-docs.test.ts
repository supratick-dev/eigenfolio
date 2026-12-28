import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { runDocsCheck } from "./check-docs.mjs";

const tempDirs: string[] = [];

function makeFixtureRepo(
  overrides: {
    missingCurriculum?: boolean;
    mutatedToken?: boolean;
    claimsJson?: string;
    sourceComment?: string;
  } = {},
): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "eigenfolio-docs-"));
  tempDirs.push(dir);

  fs.mkdirSync(path.join(dir, "docs"), { recursive: true });
  fs.mkdirSync(path.join(dir, "src", "styles"), { recursive: true });

  fs.writeFileSync(
    path.join(dir, "docs", "PRODUCT-DECISIONS.md"),
    `# Eigenfolio: product decisions

## 1. What it is
## 2. Decisions ledger
| ID | Decision | Status |
|---|---|---|
| D-01 | Visualiser first. | Locked |
| D-07 | Colour semantics are law. | Locked |

## 3. Design tokens
<!-- TOKENS:BEGIN -->
| Token | Day | Night |
|---|---|---|
| ground | #F6F5F2 | #0B0D10 |
| surface | #FFFFFF | #12151A |
<!-- TOKENS:END -->
`,
  );

  fs.writeFileSync(
    path.join(dir, "docs", "CONSTITUTION.md"),
    `# Eigenfolio constitution

## 0. The two hats
## 1. Principles
## 2. Definition of done
## 8. Claims registry
## 10. Phase protocol
`,
  );

  if (!overrides.missingCurriculum) {
    fs.writeFileSync(
      path.join(dir, "docs", "CURRICULUM.md"),
      `# Eigenfolio curriculum

## 1. Vectors
## 2. Matrices
## 3. Eigenvectors and SVD
## 4. Gradients
## 5. Probability
## 6. Covariance and risk
## 7. Estimation and regression
## 8. Optimization
## 9. Information
`,
    );
  }

  fs.writeFileSync(
    path.join(dir, "src", "styles", "tokens.css"),
    `[data-theme="day"] {
  --ef-ground: ${overrides.mutatedToken ? "#000000" : "#f6f5f2"};
  --ef-surface: #ffffff;
}
[data-theme="night"] {
  --ef-ground: #0b0d10;
  --ef-surface: #12151a;
}
`,
  );

  fs.writeFileSync(
    path.join(dir, "docs", "claims.json"),
    overrides.claimsJson ?? JSON.stringify({ claims: [] }, null, 2),
  );

  if (overrides.sourceComment) {
    fs.writeFileSync(
      path.join(dir, "src", "sample.ts"),
      overrides.sourceComment,
    );
  }

  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe("check-docs", () => {
  it("passes when docs, tokens, claims, and decision references match", () => {
    const root = makeFixtureRepo({
      sourceComment: "// Implements D-01 and D-07\nexport const x = 1;\n",
      claimsJson: JSON.stringify({
        claims: [
          {
            id: "claim-1",
            statement: "Determinant equals product of eigenvalues.",
            source: "Spectral theorem",
            verifiedBy: "linalg.test.ts",
          },
        ],
      }),
    });
    const res = runDocsCheck(root);
    expect(res.ok).toBe(true);
    expect(res.errors).toEqual([]);
  });

  it("fails with a readable diff when a token in tokens.css is mutated", () => {
    const root = makeFixtureRepo({ mutatedToken: true });
    const res = runDocsCheck(root);
    expect(res.ok).toBe(false);
    expect(res.errors.join("\n")).toMatch(/ground/i);
    expect(res.errors.join("\n")).toMatch(/#F6F5F2/i);
    expect(res.errors.join("\n")).toMatch(/#000000/i);
  });

  it("fails when a required document is missing", () => {
    const root = makeFixtureRepo({ missingCurriculum: true });
    const res = runDocsCheck(root);
    expect(res.ok).toBe(false);
    expect(res.errors.join("\n")).toMatch(/CURRICULUM\.md/);
  });

  it("fails when docs/claims.json is malformed or missing required fields", () => {
    const badJsonRoot = makeFixtureRepo({ claimsJson: "{ not json" });
    expect(runDocsCheck(badJsonRoot).ok).toBe(false);

    const badShapeRoot = makeFixtureRepo({
      claimsJson: JSON.stringify({ claims: [{ id: "c1", statement: "x" }] }),
    });
    const res = runDocsCheck(badShapeRoot);
    expect(res.ok).toBe(false);
    expect(res.errors.join("\n")).toMatch(/verifiedBy|source/);
  });

  it("fails when a source comment references an unknown D-nn decision id", () => {
    const root = makeFixtureRepo({
      sourceComment: "// Violates or references D-99\nexport const x = 1;\n",
    });
    const res = runDocsCheck(root);
    expect(res.ok).toBe(false);
    expect(res.errors.join("\n")).toMatch(/D-99/);
  });

  it("validates frontmatter in .agents markdown files", () => {
    const agentsDir = path.resolve(import.meta.dirname, "..", ".agents");
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (entry.name.endsWith(".md")) files.push(full);
      }
    };
    walk(agentsDir);
    expect(files.length).toBeGreaterThan(0);

    for (const file of files) {
      const content = fs.readFileSync(file, "utf8");
      const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
      expect(match, `${file} missing valid YAML frontmatter`).not.toBeNull();
      const body = match?.[1] ?? "";
      expect(body, `${file} has blank leading line in frontmatter`).not.toMatch(
        /^\s*\r?\n/,
      );
      expect(body, `${file} has markdown heading in frontmatter`).not.toMatch(
        /^#/m,
      );
    }
  });
});
