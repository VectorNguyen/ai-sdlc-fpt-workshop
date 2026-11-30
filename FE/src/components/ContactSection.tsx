"use client";

import { FormEvent, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Mail,
  MessageSquare,
  Send,
} from "lucide-react";
import {
  CONTACT_RECIPIENTS,
  ContactRecipient,
} from "@/contracts/contact";
import { submitContactMessage } from "@/lib/contact-client";

const RECIPIENT_LABELS: Record<ContactRecipient, string> = {
  TEAM: "Toàn bộ Team (Điều phối chung)",
  PM: "PM — Product / Project Manager",
  BA: "BA — Business Analyst",
  FE: "FE — Frontend Developer",
  BE: "BE — Backend Developer",
};

export function ContactSection() {
  const [senderName, setSenderName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [recipientRole, setRecipientRole] = useState<ContactRecipient>("TEAM");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const saved = await submitContactMessage({
        senderName,
        senderEmail,
        recipientRole,
        subject,
        message,
      });
      setSubmittedId(saved.id);
      setSenderName("");
      setSenderEmail("");
      setRecipientRole("TEAM");
      setSubject("");
      setMessage("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Không thể gửi tin nhắn lúc này. Vui lòng thử lại.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="contact"
      className="border-t border-slate-200 bg-slate-50 py-14 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600">
              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
              Liên hệ hợp tác
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Gửi tin nhắn trực tiếp cho Vector Core Team
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Cho chúng tôi biết ngắn gọn về dự án, vị trí hợp tác hoặc yêu cầu tư vấn của bạn.
              Tin nhắn được chuyển trực tiếp tới người phụ trách phù hợp trong đội ngũ.
            </p>

            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Kênh email trực tiếp
              </p>
              <a
                href="mailto:thangnguyengia.se@gmail.com"
                className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-indigo-700 hover:text-indigo-900"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                thangnguyengia.se@gmail.com
              </a>
              <p className="mt-2 text-xs text-slate-500">
                Phản hồi trung bình trong vòng 1 ngày làm việc.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              {submittedId ? (
                <div
                  role="status"
                  className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center"
                >
                  <CheckCircle2
                    className="mx-auto h-10 w-10 text-emerald-600"
                    aria-hidden="true"
                  />
                  <h3 className="mt-3 text-lg font-bold text-emerald-950">
                    Đã gửi tin nhắn thành công!
                  </h3>
                  <p className="mt-1.5 text-sm text-emerald-800">
                    Cảm ơn bạn đã liên hệ. Mã tiếp nhận của bạn là{" "}
                    <span className="font-mono font-bold">{submittedId}</span>. Đội ngũ sẽ phản
                    hồi sớm nhất qua email.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmittedId(null)}
                    className="mt-5 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
                  >
                    Gửi tin nhắn khác
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  {error && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                      <span>{error}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        Họ và tên *
                      </label>
                      <input
                        id="contact-name"
                        name="senderName"
                        type="text"
                        required
                        value={senderName}
                        onChange={(e) => setSenderName(e.target.value)}
                        placeholder="Nguyễn Văn A"
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        Email liên hệ *
                      </label>
                      <input
                        id="contact-email"
                        name="senderEmail"
                        type="email"
                        required
                        value={senderEmail}
                        onChange={(e) => setSenderEmail(e.target.value)}
                        placeholder="partner@company.com"
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-recipient"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        Gửi tới
                      </label>
                      <select
                        id="contact-recipient"
                        name="recipientRole"
                        value={recipientRole}
                        onChange={(e) =>
                          setRecipientRole(e.target.value as ContactRecipient)
                        }
                        className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                      >
                        {CONTACT_RECIPIENTS.map((role) => (
                          <option key={role} value={role}>
                            {RECIPIENT_LABELS[role]}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-subject"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        Tiêu đề *
                      </label>
                      <input
                        id="contact-subject"
                        name="subject"
                        type="text"
                        required
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="Đề xuất hợp tác dự án Web"
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Nội dung tin nhắn *
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Chia sẻ ngắn gọn mục tiêu, thời gian dự kiến và yêu cầu của bạn..."
                      className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    {submitting ? "Đang gửi..." : "Gửi tin nhắn"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
