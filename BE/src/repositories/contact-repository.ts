import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import {
  ContactMessage,
  ContactMessageInput,
  ContactMessageSchema,
} from "../contracts/contact.js";

const BE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const ContactMessagesFileSchema = z.array(ContactMessageSchema);

export interface ContactRepository {
  listMessages(): Promise<ContactMessage[]>;
  saveMessage(input: ContactMessageInput): Promise<ContactMessage>;
}

export class FileContactRepository implements ContactRepository {
  private readonly filePath: string;

  constructor(filePath?: string) {
    this.filePath =
      filePath ??
      process.env.CONTACT_MESSAGES_PATH ??
      path.join(BE_ROOT, "data", "contact-messages.json");
  }

  private async readAll(): Promise<ContactMessage[]> {
    try {
      const raw = await fs.readFile(this.filePath, "utf-8");
      const parsed: unknown = JSON.parse(raw);
      return ContactMessagesFileSchema.parse(parsed);
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code === "ENOENT") {
        return [];
      }
      throw err;
    }
  }

  async listMessages(): Promise<ContactMessage[]> {
    const messages = await this.readAll();
    return [...messages].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async saveMessage(input: ContactMessageInput): Promise<ContactMessage> {
    const existing = await this.readAll();
    const record: ContactMessage = {
      ...input,
      id: `msg-${crypto.randomUUID().slice(0, 8)}`,
      createdAt: new Date().toISOString(),
    };
    const next = [record, ...existing];
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });
    await fs.writeFile(this.filePath, JSON.stringify(next, null, 2), "utf-8");
    return record;
  }
}

export function createContactRepository(filePath?: string): ContactRepository {
  return new FileContactRepository(filePath);
}
