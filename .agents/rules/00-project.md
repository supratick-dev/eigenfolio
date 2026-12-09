---

## trigger: always_on

# Project Principles

- **Visualiser first:** Eigenfolio is an interactive 3D mathematical instrument, never a chat interface or answer-generator UI.
- **Client-side live math:** All interactive frame-rate math runs in `src/engine/` in TypeScript. Never issue network requests during handle drags or slider scrubs.
- **Python for ground truth:** Heavy solving, verification, and reference math belong in `services/api/src/eigenfolio_api/math_ref.py`.
- **Secrets:** Never commit secrets or read, print, or edit `.env` files. Use `.env.example` for placeholders.
- **Testing & commits:** Every behavioural change needs a test. Keep commits small, focused, and verified before committing.
