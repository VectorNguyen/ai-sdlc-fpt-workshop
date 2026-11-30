"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { MemberSummary } from "@/contracts/member";
import { fetchMembers } from "@/lib/members-client";
import { MemberCard } from "@/components/MemberCard";
import { MemberCardSkeleton } from "@/components/MemberCardSkeleton";
import { MemberDetailModal } from "@/components/MemberDetailModal";
import { RoleFilter, RoleFilterValue } from "@/components/RoleFilter";

export function TeamShowcase() {
  const [activeRole, setActiveRole] = useState<RoleFilterValue>("ALL");
  const [members, setMembers] = useState<MemberSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);

  const loadMembers = useCallback(
    async (role: RoleFilterValue, signal?: AbortSignal) => {
      setLoading(true);
      setError(null);
      try {
        const list = await fetchMembers(role, signal);
        setMembers(list);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setMembers([]);
        setError(
          err instanceof Error
            ? err.message
            : "Không thể kết nối tới máy chủ để tải danh sách thành viên.",
        );
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadMembers(activeRole, controller.signal);
    return () => controller.abort();
  }, [activeRole, loadMembers]);

  return (
    <section id="team-members" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
            Đội ngũ nòng cốt
          </p>
          <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Gặp gỡ 4 thành viên của chúng tôi
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
            Chọn vai trò bạn quan tâm hoặc nhấn vào từng thẻ để xem kinh nghiệm, dự án tiêu biểu
            và thông tin liên hệ trực tiếp.
          </p>
        </div>

        <RoleFilter
          activeRole={activeRole}
          onChange={(role) => setActiveRole(role)}
          disabled={loading}
        />
      </div>

      <div className="mt-10">
        {loading && (
          <MemberCardSkeleton count={activeRole === "ALL" ? 4 : 1} />
        )}

        {!loading && error && (
          <div
            role="alert"
            className="mx-auto max-w-lg rounded-2xl border border-rose-200 bg-rose-50/90 p-8 text-center shadow-sm"
          >
            <AlertCircle className="mx-auto h-10 w-10 text-rose-600" aria-hidden="true" />
            <h3 className="mt-3 text-base font-bold text-rose-950">
              Không thể tải danh sách thành viên
            </h3>
            <p className="mt-1.5 text-sm text-rose-800">{error}</p>
            <button
              type="button"
              onClick={() => void loadMembers(activeRole)}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 focus-visible:ring-offset-2"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Thử lại
            </button>
          </div>
        )}

        {!loading && !error && members.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <p className="text-sm font-medium text-slate-600">
              Hiện chưa có thành viên nào cho vai trò đã chọn.
            </p>
          </div>
        )}

        {!loading && !error && members.length > 0 && (
          <div
            className={`grid grid-cols-1 gap-6 ${
              members.length === 1
                ? "sm:grid-cols-1 md:max-w-md"
                : "sm:grid-cols-2 lg:grid-cols-4"
            }`}
          >
            {members.map((member) => (
              <MemberCard
                key={member.id}
                member={member}
                onSelect={(id) => setSelectedMemberId(id)}
              />
            ))}
          </div>
        )}
      </div>

      <MemberDetailModal
        memberId={selectedMemberId}
        onClose={() => setSelectedMemberId(null)}
      />
    </section>
  );
}
