import { ValueChip } from "@/components/ValueChip";

export type Handle2DState = "rest" | "hover" | "dragging";

export interface Handle2DProps {
  label: string;
  value: number;
  unit?: string;
  state?: Handle2DState;
  onClick?: () => void;
  className?: string;
}

export function Handle2D({
  label,
  value,
  unit,
  state = "rest",
  onClick,
  className = "",
}: Handle2DProps) {
  const dotSize =
    state === "dragging"
      ? "h-4.5 w-4.5"
      : state === "hover"
        ? "h-4 w-4"
        : "h-3 w-3";

  return (
    <div
      className={`relative inline-flex min-h-11 min-w-11 flex-col items-center justify-center ${className}`.trim()}
    >
      {state === "dragging" ? (
        <div className="mb-1.5">
          <ValueChip value={value} unit={unit} tone="control" />
        </div>
      ) : null}
      <button
        type="button"
        aria-label={label}
        onClick={onClick}
        className="focus-ring relative inline-flex h-11 w-11 items-center justify-center rounded-handle"
      >
        {state !== "rest" ? (
          <span
            aria-hidden="true"
            className="absolute h-6 w-6 rounded-handle border border-control/40"
          />
        ) : null}
        <span
          aria-hidden="true"
          className={`rounded-handle border-2 border-surface bg-control transition-transform ${dotSize}`}
        />
      </button>
    </div>
  );
}
