---
description: Start the background auto-commit checkpoint daemon on the current working branch
---

1. Confirm you are not on `main` (`git branch --show-current`).
2. Start the auto-commit loop in a dedicated background terminal:
   `pnpm autocommit`
3. Monitor `.git/autocommit.log` if you want to inspect checkpoint commits and pushes.
