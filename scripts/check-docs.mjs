#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const REQUIRED_DOCS = [
  {
    file: "docs/PRODUCT-DECISIONS.md",
    headings: [
      "## 1. What it is",
      "## 2. Decisions ledger",
      "## 3. Design tokens",
    ],
  },
  {
    file: "docs/CONSTITUTION.md",
    headings: [
      "## 0. The two hats",
      "## 1. Principles",
      "## 2. Definition of done",
      "## 8. Claims registry",
      "## 10. Phase protocol",
    ],
  },
  {
    file: "docs/CURRICULUM.md",
    headings: [
      "## 1. Vectors",
      "## 2. Matrices",
      "## 3. Eigenvectors and SVD",
      "## 4. Gradients",
      "## 5. Probability",
      "## 6. Covariance and risk",
      "## 7. Estimation and regression",
      "## 8. Optimization",
      "## 9. Information",
    ],
  },
];

function parseTokenTable(markdown) {
  const begin = markdown.indexOf("<!-- TOKENS:BEGIN -->");
  const end = markdown.indexOf("<!-- TOKENS:END -->");
  if (begin === -1 || end === -1 || end <= begin) {
    return {
      ok: false,
      error:
        "Missing <!-- TOKENS:BEGIN --> ... <!-- TOKENS:END --> block in PRODUCT-DECISIONS.md",
      tokens: [],
    };
  }
  const block = markdown.slice(begin, end);
  const tokens = [];
  for (const rawLine of block.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line.startsWith("|")) continue;
    const cells = line
      .split("|")
      .map((c) => c.trim())
      .filter(Boolean);
    if (cells.length !== 3) continue;
    if (cells[0] === "Token" || cells[0].startsWith("---")) continue;
    tokens.push({
      name: cells[0].toLowerCase(),
      day: cells[1].toUpperCase(),
      night: cells[2].toUpperCase(),
    });
  }
  return { ok: true, tokens };
}

