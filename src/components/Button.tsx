import type { ButtonHTMLAttributes } from "react";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "quiet";
}

export function Button({
  variant = "primary",
  className = "",
  type = "button",
  children,
  ...rest
}: ButtonProps) {
  const base =
    "focus-ring inline-flex min-h-11 items-center justify-center rounded-input px-4 py-2 text-small font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40";
  const styles =
    variant === "primary"
      ? "bg-control text-surface [data-theme=night]_&:text-ground hover:opacity-90 active:opacity-80"
      : "border border-hairline bg-surface text-ink hover:border-control active:bg-ground";

  return (
    <button
      type={type}
      className={`${base} ${styles} ${className}`.trim()}
      {...rest}
    >
      {children}
    </button>
  );
}
