import path from "node:path";

/**
 * @typedef {{ status: "A" | "M" | "D" | "R"; path: string }} FileChange
 */

const LOCKFILE_RE =
  /(?:^|\/)(?:pnpm-lock\.yaml|uv\.lock|package\.json|pyproject\.toml)$/;
const CONFIG_RE =
  /(?:^|\/)(?:tsconfig\.json|biome\.json|vite\.config\.ts|vitest\.config\.ts|Makefile|\.editorconfig|\.gitignore|\.gitattributes|\.nvmrc|\.python-version)$/;
const TEST_RE = /(?:^|\/)tests\/|\.(?:test|spec)\.[cm]?[jt]sx?$/;

/**
 * Maps a repository-relative path to a Conventional Commit area key, type, scope, and label.
 * @param {string} filePath
 * @returns {{ key: string; type: string; scope?: string; areaLabel: string }}
 */
export function classifyPath(filePath) {
  const norm = filePath.replace(/\\/g, "/");

  if (TEST_RE.test(norm)) {
    return { key: "test", type: "test", areaLabel: "tests" };
  }
  if (norm.startsWith("src/scenes/") || norm.startsWith("src/plates/")) {
    return {
      key: "feat:scenes",
      type: "feat",
      scope: "scenes",
      areaLabel: "scenes",
    };
  }
  if (norm.startsWith("src/engine/")) {
    return {
      key: "feat:engine",
      type: "feat",
      scope: "engine",
      areaLabel: "engine",
    };
  }
  if (norm.startsWith("src/styles/")) {
    return {
      key: "style:tokens",
      type: "style",
      scope: "tokens",
      areaLabel: "tokens",
    };
  }
  if (norm.startsWith("services/")) {
    return {
      key: "feat:api",
      type: "feat",
      scope: "api",
      areaLabel: "api",
    };
  }
  if (norm.startsWith("docs/") || norm.toLowerCase().endsWith(".md")) {
    return { key: "docs", type: "docs", areaLabel: "docs" };
  }
  if (norm.startsWith(".github/")) {
    return { key: "ci", type: "ci", areaLabel: "ci" };
  }
  if (LOCKFILE_RE.test(norm)) {
    return {
      key: "chore:deps",
      type: "chore",
      scope: "deps",
      areaLabel: "dependencies",
    };
  }
  if (CONFIG_RE.test(norm)) {
    return {
      key: "chore:config",
      type: "chore",
      scope: "config",
      areaLabel: "config",
    };
  }

  return {
    key: "chore:wip",
    type: "chore",
    scope: "wip",
    areaLabel: "workspace",
  };
}

/**
 * Parses `git status --porcelain=v1 -z` or line-based output into FileChange[].
 * @param {string} porcelainOutput
 * @returns {{ changes: FileChange[]; hasConflicts: boolean }}
 */
export function parseGitStatus(porcelainOutput) {
  const changes = [];
  let hasConflicts = false;
  const isNul = porcelainOutput.includes("\0");

  if (isNul) {
    const entries = porcelainOutput.split("\0");
    for (let i = 0; i < entries.length; i++) {
      const rawLine = entries[i];
      if (!rawLine || rawLine.length < 4) continue;
      const x = rawLine[0];
      const y = rawLine[1];
      const code = `${x}${y}`;

      if (x === "U" || y === "U" || code === "AA" || code === "DD") {
        hasConflicts = true;
        continue;
      }

      const filePath = rawLine.slice(3);
      let status = "M";
      if (code === "??" || x === "A" || y === "A") {
        status = "A";
      } else if (x === "D" || y === "D") {
        status = "D";
      } else if (x === "R" || y === "R" || x === "C" || y === "C") {
        status = "R";
        // In -z mode, rename/copy is followed by an extra NUL-terminated original path.
        i += 1;
      }

      changes.push({ status, path: filePath });
    }
    return { changes, hasConflicts };
  }

  for (const rawLine of porcelainOutput.split(/\r?\n/)) {
    if (!rawLine) continue;
    const x = rawLine[0];
    const y = rawLine[1];
    const code = `${x}${y}`;

    if (x === "U" || y === "U" || code === "AA" || code === "DD") {
      hasConflicts = true;
      continue;
    }

    let filePath = rawLine.slice(3).trim();
    if (filePath.includes(" -> ")) {
      filePath = filePath.split(" -> ").pop() ?? filePath;
    }

    let status = "M";
    if (code === "??" || x === "A" || y === "A") {
      status = "A";
    } else if (x === "D" || y === "D") {
      status = "D";
    } else if (x === "R" || y === "R") {
      status = "R";
    }

    changes.push({ status, path: filePath });
  }

  return { changes, hasConflicts };
}

