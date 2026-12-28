import { describe, expect, it } from "vitest";
import { canStampVerifiedCommit } from "./stamp-verified.mjs";

describe("stamp-verified guard", () => {
  it("rejects stamping when working tree is dirty", () => {
    expect(() => canStampVerifiedCommit(" M src/App.tsx\n")).toThrow(/clean/i);
    expect(() => canStampVerifiedCommit("?? untracked.ts\n")).toThrow(/clean/i);
  });

  it("allows stamping when working tree is clean", () => {
    expect(canStampVerifiedCommit("")).toBe(true);
    expect(canStampVerifiedCommit("   \n")).toBe(true);
  });
});
