#!/usr/bin/env node
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { isForbiddenEnvPath, scanDiffForSecrets } from "../.githooks/lib.mjs";
import {
  buildCommitMessage,
  groupChangesByArea,
  hasGitOperationInProgress,
  parseAutocommitConfig,
  parseGitStatus,
} from "./autocommit-lib.mjs";

const ROOT = process.cwd();
const LOCK_PATH = path.resolve(ROOT, ".autocommit.lock");
const MAX_FILE_BYTES = 5 * 1024 * 1024;

function getGitDir() {
  return path.resolve(
    ROOT,
    execFileSync("git", ["rev-parse", "--git-dir"], {
      encoding: "utf8",
    }).trim(),
  );
}

function createLogger(logPath, verbose) {
  return (level, message) => {
    const line = `[${new Date().toISOString()}] [${level}] ${message}`;
    fs.appendFileSync(logPath, `${line}\n`, "utf8");
    if (verbose || level === "WARN" || level === "ERROR") {
      console.log(line);
    }
  };
}

function acquireLock() {
  if (fs.existsSync(LOCK_PATH)) {
    const pidText = fs.readFileSync(LOCK_PATH, "utf8").trim();
    const pid = Number(pidText);
    if (Number.isFinite(pid) && pid > 0) {
      try {
        process.kill(pid, 0);
        console.error(
          `[autocommit] Another instance is already running (PID ${pid}). Remove .autocommit.lock if stale.`,
        );
        process.exit(1);
      } catch {
        // Stale lock
      }
    }
  }
  fs.writeFileSync(LOCK_PATH, `${process.pid}\n`, "utf8");
}

function releaseLock() {
  try {
    if (fs.existsSync(LOCK_PATH)) {
      fs.unlinkSync(LOCK_PATH);
    }
  } catch {
    // Ignore cleanup errors
  }
}

function getCurrentBranch() {
  return execFileSync("git", ["rev-parse", "--abbrev-ref", "HEAD"], {
    encoding: "utf8",
  }).trim();
}

function getActiveGitMarkers(gitDir) {
  const markers = [
    "MERGE_HEAD",
    "rebase-merge",
    "rebase-apply",
    "CHERRY_PICK_HEAD",
    "BISECT_LOG",
  ];
  return markers.filter((m) => fs.existsSync(path.join(gitDir, m)));
}

function isTreeQuiet(changes, quietMs) {
  const cutoff = Date.now() - quietMs;
  for (const c of changes) {
    const abs = path.resolve(ROOT, c.path);
    if (!fs.existsSync(abs)) continue;
    const stat = fs.statSync(abs);
    if (stat.isDirectory()) continue;
    if (stat.mtimeMs > cutoff) {
      return false;
    }
  }
  return true;
}

