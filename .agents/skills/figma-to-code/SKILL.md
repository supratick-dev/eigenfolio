---
name: figma-to-code
description: >-
  Implement a Figma frame in React and Tailwind CSS v4 using the Figma MCP
  (get_design_context, get_variable_defs, get_screenshot) and Eigenfolio's
  existing design tokens, never hard-coded values. Use when translating Figma
  designs into components.
---
---

# Figma to Code

## Steps

1. **Inspect the Figma frame** using the Figma MCP tools:
   - Call `get_design_context` on the target node/URL to understand structure and layout.
   - Call `get_variable_defs` to inspect the Figma variables used in the frame.
   - Call `get_screenshot` to capture the reference render.
2. **Map every visual value to existing tokens** in `src/styles/tokens.css` (and `docs/DESIGN-TOKENS.md`). Never emit raw hex colours, pixel spacing, or pixel radii.
3. **Implement the component** using React 19, Tailwind v4 `@theme` classes, Hanken Grotesk for prose, and IBM Plex Mono (`font-numeric`) for numerals only.
4. **Enforce Daylight Instrument rules**: sentence case only, no all-caps eyebrow labels, and never use amber (`result`) for small text on the light `ground`.
5. **Verify visually and statically**:
   - Compare the rendered component against the Figma `get_screenshot` output.
   - Run `pnpm verify`.
