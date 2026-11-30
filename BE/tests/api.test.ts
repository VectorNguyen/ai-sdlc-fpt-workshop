import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import fs from "node:fs/promises";
import type { AddressInfo } from "node:net";
import os from "node:os";
import path from "node:path";
import { createBeServer } from "../src/app.js";
import {
  ContactCreateResponseSchema,
  ContactListResponseSchema,
} from "../src/contracts/contact.js";
import {
  ApiErrorResponseSchema,
  MEMBER_ROLES,
  MemberDetailResponseSchema,
  MemberListResponseSchema,
} from "../src/contracts/member.js";
import { TeamProjectListResponseSchema } from "../src/contracts/project.js";
import { FileSeedMemberRepository } from "../src/repositories/members-repository.js";

describe("BE Standalone API & Repository Test Suite (S1, S2, #10, #11, #12)", () => {
  const server = createBeServer();
  let baseUrl = "";

  const origMembersPath = process.env.MEMBERS_SEED_PATH;
  const origContactPath = process.env.CONTACT_MESSAGES_PATH;
  let tmpDir: string | null = null;

  beforeAll(async () => {
    await new Promise<void>((resolve) => {
      server.listen(0, "127.0.0.1", () => resolve());
    });
    const addr = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  afterEach(async () => {
    if (origMembersPath === undefined) {
      delete process.env.MEMBERS_SEED_PATH;
    } else {
      process.env.MEMBERS_SEED_PATH = origMembersPath;
    }
    if (origContactPath === undefined) {
      delete process.env.CONTACT_MESSAGES_PATH;
    } else {
      process.env.CONTACT_MESSAGES_PATH = origContactPath;
    }
    if (tmpDir) {
      await fs.rm(tmpDir, { recursive: true, force: true });
      tmpDir = null;
    }
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it("GET /api/health returns 200 ok", async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    expect(res.status).toBe(200);
    const body = (await res.json()) as { status: string };
    expect(body.status).toBe("ok");
  });

  it("S1: default seed loads exactly 4 members (PM, BA, FE, BE) and reflects updated seed dynamically", async () => {
    const repo = new FileSeedMemberRepository();
    const list = await repo.listMembers();
    expect(list).toHaveLength(4);
    expect(list.map((m) => m.role).sort()).toEqual([...MEMBER_ROLES].sort());

    tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "be-seed-"));
    const tmpSeed = path.join(tmpDir, "members.seed.json");
    const raw = await fs.readFile(path.resolve(process.cwd(), "data", "members.seed.json"), "utf-8");
    const arr = JSON.parse(raw) as Array<{ name: string }>;
    arr[0]!.name = "Seed Reloaded PM";
    await fs.writeFile(tmpSeed, JSON.stringify(arr), "utf-8");

    const updatedRepo = new FileSeedMemberRepository(tmpSeed);
    const pm = await updatedRepo.listMembers("PM");
    expect(pm[0]?.name).toBe("Seed Reloaded PM");
  });

  it("S2: GET /api/members, ?role=FE, ?role=INVALID (400), /api/members/:id (200 & 404)", async () => {
    const allRes = await fetch(`${baseUrl}/api/members`);
    expect(allRes.status).toBe(200);
    expect(MemberListResponseSchema.parse(await allRes.json()).data).toHaveLength(4);

    const feRes = await fetch(`${baseUrl}/api/members?role=FE`);
    expect(feRes.status).toBe(200);
    const feList = MemberListResponseSchema.parse(await feRes.json()).data;
    expect(feList).toHaveLength(1);
    expect(feList[0]?.role).toBe("FE");

    const badRoleRes = await fetch(`${baseUrl}/api/members?role=CTO`);
    expect(badRoleRes.status).toBe(400);
    expect(ApiErrorResponseSchema.parse(await badRoleRes.json()).error.code).toBe("INVALID_ROLE");

    const detailRes = await fetch(`${baseUrl}/api/members/be-01`);
    expect(detailRes.status).toBe(200);
    const detail = MemberDetailResponseSchema.parse(await detailRes.json()).data;
    expect(detail.id).toBe("be-01");
    expect(detail.highlightProjects.length).toBeGreaterThan(0);

    const notFoundRes = await fetch(`${baseUrl}/api/members/missing-99`);
    expect(notFoundRes.status).toBe(404);
    expect(ApiErrorResponseSchema.parse(await notFoundRes.json()).error.code).toBe("MEMBER_NOT_FOUND");
  });

  it("#11: GET /api/projects returns typed team projects including tp-01", async () => {
    const res = await fetch(`${baseUrl}/api/projects`);
    expect(res.status).toBe(200);
    const projects = TeamProjectListResponseSchema.parse(await res.json()).data;
    expect(projects.length).toBeGreaterThanOrEqual(1);
    expect(projects[0]?.id).toBe("tp-01");
  });

  it("#10 + #12: contact form POST (201/400), admin login (401/200), GET /api/contact (401/200), PUT /api/members/:id (401/200)", async () => {
    tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "be-p2-"));
    const tmpSeed = path.join(tmpDir, "members.seed.json");
    const tmpContact = path.join(tmpDir, "contact.json");
    await fs.copyFile(path.resolve(process.cwd(), "data", "members.seed.json"), tmpSeed);
    process.env.MEMBERS_SEED_PATH = tmpSeed;
    process.env.CONTACT_MESSAGES_PATH = tmpContact;

    // Invalid contact -> 400
    const badContact = await fetch(`${baseUrl}/api/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ senderName: "A", senderEmail: "bad", subject: "Hi", message: "short" }),
    });
    expect(badContact.status).toBe(400);

    // Valid contact -> 201
    const okContact = await fetch(`${baseUrl}/api/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        senderName: "Đối Tác Demo",
        senderEmail: "partner@example.com",
        recipientRole: "PM",
        subject: "Hợp tác dự án",
        message: "Chúng tôi muốn trao đổi kế hoạch xây dựng sản phẩm MVP.",
      }),
    });
    expect(okContact.status).toBe(201);
    ContactCreateResponseSchema.parse(await okContact.json());

    // Unauthenticated admin endpoints -> 401
    expect((await fetch(`${baseUrl}/api/contact`)).status).toBe(401);
    expect(
      (
        await fetch(`${baseUrl}/api/members/pm-01`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({}),
        })
      ).status,
    ).toBe(401);

    // Wrong admin password -> 401
    const badLogin = await fetch(`${baseUrl}/api/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: "wrong" }),
    });
    expect(badLogin.status).toBe(401);

    // Valid admin login -> 200 + Set-Cookie
    const okLogin = await fetch(`${baseUrl}/api/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: "TeamAdmin2026!" }),
    });
    expect(okLogin.status).toBe(200);
    const cookie = (okLogin.headers.get("set-cookie") ?? "").split(";")[0]!;

    // Admin GET /api/contact -> 200 with saved message
    const listContact = await fetch(`${baseUrl}/api/contact`, {
      headers: { Cookie: cookie },
    });
    expect(listContact.status).toBe(200);
    expect(ContactListResponseSchema.parse(await listContact.json()).data).toHaveLength(1);

    // Admin PUT /api/members/pm-01 -> 200 persisted
    const updateRes = await fetch(`${baseUrl}/api/members/pm-01`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify({
        name: "Nguyễn Minh Quân (Admin Updated)",
        roleTitle: "Principal PM",
        bio: "Điều phối lộ trình sản phẩm và giao hàng MVP đúng tiến độ.",
        skills: ["Product Strategy", "Agile", "OKRs"],
        experience: "7 năm kinh nghiệm quản lý sản phẩm SaaS và điều phối team.",
        yearsOfExperience: 7,
        links: {
          email: "thangnguyengia.se@gmail.com",
          linkedin: "https://www.linkedin.com/in/example-pm-team",
          github: "https://github.com/example-pm-team",
        },
      }),
    });
    expect(updateRes.status).toBe(200);
    const updated = MemberDetailResponseSchema.parse(await updateRes.json()).data;
    expect(updated.name).toBe("Nguyễn Minh Quân (Admin Updated)");
  });
});