function scanWorkingTreeSecrets(changes) {
  for (const c of changes) {
    if (isForbiddenEnvPath(c.path)) {
      return { ok: false, file: c.path, reason: "Forbidden .env file" };
    }
    const abs = path.resolve(ROOT, c.path);
    if (c.status !== "D" && fs.existsSync(abs)) {
      const stat = fs.statSync(abs);
      if (stat.isDirectory()) continue;
      if (stat.size > MAX_FILE_BYTES) {
        return { ok: false, file: c.path, reason: "File exceeds 5 MB limit" };
      }
      if (c.status === "A") {
        const text = fs.readFileSync(abs, "utf8");
        const pseudoDiff = `+++ b/${c.path}\n${text
          .split(/\r?\n/)
          .map((l) => `+${l}`)
          .join("\n")}`;
        const scan = scanDiffForSecrets(pseudoDiff, [c.path]);
        if (!scan.ok) {
          return {
            ok: false,
            file: scan.findings[0].file,
            reason: scan.findings[0].reason,
          };
        }
      }
    }
  }

  const trackedDiff = execFileSync("git", ["diff", "--unified=0"], {
    encoding: "utf8",
  });
  const stagedDiff = execFileSync("git", ["diff", "--cached", "--unified=0"], {
    encoding: "utf8",
  });
  const scan = scanDiffForSecrets(
    `${trackedDiff}\n${stagedDiff}`,
    changes.map((c) => c.path),
  );
  if (!scan.ok) {
    return {
      ok: false,
      file: scan.findings[0].file,
      reason: scan.findings[0].reason,
    };
  }

  return { ok: true };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function pushWithBackoff(branch, log) {
  let delayMs = 2000;
  for (let attempt = 1; attempt <= 5; attempt++) {
    const fetchRes = spawnSync("git", ["fetch", "origin", branch], {
      encoding: "utf8",
    });
    if (fetchRes.status === 0) {
      const behindOut = execFileSync(
        "git",
        ["rev-list", "--count", `HEAD..origin/${branch}`],
        { encoding: "utf8" },
      ).trim();
      if (Number(behindOut) > 0) {
        log(
          "INFO",
          `origin/${branch} is ahead by ${behindOut} commit(s); rebasing...`,
        );
        const rebaseRes = spawnSync("git", ["rebase", `origin/${branch}`], {
          encoding: "utf8",
        });
        if (rebaseRes.status !== 0) {
          spawnSync("git", ["rebase", "--abort"], { stdio: "ignore" });
          log(
            "ERROR",
            `Rebase onto origin/${branch} hit conflicts and was aborted cleanly. Resolve manually.`,
          );
          return false;
        }
      }
    }

    const pushRes = spawnSync("git", ["push", "origin", branch], {
      encoding: "utf8",
    });
    if (pushRes.status === 0) {
      log("INFO", `Pushed ${branch} to origin.`);
      return true;
    }

    log(
      "WARN",
      `Push attempt ${attempt}/5 failed: ${(pushRes.stderr || pushRes.stdout || "").trim()}`,
    );
    if (attempt < 5) {
      await sleep(delayMs);
      delayMs *= 2;
    }
  }
  log("ERROR", "Push failed after 5 attempts; will retry later.");
  return false;
}

async function run() {
  const config = parseAutocommitConfig(process.argv.slice(2), process.env);
  const gitDir = getGitDir();
  const log = createLogger(path.join(gitDir, "autocommit.log"), config.verbose);

  acquireLock();
  process.on("SIGINT", () => {
    releaseLock();
    process.exit(0);
  });
  process.on("SIGTERM", () => {
    releaseLock();
    process.exit(0);
  });
  process.on("exit", releaseLock);

  let lastAutoCommitAt = 0;
  let commitsSincePush = 0;
  let lastPushAt = Date.now();

  const tick = async () => {
    const branch = getCurrentBranch();
    if (branch === "main" || branch === "HEAD") {
      log("INFO", `Skipping auto-commit on branch "${branch}".`);
      return;
    }

    const markers = getActiveGitMarkers(gitDir);
    if (hasGitOperationInProgress(markers)) {
      log(
        "WARN",
        `Skipping: git operation in progress (${markers.join(", ")}).`,
      );
      return;
    }

    const porcelain = execFileSync(
      "git",
      ["status", "--porcelain=v1", "-z", "--untracked-files=all"],
      {
        encoding: "utf8",
      },
    );
    const { changes, hasConflicts } = parseGitStatus(porcelain);
    if (hasConflicts) {
      log("WARN", "Skipping: unresolved merge conflicts detected.");
      return;
    }
    if (changes.length === 0) {
      if (config.verbose) log("INFO", "Working tree clean.");
      return;
    }

    if (!isTreeQuiet(changes, config.quietMs)) {
      if (config.verbose) log("INFO", "Waiting for quiet period.");
      return;
    }

    if (
      !config.once &&
      lastAutoCommitAt > 0 &&
      Date.now() - lastAutoCommitAt < config.intervalMs
    ) {
      if (config.verbose) log("INFO", "Waiting for minimum commit interval.");
      return;
    }

    const scan = scanWorkingTreeSecrets(changes);
    if (!scan.ok) {
      log("ERROR", `Secret/size check blocked "${scan.file}": ${scan.reason}`);
      return;
    }

    const groups = groupChangesByArea(changes);
    for (const group of groups) {
      const msg = buildCommitMessage(group);
      if (config.dryRun) {
        console.log(
          `[dry-run] Would commit (${group.changes.length} files):\n${msg}\n`,
        );
        continue;
      }

      const paths = group.changes.map((c) => c.path);
      execFileSync("git", ["add", "-A", "--", ...paths], { stdio: "inherit" });
      execFileSync("git", ["commit", "-m", msg], { stdio: "inherit" });
      log("INFO", `Committed: ${msg.split("\n")[0]}`);
      lastAutoCommitAt = Date.now();
      commitsSincePush += 1;
    }

    if (
      !config.dryRun &&
      commitsSincePush > 0 &&
      (commitsSincePush >= config.pushEvery ||
        Date.now() - lastPushAt >= config.pushIntervalMs)
    ) {
      const pushed = await pushWithBackoff(branch, log);
      if (pushed) {
        commitsSincePush = 0;
        lastPushAt = Date.now();
      }
    }
  };

  if (config.once) {
    await tick();
    return;
  }

  log(
    "INFO",
    `Autocommit started (poll=${config.pollMs / 1000}s, quiet=${config.quietMs / 1000}s, interval=${config.intervalMs / 1000}s).`,
  );
  while (true) {
    await tick();
    await sleep(config.pollMs);
  }
}

run().catch((err) => {
  console.error(`[autocommit] Fatal error: ${err?.message ?? err}`);
  process.exit(1);
});
