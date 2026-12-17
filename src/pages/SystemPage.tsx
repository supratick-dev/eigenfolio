import { useState } from "react";
import {
  Button,
  Handle2D,
  LegendChip,
  Num,
  Owl,
  OwlThemeSwitch,
  PerchStep,
  PredictCard,
  ScrubField,
  Slider,
  Toggle,
  Tooltip,
  ValueChip,
} from "@/components";
import { useThemeStore } from "@/stores/theme";

const SEMANTIC_TOKENS = [
  { name: "ground", cssVar: "bg-ground", role: "Canvas & page ground" },
  { name: "surface", cssVar: "bg-surface", role: "Panels & cards" },
  { name: "ink", cssVar: "bg-ink", role: "Primary text & lines" },
  { name: "muted", cssVar: "bg-muted", role: "Secondary prose" },
  { name: "hairline", cssVar: "bg-hairline", role: "Borders & grids" },
  { name: "control", cssVar: "bg-control", role: "Interactive handles" },
  { name: "result", cssVar: "bg-result", role: "Math output shapes" },
  { name: "risk", cssVar: "bg-risk", role: "Risk & error markers" },
] as const;

export function SystemPage() {
  const { mode, resolved, setMode } = useThemeStore();
  const [corr, setCorr] = useState(0.35);
  const [volA, setVolA] = useState(18);
  const [financeOn, setFinanceOn] = useState(false);
  const [selectedOpt, setSelectedOpt] = useState("a");
  const [revealed, setRevealed] = useState(false);

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-12 px-6 py-8 text-ink">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-6">
        <div className="flex items-center gap-3">
          <Owl variant="mark" label="Eigenfolio mark" />
          <div>
            <h1 className="text-h2 text-ink">Daylight Instrument</h1>
            <p className="text-small text-muted">
              Design system tokens, Owl variants, and interactive primitives (
              {resolved} theme, mode: {mode})
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="quiet"
            onClick={() => setMode(mode === "system" ? "day" : "system")}
          >
            {mode === "system" ? "Following system" : "Follow system"}
          </Button>
          <OwlThemeSwitch />
        </div>
      </header>

      {/* Semantic Colour Tokens */}
      <section aria-labelledby="tokens-heading" className="flex flex-col gap-4">
        <h2 id="tokens-heading" className="text-h3 text-ink">
          Semantic colour tokens
        </h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {SEMANTIC_TOKENS.map((tok) => (
            <div
              key={tok.name}
              className="flex flex-col gap-2 rounded-panel border border-hairline bg-surface p-3"
            >
              <div
                className={`h-10 w-full rounded-input border border-hairline ${tok.cssVar}`}
              />
              <div className="flex items-center justify-between">
                <span className="text-small font-medium text-ink">
                  {tok.name}
                </span>
              </div>
              <span className="text-micro text-muted">{tok.role}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Typography Scale */}
      <section aria-labelledby="type-heading" className="flex flex-col gap-4">
        <h2 id="type-heading" className="text-h3 text-ink">
          Typography scale
        </h2>
        <div className="flex flex-col gap-3 rounded-panel border border-hairline bg-surface p-6">
          <p className="text-display text-ink">Display 56/60</p>
          <p className="text-h1 text-ink">Heading 1 40/46</p>
          <p className="text-h2 text-ink">Heading 2 28/34</p>
          <p className="text-h3 text-ink">Heading 3 20/26</p>
          <p className="text-body text-ink">
            Body 16/26 — Plain language, sentence case, active voice.
          </p>
          <p className="text-small text-muted">
            Small 14/20 — Secondary labels and caption prose.
          </p>
          <p className="text-equation text-ink">
            Equation 15/22 — wᵀΣw = <Num value={0.118} />
          </p>
          <p className="text-micro text-muted">Micro 12/16 — Coming soon</p>
        </div>
      </section>

      {/* Owl System */}
      <section aria-labelledby="owl-heading" className="flex flex-col gap-4">
        <h2 id="owl-heading" className="text-h3 text-ink">
          Owl system
        </h2>
        <div className="flex flex-wrap items-center gap-6 rounded-panel border border-hairline bg-surface p-6">
          <div className="flex flex-col items-center gap-2">
            <Owl variant="mark" label="Mark" />
            <span className="text-micro text-muted">Mark</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Owl variant="guide" label="Guide" />
            <span className="text-micro text-muted">Guide</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Owl variant="camera" look="left" label="Camera left" />
            <span className="text-micro text-muted">Camera left</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Owl variant="camera" look="centre" label="Camera centre" />
            <span className="text-micro text-muted">Camera centre</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Owl variant="camera" look="right" label="Camera right" />
            <span className="text-micro text-muted">Camera right</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Owl variant="blink" frame="open" label="Blink open" />
            <span className="text-micro text-muted">Blink open</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Owl variant="blink" frame="half" label="Blink half" />
            <span className="text-micro text-muted">Blink half</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Owl variant="blink" frame="closed" label="Blink closed" />
            <span className="text-micro text-muted">Blink closed</span>
          </div>
        </div>
      </section>

      {/* Interactive Controls */}
      <section
        aria-labelledby="controls-heading"
        className="flex flex-col gap-4"
      >
        <h2 id="controls-heading" className="text-h3 text-ink">
          Controls &amp; instrument primitives
        </h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="flex flex-col gap-4 rounded-panel border border-hairline bg-surface p-6">
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary">Reveal answer</Button>
              <Button variant="quiet">Reset view</Button>
              <Button variant="primary" disabled>
                Disabled
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Toggle
                checked={financeOn}
                onChange={setFinanceOn}
                label="Show as portfolio"
              />
              <LegendChip />
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <ScrubField
                label="Correlation"
                value={corr}
                min={-0.99}
                max={0.99}
                step={0.05}
                onChange={setCorr}
              />
              <ValueChip label="ρ =" value={corr} />
              <Tooltip text="Drag horizontally or use arrow keys">
                <span className="text-micro text-muted">Hint</span>
              </Tooltip>
            </div>
            <Slider
              label="Volatility, asset A"
              value={volA}
              min={5}
              max={60}
              step={1}
              unit="%"
              onChange={setVolA}
            />
          </div>

          <div className="flex flex-col gap-4 rounded-panel border border-hairline bg-surface p-6">
            <div className="flex items-center gap-6">
              <Handle2D label="Handle rest" value={0.35} state="rest" />
              <Handle2D label="Handle hover" value={0.35} state="hover" />
              <Handle2D label="Handle dragging" value={0.35} state="dragging" />
            </div>
            <div className="flex flex-col gap-2">
              <PerchStep
                stepNumber={1}
                label="Start with one asset spread"
                status="done"
              />
              <PerchStep
                stepNumber={2}
                label="Tilt the cloud with correlation"
                status="current"
              />
              <PerchStep
                stepNumber={3}
                label="Read the principal axes"
                status="upcoming"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Predict Card */}
      <section
        aria-labelledby="predict-heading"
        className="flex flex-col gap-4"
      >
        <h2 id="predict-heading" className="text-h3 text-ink">
          Predict card
        </h2>
        <div className="flex flex-wrap gap-6">
          <PredictCard
            question="If correlation rises to 0.9, what happens to the ellipse?"
            options={[
              { id: "a", label: "It gets thinner and longer", isCorrect: true },
              { id: "b", label: "It gets rounder" },
              { id: "c", label: "It stays the same" },
            ]}
            selectedId={selectedOpt}
            revealed={revealed}
            onSelect={setSelectedOpt}
            onReveal={() => setRevealed(true)}
          />
        </div>
      </section>
    </main>
  );
}
