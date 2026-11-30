import type { Metadata } from "next";
import { AdminDashboard } from "@/components/AdminDashboard";

export const metadata: Metadata = {
  title: "Quản trị — Vector Core Team",
  description: "Trang quản trị cập nhật hồ sơ thành viên và xem tin nhắn liên hệ.",
};

export default function AdminPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <AdminDashboard />
    </main>
  );
}
