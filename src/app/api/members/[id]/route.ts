import { NextRequest, NextResponse } from "next/server";
import { ApiErrorResponse, MemberDetailResponse } from "@/contracts/member";
import { createMemberRepository } from "@/server/members-repository";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(
  _request: NextRequest,
  context: RouteContext,
): Promise<NextResponse<MemberDetailResponse | ApiErrorResponse>> {
  const { id } = await context.params;
  const trimmedId = id.trim();

  if (!trimmedId) {
    return NextResponse.json(
      {
        error: {
          code: "INVALID_ID",
          message: "Mã thành viên không hợp lệ.",
        },
      },
      { status: 400 },
    );
  }

  try {
    const repo = createMemberRepository();
    const member = await repo.getMemberById(trimmedId);
    if (!member) {
      return NextResponse.json(
        {
          error: {
            code: "MEMBER_NOT_FOUND",
            message: `Không tìm thấy thành viên với mã '${trimmedId}'.`,
          },
        },
        { status: 404 },
      );
    }

    return NextResponse.json({ data: member }, { status: 200 });
  } catch (err) {
    console.error(`Failed to load member '${trimmedId}':`, err);
    return NextResponse.json(
      {
        error: {
          code: "INTERNAL_ERROR",
          message: "Không thể tải hồ sơ thành viên. Vui lòng thử lại sau.",
        },
      },
      { status: 500 },
    );
  }
}
