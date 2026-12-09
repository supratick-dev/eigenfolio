/**
 * Shared pure helpers for git hooks and scripts/autocommit.mjs.
 */

export const CONVENTIONAL_TYPES = [
  "feat",
  "fix",
  "refactor",
  "docs",
  "test",
  "chore",
  "style",
  "perf",
  "ci",
  "build",
];

const HEADER_RE = new RegExp(
  `^(${CONVENTIONAL_TYPES.join("|")})(?:\\(([a-z0-9][a-z0-9._/-]*)\\))?!?: (.+)$`,
);

/**
 * Validates a commit message against Conventional Commits rules.
 * @param {string} rawMessage
 * @returns {{ valid: boolean; reason?: string }}
 */
export function validateCommitMessage(rawMessage) {
  const lines = rawMessage
    .split(/\r?\n/)
    .filter((line) => !line.startsWith("#"));
  const header = (lines[0] ?? "").trim();

  if (!header) {
    return { valid: false, reason: "Commit message header is empty." };
  }
  if (header.startsWith("Merge ") || header.startsWith("Revert ")) {
    return { valid: true };
  }
  if (header.length >= 72) {
    return {
      valid: false,
      reason: `Commit header must be under 72 characters (got ${header.length}).`,
    };
  }
  const match = HEADER_RE.exec(header);
  if (!match) {
    return {
      valid: false,
      reason: `Header must match "<type>(<scope>): <subject>" using one of: ${CONVENTIONAL_TYPES.join(", ")}.`,
    };
  }
  const subject = match[3];
  if (subject.endsWith(".")) {
    return {
      valid: false,
      reason: "Commit subject must not end with a trailing period.",
    };
  }
  if (/^[A-Z]/.test(subject) && !/^[A-Z]{2,}/.test(subject)) {
    return {
      valid: false,
      reason: "Commit subject should start with a lowercase imperative verb.",
    };
  }
  return { valid: true };
}

const SECRET_PATTERNS = [
  {
    name: "Anthropic API key assignment",
    regex: /ANTHROPIC_API_KEY\s*=\s*["']?[^\s"']{4,}/,
  },
  {
    name: "Anthropic / OpenAI style secret key",
    regex: /\bsk-(?:ant-)?[A-Za-z0-9_-]{8,}\b/,
  },
  {
    name: "GitHub token",
    regex: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}\b/,
  },
  {
    name: "AWS access key",
    regex: /\bAKIA[0-9A-Z]{16}\b/,
  },
  {
    name: "Private key block",
    regex: /-----BEGIN (?:RSA |EC |DSA |OPENSSH |PGP )?PRIVATE KEY-----/,
  },
];

/**
 * Checks whether a file path is a forbidden .env file (allowing .env.example).
 * @param {string} filePath
 * @returns {boolean}
 */
export function isForbiddenEnvPath(filePath) {
  const base = filePath.split("/").pop() ?? filePath;
  if (base === ".env.example") {
    return false;
  }
  return base === ".env" || base.startsWith(".env.");
}

/**
 * Scans added diff lines (or file content) for secret patterns.
 * @param {string} diffText
 * @param {string[]} stagedFiles
 * @returns {{ ok: boolean; findings: Array<{ file: string; reason: string }> }}
 */
export function scanDiffForSecrets(diffText, stagedFiles = []) {
  const findings = [];

  for (const file of stagedFiles) {
    if (isForbiddenEnvPath(file)) {
      findings.push({ file, reason: "Forbidden .env file staged for commit" });
    }
  }

  let currentFile = "(unknown)";
  for (const line of diffText.split(/\r?\n/)) {
    if (line.startsWith("+++ b/")) {
      currentFile = line.slice(6);
      continue;
    }
    if (!line.startsWith("+") || line.startsWith("+++")) {
      continue;
    }
    if (currentFile === ".env.example") {
      continue;
    }
    const content = line.slice(1);
    for (const pattern of SECRET_PATTERNS) {
      if (pattern.regex.test(content)) {
        findings.push({ file: currentFile, reason: pattern.name });
      }
    }
  }

  return { ok: findings.length === 0, findings };
}
