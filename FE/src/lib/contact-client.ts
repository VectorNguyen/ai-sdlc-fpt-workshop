import {
  ContactCreateResponseSchema,
  ContactListResponseSchema,
  ContactMessage,
  ContactMessageInput,
} from "@/contracts/contact";
import { ApiErrorResponseSchema } from "@/contracts/member";
import { MembersApiError } from "@/lib/members-client";

export async function submitContactMessage(
  input: ContactMessageInput,
): Promise<ContactMessage> {
  const response = await fetch("/api/contact", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    let message = "Không thể gửi tin nhắn. Vui lòng kiểm tra lại thông tin.";
    let code = "CONTACT_SUBMIT_ERROR";
    try {
      const parsed = ApiErrorResponseSchema.safeParse(await response.json());
      if (parsed.success) {
        message = parsed.data.error.message;
        code = parsed.data.error.code;
      }
    } catch {
      // ignore non-json error body
    }
    throw new MembersApiError(message, response.status, code);
  }

  const json: unknown = await response.json();
  return ContactCreateResponseSchema.parse(json).data;
}

export async function fetchContactMessages(): Promise<ContactMessage[]> {
  const response = await fetch("/api/contact", {
    method: "GET",
    headers: { Accept: "application/json" },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new MembersApiError(
      "Không thể tải danh sách tin nhắn liên hệ.",
      response.status,
      "CONTACT_LIST_ERROR",
    );
  }

  const json: unknown = await response.json();
  return ContactListResponseSchema.parse(json).data;
}
