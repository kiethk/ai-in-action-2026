import fs from "node:fs/promises";
import {
  TeamSeedSchema,
  type MemberDetail,
  type MemberRole,
  type MemberSummary,
  type TeamOverview
} from "@team/contracts";

export interface TeamStore {
  getTeamOverview(): TeamOverview;
  listMembers(role?: MemberRole): MemberSummary[];
  getMemberById(id: string): MemberDetail | undefined;
}

function toMemberSummary(member: MemberDetail): MemberSummary {
  return {
    id: member.id,
    name: member.name,
    role: member.role,
    roleTitle: member.roleTitle,
    avatarUrl: member.avatarUrl,
    shortBio: member.shortBio,
    skills: member.skills
  };
}

export function createSeedStore(rawSeed: unknown): TeamStore {
  const parsed = TeamSeedSchema.parse(rawSeed);
  const byId = new Map<string, MemberDetail>(
    parsed.members.map((member) => [member.id, member])
  );

  return {
    getTeamOverview(): TeamOverview {
      return parsed.team;
    },
    listMembers(role?: MemberRole): MemberSummary[] {
      const filtered = role
        ? parsed.members.filter((m) => m.role === role)
        : parsed.members;
      return filtered.map(toMemberSummary);
    },
    getMemberById(id: string): MemberDetail | undefined {
      return byId.get(id);
    }
  };
}

export async function loadSeedStoreFromFile(
  filePath: string
): Promise<TeamStore> {
  const rawText = await fs.readFile(filePath, "utf8");
  const rawJson: unknown = JSON.parse(rawText);
  return createSeedStore(rawJson);
}
