import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

/**
 * Ensures the git working tree is clean before stamping verified-commit.
 * @param {string} statusOutput Output of `git status --porcelain=v1`
 */
export function canStampVerifiedCommit(statusOutput) {
  if (statusOutput.trim().length > 0) {
    throw new Error(
      "Working tree is not clean; commit or stash changes before stamping verified-commit.",
    );
  }
  return true;
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const status = execFileSync("git", ["status", "--porcelain=v1"], {
    encoding: "utf8",
  });
  canStampVerifiedCommit(status);
  const gitDir = execFileSync("git", ["rev-parse", "--git-dir"], {
    encoding: "utf8",
  }).trim();
  const head = execFileSync("git", ["rev-parse", "HEAD"], {
    encoding: "utf8",
  }).trim();
  fs.writeFileSync(path.join(gitDir, "verified-commit"), `${head}\n`, "utf8");
  console.log(`[verify] Stamped verified-commit: ${head}`);
}
