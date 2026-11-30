import { z } from "zod";

export const MEMBER_ROLES = ["PM", "BA", "FE", "BE"] as const;

export const MemberRoleSchema = z.enum(MEMBER_ROLES);
export type MemberRole = z.infer<typeof MemberRoleSchema>;

export const ProjectItemSchema = z.object({
  name: z.string().min(1),
  role: z.string().min(1),
  summary: z.string().min(1),
  url: z.string().url().optional(),
});
export type ProjectItem = z.infer<typeof ProjectItemSchema>;

export const MemberLinksSchema = z.object({
  linkedin: z.string().url().optional(),
  github: z.string().url().optional(),
  email: z.string().email(),
});
export type MemberLinks = z.infer<typeof MemberLinksSchema>;

export const MemberSummarySchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  role: MemberRoleSchema,
  roleTitle: z.string().min(1),
  avatarUrl: z.string().min(1),
  bio: z.string().min(1),
  skills: z.array(z.string().min(1)).min(1),
});
export type MemberSummary = z.infer<typeof MemberSummarySchema>;

export const MemberDetailSchema = MemberSummarySchema.extend({
  experience: z.string().min(1),
  yearsOfExperience: z.number().int().nonnegative(),
  highlightProjects: z.array(ProjectItemSchema).min(1),
  links: MemberLinksSchema,
});
export type MemberDetail = z.infer<typeof MemberDetailSchema>;

export const MemberUpdateInputSchema = z.object({
  name: z.string().trim().min(2, "Họ tên tối thiểu 2 ký tự.").max(100),
  roleTitle: z.string().trim().min(2, "Chức danh tối thiểu 2 ký tự.").max(100),
  avatarUrl: z.string().trim().min(1).optional(),
  bio: z.string().trim().min(10, "Giới thiệu ngắn tối thiểu 10 ký tự.").max(500),
  skills: z.array(z.string().trim().min(1)).min(1, "Cần ít nhất 1 kỹ năng."),
  experience: z.string().trim().min(10, "Kinh nghiệm tối thiểu 10 ký tự.").max(2000),
  yearsOfExperience: z.number().int().min(0).max(60),
  links: MemberLinksSchema,
});
export type MemberUpdateInput = z.infer<typeof MemberUpdateInputSchema>;

export const MemberSeedFileSchema = z.array(MemberDetailSchema).min(1);

export const MemberListResponseSchema = z.object({
  data: z.array(MemberSummarySchema),
});
export type MemberListResponse = z.infer<typeof MemberListResponseSchema>;

export const MemberDetailResponseSchema = z.object({
  data: MemberDetailSchema,
});
export type MemberDetailResponse = z.infer<typeof MemberDetailResponseSchema>;

export const ApiErrorResponseSchema = z.object({
  error: z.object({
    code: z.string().min(1),
    message: z.string().min(1),
  }),
});
export type ApiErrorResponse = z.infer<typeof ApiErrorResponseSchema>;

export function toMemberSummary(member: MemberDetail): MemberSummary {
  return {
    id: member.id,
    name: member.name,
    role: member.role,
    roleTitle: member.roleTitle,
    avatarUrl: member.avatarUrl,
    bio: member.bio,
    skills: member.skills,
  };
}
