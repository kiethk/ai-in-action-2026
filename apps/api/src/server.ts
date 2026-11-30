import http from "node:http";
import type { TeamOverview, MemberDetail } from "@team/contracts";

// STUB until #4: replace with real validated data/members.json store
const STUB_TEAM: TeamOverview = {
  name: "AI in Action 2026 Team",
  slogan: "Contract-first stub",
  description: "Stub team overview for Slice 0.",
  contactEmail: "team@example.com"
};

const STUB_MEMBERS: MemberDetail[] = [];

function sendJson(
  res: http.ServerResponse,
  status: number,
  payload: unknown
): void {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*"
  });
  res.end(JSON.stringify(payload));
}

export function createServer(): http.Server {
  return http.createServer((req, res) => {
    const url = new URL(req.url ?? "/", "http://localhost");

    if (req.method === "GET" && url.pathname === "/healthz") {
      sendJson(res, 200, { status: "ok" });
      return;
    }

    if (req.method === "GET" && url.pathname === "/v1/team") {
      sendJson(res, 200, STUB_TEAM);
      return;
    }

    if (req.method === "GET" && url.pathname === "/v1/members") {
      sendJson(res, 200, { members: STUB_MEMBERS });
      return;
    }

    if (req.method === "GET" && url.pathname.startsWith("/v1/members/")) {
      const id = decodeURIComponent(url.pathname.slice("/v1/members/".length));
      const found = STUB_MEMBERS.find((m) => m.id === id);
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
