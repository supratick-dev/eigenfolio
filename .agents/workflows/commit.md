---
description: Review the working tree diff, split into logical groups, and commit each with Conventional Commits
---

1. Inspect `git status` and `git diff` to see all modified and untracked files.
2. Group changes by logical area (e.g., `engine`, `scenes`, `api`, `docs`, `test`).
3. For each group, stage only its files (`git add -- <files>`), verify the staged diff has no secrets, and commit with a Conventional Commit message whose body explains why.
4. Confirm `git status` is clean when finished.
