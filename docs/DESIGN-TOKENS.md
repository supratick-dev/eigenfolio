# Design Tokens ("Daylight Instrument")

`src/styles/tokens.css` is the single source of truth for all design tokens. Themes switch via `data-theme="day"` or `data-theme="night"` on `<html>`.

## Colour Tokens

| Figma Variable   | CSS Variable    | Tailwind Utility  | Day       | Night     | Semantic Role                                      |
| ---------------- | --------------- | ----------------- | --------- | --------- | -------------------------------------------------- |
| `color/ground`   | `--ef-ground`   | `bg-ground`       | `#F6F5F2` | `#0B0D10` | Canvas/page background                             |
| `color/surface`  | `--ef-surface`  | `bg-surface`      | `#FFFFFF` | `#12151A` | Elevated panel surface                             |
| `color/ink`      | `--ef-ink`      | `text-ink`        | `#14161A` | `#ECEEF1` | Primary text & axes                                |
| `color/muted`    | `--ef-muted`    | `text-muted`      | `#6B6F76` | `#9AA1AB` | Secondary labels                                   |
| `color/hairline` | `--ef-hairline` | `border-hairline` | `#D9D8D3` | `#232830` | Dividers & grid lines                              |
| `color/control`  | `--ef-control`  | `text-control`    | `#2B5CE6` | `#6F9BFF` | User-controllable handles                          |
| `color/result`   | `--ef-result`   | `text-result`     | `#D98A00` | `#FFB84D` | Computed output (never small text on light ground) |
| `color/risk`     | `--ef-risk`     | `text-risk`       | `#D6402F` | `#FF6B5B` | Variance, loss, or risk                            |

## Spacing Scale (4px base)

| Figma Variable | CSS Variable    | Value  |
| -------------- | --------------- | ------ |
| `space/1`      | `--ef-space-1`  | `4px`  |
| `space/2`      | `--ef-space-2`  | `8px`  |
| `space/3`      | `--ef-space-3`  | `12px` |
| `space/4`      | `--ef-space-4`  | `16px` |
| `space/6`      | `--ef-space-6`  | `24px` |
| `space/8`      | `--ef-space-8`  | `32px` |
| `space/12`     | `--ef-space-12` | `48px` |
| `space/18`     | `--ef-space-18` | `72px` |
| `space/24`     | `--ef-space-24` | `96px` |

## Radius Tokens

| Figma Variable  | CSS Variable         | Tailwind Utility | Value    |
| --------------- | -------------------- | ---------------- | -------- |
| `radius/input`  | `--ef-radius-input`  | `rounded-input`  | `6px`    |
| `radius/panel`  | `--ef-radius-panel`  | `rounded-panel`  | `10px`   |
| `radius/canvas` | `--ef-radius-canvas` | `rounded-canvas` | `16px`   |
| `radius/handle` | `--ef-radius-handle` | `rounded-handle` | `9999px` |
