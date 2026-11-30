import path from "node:path";
import { describe, expect, it } from "vitest";
import { ApiClientError, TeamApiClient } from "@team/contracts";
import { createServer } from "../server.js";
import { loadSeedStoreFromFile } from "../store.js";

const REPO_SEED_PATH = path.resolve(
  import.meta.dirname,
  "../../../../data/members.json"
);

describe("apps/api HTTP contract (#4)", () => {
  it("serves team overview, filtered members, member detail, 400 invalid role, and 404 missing id", async () => {
    const store = await loadSeedStoreFromFile(REPO_SEED_PATH);
    const app = createServer(store);
    await new Promise<void>((resolve) => app.listen(0, resolve));
    const addr = app.address();
    if (!addr || typeof addr === "string") {
      throw new Error("Expected numeric server port");
    }
    const base = `http://127.0.0.1:${addr.port}`;
    const client = new TeamApiClient(base);

    try {
      const team = await client.getTeamOverview();
      expect(team.name).toBe("AI in Action 2026 Team");

      const allMembers = await client.listMembers("All");
      expect(allMembers).toHaveLength(4);

      const beMembers = await client.listMembers("BE");
      expect(beMembers).toHaveLength(1);
      expect(beMembers[0]?.name).toBe("Huỳnh Hữu Phúc");

      const pm = await client.getMemberById("pm-01");
      expect(pm.name).toBe("Huỳnh Khắc Kiệt");
      expect(pm.featuredProjects.length).toBeGreaterThan(0);

      await expect(client.getMemberById("missing-id")).rejects.toMatchObject({
        status: 404,
        code: "NOT_FOUND"
      });

      const invalidRoleRes = await fetch(`${base}/v1/members?role=QA`);
      expect(invalidRoleRes.status).toBe(400);
    } finally {
      await new Promise<void>((resolve, reject) =>
        app.close((err) => (err ? reject(err) : resolve()))
      );
    }
  });
});
