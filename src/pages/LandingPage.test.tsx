import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { LandingPage } from "@/pages/LandingPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { WorkspacePage } from "@/pages/WorkspacePage";
import { useThemeStore } from "@/stores/theme";

vi.mock("@/scenes/MatrixEllipsoidCanvas", () => ({
  default: ({ matrix }: { matrix: number[][] }) => (
    <div data-testid="mock-canvas" data-m00={String(matrix[0][0])} />
  ),
}));

describe("Frontend shell pages", () => {
  it("renders landing page with pitch, matrix sliders, and 9 coming-soon chapters", async () => {
    render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole("heading", { name: "Eigenfolio", level: 1 }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("See the maths behind ML, through finance"),
    ).toBeInTheDocument();

    // Wait for lazy canvas mock
    expect(await screen.findByTestId("mock-canvas")).toHaveAttribute(
      "data-m00",
      "1.4",
    );

    // 2x2 mode has 4 sliders; 3x3 mode has 9 sliders
    expect(screen.getAllByRole("slider")).toHaveLength(4);
    fireEvent.click(screen.getByRole("button", { name: "3×3" }));
    expect(screen.getAllByRole("slider")).toHaveLength(9);

    // All 9 curriculum chapters marked Coming soon
    expect(screen.getAllByText("Coming soon")).toHaveLength(9);
    expect(screen.getByText("Eigenvectors and SVD")).toBeInTheDocument();
  });

  it("toggles day/night theme from the header", () => {
    useThemeStore.getState().setTheme("day");
    render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>,
    );

    const toggle = screen.getByRole("switch", { name: /theme/i });
    fireEvent.click(toggle);
    expect(document.documentElement.getAttribute("data-theme")).toBe("night");
  });

  it("renders workspace in-progress page and 404 page", () => {
    render(
      <MemoryRouter initialEntries={["/workspace"]}>
        <Routes>
          <Route path="/workspace" element={<WorkspacePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.getByText("In progress")).toBeInTheDocument();

    render(
      <MemoryRouter initialEntries={["/missing-route"]}>
        <Routes>
          <Route path="/workspace" element={<WorkspacePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </MemoryRouter>,
    );
    expect(
      screen.getByRole("heading", { name: "Page not found" }),
    ).toBeInTheDocument();
  });
});
