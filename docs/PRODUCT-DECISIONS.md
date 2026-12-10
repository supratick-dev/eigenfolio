# Eigenfolio: product decisions

The single source of truth for what Eigenfolio is and why. Every decision here came out of the design research. Do not change a **Locked** decision without the owner's approval. When a prompt conflicts with this file, this file wins and the agent stops and asks.

## 1. What it is

An interactive 3D visualiser that teaches the mathematics behind machine learning and data science (linear algebra, calculus, probability, statistics, optimisation, information theory) by letting the learner grab, drag and edit the math. Finance is the teaching lens that makes each idea concrete. It is also a resume and portfolio project.

It is **not** a chat product, an answer generator, or a text-heavy course site. The visuals are the product.

## 2. Decisions ledger

| ID | Decision | Status |
|---|---|---|
| D-01 | Visualiser first. No chat bubbles, no prompt box that returns generated prose. Any language model works behind the scenes only. | Locked |
| D-02 | The unit of the product is the **plate**: a live scene with three layers. **Manipulate** (drag a handle and the equation updates; edit the equation and the scene moves), **Predict** (guess before the reveal), **Apply** (finance layer). | Locked |
| D-03 | Finance is the differentiator and the teaching lens, shown as a toggle on any plate ("Show as portfolio"). | Locked |
| D-04 | Structure is a **hybrid**: a live canvas in the centre, an optional guided path (the "Perch") on the left, a live equation panel on the right. | Locked |
| D-05 | Visual identity is **Daylight Instrument**: light, calm, exact. The earlier vintage direction ("Treatise & Vault") is scrapped and must not return. | Locked |
| D-06 | **Night mode inverts the lighting**, not just the colours. By day, light comes from above and objects cast soft shadows. At night the objects become the light sources: lines glow, shadows become halos, surfaces separate by tone and a 1px border. | Locked |
| D-07 | **Colour semantics are law.** Blue = you can control it. Amber = the result the math produces. Red = risk or error. Everything else is ink or grey. Never convey meaning by colour alone. Amber is never used as small text on the light ground. | Locked |
| D-08 | Typefaces: **Hanken Grotesk** for interface and prose; **IBM Plex Mono** only for numerals in equations, matrices and live values. Sentence case everywhere. | Locked |
| D-09 | **The owl** is the single character. It never decorates; it always does a job: mark, guide (marks the current step), camera (head turns as the view orbits), loading and empty states (a slow blink), and the day/night switch (day: half-lidded; night: wide open with blue glowing pupils). | Locked |
| D-10 | Design influences, applied as principles: **Bret Victor** (direct manipulation, immediate feedback, move between the concrete case and the general rule), **Amelia Wattenberger** (each plate crafted individually; text and graphics woven together; playful, physical interaction), **Martin Oberhäuser / Bureau Oberhaeuser** (complexity reduced to clarity; strict hierarchy; a small colour system where each colour means one thing). | Locked |
| D-11 | Curriculum: nine chapters in three groups (see `CURRICULUM.md`). | Locked |
| D-12 | The landing page opens with a **live featured demo** (a matrix turning the unit sphere into an ellipsoid) above a gallery of the nine chapters. No answer-generating input on the landing page. | Locked |
| D-13 | **Live math runs in the browser** at full frame rate. Never a network call per drag. Python handles heavy solving, verification, reference values and model calls. | Locked |
| D-14 | Every plate, hand-built or generated, is a **scene spec** rendered by one shared engine. | Locked |
| D-15 | **"Bring a problem"** (a user submits their own problem): the language model acts as a *compiler*, not an answerer. Pipeline: parse, map to the concept graph, solve in Python, plan a scene spec, script the beats, render, verify. Tier 1 (parametric plates) first, Tier 2 (composed scenes) later, Tier 3 (free-form generated code) **never**. | Locked |
| D-16 | Stack: Vite, React 19, TypeScript, React Router, Three.js with React Three Fiber and drei, Tailwind CSS v4, zustand, zod, mathjs, KaTeX; Python 3.12, FastAPI, Pydantic v2, uv, NumPy, SciPy, SymPy; Biome, Vitest, Playwright; pnpm. | Locked |
| D-17 | Build **one chapter end to end** before the others. | Locked |
| D-18 | Figma is the design source of truth; tokens are mirrored in CSS and checked for drift. | Locked |
| D-19 | Git model: `main` is stable; `dev` is where work happens; `feat/*` and `phase/*` branches; Conventional Commits; auto-checkpoints on non-main branches; promotion to `main` by fast-forward only after verification. | Locked |
| D-20 | The vertical slice is **Chapter 3 (Eigenvectors and SVD)** plus the **Chapter 6 exemplar plate "The risk ellipsoid"**, because the landing demo, Chapter 3 and Chapter 6 share one scene (matrix, ellipsoid, principal axes). | Default; owner may change |
| D-21 | The landing page has exactly **one live WebGL context** (the featured demo). Chapter miniatures are build-time rendered images. Nine simultaneous contexts would hurt performance and hit browser limits. This deviates from the earlier "live miniatures" idea and is a deliberate engineering call. | Default; owner may change |
| D-22 | API hosting default: Google Cloud Run (scales to zero, generous free tier). Web hosting: Vercel. | Default; owner may change |
| D-23 | No accounts. Progress is stored locally in the browser. Privacy-friendly analytics only, if any. | Default; owner may change |
| D-24 | Scrapped: the earlier landing "Ask" field that generated answers; the vintage look; any text-answer wrapper. | Locked |

