import Link from "next/link";
import { Shield, Users } from "lucide-react";

export function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <a
          href="#hero"
          className="inline-flex items-center gap-2.5 font-semibold tracking-tight text-slate-900"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm">
            <Users className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-base sm:text-lg">Vector Core Team</span>
        </a>

        <nav aria-label="Điều hướng chính" className="flex items-center gap-3 sm:gap-5">
          <a
            href="#hero"
            className="hidden text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 sm:inline"
          >
            Tổng quan
          </a>
          <a
            href="#team-members"
            className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
          >
            Thành viên
          </a>
          <a
            href="#team-projects"
            className="hidden text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 md:inline"
          >
            Dự án
          </a>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
          >
            <Shield className="h-3.5 w-3.5" aria-hidden="true" />
            Quản trị
          </Link>
          <a
            href="#contact"
            className="rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-700"
          >
            Liên hệ
          </a>
        </nav>
      </div>
    </header>
  );
}
