---

trigger: glob
globs: "src/scenes/**, src/plates/**"
description: "Guidelines for React Three Fiber scenes and interactive plates."
---

# React Three Fiber Scenes & Plates

- **Pure, spec-driven scenes:** Scene components in `src/scenes/` and `src/plates/` are pure views driven by a validated `SceneSpec` and zustand state. Keep math out of JSX and inside `src/engine/`.
- **Handles only:** Draggable 3D handles are the only interactive elements inside the canvas.
- **Reduced motion:** Respect `prefers-reduced-motion` when animating camera transitions or beat changes.
- **Mobile performance:** Keep geometry counts low, avoid unnecessary per-frame allocations in `useFrame`, and prefer instancing or simple primitives.