Open items for the owner: public or private repository timing; domain name; analytics provider; the Figma design for the "Bring a problem" entry point (it must be designed before any UI for it ships).

## 3. Design tokens

The values below are the contract. `src/styles/tokens.css` must match this table exactly (a test checks this). Keep the table format as it is.

<!-- TOKENS:BEGIN -->
| Token | Day | Night |
|---|---|---|
| ground | #F6F5F2 | #0B0D10 |
| surface | #FFFFFF | #12151A |
| ink | #14161A | #ECEEF1 |
| muted | #6B6F76 | #9AA1AB |
| hairline | #D9D8D3 | #232830 |
| control | #2B5CE6 | #6F9BFF |
| result | #D98A00 | #FFB84D |
| risk | #D6402F | #FF6B5B |
<!-- TOKENS:END -->

Spacing (4px base): 4, 8, 12, 16, 24, 32, 48, 72, 96. Radius by role: input and button 6, panel 10, canvas 16, handle full. Type scale (size/line height in px): Display 56/60, Heading 1 40/46, Heading 2 28/34, Heading 3 20/26, Body 16/26, Small 14/20, Equation 15/22 (mono), Micro 12/16. Display tracking about -1%.

## 4. Layout

- **Landing:** masthead (owl mark and wordmark left, owl theme switch right), headline "Drag the numbers. Watch the math move.", one featured live scene about 1200 by 520 with a scrubbable matrix chip, then a 3 by 3 gallery of chapter panels (title, one line, plate count).
- **Workspace (desktop):** top bar with breadcrumb, finance toggle and theme owl; Perch (280px, collapses to a 56px rail); canvas; equation panel (360px) grouped as *You control*, *The result*, *Risk*; a floating predict card at the bottom of the canvas.
- **Mobile:** canvas on top (about 60 percent, sticky) and a bottom sheet with tabs *Guide* and *Equation*. Handles and scrub fields are at least 44px touch targets.

## 5. Motion

Springs with a slight settle on handle release. Scene updates feel instant. No entrance animations on sections and no hover effects on every card. One orchestrated moment: on the landing page the featured scene wakes and settles. Respect reduced motion with a static fallback.

## 6. Copy voice

Plain language, sentence case, active voice, written for the learner. A button says exactly what happens. No cleverness, no selling, no all-caps eyebrow labels, no decorative arrows. Numbering is used only where a real sequence exists (chapters, guided steps).
