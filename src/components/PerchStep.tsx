import { Owl } from "@/components/Owl";

export type PerchStepStatus = "done" | "current" | "upcoming";

export interface PerchStepProps {
  stepNumber: number;
  label: string;
  status: PerchStepStatus;
  onClick?: () => void;
  className?: string;
}

export function PerchStep({
  stepNumber,
  label,
  status,
  onClick,
  className = "",
}: PerchStepProps) {
  const isCurrent = status === "current";
  const isDone = status === "done";

  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={isCurrent ? "step" : undefined}
      className={`focus-ring flex min-h-11 w-full items-center gap-3 rounded-input px-3 py-2 text-left text-small transition-colors ${
        isCurrent
          ? "border border-control bg-ground text-ink"
          : "border border-transparent text-muted hover:bg-ground hover:text-ink"
      } ${className}`.trim()}
    >
      {isCurrent ? (
        <Owl variant="guide" />
      ) : (
        <span
          aria-hidden="true"
          className={`font-numeric inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-handle text-micro ${
            isDone
              ? "bg-control/15 text-control"
              : "border border-hairline text-muted"
          }`}
        >
          {stepNumber}
        </span>
      )}
      <span className={isCurrent ? "font-medium text-ink" : ""}>{label}</span>
    </button>
  );
}
