import { Mail, ArrowUp } from "lucide-react";

export function Footer() {
  return (
    <footer
      id="contact"
      className="border-t border-slate-200 bg-white"
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 rounded-3xl bg-slate-900 p-8 text-white sm:flex-row sm:items-center sm:justify-between sm:p-10">
          <div className="max-w-xl">
            <h2 className="text-xl font-bold sm:text-2xl">
              Sẵn sàng hợp tác cùng Vector Core Team?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Bạn có thể mở hồ sơ từng thành viên ở trên để liên hệ trực tiếp đúng chuyên môn
              (PM, BA, FE, BE) hoặc gửi email chung cho điều phối viên dự án.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="mailto:pm.quan@team-example.dev"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-100"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              Gửi Email hợp tác
            </a>
            <a
              href="#hero"
              aria-label="Quay về đầu trang"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-200 transition-colors hover:bg-slate-800"
            >
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
              Đầu trang
            </a>
          </div>
        </div>

        <p className="mt-8 text-center text-xs text-slate-500">
          © 2026 Vector Core Team · Xây dựng theo quy trình open-sdlc-skills (Next.js, TypeScript, Tailwind CSS, Zod).
        </p>
      </div>
    </footer>
  );
}
