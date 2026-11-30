"use client";

import { MEMBER_ROLES, MemberRole } from "@/contracts/member";

export type RoleFilterValue = "ALL" | MemberRole;

const FILTER_OPTIONS: ReadonlyArray<{ value: RoleFilterValue; label: string }> = [
  { value: "ALL", label: "All" },
  ...MEMBER_ROLES.map((role) => ({ value: role as RoleFilterValue, label: role })),
];

interface RoleFilterProps {
  activeRole: RoleFilterValue;
  onChange: (role: RoleFilterValue) => void;
  disabled?: boolean;
}

export function RoleFilter({ activeRole, onChange, disabled = false }: RoleFilterProps) {
  return (
    <div
      role="group"
      aria-label="Lọc thành viên theo vai trò"
      className="flex flex-wrap items-center gap-2"
    >
      {FILTER_OPTIONS.map((opt) => {
        const isActive = activeRole === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            disabled={disabled}
            aria-pressed={isActive}
            onClick={() => onChange(opt.value)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${
              isActive
                ? "bg-slate-900 text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-100"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
