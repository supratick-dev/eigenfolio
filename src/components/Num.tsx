export interface NumProps {
  value: number;
  decimals?: number;
  sigFigs?: number;
  unit?: string;
  className?: string;
}

/**
 * Formats a finite float64 locale-independently for display in IBM Plex Mono.
 * Never returns NaN or Infinity.
 */
export function formatNumeric(
  value: number,
  options: { decimals?: number; sigFigs?: number } = {},
): string {
  if (!Number.isFinite(value)) {
    return "0";
  }
  const normalized =
    Object.is(value, -0) || Math.abs(value) < 1e-12 ? 0 : value;
  if (typeof options.decimals === "number") {
    return normalized.toFixed(options.decimals);
  }
  const sig = options.sigFigs ?? 3;
  const str = Number(normalized.toPrecision(sig)).toString();
  return str === "-0" ? "0" : str;
}

export function Num({
  value,
  decimals,
  sigFigs = 3,
  unit,
  className = "",
}: NumProps) {
  const formatted = formatNumeric(value, { decimals, sigFigs });
  return (
    <span
      data-numeric="true"
      className={`font-numeric text-equation ${className}`.trim()}
    >
      {formatted}
      {unit ? unit : null}
    </span>
  );
}
