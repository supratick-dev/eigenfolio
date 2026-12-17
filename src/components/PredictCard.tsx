import { Button } from "@/components/Button";

export interface PredictOption {
  id: string;
  label: string;
  isCorrect?: boolean;
}

export interface PredictCardProps {
  question: string;
  options: PredictOption[];
  selectedId?: string;
  revealed?: boolean;
  explanation?: string;
  onSelect?: (id: string) => void;
  onReveal?: () => void;
  className?: string;
}

export function PredictCard({
  question,
  options,
  selectedId,
  revealed = false,
  explanation,
  onSelect,
  onReveal,
  className = "",
}: PredictCardProps) {
  return (
    <section
      aria-label="Prediction"
      className={`flex w-full max-w-md flex-col gap-3 rounded-panel border border-hairline bg-surface p-4 shadow-[var(--ef-shadow-predict)] ${className}`.trim()}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-micro text-muted">Predict before reveal</span>
        {revealed ? (
          <span className="text-micro text-control">Answer revealed</span>
        ) : null}
      </div>

      <p className="text-body text-ink">{question}</p>

      <div className="flex flex-col gap-2">
        {options.map((opt) => {
          const isSelected = selectedId === opt.id;
          const showCorrect = revealed && opt.isCorrect;

          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelect?.(opt.id)}
              className={`focus-ring flex min-h-11 items-center justify-between rounded-input border px-3 py-2 text-left text-small transition-colors ${
                showCorrect
                  ? "border-result bg-result/10 text-ink"
                  : isSelected
                    ? "border-control bg-control/10 text-ink"
                    : "border-hairline bg-ground text-ink hover:border-control"
              }`}
            >
              <span>{opt.label}</span>
              {showCorrect ? (
                <span className="inline-flex items-center gap-1.5 text-micro text-ink">
                  <span
                    aria-hidden="true"
                    className="inline-block h-2 w-2 rounded-handle bg-result"
                  />
                  <span>Result</span>
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-3 pt-1">
        {!revealed ? (
          <Button variant="primary" onClick={onReveal}>
            Reveal answer
          </Button>
        ) : (
          <p className="text-small text-muted">
            {explanation ?? "Diversification shrinks as correlation nears 1."}
          </p>
        )}
      </div>
    </section>
  );
}
