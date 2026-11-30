export function MemberCardSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-label="Đang tải danh sách thành viên"
      className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="animate-pulse overflow-hidden rounded-2xl border border-slate-200 bg-white p-6"
        >
          <div className="flex items-start gap-4">
            <div className="h-16 w-16 shrink-0 rounded-2xl bg-slate-200" />
            <div className="flex-1 space-y-2 pt-1">
              <div className="h-4 w-14 rounded-full bg-slate-200" />
              <div className="h-5 w-32 rounded bg-slate-200" />
              <div className="h-3.5 w-24 rounded bg-slate-100" />
            </div>
          </div>
          <div className="mt-5 space-y-2">
            <div className="h-3.5 w-full rounded bg-slate-100" />
            <div className="h-3.5 w-5/6 rounded bg-slate-100" />
            <div className="h-3.5 w-2/3 rounded bg-slate-100" />
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <div className="h-6 w-16 rounded-lg bg-slate-100" />
            <div className="h-6 w-20 rounded-lg bg-slate-100" />
            <div className="h-6 w-14 rounded-lg bg-slate-100" />
          </div>
          <div className="mt-6 h-10 w-full rounded-xl bg-slate-200" />
        </div>
      ))}
    </div>
  );
}
