# Vector Core Team — Website Giới Thiệu Đội Ngũ (PM, BA, FE, BE)

Ứng dụng web giới thiệu đội ngũ 4 thành viên chủ chốt (**PM, BA, FE, BE**), dự án tiêu biểu toàn team, form liên hệ trực tiếp và trang quản trị Admin — tổ chức theo kiến trúc **2 thư mục `BE/` và `FE/` tách biệt rõ ràng** và triển khai trọn bộ quy chuẩn **`open-sdlc-skills`**.

- **GitHub Project (12/12 Done):** https://github.com/users/VectorNguyen/projects/2
- **Tài liệu SRS (`accepted`):** [docs/product/srs-team-website.md](docs/product/srs-team-website.md)
- **Tài liệu thiết kế kiến trúc:** [docs/architecture/team-website.md](docs/architecture/team-website.md)

---

## Cấu trúc thư mục (`BE/` & `FE/` tách biệt)

```text
AI_Th-c_Chi-n-/
├── BE/                           # Backend REST API độc lập (Node.js + TS strict + Zod, port 4000)
│   ├── data/                     # members.seed.json, projects.seed.json, contact-messages.json
│   ├── src/
│   │   ├── contracts/            # Zod schemas: member.ts, project.ts, contact.ts
│   │   ├── middleware/           # admin-auth.ts (HMAC-SHA256 HttpOnly cookie)
│   │   ├── repositories/         # members, projects, contact repositories
│   │   ├── app.ts                # HTTP router & handlers
│   │   └── server.ts             # Entrypoint port 4000
│   ├── tests/                    # BE integration & contract tests
│   └── Dockerfile
│
├── FE/                           # Frontend Web App độc lập (Next.js 15 + React 19 + Tailwind, port 3000)
│   ├── public/avatars/           # SVG avatars cho PM, BA, FE, BE
│   ├── src/
│   │   ├── app/                  # Trang chủ (/) và trang Quản trị (/admin)
│   │   ├── components/           # Navbar, HeroSection, TeamShowcase, MemberDetailModal, TeamProjectsSection, ContactSection, AdminDashboard, Footer
│   │   ├── contracts/            # Typed Zod client schemas
│   │   └── lib/                  # Typed API clients (members, projects, contact) & role styles
│   ├── tests/                    # React Testing Library component tests
│   ├── next.config.ts            # Proxy /api/* -> BACKEND_URL (mặc định http://127.0.0.1:4000)
│   └── Dockerfile
│
├── docs/                         # Tài liệu SDLC (Product SRS/PRD & Architecture Design)
├── .github/workflows/ci.yml      # 2 CI jobs riêng biệt: be-quality-gate & fe-quality-gate
├── docker-compose.yml            # 2 services: be (4000) + fe (3000)
└── package.json                  # npm workspaces ["BE", "FE"]
```

---

## Toàn bộ hạng mục đã hoàn thành (`#1`–`#12`)
- **#2 (`[BA]`):** Chốt Q1–Q3, A1, A3, A4 và chuyển SRS sang `accepted`
- **#3 (`S1`):** Schema thành viên typed (Zod) + seed dữ liệu 4 thành viên (`PM`, `BA`, `FE`, `BE`) tại `BE/data/members.seed.json`
- **#4 (`S2`):** REST API `GET /api/members`, `?role=PM|BA|FE|BE` (`400` khi role sai), `GET /api/members/:id` (`404` khi không tồn tại)
- **#5 (`S3`):** Hero / About section hiển thị tên team, slogan, mô tả định hướng và CTA
- **#6 (`S4`):** 4 thẻ thành viên responsive (Desktop 4 cột / Tablet 2 cột / Mobile 1 cột, không tràn ngang)
- **#7 (`S5`):** Modal hồ sơ chi tiết (kinh nghiệm, dự án tiêu biểu, link LinkedIn / GitHub / Email `mailto:`, đóng bằng nút hoặc phím `Esc`)
- **#8 (`S6`):** Bộ lọc vai trò `All`, `PM`, `BA`, `FE`, `BE` có trạng thái active và `aria-pressed`
- **#9 (`S7`):** Trạng thái loading skeleton, thông báo lỗi thân thiện kèm nút **Thử lại (Retry)** và component tests
- **#10 (`[P1]`):** Form gửi tin nhắn liên hệ trực tiếp (`POST /api/contact`, lưu vào `BE/data/contact-messages.json`)
- **#11 (`[P1]`):** Mục Dự án tiêu biểu của Team (`GET /api/projects`, hiển thị `tp-01`..`tp-03`)
- **#12 (`[P2]`):** Trang quản trị `/admin` có xác thực cookie `HttpOnly`, chỉnh sửa hồ sơ 4 thành viên (`PUT /api/members/:id`) và xem tin nhắn liên hệ

---

## Hướng dẫn chạy cục bộ

```bash
# Cài dependencies cho cả BE và FE từ thư mục gốc
npm ci

# Terminal 1 — chạy Backend API (http://localhost:4000)
npm run dev:be

# Terminal 2 — chạy Frontend Next.js (http://localhost:3000)
npm run dev:fe
```

- Trang chủ: `http://localhost:3000`
- Trang quản trị Admin: `http://localhost:3000/admin` (mật khẩu mặc định local: `TeamAdmin2026!`, cấu hình bằng biến `ADMIN_PASSWORD`)
- Health check Backend: `http://localhost:4000/api/health`

### Kiểm tra chất lượng (Quality Gate cho cả BE & FE)

```bash
npm run typecheck
npm test
npm run build
```

### Chạy bằng Docker Compose (2 container `be` + `fe`)

```bash
docker compose up --build
```
