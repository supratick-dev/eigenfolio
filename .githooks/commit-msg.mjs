#!/usr/bin/env node
import fs from "node:fs";
import { validateCommitMessage } from "./lib.mjs";

const msgPath = process.argv[2];
if (!msgPath) {
  console.error("[commit-msg] Missing commit message file path.");
  process.exit(1);
}

const raw = fs.readFileSync(msgPath, "utf8");
const result = validateCommitMessage(raw);

if (!result.valid) {
  console.error(`[commit-msg] Rejected: ${result.reason}`);
  console.error('Example: "feat(engine): add 3x3 symmetric eigensolver"');
  process.exit(1);
}
