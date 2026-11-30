import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  MemberDetail,
  MemberRole,
  MemberSeedFileSchema,
  MemberSummary,
  MemberUpdateInput,
  toMemberSummary,
} from "../contracts/member.js";

const BE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

export interface MemberRepository {
  listMembers(role?: MemberRole): Promise<MemberSummary[]>;
  getMemberById(id: string): Promise<MemberDetail | null>;
  updateMember(id: string, input: MemberUpdateInput): Promise<MemberDetail | null>;
}

export class FileSeedMemberRepository implements MemberRepository {
  private readonly seedFilePath: string;

  constructor(seedFilePath?: string) {
    this.seedFilePath =
      seedFilePath ??
      process.env.MEMBERS_SEED_PATH ??
      path.join(BE_ROOT, "data", "members.seed.json");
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

  async updateMember(
    id: string,
    input: MemberUpdateInput,
  ): Promise<MemberDetail | null> {
    const members = await this.loadSeed();
    const idx = members.findIndex((member) => member.id === id);
    if (idx === -1) {
      return null;
    }

    const current = members[idx]!;
    const updated: MemberDetail = {
      ...current,
      name: input.name,
      roleTitle: input.roleTitle,
      avatarUrl: input.avatarUrl ?? current.avatarUrl,
      bio: input.bio,
      skills: input.skills,
      experience: input.experience,
      yearsOfExperience: input.yearsOfExperience,
      links: input.links,
    };

    const nextMembers = [...members];
    nextMembers[idx] = updated;
    MemberSeedFileSchema.parse(nextMembers);
    await fs.writeFile(
      this.seedFilePath,
      JSON.stringify(nextMembers, null, 2),
      "utf-8",
    );
    return updated;
  }
}

export function createMemberRepository(seedFilePath?: string): MemberRepository {
  return new FileSeedMemberRepository(seedFilePath);
}
