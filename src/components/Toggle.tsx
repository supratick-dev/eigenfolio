export interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  className?: string;
}

export function Toggle({
  checked,
  onChange,
  label,
  className = "",
}: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`focus-ring inline-flex min-h-11 items-center gap-3 rounded-input border px-3 py-2 text-small transition-colors ${
        checked
          ? "border-control bg-surface text-control"
          : "border-hairline bg-surface text-ink hover:border-control"
      } ${className}`.trim()}
    >
      <span
        aria-hidden="true"
        className={`relative inline-flex h-4 w-8 shrink-0 items-center rounded-handle transition-colors ${
          checked ? "bg-control" : "bg-hairline"
        }`}
      >
        <span
          className={`inline-block h-3 w-3 rounded-handle bg-surface transition-transform ${
            checked ? "translate-x-4" : "translate-x-0.5"
          }`}
        />
      </span>
      <span>{label}</span>
    </button>
  );
}
