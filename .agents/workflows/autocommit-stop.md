---
description: Stop the background auto-commit checkpoint daemon cleanly
---

1. Check `.autocommit.lock` for the running PID, or find the process:
   `pkill -TERM -f "scripts/autocommit.mjs"`
2. Confirm `.autocommit.lock` is removed when the process exits cleanly.
