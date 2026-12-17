import { Num } from "@/components/Num";

export interface ValueChipProps {
  label?: string;
  value: number;
  unit?: string;
  tone?: "control" | "ink";
  className?: string;
}

export function ValueChip({
  label,
  value,
  unit,
  tone = "control",
  className = "",
}: ValueChipProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-input border border-hairline bg-surface px-2.5 py-1 ${className}`.trim()}
    >
      {label ? <span className="text-micro text-muted">{label}</span> : null}
      <Num
        value={value}
        unit={unit}
        className={tone === "control" ? "text-control" : "text-ink"}
      />
    </span>
  );
}
