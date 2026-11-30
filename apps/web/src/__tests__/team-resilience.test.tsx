import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { MemberSummary, TeamOverview } from "@team/contracts";
import { TeamShowcase } from "../components/TeamShowcase";

const MOCK_TEAM: TeamOverview = {
  name: "AI in Action 2026 Team",
  slogan: "Slogan",
  description: "Desc",
  contactEmail: "team@example.com"
};

const MOCK_MEMBERS: MemberSummary[] = [
  {
    id: "pm-01",
    name: "Huỳnh Khắc Kiệt",
    role: "PM",
    roleTitle: "Product Manager",
    avatarUrl: "/avatars/pm-01.svg",
    shortBio: "PM bio",
    skills: ["SDLC"]
  }
];

describe("TeamShowcase loading, error & retry (Slice 4 - #7)", () => {
  it("shows 4 loading skeleton cards while API request is pending", async () => {
    let resolveMembers!: (value: MemberSummary[]) => void;
    const pendingMembers = new Promise<MemberSummary[]>((res) => {
      resolveMembers = res;
    });

    render(
      <TeamShowcase
        client={{
          getTeamOverview: async () => MOCK_TEAM,
          listMembers: () => pendingMembers
        }}
      />
    );

    expect(screen.getAllByTestId("member-skeleton")).toHaveLength(4);
    resolveMembers(MOCK_MEMBERS);
    await waitFor(() => {
      expect(screen.getByText("Huỳnh Khắc Kiệt")).toBeInTheDocument();
    });
  });

  it("displays friendly error alert and recovers when Retry button is clicked", async () => {
    const listMembers = vi
      .fn<() => Promise<MemberSummary[]>>()
      .mockRejectedValueOnce(new Error("Network error"))
      .mockResolvedValueOnce(MOCK_MEMBERS);

    render(
      <TeamShowcase
        client={{
          getTeamOverview: async () => MOCK_TEAM,
          listMembers
        }}
      />
    );

    await waitFor(() => {
      expect(screen.getByRole("alert")).toBeInTheDocument();
    });
    expect(
      screen.getByText(/Không thể tải danh sách thành viên/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Thử lại/i }));
    await waitFor(() => {
      expect(screen.getByText("Huỳnh Khắc Kiệt")).toBeInTheDocument();
    });
    expect(listMembers).toHaveBeenCalledTimes(2);
  });
});
