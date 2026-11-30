import { MemberRole } from "@/contracts/member";

export interface RoleVisualMeta {
  badgeClass: string;
  accentBarClass: string;
  dotClass: string;
  shortLabel: string;
}

export const ROLE_META: Record<MemberRole, RoleVisualMeta> = {
  PM: {
    badgeClass: "bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-600/20",
    accentBarClass: "from-indigo-600 to-indigo-400",
    dotClass: "bg-indigo-600",
    shortLabel: "Product / Project Manager",
  },
  BA: {
    badgeClass: "bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-600/20",
    accentBarClass: "from-amber-500 to-orange-400",
    dotClass: "bg-amber-500",
    shortLabel: "Business Analyst",
  },
  FE: {
    badgeClass: "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20",
    accentBarClass: "from-emerald-600 to-teal-400",
    dotClass: "bg-emerald-600",
    shortLabel: "Frontend Developer",
  },
  BE: {
    badgeClass: "bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-600/20",
    accentBarClass: "from-sky-600 to-cyan-400",
    dotClass: "bg-sky-600",
    shortLabel: "Backend Developer",
  },
};
