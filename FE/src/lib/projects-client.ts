import {
  TeamProject,
  TeamProjectListResponseSchema,
} from "@/contracts/project";
import { MembersApiError } from "@/lib/members-client";

export async function fetchTeamProjects(
  signal?: AbortSignal,
): Promise<TeamProject[]> {
  const response = await fetch("/api/projects", {
    method: "GET",
    headers: { Accept: "application/json" },
    cache: "no-store",
    signal,
  });

  if (!response.ok) {
    throw new MembersApiError(
      "Không thể tải danh sách dự án tiêu biểu.",
      response.status,
      "PROJECTS_FETCH_ERROR",
    );
  }

  const json: unknown = await response.json();
  return TeamProjectListResponseSchema.parse(json).data;
}
