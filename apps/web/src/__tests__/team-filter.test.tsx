import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { MemberSummary, RoleFilter, TeamOverview } from "@team/contracts";
import { TeamShowcase } from "../components/TeamShowcase";

const MOCK_TEAM: TeamOverview = {
  name: "AI in Action 2026 Team",
  slogan: "Slogan",
  description: "Desc",
  contactEmail: "team@example.com"
};

const ALL_MEMBERS: MemberSummary[] = [
  {
    id: "pm-01",
    name: "Huỳnh Khắc Kiệt",
    role: "PM",
    roleTitle: "Product Manager",
    avatarUrl: "/avatars/pm-01.svg",
    shortBio: "PM bio",
    skills: ["SDLC"]
  },
  {
    id: "ba-01",
    name: "Trần Minh Anh",
    role: "BA",
    roleTitle: "Business Analyst",
    avatarUrl: "/avatars/ba-01.svg",
    shortBio: "BA bio",
    skills: ["AC"]
  },
  {
    id: "fe-01",
    name: "Nguyễn Khắc Thành",
    role: "FE",
    roleTitle: "Frontend Developer",
    avatarUrl: "/avatars/fe-01.svg",
    shortBio: "FE bio",
    skills: ["React"]
  },
  {
    id: "be-01",
    name: "Huỳnh Hữu Phúc",
    role: "BE",
    roleTitle: "Backend Developer",
    avatarUrl: "/avatars/be-01.svg",
    shortBio: "BE bio",
    skills: ["Node.js"]
  }
];

describe("Role Filter in TeamShowcase (Slice 3 - #6)", () => {
  it("filters member cards by All, PM, BA, FE, BE", async () => {
    const listMembers = vi.fn(async (role?: RoleFilter) =>
      role && role !== "All"
        ? ALL_MEMBERS.filter((m) => m.role === role)
        : ALL_MEMBERS
    );

    render(
      <TeamShowcase
        client={{
          getTeamOverview: async () => MOCK_TEAM,
          listMembers
        }}
      />
    );

    await waitFor(() => {
      expect(screen.getByText("Huỳnh Hữu Phúc")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: "BE" }));
    await waitFor(() => {
      expect(screen.getByText("Huỳnh Hữu Phúc")).toBeInTheDocument();
      expect(screen.queryByText("Huỳnh Khắc Kiệt")).not.toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: "All" }));
    await waitFor(() => {
      expect(screen.getByText("Huỳnh Khắc Kiệt")).toBeInTheDocument();
      expect(screen.getByText("Nguyễn Khắc Thành")).toBeInTheDocument();
    });
  });
});
