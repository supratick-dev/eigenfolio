import { fireEvent, render, screen } from "@testing-library/react";
import * as fc from "fast-check";
import { describe, expect, it, vi } from "vitest";
import { ScrubField } from "@/components/ScrubField";

describe("ScrubField", () => {
  it("exposes spinbutton ARIA attributes and readable valuetext", () => {
    render(
      <ScrubField
        label="Correlation"
        value={0.35}
        min={-0.99}
        max={0.99}
        step={0.05}
        onChange={() => {}}
      />,
    );
    const spin = screen.getByRole("spinbutton", { name: "Correlation" });
    expect(spin).toHaveAttribute("aria-valuenow", "0.35");
    expect(spin).toHaveAttribute("aria-valuemin", "-0.99");
    expect(spin).toHaveAttribute("aria-valuemax", "0.99");
    expect(spin).toHaveAttribute("aria-valuetext", "0.35");
  });

  it("adjusts value by step, Shift (0.1x), and Alt (10x) on arrow keys and clamps", () => {
    const onChange = vi.fn();
    render(
      <ScrubField
        label="Correlation"
        value={0.5}
        min={0}
        max={1}
        step={0.1}
        onChange={onChange}
      />,
    );
    const spin = screen.getByRole("spinbutton", { name: "Correlation" });

    fireEvent.keyDown(spin, { key: "ArrowRight" });
    expect(onChange).toHaveBeenLastCalledWith(0.6);

    fireEvent.keyDown(spin, { key: "ArrowUp", shiftKey: true });
    expect(onChange).toHaveBeenLastCalledWith(0.51);

    fireEvent.keyDown(spin, { key: "ArrowRight", altKey: true });
    expect(onChange).toHaveBeenLastCalledWith(1);

    fireEvent.keyDown(spin, { key: "ArrowLeft", altKey: true });
    expect(onChange).toHaveBeenLastCalledWith(0);
  });

  it("updates proportionally on horizontal pointer drag and clamps", () => {
    const onChange = vi.fn();
    render(
      <ScrubField
        label="Volatility"
        value={0.2}
        min={0.01}
        max={1}
        step={0.01}
        onChange={onChange}
      />,
    );
    const spin = screen.getByRole("spinbutton", { name: "Volatility" });
    fireEvent.pointerDown(spin, { clientX: 100, pointerId: 1 });
    fireEvent.pointerMove(spin, { clientX: 140, pointerId: 1 });
    expect(onChange).toHaveBeenCalled();
    const lastVal = onChange.mock.calls.at(-1)?.[0] as number;
    expect(lastVal).toBeGreaterThan(0.2);
    expect(lastVal).toBeLessThanOrEqual(1);
    fireEvent.pointerUp(spin, { clientX: 140, pointerId: 1 });
  });

  it("rejects non-numeric and out-of-range text entry", () => {
    const onChange = vi.fn();
    render(
      <ScrubField
        label="Volatility"
        value={0.18}
        min={0.05}
        max={0.8}
        step={0.01}
        onChange={onChange}
      />,
    );
    const spin = screen.getByRole("spinbutton", { name: "Volatility" });
    fireEvent.doubleClick(spin);
    const input = screen.getByRole("textbox", { name: "Volatility" });

    fireEvent.change(input, { target: { value: "abc" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.doubleClick(
      screen.getByRole("spinbutton", { name: "Volatility" }),
    );
    const input2 = screen.getByRole("textbox", { name: "Volatility" });
    fireEvent.change(input2, { target: { value: "5.0" } });
    fireEvent.keyDown(input2, { key: "Enter" });
    expect(onChange).not.toHaveBeenCalled();
  });

  it("property: displayed value is always finite, within range, and never NaN", () => {
    fc.assert(
      fc.property(
        fc.double({ noDefaultInfinity: false, noNaN: false }),
        (raw: number) => {
          const { unmount } = render(
            <ScrubField
              label="Param"
              value={raw}
              min={-10}
              max={10}
              step={0.1}
              onChange={() => {}}
            />,
          );
          const spin = screen.getByRole("spinbutton", { name: "Param" });
          const txt = spin.textContent ?? "";
          expect(txt).not.toContain("NaN");
          expect(txt).not.toContain("Infinity");
          const now = Number(spin.getAttribute("aria-valuenow"));
          expect(Number.isFinite(now)).toBe(true);
          expect(now).toBeGreaterThanOrEqual(-10);
          expect(now).toBeLessThanOrEqual(10);
          unmount();
        },
      ),
      { numRuns: 100 },
    );
  });
});
