import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { TeamProject, TeamProjectSeedFileSchema } from "../contracts/project.js";

const BE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

export interface TeamProjectRepository {
  listProjects(): Promise<TeamProject[]>;
}

export class FileSeedProjectRepository implements TeamProjectRepository {
  private readonly seedFilePath: string;

  constructor(seedFilePath?: string) {
    this.seedFilePath =
      seedFilePath ??
      process.env.PROJECTS_SEED_PATH ??
      path.join(BE_ROOT, "data", "projects.seed.json");
  }

  async listProjects(): Promise<TeamProject[]> {
    const raw = await fs.readFile(this.seedFilePath, "utf-8");
    const parsedJson: unknown = JSON.parse(raw);
    return TeamProjectSeedFileSchema.parse(parsedJson);
  }
}

export function createProjectRepository(
  seedFilePath?: string,
): TeamProjectRepository {
  return new FileSeedProjectRepository(seedFilePath);
}
