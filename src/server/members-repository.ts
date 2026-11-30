import fs from "node:fs/promises";
import path from "node:path";
import {
  MemberDetail,
  MemberRole,
  MemberSeedFileSchema,
  MemberSummary,
  toMemberSummary,
} from "@/contracts/member";

export interface MemberRepository {
  listMembers(role?: MemberRole): Promise<MemberSummary[]>;
  getMemberById(id: string): Promise<MemberDetail | null>;
}

export class FileSeedMemberRepository implements MemberRepository {
  private readonly seedFilePath: string;

  constructor(seedFilePath?: string) {
    this.seedFilePath =
      seedFilePath ??
      process.env.MEMBERS_SEED_PATH ??
      path.join(process.cwd(), "data", "members.seed.json");
  }

  private async loadSeed(): Promise<MemberDetail[]> {
    const raw = await fs.readFile(this.seedFilePath, "utf-8");
    const parsedJson: unknown = JSON.parse(raw);
    return MemberSeedFileSchema.parse(parsedJson);
  }

  async listMembers(role?: MemberRole): Promise<MemberSummary[]> {
    const members = await this.loadSeed();
    const filtered = role
      ? members.filter((member) => member.role === role)
      : members;
    return filtered.map(toMemberSummary);
  }

  async getMemberById(id: string): Promise<MemberDetail | null> {
    const members = await this.loadSeed();
    return members.find((member) => member.id === id) ?? null;
  }
}

export function createMemberRepository(seedFilePath?: string): MemberRepository {
  return new FileSeedMemberRepository(seedFilePath);
}
