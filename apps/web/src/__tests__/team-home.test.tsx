import { describe, expect, it } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import type { MemberSummary, TeamOverview } from "@team/contracts";
import { TeamShowcase } from "../components/TeamShowcase";

const MOCK_TEAM: TeamOverview = {
  name: "AI in Action 2026 Team",
  slogan: "Xây dựng sản phẩm số chuẩn mực",
  description: "Đội ngũ 4 thành viên chuyên trách PM, BA, FE, BE.",
  contactEmail: "kiethk.dt.vn@gmail.com"
};

const MOCK_MEMBERS: MemberSummary[] = [
  {
    id: "pm-01",
    name: "Huỳnh Khắc Kiệt",
    role: "PM",
    roleTitle: "Product / Project Manager",
    avatarUrl: "/avatars/pm-01.svg",
    shortBio: "Định hướng sản phẩm và điều phối sprint.",
    skills: ["Product Strategy", "SDLC"]
  },
  {
    id: "ba-01",
    name: "Trần Minh Anh (Placeholder)",
    role: "BA",
    roleTitle: "Business Analyst",
    avatarUrl: "/avatars/ba-01.svg",
    shortBio: "Phân tích nghiệp vụ và chuẩn hóa AC.",
    skills: ["Requirements", "BPMN"]
  },
  {
    id: "fe-01",
    name: "Nguyễn Khắc Thành",
    role: "FE",
    roleTitle: "Frontend Developer",
    avatarUrl: "/avatars/fe-01.svg",
    shortBio: "Xây dựng giao diện Next.js & Tailwind.",
    skills: ["Next.js", "TypeScript"]
  },
  {
    id: "be-01",
    name: "Huỳnh Hữu Phúc",
    role: "BE",
    roleTitle: "Backend Developer",
    avatarUrl: "/avatars/be-01.svg",
    shortBio: "Thiết kế API và schema dữ liệu.",
    skills: ["Node.js", "Zod"]
  }
];

describe("TeamShowcase (Slice 2 - #5)", () => {
  it("renders Hero section with CTA and all 4 member cards fetched from API", async () => {
    const fakeClient = {
      getTeamOverview: async () => MOCK_TEAM,
      listMembers: async () => MOCK_MEMBERS
    };

    render(<TeamShowcase client={fakeClient} />);

    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: /AI in Action 2026 Team/i })
      ).toBeInTheDocument();
    });

    expect(
      screen.getByText(/Xây dựng sản phẩm số chuẩn mực/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Khám phá đội ngũ/i })
    ).toHaveAttribute("href", "#members");

    for (const member of MOCK_MEMBERS) {
      expect(screen.getByText(member.name)).toBeInTheDocument();
      expect(screen.getByAltText(member.name)).toHaveAttribute(
        "src",
        member.avatarUrl
      );
    }
  });
});
