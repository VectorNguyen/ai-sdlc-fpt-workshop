"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Briefcase,
  ExternalLink,
  FolderGit2,
  Github,
  Linkedin,
  Mail,
  RefreshCw,
  X,
} from "lucide-react";
import { MemberDetail } from "@/contracts/member";
import { fetchMemberById } from "@/lib/members-client";
import { ROLE_META } from "@/lib/role-styles";

interface MemberDetailModalProps {
  memberId: string | null;
  onClose: () => void;
}

export function MemberDetailModal({ memberId, onClose }: MemberDetailModalProps) {
  const [detail, setDetail] = useState<MemberDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDetail = useCallback(async (id: string, signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchMemberById(id, signal);
      setDetail(data);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      setDetail(null);
      setError(
        err instanceof Error
          ? err.message
          : "Không thể tải hồ sơ chi tiết thành viên. Vui lòng thử lại.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!memberId) {
      setDetail(null);
      setError(null);
      return;
    }
    const controller = new AbortController();
    void loadDetail(memberId, controller.signal);
    return () => controller.abort();
  }, [memberId, loadDetail]);

  useEffect(() => {
    if (!memberId) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [memberId, onClose]);

  if (!memberId) {
    return null;
  }

  const meta = detail ? ROLE_META[detail.role] : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="member-modal-title"
        onClick={(event) => event.stopPropagation()}
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white/95 px-6 py-4 backdrop-blur">
          <h2 id="member-modal-title" className="text-base font-bold text-slate-900">
            {detail ? `Hồ sơ chi tiết — ${detail.name}` : "Hồ sơ chi tiết thành viên"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hồ sơ chi tiết"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6">
          {loading && (
            <div role="status" aria-label="Đang tải hồ sơ chi tiết" className="animate-pulse space-y-5">
              <div className="flex items-center gap-4">
                <div className="h-20 w-20 rounded-2xl bg-slate-200" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-16 rounded-full bg-slate-200" />
                  <div className="h-6 w-48 rounded bg-slate-200" />
                  <div className="h-4 w-36 rounded bg-slate-100" />
                </div>
              </div>
              <div className="space-y-2">
                <div className="h-4 w-full rounded bg-slate-100" />
                <div className="h-4 w-5/6 rounded bg-slate-100" />
              </div>
              <div className="h-24 w-full rounded-2xl bg-slate-100" />
            </div>
          )}

          {!loading && error && (
            <div
              role="alert"
              className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center"
            >
              <AlertCircle className="mx-auto h-8 w-8 text-rose-600" aria-hidden="true" />
              <p className="mt-3 text-sm font-semibold text-rose-900">
                Không thể tải thông tin thành viên
              </p>
              <p className="mt-1 text-sm text-rose-700">{error}</p>
              <button
                type="button"
                onClick={() => void loadDetail(memberId)}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-rose-700"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Thử lại
              </button>
            </div>
          )}

          {!loading && !error && detail && meta && (
            <div className="space-y-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <img
                  src={detail.avatarUrl}
                  alt={`Ảnh đại diện ${detail.name}`}
                  width={80}
                  height={80}
                  className="h-20 w-20 shrink-0 rounded-2xl border border-slate-200 object-cover shadow-sm"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-xs font-bold ${meta.badgeClass}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
                      {detail.role}
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      {detail.yearsOfExperience} năm kinh nghiệm
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-xl font-bold text-slate-900">{detail.name}</h3>
                  <p className="text-sm font-medium text-slate-600">{detail.roleTitle}</p>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-slate-700">{detail.bio}</p>

              <section aria-labelledby="member-skills-heading">
                <h4
                  id="member-skills-heading"
                  className="text-xs font-bold uppercase tracking-wider text-slate-500"
                >
                  Kỹ năng chuyên môn
                </h4>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {detail.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-800"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </section>

              <section aria-labelledby="member-exp-heading">
                <h4
                  id="member-exp-heading"
                  className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500"
                >
                  <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                  Kinh nghiệm làm việc
                </h4>
                <p className="mt-2 rounded-2xl border border-slate-200/80 bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
                  {detail.experience}
                </p>
              </section>

              <section aria-labelledby="member-projects-heading">
                <h4
                  id="member-projects-heading"
                  className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500"
                >
                  <FolderGit2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Dự án tiêu biểu
                </h4>
                <div className="mt-2.5 space-y-3">
                  {detail.highlightProjects.map((project) => (
                    <div
                      key={project.name}
                      className="rounded-2xl border border-slate-200 p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-bold text-slate-900">{project.name}</p>
                          <p className="text-xs font-medium text-slate-500">{project.role}</p>
                        </div>
                        {project.url && (
                          <a
                            href={project.url}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                          >
                            Xem dự án
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {project.summary}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              <section
                aria-labelledby="member-contact-heading"
                className="border-t border-slate-100 pt-5"
              >
                <h4
                  id="member-contact-heading"
                  className="text-xs font-bold uppercase tracking-wider text-slate-500"
                >
                  Liên hệ trực tiếp
                </h4>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  <a
                    href={`mailto:${detail.links.email}`}
                    className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    Email ({detail.links.email})
                  </a>

                  {detail.links.linkedin && (
                    <a
                      href={detail.links.linkedin}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:border-slate-300 hover:bg-slate-50"
                    >
                      <Linkedin className="h-4 w-4 text-sky-700" aria-hidden="true" />
                      LinkedIn
                    </a>
                  )}

                  {detail.links.github && (
                    <a
                      href={detail.links.github}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:border-slate-300 hover:bg-slate-50"
                    >
                      <Github className="h-4 w-4" aria-hidden="true" />
                      GitHub
                    </a>
                  )}
                </div>
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
