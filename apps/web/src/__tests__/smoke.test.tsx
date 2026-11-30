import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import HomePage from "../app/page";

describe("apps/web HomePage smoke", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders team heading cleanly", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = input.toString();
        if (url.endsWith("/v1/team")) {
          return new Response(
            JSON.stringify({
              name: "AI in Action 2026 Team",
              slogan: "Slogan",
              description: "Desc",
              contactEmail: "team@example.com"
            }),
            { status: 200 }
          );
        }
        return new Response(JSON.stringify({ members: [] }), { status: 200 });
      })
    );

    render(<HomePage />);
    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: /AI in Action 2026 Team/i })
      ).toBeInTheDocument();
    });
  });
});
