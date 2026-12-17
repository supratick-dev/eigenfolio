import type { ReactNode } from "react";

export interface TooltipProps {
  text: string;
  children?: ReactNode;
  className?: string;
}

export function Tooltip({ text, children, className = "" }: TooltipProps) {
  return (
    <span className={`group relative inline-flex ${className}`.trim()}>
      {children}
      <span
        role="tooltip"
        className="pointer-events-none inline-flex items-center rounded-input bg-ink px-2.5 py-1.5 text-micro text-surface whitespace-nowrap"
      >
        {text}
      </span>
    </span>
  );
}
