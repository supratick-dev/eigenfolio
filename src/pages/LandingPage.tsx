import { lazy, Suspense, useMemo, useState } from "react";
import { Link } from "react-router";
import { Button, Header, Num, Slider } from "@/components";

const MatrixEllipsoidCanvas = lazy(
  () => import("@/scenes/MatrixEllipsoidCanvas"),
);

type MatrixMode = "2x2" | "3x3";
type Matrix3 = [
  [number, number, number],
  [number, number, number],
  [number, number, number],
];

const DEFAULT_MATRIX: Matrix3 = [
  [1.4, 0.4, 0],
  [0.2, 0.8, 0.2],
  [0, 0.1, 1.1],
];

const IDENTITY_MATRIX: Matrix3 = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
];

const CHAPTERS = [
  { number: 1, title: "Vectors", plates: 3 },
  { number: 2, title: "Matrices", plates: 4 },
  { number: 3, title: "Eigenvectors and SVD", plates: 4 },
  { number: 4, title: "Gradients", plates: 4 },
  { number: 5, title: "Probability", plates: 4 },
  { number: 6, title: "Covariance and risk", plates: 3 },
  { number: 7, title: "Estimation and regression", plates: 4 },
  { number: 8, title: "Optimization", plates: 4 },
  { number: 9, title: "Information", plates: 3 },
] as const;

function det2(m: Matrix3): number {
  return m[0][0] * m[1][1] - m[0][1] * m[1][0];
}

function det3(m: Matrix3): number {
  return (
    m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
    m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
    m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
  );
}

export function LandingPage() {
  const [mode, setMode] = useState<MatrixMode>("2x2");
  const [matrix, setMatrix] = useState<Matrix3>(DEFAULT_MATRIX);

  const activeMatrix: Matrix3 = useMemo(() => {
    if (mode === "2x2") {
      return [
        [matrix[0][0], matrix[0][1], 0],
        [matrix[1][0], matrix[1][1], 0],
        [0, 0, 1],
      ];
    }
    return matrix;
  }, [mode, matrix]);

  const determinant = mode === "2x2" ? det2(matrix) : det3(matrix);

  const updateCell = (row: number, col: number, value: number) => {
    setMatrix((prev) => {
      const next: Matrix3 = [
        [...prev[0]] as [number, number, number],
        [...prev[1]] as [number, number, number],
        [...prev[2]] as [number, number, number],
      ];
      next[row][col] = value;
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-ground text-ink">
      <Header />

      <main className="mx-auto max-w-6xl space-y-12 px-4 py-8 sm:px-6 sm:py-12">
        <section className="space-y-4">
          <h1 className="text-h1 sm:text-display text-ink">Eigenfolio</h1>
          <p className="max-w-2xl text-h3 text-muted">
            See the maths behind ML, through finance
          </p>
          <div className="pt-2">
            <Link
              to="/workspace"
              className="focus-ring inline-flex min-h-11 items-center rounded-input bg-control px-4 py-2 text-small font-medium text-surface no-underline transition-opacity hover:opacity-90"
            >
              Open workspace
            </Link>
          </div>
        </section>

        <section aria-labelledby="demo-heading" className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 id="demo-heading" className="text-h2 text-ink">
                Linear transformation
              </h2>
              <p className="text-small text-muted">
                Drag any matrix entry to stretch, rotate, or shear the unit
                sphere into an ellipsoid.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <fieldset
                aria-label="Matrix size"
                className="m-0 inline-flex rounded-input border border-hairline bg-surface p-1"
              >
                {(["2x2", "3x3"] as const).map((m) => {
                  const active = mode === m;
                  return (
                    <button
                      key={m}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setMode(m)}
                      className={`focus-ring min-h-9 rounded-input px-3 py-1 text-small font-medium transition-colors ${
                        active
                          ? "bg-control text-surface"
                          : "text-ink hover:text-control"
                      }`}
                    >
                      {m === "2x2" ? "2×2" : "3×3"}
                    </button>
                  );
                })}
              </fieldset>

              <Button
                variant="quiet"
                onClick={() => setMatrix(IDENTITY_MATRIX)}
              >
                Identity
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-canvas border border-hairline bg-surface lg:col-span-7">
              <Suspense
                fallback={
                  <div className="flex h-full w-full items-center justify-center text-small text-muted">
                    Loading 3D scene…
                  </div>
                }
              >
                <MatrixEllipsoidCanvas matrix={activeMatrix} />
              </Suspense>

              <div className="pointer-events-none absolute bottom-3 left-3 flex flex-wrap items-center gap-3 rounded-panel border border-hairline bg-surface px-3 py-1.5 text-micro text-ink">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className="inline-block h-2.5 w-2.5 rounded-handle border border-dashed border-control"
                  />
                  <span>Unit sphere (input)</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className="inline-block h-2.5 w-2.5 rounded-handle border border-ink bg-result"
                  />
                  <span>Ellipsoid M·x (result)</span>
                </span>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-4 rounded-panel border border-hairline bg-surface p-4 sm:p-6 lg:col-span-5">
              <div className="flex items-center justify-between border-b border-hairline pb-3">
                <span className="text-small font-medium text-ink">
                  Matrix entries
                </span>
                <span className="inline-flex items-center gap-2 text-small text-muted">
                  <span>det(M) =</span>
                  <Num
                    value={determinant}
                    decimals={2}
                    className="rounded-input border border-ink bg-result px-2 py-0.5 text-ink"
                  />
                </span>
              </div>

              <div
                className={`grid gap-4 ${
                  mode === "2x2"
                    ? "grid-cols-1 sm:grid-cols-2"
                    : "grid-cols-1 sm:grid-cols-3"
                }`}
              >
                {(mode === "2x2" ? [0, 1] : [0, 1, 2]).flatMap((r) =>
                  (mode === "2x2" ? [0, 1] : [0, 1, 2]).map((c) => (
                    <Slider
                      key={`m-${r}-${c}`}
                      label={`m${r + 1}${c + 1}`}
                      value={matrix[r][c]}
                      min={-2}
                      max={2}
                      step={0.1}
                      ticks={8}
                      onChange={(val) => updateCell(r, c, val)}
                    />
                  )),
                )}
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="curriculum-heading" className="space-y-6">
          <div className="space-y-1">
            <h2 id="curriculum-heading" className="text-h2 text-ink">
              Curriculum
            </h2>
            <p className="text-small text-muted">
              Nine interactive chapters connecting linear algebra, calculus, and
              statistics to portfolio mathematics.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CHAPTERS.map((chapter) => (
              <article
                key={chapter.number}
                className="flex flex-col justify-between gap-3 rounded-panel border border-hairline bg-surface p-4 sm:p-6"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-numeric text-micro text-muted">
                    Chapter {String(chapter.number).padStart(2, "0")}
                  </span>
                  <span className="rounded-input border border-hairline px-2 py-0.5 text-micro text-muted">
                    Coming soon
                  </span>
                </div>
                <h3 className="text-h3 text-ink">{chapter.title}</h3>
                <p className="text-small text-muted">
                  {chapter.plates} interactive plates
                </p>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
