---
description: Fetch from origin, rebase the current branch on its upstream, and report any conflicts
---

1. Run `git fetch origin --prune`.
2. Rebase the current branch on `origin/<branch>`:
   `git rebase origin/$(git branch --show-current)`
3. If conflicts occur, stop and report the conflicting files to the user (or run `git rebase --abort` if asked to cancel).
