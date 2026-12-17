import { useId } from "react";
import { Num } from "@/components/Num";

export interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  unit?: string;
  ticks?: number;
  className?: string;
}

export function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  unit,
  ticks = 10,
  className = "",
}: SliderProps) {
  const inputId = useId();
  const safeVal = Number.isFinite(value)
    ? Math.min(max, Math.max(min, value))
    : min;
  const pct = max > min ? ((safeVal - min) / (max - min)) * 100 : 0;

  return (
    <div className={`flex flex-col gap-2 ${className}`.trim()}>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={inputId} className="text-small text-ink">
          {label}
        </label>
        <Num value={safeVal} unit={unit} className="text-control" />
      </div>
      <div className="relative flex min-h-11 items-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 flex -translate-y-1/2 justify-between"
        >
          {Array.from({ length: ticks + 1 }, (_, i) => {
            const tickPct = (i / ticks) * 100;
            const active = tickPct <= pct;
            const major = i % 5 === 0;
            return (
              <span
                key={tickPct}
                className={`block w-px ${major ? "h-3" : "h-2"} ${
                  active ? "bg-control" : "bg-hairline"
                }`}
              />
            );
          })}
        </div>
        <input
          id={inputId}
          type="range"
          min={min}
          max={max}
          step={step}
          value={safeVal}
          onChange={(e) => {
            const next = Number.parseFloat(e.target.value);
            if (Number.isFinite(next)) onChange(next);
          }}
          className="focus-ring relative z-10 h-6 w-full cursor-pointer appearance-none bg-transparent accent-control"
        />
      </div>
    </div>
  );
}
