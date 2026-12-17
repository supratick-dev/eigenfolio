import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = path.resolve(import.meta.dirname, "../..");
const TOKENS_CSS = fs.readFileSync(
  path.join(ROOT, "src/styles/tokens.css"),
  "utf8",
);

function walkSrc(dir: string, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkSrc(full, out);
    } else if (
      /\.(ts|tsx|css)$/.test(entry.name) &&
      !entry.name.includes(".test.") &&
      !full.endsWith("src/styles/tokens.css") &&
      !full.endsWith("src/test-setup.ts")
    ) {
      out.push(full);
    }
  }
  return out;
}

describe("Design tokens contract", () => {
  it("defines the complete type scale, motion tokens, spacing, and role radii", () => {
    const requiredTokens = [
      "--ef-text-display-size: 56px",
      "--ef-text-display-lh: 60px",
      "--ef-text-h1-size: 40px",
      "--ef-text-h2-size: 28px",
      "--ef-text-h3-size: 20px",
      "--ef-text-body-size: 16px",
      "--ef-text-small-size: 14px",
      "--ef-text-equation-size: 15px",
      "--ef-text-micro-size: 12px",
      "--ef-duration-fast:",
      "--ef-duration-base:",
      "--ef-ease-spring:",
      "--ef-shadow-predict:",
    ];
    for (const token of requiredTokens) {
      expect(TOKENS_CSS).toContain(token);
    }
  });

  it("forbids raw hex colors and raw px arbitrary values outside tokens.css", () => {
    const files = walkSrc(path.join(ROOT, "src"));
    const hexRe = /#[0-9a-fA-F]{3,8}\b/g;
    const arbitraryPxRe = /\b(?:p|px|py|m|mx|my|gap|rounded|text)-\[\d+px\]/g;
    const violations: string[] = [];

    for (const file of files) {
      const content = fs.readFileSync(file, "utf8");
      const rel = path.relative(ROOT, file);
      for (const m of content.matchAll(hexRe)) {
        violations.push(`${rel}: raw hex ${m[0]}`);
      }
      for (const m of content.matchAll(arbitraryPxRe)) {
        violations.push(`${rel}: arbitrary px class ${m[0]}`);
      }
    }
    expect(violations).toEqual([]);
  });
});