/**
 * Groups file changes by Conventional Commit area so mixed areas produce separate commits.
 * @param {FileChange[]} changes
 */
export function groupChangesByArea(changes) {
  const groups = new Map();
  for (const change of changes) {
    const meta = classifyPath(change.path);
    const existing = groups.get(meta.key);
    if (existing) {
      existing.changes.push(change);
    } else {
      groups.set(meta.key, { ...meta, changes: [change] });
    }
  }
  return Array.from(groups.values());
}

function formatName(filePath) {
  const base = path.posix.basename(filePath.replace(/\\/g, "/"));
  const ext = path.posix.extname(base);
  const stem = ext ? base.slice(0, -ext.length) : base;
  return (stem || base).toLowerCase().replace(/[^a-z0-9._-]+/g, "-");
}

function formatList(names) {
  if (names.length === 0) return "files";
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names[0]}, ${names[1]} and ${names[2]}`;
}

/**
 * Builds a Conventional Commit message (header < 72 chars, imperative, no trailing period, body with A/M/D markers).
 * @param {{ type: string; scope?: string; areaLabel: string; changes: FileChange[] }} group
 */
export function buildCommitMessage(group) {
  const prefix = group.scope ? `${group.type}(${group.scope})` : group.type;
  const uniqueNames = [];
  for (const c of group.changes) {
    const name = formatName(c.path);
    if (!uniqueNames.includes(name)) {
      uniqueNames.push(name);
    }
  }

  const shown = uniqueNames.slice(0, 3);
  const extra = uniqueNames.length - shown.length;
  const verb = group.changes.every((c) => c.status === "A")
    ? "add"
    : group.changes.every((c) => c.status === "D")
      ? "remove"
      : "update";

  let subject = `${verb} ${formatList(shown)}`;
  if (extra > 0) {
    subject += ` (+${extra} more)`;
  }

  let header = `${prefix}: ${subject}`;
  if (header.length >= 72) {
    header = `${prefix}: ${verb} ${group.areaLabel} (${group.changes.length} files)`;
  }
  if (header.length >= 72) {
    header = header.slice(0, 68).replace(/[\s.]+$/, "");
  }

  const body = group.changes.map((c) => `- ${c.status} ${c.path}`).join("\n");

  return `${header}\n\n${body}`;
}

/**
 * Checks if any git state operation (merge, rebase, cherry-pick, bisect) is active.
 * @param {string[]} existingGitMarkers List of marker filenames found in .git/
 */
export function hasGitOperationInProgress(existingGitMarkers) {
  const blocking = new Set([
    "MERGE_HEAD",
    "rebase-merge",
    "rebase-apply",
    "CHERRY_PICK_HEAD",
    "BISECT_LOG",
  ]);
  return existingGitMarkers.some((m) => blocking.has(m));
}

/**
 * Parses CLI flags and environment configuration for autocommit.mjs.
 * @param {string[]} argv
 * @param {Record<string, string | undefined>} env
 */
export function parseAutocommitConfig(argv, env = process.env) {
  const args = new Set(argv);
  const intervalSec = Number(env.AUTOCOMMIT_INTERVAL ?? 300);
  const quietSec = Number(env.AUTOCOMMIT_QUIET ?? 45);
  const pushEvery = Number(env.AUTOCOMMIT_PUSH_EVERY ?? 3);

  return {
    dryRun: args.has("--dry-run"),
    once: args.has("--once"),
    verbose: args.has("--verbose"),
    intervalMs: (Number.isFinite(intervalSec) ? intervalSec : 300) * 1000,
    quietMs: (Number.isFinite(quietSec) ? quietSec : 45) * 1000,
    pushEvery: Number.isFinite(pushEvery) && pushEvery > 0 ? pushEvery : 3,
    pollMs: 30_000,
    pushIntervalMs: 15 * 60 * 1000,
  };
}
