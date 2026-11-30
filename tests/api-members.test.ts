import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import {
  ApiErrorResponseSchema,
  MemberDetailResponseSchema,
  MemberListResponseSchema,
} from "@/contracts/member";
import { GET as getMembers } from "@/app/api/members/route";
import { GET as getMemberById } from "@/app/api/members/[id]/route";

describe("S2: REST API /api/members & /api/members/:id contract tests", () => {
  it("GET /api/members returns 200 with 4 typed member summaries", async () => {
    const req = new NextRequest("http://localhost:3000/api/members");
    const res = await getMembers(req);

    expect(res.status).toBe(200);
    const body: unknown = await res.json();
    const parsed = MemberListResponseSchema.parse(body);
    expect(parsed.data).toHaveLength(4);
  });

  it("GET /api/members?role=FE returns only FE member", async () => {
    const req = new NextRequest("http://localhost:3000/api/members?role=FE");
    const res = await getMembers(req);

    expect(res.status).toBe(200);
    const parsed = MemberListResponseSchema.parse(await res.json());
    expect(parsed.data).toHaveLength(1);
    expect(parsed.data[0]?.role).toBe("FE");
  });

  it("GET /api/members?role=INVALID returns 400 with structured error JSON", async () => {
    const req = new NextRequest("http://localhost:3000/api/members?role=CTO");
    const res = await getMembers(req);

    expect(res.status).toBe(400);
    const parsed = ApiErrorResponseSchema.parse(await res.json());
    expect(parsed.error.code).toBe("INVALID_ROLE");
  });

  it("GET /api/members/:id returns 200 with full member profile", async () => {
    const req = new NextRequest("http://localhost:3000/api/members/be-01");
    const res = await getMemberById(req, { params: Promise.resolve({ id: "be-01" }) });

    expect(res.status).toBe(200);
    const parsed = MemberDetailResponseSchema.parse(await res.json());
    expect(parsed.data.id).toBe("be-01");
    expect(parsed.data.role).toBe("BE");
    expect(parsed.data.highlightProjects.length).toBeGreaterThan(0);
    expect(parsed.data.links.email).toBeTruthy();
  });

  it("GET /api/members/:id returns 404 when member does not exist", async () => {
    const req = new NextRequest("http://localhost:3000/api/members/missing-99");
    const res = await getMemberById(req, {
      params: Promise.resolve({ id: "missing-99" }),
    });

    expect(res.status).toBe(404);
    const parsed = ApiErrorResponseSchema.parse(await res.json());
    expect(parsed.error.code).toBe("MEMBER_NOT_FOUND");
  });
});
