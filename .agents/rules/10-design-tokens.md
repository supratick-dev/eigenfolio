---

trigger: glob
globs: "src/**/*.{ts,tsx,css}"
description: "Design token and Daylight Instrument typography/colour rules for web source files."
---

# Design Tokens ("Daylight Instrument")

- **Tokens only:** Never use raw hex colours, pixel spacing, or pixel radius values in `src/`. Use CSS variables from `src/styles/tokens.css` or their Tailwind `@theme` utilities (`bg-ground`, `bg-surface`, `text-ink`, `text-muted`, `border-hairline`, `text-control`, `text-result`, `text-risk`, etc.).
- **Colour semantics:**
  - `control` (blue) = user-controllable parameter or handle.
  - `result` (amber) = computed output or derived state.
  - `risk` (red) = variance, loss, or risk region.
  - Never convey meaning by colour alone; pair with labels, geometry, or icons.
- **Contrast:** Never use amber (`result`) for small text on the light `ground` (`#F6F5F2`).
- **Typography:** Use Hanken Grotesk for prose and IBM Plex Mono (`font-numeric`) for numerals only. Use sentence case everywhere; never use all-caps eyebrow labels.
