#!/usr/bin/env node
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ZERO_SHA = "0000000000000000000000000000000000000000";

function readPushUpdates() {
  const input = fs.readFileSync(0, "utf8").trim();
  if (!input) return [];
  return input.split(/\r?\n/).map((line) => {
    const [localRef, localSha, remoteRef, remoteSha] = line.split(/\s+/);
    return { localRef, localSha, remoteRef, remoteSha };
  });
}

function isFastForward(remoteSha, localSha) {
  if (
    !remoteSha ||
    remoteSha === ZERO_SHA ||
    !localSha ||
    localSha === ZERO_SHA
  ) {
    return true;
  }
  const res = spawnSync(
    "git",
    ["merge-base", "--is-ancestor", remoteSha, localSha],
    { stdio: "ignore" },
  );
  return res.status === 0;
}

function isCommitVerified(sha) {
  const gitDir = execFileSync("git", ["rev-parse", "--git-dir"], {
    encoding: "utf8",
  }).trim();
  const stampPath = path.resolve(gitDir, "verified-commit");
  if (fs.existsSync(stampPath)) {
    const stamped = fs.readFileSync(stampPath, "utf8").trim();
    if (stamped === sha) {
      return true;
    }
  }

  const ghRes = spawnSync(
    "gh",
    [
      "run",
      "list",
      "--commit",
      sha,
      "--workflow",
      "ci.yml",
      "--json",
      "status,conclusion",
      "--limit",
      "5",
    ],
    { encoding: "utf8" },
  );
  if (ghRes.status === 0 && ghRes.stdout) {
    try {
      const runs = JSON.parse(ghRes.stdout);
      if (
        Array.isArray(runs) &&
        runs.some((r) => r.status === "completed" && r.conclusion === "success")
      ) {
        return true;
      }
    } catch {
      // Ignore JSON parse errors
    }
  }

  return false;
}

const updates = readPushUpdates();
for (const { localSha, remoteRef, remoteSha } of updates) {
  if (localSha === ZERO_SHA) {
    if (remoteRef === "refs/heads/main") {
      console.error(
        "[pre-push] Refused: deleting remote main branch is blocked.",
      );
      process.exit(1);
    }
    continue;
  }

  if (!isFastForward(remoteSha, localSha)) {
    console.error(
      `[pre-push] Refused: force-push / non-fast-forward update to ${remoteRef} is blocked.`,
    );
    process.exit(1);
  }

  if (remoteRef === "refs/heads/main" && !isCommitVerified(localSha)) {
    console.error(
      `[pre-push] Refused: pushing to main requires a passing verify on ${localSha.slice(0, 7)}.`,
    );
    console.error("Run `pnpm verify` (or `make verify`) on this commit first.");
    process.exit(1);
  }
}