function parseThemeBlock(css, themeName) {
  const marker = `[data-theme="${themeName}"]`;
  const idx = css.indexOf(marker);
  if (idx === -1) {
    return null;
  }
  const openBrace = css.indexOf("{", idx);
  const closeBrace = css.indexOf("}", openBrace);
  if (openBrace === -1 || closeBrace === -1) {
    return null;
  }
  const body = css.slice(openBrace + 1, closeBrace);
  const map = new Map();
  const varRe = /--ef-([a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{3,8})\s*;/g;
  for (const match of body.matchAll(varRe)) {
    map.set(match[1].toLowerCase(), match[2].toUpperCase());
  }
  return map;
}

function parseLedgerDecisionIds(markdown) {
  const ids = new Set();
  for (const match of markdown.matchAll(/^\|\s*(D-\d{2})\s*\|/gm)) {
    ids.add(match[1]);
  }
  return ids;
}

function walkSourceFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (
      entry.name === "node_modules" ||
      entry.name === ".venv" ||
      entry.name === "dist"
    ) {
      continue;
    }
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkSourceFiles(full, out);
    } else if (/\.(ts|tsx|js|jsx|mjs|css|py)$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

function extractCommentText(content, ext) {
  const chunks = [];
  if (ext === ".py") {
    for (const m of content.matchAll(/#[^\n]*/g)) chunks.push(m[0]);
  } else {
    for (const m of content.matchAll(/\/\/[^\n]*/g)) chunks.push(m[0]);
    for (const m of content.matchAll(/\/\*[\s\S]*?\*\//g)) chunks.push(m[0]);
  }
  return chunks.join("\n");
}

/**
 * Runs all knowledge-base and token-drift checks against `rootDir`.
 * @param {string} rootDir
 * @returns {{ ok: boolean; errors: string[] }}
 */
export function runDocsCheck(rootDir = process.cwd()) {
  const errors = [];
  const contents = new Map();

  for (const doc of REQUIRED_DOCS) {
    const abs = path.join(rootDir, doc.file);
    if (!fs.existsSync(abs)) {
      errors.push(`Missing required document: ${doc.file}`);
      continue;
    }
    const text = fs.readFileSync(abs, "utf8");
    contents.set(doc.file, text);
    for (const heading of doc.headings) {
      if (!text.includes(heading)) {
        errors.push(`Missing required heading "${heading}" in ${doc.file}`);
      }
    }
  }

  // Token drift check
  const decisionsMd = contents.get("docs/PRODUCT-DECISIONS.md");
  const tokensCssPath = path.join(rootDir, "src", "styles", "tokens.css");
  if (!fs.existsSync(tokensCssPath)) {
    errors.push("Missing src/styles/tokens.css");
  } else if (decisionsMd) {
    const parsed = parseTokenTable(decisionsMd);
    if (!parsed.ok) {
      errors.push(parsed.error);
    } else {
      const css = fs.readFileSync(tokensCssPath, "utf8");
      const dayMap = parseThemeBlock(css, "day");
      const nightMap = parseThemeBlock(css, "night");
      if (!dayMap)
        errors.push(
          'Missing [data-theme="day"] block in src/styles/tokens.css',
        );
      if (!nightMap)
        errors.push(
          'Missing [data-theme="night"] block in src/styles/tokens.css',
        );

      if (dayMap && nightMap) {
        for (const tok of parsed.tokens) {
          const cssDay = dayMap.get(tok.name);
          if (cssDay !== tok.day) {
            errors.push(
              `Token mismatch for "${tok.name}" (day): PRODUCT-DECISIONS.md has ${tok.day}, tokens.css has ${cssDay ?? "(missing)"}`,
            );
          }
          const cssNight = nightMap.get(tok.name);
          if (cssNight !== tok.night) {
            errors.push(
              `Token mismatch for "${tok.name}" (night): PRODUCT-DECISIONS.md has ${tok.night}, tokens.css has ${cssNight ?? "(missing)"}`,
            );
          }
        }
      }
    }
  }

  // Claims registry check
  const claimsPath = path.join(rootDir, "docs", "claims.json");
  if (!fs.existsSync(claimsPath)) {
    errors.push("Missing docs/claims.json");
  } else {
    try {
      const parsed = JSON.parse(fs.readFileSync(claimsPath, "utf8"));
      if (
        !parsed ||
        typeof parsed !== "object" ||
        !Array.isArray(parsed.claims)
      ) {
        errors.push('docs/claims.json must be an object with a "claims" array');
      } else {
        for (let i = 0; i < parsed.claims.length; i++) {
          const claim = parsed.claims[i];
          for (const field of ["id", "statement", "source", "verifiedBy"]) {
            if (
              !claim ||
              typeof claim[field] !== "string" ||
              claim[field].trim() === ""
            ) {
              errors.push(
                `docs/claims.json claim[${i}] is missing required string field "${field}"`,
              );
            }
          }
        }
      }
    } catch (err) {
      errors.push(`docs/claims.json is invalid JSON: ${err.message}`);
    }
  }

  // Decision ID reference check in source comments
  if (decisionsMd) {
    const validIds = parseLedgerDecisionIds(decisionsMd);
    const sourceDirs = [
      path.join(rootDir, "src"),
      path.join(rootDir, "services"),
    ];
    for (const dir of sourceDirs) {
      for (const file of walkSourceFiles(dir)) {
        const text = fs.readFileSync(file, "utf8");
        const comments = extractCommentText(text, path.extname(file));
        for (const match of comments.matchAll(/\b(D-\d{2})\b/g)) {
          const id = match[1];
          if (!validIds.has(id)) {
            const rel = path.relative(rootDir, file);
            errors.push(`Unknown decision ID "${id}" referenced in ${rel}`);
          }
        }
      }
    }
  }

  return { ok: errors.length === 0, errors };
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  const result = runDocsCheck(process.cwd());
  if (!result.ok) {
    for (const err of result.errors) {
      console.error(`[docs:check] ${err}`);
    }
    process.exit(1);
  }
  console.log(
    "[docs:check] All knowledge base, token, claims, and decision checks passed.",
  );
}
