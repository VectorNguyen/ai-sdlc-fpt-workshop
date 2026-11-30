import { describe, expect, it } from "vitest";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { MEMBER_ROLES } from "@/contracts/member";
import { FileSeedMemberRepository } from "@/server/members-repository";

describe("S1: FileSeedMemberRepository & seed data", () => {
  it("loads exactly 4 members covering PM, BA, FE, BE (1 per role)", async () => {
    const repo = new FileSeedMemberRepository();
    const members = await repo.listMembers();

    expect(members).toHaveLength(4);
    const roles = members.map((m) => m.role).sort();
    expect(roles).toEqual([...MEMBER_ROLES].sort());
  });

  it("filters members by role accurately", async () => {
    const repo = new FileSeedMemberRepository();
    for (const role of MEMBER_ROLES) {
      const filtered = await repo.listMembers(role);
      expect(filtered).toHaveLength(1);
      expect(filtered[0]?.role).toBe(role);
    }
  });

  it("returns full profile detail by id and null when not found", async () => {
    const repo = new FileSeedMemberRepository();
    const detail = await repo.getMemberById("fe-01");
    expect(detail).not.toBeNull();
    expect(detail?.role).toBe("FE");
    expect(detail?.highlightProjects.length).toBeGreaterThan(0);
    expect(detail?.links.email).toContain("@");

    const missing = await repo.getMemberById("does-not-exist");
    expect(missing).toBeNull();
  });

  it("reflects updated seed data without modifying frontend code", async () => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "team-seed-"));
    const tmpSeed = path.join(tmpDir, "members.seed.json");
    const defaultRaw = await fs.readFile(
      path.join(process.cwd(), "data", "members.seed.json"),
      "utf-8",
    );
    const modified = JSON.parse(defaultRaw) as Array<{ name: string }>;
    modified[0]!.name = "Updated PM Name";
    await fs.writeFile(tmpSeed, JSON.stringify(modified), "utf-8");

    try {
      const repo = new FileSeedMemberRepository(tmpSeed);
      const members = await repo.listMembers("PM");
      expect(members[0]?.name).toBe("Updated PM Name");
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true });
    }
  });
});
