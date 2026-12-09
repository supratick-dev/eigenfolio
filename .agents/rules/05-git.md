---
trigger: always_on
---

# Git Workflow & Commit Hygiene

- **Commit cadence:** Commit after every logical unit of work that passes its tests, in small atomic commits (aim for under ~100 changed lines per commit).
- **Conventional Commits:** Use `feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `style`, `perf`, `ci`, or `build` with an optional scope, imperative lowercase subject, no trailing period, under 72 characters.
- **Commit body:** Explain **why** the change is made in the commit body when it is not obvious from the header.
- **Branching model:** Never commit directly to `main`. Day-to-day work happens on `dev` or `feat/*` branches. Merge `feat/*` into `dev` with a normal merge or rebase (never squash) to preserve commit history.
- **Safety:** Never force-push, never rewrite pushed history, and never commit secrets or `.env` files.
- **Promotion gate:** Always run `pnpm verify` (and Python checks via `make verify`) before proposing or performing a promotion to `main`.
