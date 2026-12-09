---
description: Verify the working branch and fast-forward main to dev without squashing
---

1. Ensure working tree is clean and run the full verification suite:
   `make verify`
2. If verification passes, check out `main` and fast-forward to `dev`:
   `git checkout main && git merge --ff-only dev`
3. If a fast-forward is not possible, switch back to `dev`, run `git rebase main`, re-run `make verify`, and retry the fast-forward.
4. Push `main` to `origin` (`git push origin main`) and switch back to `dev` (`git checkout dev`).
