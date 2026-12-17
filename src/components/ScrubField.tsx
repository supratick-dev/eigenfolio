import { useEffect, useRef, useState } from "react";
import { formatNumeric } from "@/components/Num";

export interface ScrubFieldProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  sigFigs?: number;
  decimals?: number;
  unit?: string;
  onChange: (next: number) => void;
  className?: string;
}

function clampFinite(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

function roundToPrecision(val: number, step: number): number {
  const precision = Math.max(
    0,
    Math.ceil(-Math.log10(Math.abs(step) || 1)) + 2,
  );
  const factor = 10 ** Math.min(precision, 10);
  const rounded = Math.round(val * factor) / factor;
  return Object.is(rounded, -0) ? 0 : rounded;
}

export function ScrubField({
  label,
  value,
  min,
  max,
  step = 0.05,
  sigFigs = 3,
  decimals,
  unit = "",
  onChange,
  className = "",
}: ScrubFieldProps) {
  const safeValue = clampFinite(value, min, max);
  const formatted = formatNumeric(safeValue, { decimals, sigFigs });
  const valueText = unit ? `${formatted}${unit}` : formatted;

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(formatted);
  const [scrubbing, setScrubbing] = useState(false);
  const dragStartRef = useRef<{ x: number; startVal: number } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  const commitValue = (raw: number) => {
    const clamped = clampFinite(roundToPrecision(raw, step), min, max);
    onChange(clamped);
  };

  const openEditor = () => {
    setDraft(formatNumeric(safeValue, { decimals, sigFigs }));
    setEditing(true);
  };

  const commitEditor = () => {
    const trimmed = draft.trim();
    if (trimmed === "" || !/^[+-]?(\d+\.?\d*|\.\d+)$/.test(trimmed)) {
      setEditing(false);
      return;
    }
    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed) || parsed < min || parsed > max) {
      setEditing(false);
      return;
    }
    commitValue(parsed);
    setEditing(false);
  };

  if (editing) {
    return (
      <input
        ref={inputRef}
        type="text"
        aria-label={label}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commitEditor}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            commitEditor();
          } else if (e.key === "Escape") {
            e.preventDefault();
            setEditing(false);
          }
        }}
        className={`focus-ring font-numeric text-equation min-h-11 w-20 rounded-input border border-control bg-surface px-2 py-1 text-right text-control ${className}`.trim()}
      />
    );
  }

  return (
    <span
      role="spinbutton"
      tabIndex={0}
      aria-label={label}
      aria-valuenow={safeValue}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuetext={valueText}
      onDoubleClick={openEditor}
      onPointerDown={(e) => {
        dragStartRef.current = { x: e.clientX, startVal: safeValue };
        setScrubbing(true);
        if (typeof e.currentTarget.setPointerCapture === "function") {
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch {
            // Ignore in synthetic test environments
          }
        }
      }}
      onPointerMove={(e) => {
        if (!dragStartRef.current) return;
        const dx = e.clientX - dragStartRef.current.x;
        const delta = (dx / 8) * step;
        commitValue(dragStartRef.current.startVal + delta);
      }}
      onPointerUp={(e) => {
        dragStartRef.current = null;
        setScrubbing(false);
        if (typeof e.currentTarget.releasePointerCapture === "function") {
          try {
            e.currentTarget.releasePointerCapture(e.pointerId);
          } catch {
            // Ignore in synthetic test environments
          }
        }
      }}
      onPointerCancel={() => {
        dragStartRef.current = null;
        setScrubbing(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          openEditor();
          return;
        }
        const mult = e.shiftKey ? 0.1 : e.altKey ? 10 : 1;
        if (e.key === "ArrowRight" || e.key === "ArrowUp") {
          e.preventDefault();
          commitValue(safeValue + step * mult);
        } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
          e.preventDefault();
          commitValue(safeValue - step * mult);
        }
      }}
      className={`focus-ring font-numeric text-equation inline-flex min-h-11 cursor-ew-resize select-none items-center rounded-input px-1.5 text-control transition-colors hover:bg-control/10 ${
        scrubbing ? "bg-control/15" : ""
      } ${className}`.trim()}
    >
      <span className="border-b border-control/60 leading-tight">
        {valueText}
      </span>
    </span>
  );
}
