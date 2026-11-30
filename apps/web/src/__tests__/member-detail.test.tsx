import { describe, expect, it } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { ApiClientError, type MemberDetail } from "@team/contracts";
import { MemberDetailView } from "../components/MemberDetailView";

const MOCK_DETAIL: MemberDetail = {
  id: "pm-01",
  name: "Huỳnh Khắc Kiệt",
  role: "PM",
  roleTitle: "Product / Project Manager",
  avatarUrl: "/avatars/pm-01.svg",
  shortBio: "Định hướng sản phẩm.",
  skills: ["Product Strategy", "SDLC"],
  experience: "3+ năm quản lý dự án phần mềm web.",
  featuredProjects: [
    {
      name: "Website giới thiệu Team",
      role: "PM",
      summary: "Phân rã Delivery Slices chuẩn."
    }
  ],
  contacts: {
    email: "kiethk.dt.vn@gmail.com",
    linkedin: "https://linkedin.com/in/kiethk",
    github: "https://github.com/kiethk"
  }
};

describe("MemberDetailView (Slice 3 - #6)", () => {
  it("displays full experience, featured projects, and contact links", async () => {
    render(
      <MemberDetailView
        memberId="pm-01"
        client={{ getMemberById: async () => MOCK_DETAIL }}
      />
    );

    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "Huỳnh Khắc Kiệt" })
      ).toBeInTheDocument();
    });

    expect(
      screen.getByText(/3\+ năm quản lý dự án phần mềm web/i)
    ).toBeInTheDocument();
    expect(screen.getByText("Website giới thiệu Team")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Email/i })).toHaveAttribute(
      "href",
      "mailto:kiethk.dt.vn@gmail.com"
    );
    expect(screen.getByRole("link", { name: /LinkedIn/i })).toHaveAttribute(
      "href",
      "https://linkedin.com/in/kiethk"
    );
    expect(screen.getByRole("link", { name: /GitHub/i })).toHaveAttribute(
      "href",
      "https://github.com/kiethk"
    );
  });

  it("renders friendly 404 state when member is not found", async () => {
    render(
      <MemberDetailView
        memberId="unknown"
        client={{
          getMemberById: async () => {
            throw new ApiClientError(404, "NOT_FOUND", "Member not found");
          }
        }}
      />
    );

    await waitFor(() => {
      expect(
        screen.getByText(/Không tìm thấy hồ sơ thành viên/i)
      ).toBeInTheDocument();
    });
  });
});
