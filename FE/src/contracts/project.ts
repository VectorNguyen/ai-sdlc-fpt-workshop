import { z } from "zod";
import { MemberRoleSchema } from "@/contracts/member";

export const TeamProjectSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  tagline: z.string().min(1),
  summary: z.string().min(1),
  category: z.string().min(1),
  year: z.number().int().min(2020).max(2100),
  impactMetric: z.string().min(1),
  techStack: z.array(z.string().min(1)).min(1),
  involvedRoles: z.array(MemberRoleSchema).min(1),
  memberIds: z.array(z.string().min(1)).min(1),
  url: z.string().url().optional(),
});
export type TeamProject = z.infer<typeof TeamProjectSchema>;

export const TeamProjectSeedFileSchema = z.array(TeamProjectSchema).min(1);

export const TeamProjectListResponseSchema = z.object({
  data: z.array(TeamProjectSchema),
});
export type TeamProjectListResponse = z.infer<typeof TeamProjectListResponseSchema>;
