export interface LegendChipProps {
  className?: string;
}

export function LegendChip({ className = "" }: LegendChipProps) {
  const items = [
    { label: "You control", dotClass: "bg-control" },
    { label: "Result", dotClass: "bg-result" },
    { label: "Risk", dotClass: "bg-risk" },
  ] as const;

  return (
    <div
      className={`inline-flex items-center gap-4 rounded-handle border border-hairline bg-surface px-3 py-1.5 ${className}`.trim()}
    >
      {items.map((item) => (
        <span
          key={item.label}
          className="inline-flex items-center gap-1.5 text-micro text-ink"
        >
          <span
            aria-hidden="true"
            className={`inline-block h-2 w-2 rounded-handle ${item.dotClass}`}
          />
          <span>{item.label}</span>
        </span>
      ))}
    </div>
  );
}
