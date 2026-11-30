import { describe, expect, it } from "vitest";
import {
  MemberRoleSchema,
  TeamSeedSchema,
  TeamApiClient,
  ApiClientError
} from "../index.js";

describe("Team contracts", () => {
  it("accepts only the 4 sanctioned roles PM, BA, FE, BE", () => {
    expect(MemberRoleSchema.parse("PM")).toBe("PM");
    expect(MemberRoleSchema.parse("BA")).toBe("BA");
    expect(MemberRoleSchema.parse("FE")).toBe("FE");
    expect(MemberRoleSchema.parse("BE")).toBe("BE");
    expect(() => MemberRoleSchema.parse("QA")).toThrow();
  });

  it("validates seed payload with team overview and 4 members", () => {
    const validSeed = {
      team: {
        name: "AI in Action 2026 Team",
        slogan: "Slogan",
        description: "Desc",
        contactEmail: "team@example.com"
      },
      members: [
        {
          id: "pm-01",
          name: "A",
          role: "PM",
          roleTitle: "Product Manager",
          avatarUrl: "/avatars/pm-01.svg",
          shortBio: "Bio",
          skills: ["SDLC"],
          experience: "Exp",
          featuredProjects: [{ name: "P1", role: "PM", summary: "Sum" }],
          contacts: { email: "a@example.com", linkedin: "", github: "" }
        }
      ]
    };
    const parsed = TeamSeedSchema.parse(validSeed);
    expect(parsed.members).toHaveLength(1);
  });

  it("TeamApiClient parses valid JSON responses and throws ApiClientError on non-2xx", async () => {
    const fakeFetch: typeof fetch = async (input) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url.endsWith("/v1/team")) {
        return new Response(
          JSON.stringify({
            name: "AI Team",
            slogan: "Build fast",
            description: "Desc",
            contactEmail: "team@example.com"
          }),
          { status: 200, headers: { "content-type": "application/json" } }
        );
      }
      return new Response(
        JSON.stringify({ error: "NOT_FOUND", message: "Member not found" }),
        { status: 404, headers: { "content-type": "application/json" } }
      );
    };

    const client = new TeamApiClient("http://localhost:8080", fakeFetch);
    const team = await client.getTeamOverview();
    expect(team.name).toBe("AI Team");

    await expect(client.getMemberById("missing")).rejects.toBeInstanceOf(
      ApiClientError
    );
  });
});
