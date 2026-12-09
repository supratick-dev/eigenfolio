---

## description: Run lint, typecheck, tests, build, and schema drift check

1. Run the full verification suite:
   `make verify`
2. Regenerate the shared contract schema and TypeScript types:
   `pnpm schema`
3. Check `git status` and fail if `src/contract/schema.json` or `src/contract/scene-spec.generated.ts` has uncommitted drift.
