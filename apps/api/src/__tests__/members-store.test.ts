import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  createSeedStore,
  loadSeedStoreFromFile
} from "../store.js";

const REPO_SEED_PATH = path.resolve(
  import.meta.dirname,
  "../../../../data/members.json"
);

describe("members store", () => {
  it("loads and validates data/members.json with all 4 roles PM, BA, FE, BE", async () => {
    const store = await loadSeedStoreFromFile(REPO_SEED_PATH);
    const team = store.getTeamOverview();
    expect(team.name).toBe("AI in Action 2026 Team");

    const all = store.listMembers();
    expect(all).toHaveLength(4);
    expect(all.map((m) => m.role).sort()).toEqual(["BA", "BE", "FE", "PM"]);
  });

  it("filters members by role accurately", async () => {
    const store = await loadSeedStoreFromFile(REPO_SEED_PATH);
    expect(store.listMembers("PM").map((m) => m.id)).toEqual(["pm-01"]);
    expect(store.listMembers("BA").map((m) => m.id)).toEqual(["ba-01"]);
    expect(store.listMembers("FE").map((m) => m.id)).toEqual(["fe-01"]);
    expect(store.listMembers("BE").map((m) => m.id)).toEqual(["be-01"]);
  });

  it("returns member detail by id or undefined when missing", async () => {
    const store = await loadSeedStoreFromFile(REPO_SEED_PATH);
    const fe = store.getMemberById("fe-01");
    expect(fe?.name).toBe("Nguyễn Khắc Thành");
    expect(fe?.contacts.email).toBe("khacthanh010406@gmail.com");
    expect(store.getMemberById("not-found")).toBeUndefined();
  });

  it("rejects invalid seed data at startup", () => {
    expect(() =>
      createSeedStore({
        team: { name: "", slogan: "s", description: "d", contactEmail: "bad" },
        members: []
      })
    ).toThrow();
  });
});
