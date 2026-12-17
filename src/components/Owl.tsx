import { useThemeStore } from "@/stores/theme";

export type OwlVariant = "mark" | "guide" | "camera" | "blink";
export type OwlLook = "left" | "centre" | "right";
export type OwlBlinkFrame = "open" | "half" | "closed";

export interface OwlProps {
  variant?: OwlVariant;
  look?: OwlLook;
  frame?: OwlBlinkFrame;
  className?: string;
  label?: string;
}

export function Owl({
  variant = "mark",
  look = "centre",
  frame = "open",
  className = "",
  label,
}: OwlProps) {
  const size = variant === "guide" ? 24 : 32;
  const shiftX =
    variant === "camera"
      ? look === "left"
        ? -2
        : look === "right"
          ? 2
          : 0
      : 0;
  const eyeMode: OwlBlinkFrame = variant === "blink" ? frame : "open";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`text-ink shrink-0 ${className}`.trim()}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {/* Head silhouette */}
      <ellipse
        cx="16"
        cy={variant === "guide" ? 15 : 16}
        rx="12"
        ry="10.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Tufted brows */}
      <path
        d="M8.5 8 L5.5 4.5 M23.5 8 L26.5 4.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* Concentric-ellipse eyes */}
      {[-1, 1].map((side) => {
        const cx = 16 + side * 5.2 + shiftX;
        const cy = variant === "guide" ? 14.2 : 15.2;
        return (
          <g key={side}>
            <ellipse
              cx={cx}
              cy={cy}
              rx="4.2"
              ry="4.2"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            {eyeMode === "open" && (
              <ellipse cx={cx} cy={cy} rx="1.7" ry="1.7" fill="currentColor" />
            )}
            {eyeMode === "half" && (
              <>
                <line
                  x1={cx - 3.6}
                  y1={cy}
                  x2={cx + 3.6}
                  y2={cy}
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <ellipse
                  cx={cx}
                  cy={cy + 1.2}
                  rx="1.4"
                  ry="0.9"
                  fill="currentColor"
                />
              </>
            )}
            {eyeMode === "closed" && (
              <path
                d={`M ${cx - 3} ${cy + 0.5} Q ${cx} ${cy + 2.2} ${cx + 3} ${cy + 0.5}`}
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            )}
          </g>
        );
      })}

      {/* Short beak */}
      <path
        d={`M ${14 + shiftX * 0.6} ${variant === "guide" ? 17.5 : 18.5} L ${16 + shiftX * 0.6} ${variant === "guide" ? 20 : 21} L ${18 + shiftX * 0.6} ${variant === "guide" ? 17.5 : 18.5}`}
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Perch line for Guide variant */}
      {variant === "guide" && (
        <line
          x1="4"
          y1="29"
          x2="28"
          y2="29"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

export interface OwlThemeSwitchProps {
  className?: string;
}

export function OwlThemeSwitch({ className = "" }: OwlThemeSwitchProps) {
  const resolved = useThemeStore((s) => s.resolved);
  const toggleTheme = useThemeStore((s) => s.toggleTheme);
  const isNight = resolved === "night";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isNight}
      aria-label={isNight ? "Switch to day theme" : "Switch to night theme"}
      onClick={toggleTheme}
      className={`focus-ring inline-flex min-h-11 min-w-11 items-center justify-center rounded-input border border-hairline bg-surface px-2 py-1 text-ink transition-colors hover:border-control ${className}`.trim()}
    >
      <svg
        width="40"
        height="28"
        viewBox="0 0 40 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <ellipse
          cx="20"
          cy="15"
          rx="15"
          ry="10"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path
          d="M10.5 7.5 L7.5 4 M29.5 7.5 L32.5 4"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        {[-1, 1].map((side) => {
          const cx = 20 + side * 6.5;
          const cy = 14.5;
          return (
            <g key={side}>
              <ellipse
                cx={cx}
                cy={cy}
                rx="4.6"
                ry="4.6"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              {isNight ? (
                <>
                  <ellipse
                    cx={cx}
                    cy={cy}
                    rx="3.4"
                    ry="3.4"
                    fill="var(--ef-control)"
                    opacity="0.3"
                  />
                  <ellipse
                    cx={cx}
                    cy={cy}
                    rx="2.1"
                    ry="2.1"
                    fill="var(--ef-control)"
                  />
                </>
              ) : (
                <>
                  <line
                    x1={cx - 4}
                    y1={cy}
                    x2={cx + 4}
                    y2={cy}
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  <ellipse
                    cx={cx}
                    cy={cy + 1.3}
                    rx="1.5"
                    ry="1"
                    fill="currentColor"
                  />
                </>
              )}
            </g>
          );
        })}
        <path
          d="M18 18 L20 20.5 L22 18"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
