import { z } from "zod";
import {
  ApiErrorBodySchema,
  MemberDetailSchema,
  MembersListResponseSchema,
  TeamOverviewSchema,
  type MemberDetail,
  type MemberSummary,
  type RoleFilter,
  type TeamOverview
} from "./schemas.js";

export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = code;
  }
}

export class TeamApiClient {
  private readonly baseUrl: string;
  private readonly fetcher: typeof fetch;

  constructor(
    baseUrl: string,
    fetcher: typeof fetch = (input, init) => globalThis.fetch(input, init)
  ) {
    this.baseUrl = baseUrl.replace(/\/+$/, "");
    this.fetcher = (input, init) => fetcher(input, init);
  }

  private async requestJson<T>(path: string, schema: z.ZodType<T>): Promise<T> {
    const response = await this.fetcher(`${this.baseUrl}${path}`, {
      headers: { Accept: "application/json" }
    });

    const rawBody: unknown = await response.json().catch(() => null);

    if (!response.ok) {
      const parsedError = ApiErrorBodySchema.safeParse(rawBody);
      if (parsedError.success) {
        throw new ApiClientError(
          response.status,
          parsedError.data.error,
          parsedError.data.message
        );
      }
      throw new ApiClientError(
        response.status,
        "HTTP_ERROR",
        `Request failed with status ${response.status}`
      );
    }

    return schema.parse(rawBody);
  }

  async getTeamOverview(): Promise<TeamOverview> {
    return this.requestJson("/v1/team", TeamOverviewSchema);
  }

  async listMembers(role?: RoleFilter): Promise<MemberSummary[]> {
    const query =
      role && role !== "All" ? `?role=${encodeURIComponent(role)}` : "";
    const result = await this.requestJson(
      `/v1/members${query}`,
      MembersListResponseSchema
    );
    return result.members;
  }

  async getMemberById(id: string): Promise<MemberDetail> {
    return this.requestJson(
      `/v1/members/${encodeURIComponent(id)}`,
      MemberDetailSchema
    );
  }
}
