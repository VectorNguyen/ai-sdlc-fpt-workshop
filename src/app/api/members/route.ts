import { NextRequest, NextResponse } from "next/server";
import {
  ApiErrorResponse,
  MEMBER_ROLES,
  MemberListResponse,
  MemberRoleSchema,
} from "@/contracts/member";
import { createMemberRepository } from "@/server/members-repository";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
): Promise<NextResponse<MemberListResponse | ApiErrorResponse>> {
  const roleParam = request.nextUrl.searchParams.get("role");

  let parsedRole: ReturnType<typeof MemberRoleSchema.safeParse> | undefined;
  if (roleParam !== null && roleParam.trim() !== "") {
    parsedRole = MemberRoleSchema.safeParse(roleParam.toUpperCase());
    if (!parsedRole.success) {
      return NextResponse.json(
        {
          error: {
            code: "INVALID_ROLE",
            message: `Vai trò '${roleParam}' không hợp lệ. Chỉ chấp nhận: ${MEMBER_ROLES.join(", ")}.`,
          },
        },
        { status: 400 },
      );
    }
  }

  try {
    const repo = createMemberRepository();
    const members = await repo.listMembers(parsedRole?.data);
    return NextResponse.json({ data: members }, { status: 200 });
  } catch (err) {
    console.error("Failed to load members:", err);
    return NextResponse.json(
      {
        error: {
          code: "INTERNAL_ERROR",
          message: "Không thể tải danh sách thành viên. Vui lòng thử lại sau.",
        },
      },
      { status: 500 },
    );
  }
}
