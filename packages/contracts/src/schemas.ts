import { z } from "zod";

export const MemberRoleSchema = z.enum(["PM", "BA", "FE", "BE"]);
export type MemberRole = z.infer<typeof MemberRoleSchema>;

export const RoleFilterSchema = z.enum(["All", "PM", "BA", "FE", "BE"]);
export type RoleFilter = z.infer<typeof RoleFilterSchema>;

export const FeaturedProjectSchema = z.object({
  name: z.string().min(1),
  role: z.string().min(1),
  summary: z.string().min(1)
});
export type FeaturedProject = z.infer<typeof FeaturedProjectSchema>;

export const MemberContactsSchema = z.object({
  email: z.string().email(),
  linkedin: z.string(),
  github: z.string()
});
export type MemberContacts = z.infer<typeof MemberContactsSchema>;

export const TeamOverviewSchema = z.object({
  name: z.string().min(1),
  slogan: z.string().min(1),
  description: z.string().min(1),
  contactEmail: z.string().email()
});
export type TeamOverview = z.infer<typeof TeamOverviewSchema>;

export const MemberSummarySchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  role: MemberRoleSchema,
  roleTitle: z.string().min(1),
  avatarUrl: z.string().min(1),
  shortBio: z.string().min(1),
  skills: z.array(z.string().min(1)).min(1)
});
export type MemberSummary = z.infer<typeof MemberSummarySchema>;

export const MemberDetailSchema = MemberSummarySchema.extend({
  experience: z.string().min(1),
  featuredProjects: z.array(FeaturedProjectSchema),
  contacts: MemberContactsSchema
});
export type MemberDetail = z.infer<typeof MemberDetailSchema>;

export const MembersListResponseSchema = z.object({
  members: z.array(MemberSummarySchema)
});
export type MembersListResponse = z.infer<typeof MembersListResponseSchema>;

export const TeamSeedSchema = z.object({
  team: TeamOverviewSchema,
  members: z.array(MemberDetailSchema).min(1)
});
export type TeamSeed = z.infer<typeof TeamSeedSchema>;

export const ApiErrorBodySchema = z.object({
  error: z.string(),
  message: z.string()
});
export type ApiErrorBody = z.infer<typeof ApiErrorBodySchema>;
