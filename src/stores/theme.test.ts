import { describe, expect, it } from "vitest";
import { useThemeStore } from "@/stores/theme";

describe("useThemeStore", () => {
  it("supports system, day, and night modes with persistence", () => {
    useThemeStore.getState().setMode("night");
    expect(useThemeStore.getState().mode).toBe("night");
    expect(useThemeStore.getState().resolved).toBe("night");
    expect(document.documentElement.getAttribute("data-theme")).toBe("night");

    useThemeStore.getState().setMode("day");
    expect(useThemeStore.getState().mode).toBe("day");
    expect(useThemeStore.getState().resolved).toBe("day");
    expect(document.documentElement.getAttribute("data-theme")).toBe("day");

    useThemeStore.getState().setMode("system");
    expect(useThemeStore.getState().mode).toBe("system");
    expect(["day", "night"]).toContain(useThemeStore.getState().resolved);
  });
});
