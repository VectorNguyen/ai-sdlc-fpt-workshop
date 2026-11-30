"use client";

import { ArrowUpRight } from "lucide-react";
import { MemberSummary } from "@/contracts/member";
import { ROLE_META } from "@/lib/role-styles";

interface MemberCardProps {
  member: MemberSummary;
  onSelect: (memberId: string) => void;
}

export function MemberCard({ member, onSelect }: MemberCardProps) {
  const meta = ROLE_META[member.role];

  return (
    <article
      onClick={() => onSelect(member.id)}
      data-testid={`member-card-${member.role}`}
      className="group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
    >
      <div className={`h-1.5 w-full bg-gradient-to-r ${meta.accentBarClass}`} />

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start gap-4">
          <img
            src={member.avatarUrl}
            alt={`Ảnh đại diện ${member.name} (${member.role})`}
            width={64}
            height={64}
            loading="lazy"
            className="h-16 w-16 shrink-0 rounded-2xl border border-slate-100 object-cover shadow-sm"
          />
          <div className="min-w-0 flex-1">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold ${meta.badgeClass}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
              {member.role}
            </span>
            <h3 className="mt-1.5 truncate text-lg font-bold text-slate-900">
              {member.name}
            </h3>
            <p className="text-xs font-medium text-slate-500">{member.roleTitle}</p>
          </div>
        </div>

        <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-600">
          {member.bio}
        </p>

        <div className="mt-5 flex flex-wrap gap-1.5" aria-label="Kỹ năng nổi bật">
          {member.skills.map((skill) => (
            <span
              key={skill}
              className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
            >
              {skill}
            </span>
          ))}
        </div>

        <div className="mt-6 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onSelect(member.id);
            }}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors group-hover:border-slate-900 group-hover:bg-slate-900 group-hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
          >
            Xem chi tiết
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}
