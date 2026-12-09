#!/usr/bin/env node
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { scanDiffForSecrets } from "./lib.mjs";

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

function getStagedFiles() {
  const out = execFileSync(
    "git",
    ["diff", "--cached", "--name-only", "--diff-filter=ACMR"],
    { encoding: "utf8" },
  );
  return out
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function checkFileSizes(files) {
  for (const file of files) {
    const abs = path.resolve(process.cwd(), file);
    if (!fs.existsSync(abs)) continue;
    const stat = fs.statSync(abs);
    if (stat.size > MAX_FILE_BYTES) {
      console.error(
        `[pre-commit] Blocked: "${file}" is ${(stat.size / (1024 * 1024)).toFixed(2)} MB (limit: 5 MB).`,
      );
      process.exit(1);
    }
  }
}

function runSecretScan(files) {
  const gitleaksCheck = spawnSync("gitleaks", ["version"], { stdio: "ignore" });
  if (gitleaksCheck.status === 0) {
    const res = spawnSync(
      "gitleaks",
      ["protect", "--staged", "--no-banner", "--redact"],
      { stdio: "inherit" },
    );
    if (res.status !== 0) {
      console.error(
        "[pre-commit] Blocked: gitleaks detected a potential secret.",
      );
      process.exit(1);
    }
  }

  const diff = execFileSync("git", ["diff", "--cached", "--unified=0"], {
    encoding: "utf8",
  });
  const scan = scanDiffForSecrets(diff, files);
  if (!scan.ok) {
    for (const f of scan.findings) {
      console.error(
        `[pre-commit] Secret scan blocked "${f.file}": ${f.reason}`,
      );
    }
    process.exit(1);
  }
}

function runFastLinters(files) {
  const webFiles = files.filter(
    (f) =>
      /\.(ts|tsx|js|jsx|mjs|cjs|css|json)$/.test(f) &&
      !f.startsWith("services/"),
  );
  if (webFiles.length > 0) {
    const res = spawnSync(
      "pnpm",
      ["exec", "biome", "check", "--no-errors-on-unmatched", ...webFiles],
      { stdio: "inherit", shell: process.platform === "win32" },
    );
    if (res.status !== 0) {
      console.error("[pre-commit] Biome check failed on staged web files.");
      process.exit(res.status ?? 1);
    }
  }

  const pyFiles = files.filter((f) => f.endsWith(".py"));
  if (pyFiles.length > 0) {
    const absPyFiles = pyFiles.map((f) => path.resolve(process.cwd(), f));
    const res = spawnSync(
      "uv",
      ["run", "--directory", "services/api", "ruff", "check", ...absPyFiles],
      { stdio: "inherit", shell: process.platform === "win32" },
    );
    if (res.status !== 0) {
      console.error("[pre-commit] Ruff check failed on staged Python files.");
      process.exit(res.status ?? 1);
    }
  }
}

const stagedFiles = getStagedFiles();
if (stagedFiles.length > 0) {
  checkFileSizes(stagedFiles);
  runSecretScan(stagedFiles);
  runFastLinters(stagedFiles);
}
