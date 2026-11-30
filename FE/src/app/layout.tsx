import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Vector Core Team — Hồ sơ Đội ngũ PM, BA, FE, BE",
  description:
    "Website giới thiệu thông tin tổng quan đội ngũ và hồ sơ năng lực chi tiết 4 thành viên chủ chốt (PM, BA, FE, BE) sẵn sàng hợp tác phát triển sản phẩm số.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body className="min-h-screen font-sans">{children}</body>
    </html>
  );
}
