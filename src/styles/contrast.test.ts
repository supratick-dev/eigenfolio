import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = path.resolve(import.meta.dirname, "../..");

const DAY = {
  ground: "#F6F5F2",
  surface: "#FFFFFF",
  ink: "#14161A",
  muted: "#6B6F76",
  hairline: "#D9D8D3",
  control: "#2B5CE6",
  result: "#D98A00",
  risk: "#D6402F",
};

const NIGHT = {
  ground: "#0B0D10",
  surface: "#12151A",
  ink: "#ECEEF1",
  muted: "#9AA1AB",
  hairline: "#232830",
  control: "#6F9BFF",
  result: "#FFB84D",
  risk: "#FF6B5B",
};

function relativeLuminance(hex: string): number {
  const clean = hex.replace("#", "");
  const r = Number.parseInt(clean.slice(0, 2), 16) / 255;
  const g = Number.parseInt(clean.slice(2, 4), 16) / 255;
  const b = Number.parseInt(clean.slice(4, 6), 16) / 255;
  const toLinear = (c: number) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastRatio(fg: string, bg: string): number {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function walkTsx(dir: string, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkTsx(full, out);
    } else if (
      /\.(ts|tsx)$/.test(entry.name) &&
      !entry.name.includes(".test.")
    ) {
      out.push(full);
    }
  }
  return out;
}

describe("WCAG 2.2 AA contrast & color semantics", () => {
  it("meets >= 4.5:1 for all text pairs used in Day and Night", () => {
    for (const [themeName, palette] of [
      ["day", DAY],
      ["night", NIGHT],
    ] as const) {
      const textPairs: Array<[string, string, string]> = [
        ["ink/ground", palette.ink, palette.ground],
        ["ink/surface", palette.ink, palette.surface],
        ["muted/ground", palette.muted, palette.ground],
        ["muted/surface", palette.muted, palette.surface],
        ["control/ground", palette.control, palette.ground],
        ["control/surface", palette.control, palette.surface],
        ["risk/surface", palette.risk, palette.surface],
      ];
      for (const [label, fg, bg] of textPairs) {
        expect(
          contrastRatio(fg, bg),
          `${themeName} ${label}`,
        ).toBeGreaterThanOrEqual(4.5);
      }
      const btnText = themeName === "day" ? palette.surface : palette.ground;
      expect(
        contrastRatio(btnText, palette.control),
        `${themeName} primary-button`,
      ).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("meets >= 3:1 for active UI graphics in Day and Night", () => {
    for (const [themeName, palette] of [
      ["day", DAY],
      ["night", NIGHT],
    ] as const) {
      const graphicPairs: Array<[string, string, string]> = [
        ["control/surface", palette.control, palette.surface],
        ["control/ground", palette.control, palette.ground],
        ["risk/surface", palette.risk, palette.surface],
        ["risk/ground", palette.risk, palette.ground],
        ["ink/ground", palette.ink, palette.ground],
      ];
      for (const [label, fg, bg] of graphicPairs) {
        expect(
          contrastRatio(fg, bg),
          `${themeName} graphic ${label}`,
        ).toBeGreaterThanOrEqual(3.0);
      }
    }
  });

  it("never uses result (amber) as text color on ground/surface", () => {
    const files = walkTsx(path.join(ROOT, "src"));
    const violations: string[] = [];
    for (const file of files) {
      const content = fs.readFileSync(file, "utf8");
      if (
        /\btext-result\b/.test(content) ||
        /color:\s*["']?var\(--ef-result\)/.test(content)
      ) {
        violations.push(path.relative(ROOT, file));
      }
    }
    expect(violations).toEqual([]);
  });
});
