import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import HomePage from "../app/page";

describe("apps/web skeleton (Slice 0)", () => {
  it("renders team heading", () => {
    render(<HomePage />);
    expect(
      screen.getByRole("heading", { name: /AI in Action 2026 Team/i })
    ).toBeInTheDocument();
  });
});
