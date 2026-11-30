"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Inbox,
  Lock,
  LogOut,
  Save,
  ShieldCheck,
  Users,
} from "lucide-react";
import { ContactMessage } from "@/contracts/contact";
import { MemberDetail, MemberSummary } from "@/contracts/member";
import { fetchContactMessages } from "@/lib/contact-client";
import {
  fetchMemberById,
  fetchMembers,
  updateMemberProfile,
} from "@/lib/members-client";
import { ROLE_META } from "@/lib/role-styles";

type AdminTab = "members" | "messages";

export function AdminDashboard() {
  const [checkingSession, setCheckingSession] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<AdminTab>("members");
  const [members, setMembers] = useState<MemberSummary[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [memberDetail, setMemberDetail] = useState<MemberDetail | null>(null);
  const [messages, setMessages] = useState<ContactMessage[]>([]);

  // Form state for selected member
  const [name, setName] = useState("");
  const [roleTitle, setRoleTitle] = useState("");
  const [yearsOfExperience, setYearsOfExperience] = useState(1);
  const [bio, setBio] = useState("");
  const [skillsText, setSkillsText] = useState("");
  const [experience, setExperience] = useState("");
  const [email, setEmail] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [github, setGithub] = useState("");

  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const populateForm = useCallback((detail: MemberDetail) => {
    setMemberDetail(detail);
    setName(detail.name);
    setRoleTitle(detail.roleTitle);
    setYearsOfExperience(detail.yearsOfExperience);
    setBio(detail.bio);
    setSkillsText(detail.skills.join(", "));
    setExperience(detail.experience);
    setEmail(detail.links.email);
    setLinkedin(detail.links.linkedin ?? "");
    setGithub(detail.links.github ?? "");
  }, []);

  const loadWorkspaceData = useCallback(async () => {
    const [memberList, contactList] = await Promise.all([
      fetchMembers("ALL"),
      fetchContactMessages(),
    ]);
    setMembers(memberList);
    setMessages(contactList);

    const firstId = memberList[0]?.id ?? null;
    if (firstId) {
      setSelectedId(firstId);
      const detail = await fetchMemberById(firstId);
      populateForm(detail);
    }
  }, [populateForm]);

  useEffect(() => {
    async function check() {
      try {
        const res = await fetch("/api/admin/session", { cache: "no-store" });
        const json = (await res.json()) as { authenticated?: boolean };
        if (json.authenticated) {
          setAuthenticated(true);
          await loadWorkspaceData();
        }
      } finally {
        setCheckingSession(false);
      }
    }
    void check();
  }, [loadWorkspaceData]);

  async function handleSelectMember(id: string) {
    setSelectedId(id);
    setSaveMessage(null);
    setSaveError(null);
    const detail = await fetchMemberById(id);
    populateForm(detail);
  }

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoggingIn(true);
    setLoginError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const errJson = (await res.json()) as { error?: { message?: string } };
        setLoginError(errJson.error?.message ?? "Đăng nhập thất bại.");
        return;
      }
      setAuthenticated(true);
      setPassword("");
      await loadWorkspaceData();
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false);
    setMembers([]);
    setMessages([]);
    setMemberDetail(null);
  }

  async function handleSaveMember(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedId) return;
    setSaving(true);
    setSaveMessage(null);
    setSaveError(null);

    const skills = skillsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      const updated = await updateMemberProfile(selectedId, {
        name,
        roleTitle,
        yearsOfExperience: Number(yearsOfExperience),
        bio,
        skills,
        experience,
        links: {
          email,
          linkedin: linkedin.trim() || undefined,
          github: github.trim() || undefined,
        },
      });
      populateForm(updated);
      const refreshedList = await fetchMembers("ALL");
      setMembers(refreshedList);
      setSaveMessage(`Đã lưu thay đổi cho hồ sơ ${updated.name} (${updated.role}).`);
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : "Không thể lưu hồ sơ thành viên.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (checkingSession) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center text-sm text-slate-600">
        Đang kiểm tra phiên quản trị...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="mx-auto max-w-md px-4 py-20">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Quay về trang chủ
        </Link>

        <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-white">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-slate-900">
            Đăng nhập Quản trị (Admin)
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Cập nhật hồ sơ 4 thành viên (PM, BA, FE, BE) và xem tin nhắn liên hệ từ khách truy cập.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            {loginError && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                <span>{loginError}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-slate-700"
              >
                Mật khẩu quản trị
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Nhập mật khẩu Admin"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
              />
              <p className="mt-1.5 text-xs text-slate-500">
                Mặc định môi trường local/demo: <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono">TeamAdmin2026!</code> (cấu hình qua biến <code className="font-mono">ADMIN_PASSWORD</code>).
              </p>
            </div>

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-60"
            >
              {loggingIn ? "Đang xác thực..." : "Đăng nhập"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Admin Portal — Vector Core Team
          </div>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Quản lý hồ sơ thành viên & Tin nhắn liên hệ
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Xem Website
          </Link>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Đăng xuất
          </button>
        </div>
      </div>

      <div className="mt-6 flex gap-2">
        <button
          type="button"
          onClick={() => setTab("members")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold ${
            tab === "members"
              ? "bg-slate-900 text-white"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <Users className="h-4 w-4" aria-hidden="true" />
          Hồ sơ thành viên ({members.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("messages")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold ${
            tab === "messages"
              ? "bg-slate-900 text-white"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <Inbox className="h-4 w-4" aria-hidden="true" />
          Tin nhắn liên hệ ({messages.length})
        </button>
      </div>

      {tab === "members" && (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <aside className="space-y-2.5 lg:col-span-4">
            {members.map((m) => {
              const active = m.id === selectedId;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => void handleSelectMember(m.id)}
                  className={`flex w-full items-center gap-3 rounded-2xl border p-4 text-left transition-all ${
                    active
                      ? "border-slate-900 bg-slate-900 text-white shadow-sm"
                      : "border-slate-200 bg-white text-slate-900 hover:border-slate-300"
                  }`}
                >
                  <img
                    src={m.avatarUrl}
                    alt={m.name}
                    width={44}
                    height={44}
                    className="h-11 w-11 rounded-xl"
                  />
                  <div className="min-w-0 flex-1">
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        active ? "bg-white/20 text-white" : ROLE_META[m.role].badgeClass
                      }`}
                    >
                      {m.role}
                    </span>
                    <p className="mt-1 truncate text-sm font-bold">{m.name}</p>
                    <p
                      className={`truncate text-xs ${
                        active ? "text-slate-300" : "text-slate-500"
                      }`}
                    >
                      {m.roleTitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </aside>

          <div className="lg:col-span-8">
            {memberDetail && (
              <form
                onSubmit={handleSaveMember}
                className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <h2 className="text-lg font-bold text-slate-900">
                    Chỉnh sửa hồ sơ: {memberDetail.role} ({memberDetail.id})
                  </h2>
                </div>

                {saveMessage && (
                  <div
                    role="status"
                    className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-900"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{saveMessage}</span>
                  </div>
                )}

                {saveError && (
                  <div
                    role="alert"
                    className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                    <span>{saveError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="edit-name" className="block text-xs font-semibold text-slate-700">
                      Họ và tên
                    </label>
                    <input
                      id="edit-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="edit-role-title" className="block text-xs font-semibold text-slate-700">
                      Chức danh hiển thị
                    </label>
                    <input
                      id="edit-role-title"
                      type="text"
                      required
                      value={roleTitle}
                      onChange={(e) => setRoleTitle(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="edit-email" className="block text-xs font-semibold text-slate-700">
                      Email liên hệ
                    </label>
                    <input
                      id="edit-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="edit-years" className="block text-xs font-semibold text-slate-700">
                      Số năm kinh nghiệm
                    </label>
                    <input
                      id="edit-years"
                      type="number"
                      min={0}
                      max={60}
                      required
                      value={yearsOfExperience}
                      onChange={(e) => setYearsOfExperience(Number(e.target.value))}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="edit-bio" className="block text-xs font-semibold text-slate-700">
                    Giới thiệu ngắn (Bio)
                  </label>
                  <textarea
                    id="edit-bio"
                    rows={2}
                    required
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="edit-skills" className="block text-xs font-semibold text-slate-700">
                    Kỹ năng nổi bật (ngăn cách bằng dấu phẩy)
                  </label>
                  <input
                    id="edit-skills"
                    type="text"
                    required
                    value={skillsText}
                    onChange={(e) => setSkillsText(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="edit-experience" className="block text-xs font-semibold text-slate-700">
                    Kinh nghiệm chi tiết
                  </label>
                  <textarea
                    id="edit-experience"
                    rows={3}
                    required
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="edit-linkedin" className="block text-xs font-semibold text-slate-700">
                      LinkedIn URL
                    </label>
                    <input
                      id="edit-linkedin"
                      type="url"
                      value={linkedin}
                      onChange={(e) => setLinkedin(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="edit-github" className="block text-xs font-semibold text-slate-700">
                      GitHub URL
                    </label>
                    <input
                      id="edit-github"
                      type="url"
                      value={github}
                      onChange={(e) => setGithub(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                >
                  <Save className="h-4 w-4" aria-hidden="true" />
                  {saving ? "Đang lưu..." : "Lưu thay đổi"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {tab === "messages" && (
        <div className="mt-6 space-y-3">
          {messages.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
              Chưa có tin nhắn liên hệ nào được gửi qua form trên website.
            </div>
          ) : (
            messages.map((msg) => (
              <article
                key={msg.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
                      Tới: {msg.recipientRole}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900">{msg.subject}</h3>
                  </div>
                  <span className="font-mono text-xs text-slate-400">
                    {msg.id} · {new Date(msg.createdAt).toLocaleString("vi-VN")}
                  </span>
                </div>
                <p className="mt-1 text-xs font-medium text-slate-600">
                  Từ: {msg.senderName} ({msg.senderEmail})
                </p>
                <p className="mt-2.5 rounded-xl bg-slate-50 p-3.5 text-sm text-slate-700">
                  {msg.message}
                </p>
              </article>
            ))
          )}
        </div>
      )}
    </div>
  );
}
