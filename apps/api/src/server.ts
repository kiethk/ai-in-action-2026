import http from "node:http";
import { MemberRoleSchema } from "@team/contracts";
import { createSeedStore, type TeamStore } from "./store.js";

const EMPTY_FALLBACK_STORE = createSeedStore({
  team: {
    name: "AI in Action 2026 Team",
    slogan: "Fallback overview",
    description: "Fallback store when no seed is injected.",
    contactEmail: "team@example.com"
  },
  members: [
    {
      id: "pm-01",
      name: "Fallback PM",
      role: "PM",
      roleTitle: "Product Manager",
      avatarUrl: "/avatars/pm-01.svg",
      shortBio: "Fallback bio",
      skills: ["SDLC"],
      experience: "Fallback experience",
      featuredProjects: [],
      contacts: { email: "team@example.com", linkedin: "", github: "" }
    }
  ]
});

function sendJson(
  res: http.ServerResponse,
  status: number,
  payload: unknown
): void {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Accept"
  });
  res.end(JSON.stringify(payload));
}

export function createServer(store: TeamStore = EMPTY_FALLBACK_STORE): http.Server {
  return http.createServer((req, res) => {
    if (req.method === "OPTIONS") {
      res.writeHead(204, {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Accept"
      });
      res.end();
      return;
    }

    const url = new URL(req.url ?? "/", "http://localhost");

    if (req.method === "GET" && url.pathname === "/healthz") {
      sendJson(res, 200, { status: "ok" });
      return;
    }

    if (req.method === "GET" && url.pathname === "/v1/team") {
      sendJson(res, 200, store.getTeamOverview());
      return;
    }

    if (req.method === "GET" && url.pathname === "/v1/members") {
      const roleParam = url.searchParams.get("role");
      if (roleParam !== null && roleParam !== "" && roleParam !== "All") {
        const parsedRole = MemberRoleSchema.safeParse(roleParam);
        if (!parsedRole.success) {
          sendJson(res, 400, {
            error: "INVALID_ARGUMENT",
            message: `Invalid role '${roleParam}'. Expected one of PM, BA, FE, BE.`
          });
          return;
        }
        sendJson(res, 200, { members: store.listMembers(parsedRole.data) });
        return;
      }

      sendJson(res, 200, { members: store.listMembers() });
      return;
    }

    if (req.method === "GET" && url.pathname.startsWith("/v1/members/")) {
      const id = decodeURIComponent(url.pathname.slice("/v1/members/".length));
      const found = store.getMemberById(id);
      if (!found) {
        sendJson(res, 404, {
          error: "NOT_FOUND",
          message: `Member '${id}' not found`
        });
        return;
      }
      sendJson(res, 200, found);
      return;
    }

    sendJson(res, 404, { error: "NOT_FOUND", message: "Route not found" });
  });
}
