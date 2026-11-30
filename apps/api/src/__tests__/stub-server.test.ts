import { describe, expect, it } from "vitest";
import { createServer } from "../server.js";

describe("apps/api stub server (Slice 0)", () => {
  it("responds 200 on /healthz and /v1/team and 404 on unknown member", async () => {
    const app = createServer();
    await new Promise<void>((resolve) => app.listen(0, resolve));
    const addr = app.address();
    if (!addr || typeof addr === "string") {
      throw new Error("Expected numeric server port");
    }
    const base = `http://127.0.0.1:${addr.port}`;
    try {
      const health = await fetch(`${base}/healthz`);
      expect(health.status).toBe(200);

      const team = await fetch(`${base}/v1/team`);
      expect(team.status).toBe(200);
      const teamJson = await team.json();
      expect(teamJson).toHaveProperty("name");

      const members = await fetch(`${base}/v1/members`);
      expect(members.status).toBe(200);
      const membersJson = await members.json();
      expect(Array.isArray(membersJson.members)).toBe(true);

      const missing = await fetch(`${base}/v1/members/unknown-id`);
      expect(missing.status).toBe(404);
    } finally {
      await new Promise<void>((resolve, reject) =>
        app.close((err) => (err ? reject(err) : resolve()))
      );
    }
  });
});
