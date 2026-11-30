import {
  ApiErrorResponseSchema,
  MemberDetail,
  MemberDetailResponseSchema,
  MemberListResponseSchema,
  MemberRole,
  MemberSummary,
  MemberUpdateInput,
} from "@/contracts/member";

export class MembersApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(message: string, status: number, code: string) {
    super(message);
    this.name = "MembersApiError";
    this.status = status;
    this.code = code;
  }
}

async function parseError(response: Response): Promise<MembersApiError> {
  try {
    const json: unknown = await response.json();
    const parsed = ApiErrorResponseSchema.safeParse(json);
    if (parsed.success) {
      return new MembersApiError(
        parsed.data.error.message,
        response.status,
        parsed.data.error.code,
      );
    }
  } catch {
    // Fallback below if body is not valid JSON
  }
  return new MembersApiError(
    "Máy chủ đang gặp sự cố. Vui lòng thử lại.",
    response.status,
    "HTTP_ERROR",
  );
}

export async function fetchMembers(
  role?: MemberRole | "ALL",
  signal?: AbortSignal,
): Promise<MemberSummary[]> {
  const query = role && role !== "ALL" ? `?role=${encodeURIComponent(role)}` : "";
  const response = await fetch(`/api/members${query}`, {
    method: "GET",
    headers: { Accept: "application/json" },
    cache: "no-store",
    signal,
  });

  if (!response.ok) {
    throw await parseError(response);
  }

  const json: unknown = await response.json();
  const parsed = MemberListResponseSchema.parse(json);
  return parsed.data;
}

export async function fetchMemberById(
  id: string,
  signal?: AbortSignal,
): Promise<MemberDetail> {
  const response = await fetch(`/api/members/${encodeURIComponent(id)}`, {
    method: "GET",
    headers: { Accept: "application/json" },
    cache: "no-store",
    signal,
  });

  if (!response.ok) {
    throw await parseError(response);
  }

  const json: unknown = await response.json();
  const parsed = MemberDetailResponseSchema.parse(json);
  return parsed.data;
}

export async function updateMemberProfile(
  id: string,
  input: MemberUpdateInput,
): Promise<MemberDetail> {
  const response = await fetch(`/api/members/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw await parseError(response);
  }

  const json: unknown = await response.json();
  return MemberDetailResponseSchema.parse(json).data;
}
