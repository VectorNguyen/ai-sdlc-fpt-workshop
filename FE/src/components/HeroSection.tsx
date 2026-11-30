import { ArrowDown, Mail, Sparkles } from "lucide-react";

const PILLARS = [
  { role: "PM", title: "Định hướng & Giao hàng", desc: "Chốt phạm vi MVP, quản trị rủi ro và tiến độ." },
  { role: "BA", title: "Nghiệp vụ & Đặc tả", desc: "Chuẩn hóa SRS, luồng nghiệp vụ và tiêu chí AC." },
  { role: "FE", title: "Trải nghiệm & Giao diện", desc: "UI gọn gàng, responsive và tối ưu hiệu năng." },
  { role: "BE", title: "Kiến trúc & API", desc: "Dữ liệu typed an toàn, ổn định và dễ mở rộng." },
] as const;

export function HeroSection() {
  return (
    <section
      id="hero"
      className="relative overflow-hidden border-b border-slate-200 bg-white"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-24 h-72 bg-gradient-to-b from-indigo-50/90 via-sky-50/40 to-transparent"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50/80 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-700">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Đội ngũ sản phẩm tinh gọn · PM · BA · FE · BE
          </div>

          <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl sm:leading-tight">
            Vector Core Team — Biến ý tưởng thành sản phẩm web chuẩn chỉnh, nhanh và bền vững.
          </h1>

          <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">
            Chúng tôi là đội ngũ 4 chuyên gia phối hợp khép kín từ phân tích bài toán nghiệp vụ,
            quản lý phạm vi MVP đến thiết kế giao diện và kiến trúc Backend API. Xem nhanh năng lực
            từng thành viên và kết nối trực tiếp để bắt đầu hợp tác.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href="#team-members"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
            >
              Xem hồ sơ đội ngũ
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="#contact"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              Liên hệ hợp tác
            </a>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((item) => (
            <div
              key={item.role}
              className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-4"
            >
              <span className="inline-block rounded-md bg-white px-2 py-0.5 text-xs font-bold text-slate-800 ring-1 ring-slate-200">
                {item.role}
              </span>
              <h2 className="mt-2.5 text-sm font-semibold text-slate-900">
                {item.title}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
