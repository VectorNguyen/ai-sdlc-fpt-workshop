import { z } from "zod";

export const CONTACT_RECIPIENTS = ["TEAM", "PM", "BA", "FE", "BE"] as const;
export const ContactRecipientSchema = z.enum(CONTACT_RECIPIENTS);
export type ContactRecipient = z.infer<typeof ContactRecipientSchema>;

export const ContactMessageInputSchema = z.object({
  senderName: z.string().trim().min(2, "Vui lòng nhập họ tên tối thiểu 2 ký tự.").max(100),
  senderEmail: z.string().trim().email("Địa chỉ email không hợp lệ."),
  recipientRole: ContactRecipientSchema.default("TEAM"),
  subject: z.string().trim().min(3, "Vui lòng nhập tiêu đề tối thiểu 3 ký tự.").max(150),
  message: z.string().trim().min(10, "Nội dung tin nhắn cần tối thiểu 10 ký tự.").max(2000),
});
export type ContactMessageInput = z.infer<typeof ContactMessageInputSchema>;

export const ContactMessageSchema = ContactMessageInputSchema.extend({
  id: z.string().min(1),
  createdAt: z.string().datetime(),
});
export type ContactMessage = z.infer<typeof ContactMessageSchema>;

export const ContactCreateResponseSchema = z.object({
  data: ContactMessageSchema,
});

export const ContactListResponseSchema = z.object({
  data: z.array(ContactMessageSchema),
});
