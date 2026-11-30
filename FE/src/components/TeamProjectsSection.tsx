"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  ExternalLink,
  Layers,
  RefreshCw,
  TrendingUp,
} from "lucide-react";
import { TeamProject } from "@/contracts/project";
import { fetchTeamProjects } from "@/lib/projects-client";
import { ROLE_META } from "@/lib/role-styles";

export function TeamProjectsSection() {
  const [projects, setProjects] = useState<TeamProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProjects = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchTeamProjects(signal);
      setProjects(data);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      setError(
        err instanceof Error
          ? err.message
          : "Không thể tải danh sách dự án tiêu biểu.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadProjects(controller.signal);
    return () => controller.abort();
  }, [loadProjects]);

  return (
    <section
      id="team-projects"
      className="border-t border-slate-200 bg-white py-14 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600">
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            Dự án tiêu biểu của Team
          </p>
          <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Sản phẩm đã triển khai cùng nhau
          </h2>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Các dự án thực chiến thể hiện sự phối hợp khép kín giữa PM, BA, FE và BE từ đặc tả
            nghiệp vụ đến vận hành thực tế.
          </p>
        </div>

        <div className="mt-10">
          {loading && (
            <div
              role="status"
              aria-label="Đang tải dự án tiêu biểu"
              className="grid grid-cols-1 gap-6 md:grid-cols-3"
            >
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="animate-pulse rounded-2xl border border-slate-200 bg-slate-50 p-6"
                >
                  <div className="h-4 w-24 rounded bg-slate-200" />
                  <div className="mt-3 h-6 w-3/4 rounded bg-slate-200" />
                  <div className="mt-3 space-y-2">
                    <div className="h-3.5 w-full rounded bg-slate-200" />
                    <div className="h-3.5 w-5/6 rounded bg-slate-200" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {!loading && error && (
            <div
              role="alert"
              className="mx-auto max-w-lg rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center"
            >
              <AlertCircle className="mx-auto h-8 w-8 text-rose-600" aria-hidden="true" />
              <p className="mt-2 text-sm font-semibold text-rose-900">{error}</p>
              <button
                type="button"
                onClick={() => void loadProjects()}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Thử lại
              </button>
            </div>
          )}

          {!loading && !error && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {projects.map((project) => (
                <article
                  key={project.id}
                  data-testid={`team-project-${project.id}`}
                  className="flex h-full flex-col rounded-2xl border border-slate-200 bg-slate-50/60 p-6 transition-all hover:border-slate-300 hover:bg-white hover:shadow-md"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-600/20">
                      {project.category}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">
                      {project.year}
                    </span>
                  </div>

                  <h3 className="mt-3 text-lg font-bold text-slate-900">
                    {project.name}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    {project.tagline}
                  </p>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">
                    {project.summary}
                  </p>

                  <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50/80 px-3 py-2 text-xs font-semibold text-emerald-800">
                    <TrendingUp className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                    <span>{project.impactMetric}</span>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md bg-white px-2 py-0.5 text-xs font-medium text-slate-700 ring-1 ring-slate-200"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-200/80 pt-4">
                    <div className="flex flex-wrap gap-1" aria-label="Vai trò tham gia">
                      {project.involvedRoles.map((role) => (
                        <span
                          key={role}
                          className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${ROLE_META[role].badgeClass}`}
                        >
                          {role}
                        </span>
                      ))}
                    </div>

                    {project.url && (
                      <a
                        href={project.url}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-slate-900 hover:text-indigo-600"
                      >
                        Chi tiết
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
