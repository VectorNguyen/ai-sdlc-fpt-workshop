<div align="center">

# Vector Core Team

**Cổng giới thiệu đội ngũ kỹ sư sản phẩm số (PM · BA · FE · BE), trưng bày dự án tiêu biểu & trung tâm quản trị nội bộ**

[![Next.js 15](https://img.shields.io/badge/Next.js-15-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![Node.js](https://img.shields.io/badge/Node.js-Native_HTTP_API-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Docker Compose](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com)

[**Tính năng chính**](#tính-năng-chính) · [**Kiến trúc hệ thống**](#kiến-trúc-hệ-thống) · [**API Reference**](#api-reference) · [**Chạy cục bộ & Docker**](#hướng-dẫn-chạy-cục-bộ) · [**Tài liệu SDLC**](#tài-liệu-dự-án)

</div>

---

## Tổng quan

**Vector Core Team** là ứng dụng web Full-Stack giới thiệu hồ sơ năng lực của 4 vai trò nòng cốt (**Product Manager**, **Business Analyst**, **Frontend Engineer**, **Backend Engineer**), giới thiệu các dự án tiêu biểu của đội ngũ, tiếp nhận yêu cầu hợp tác qua form liên hệ trực tiếp và tích hợp trang quản trị `/admin` bảo mật bằng cookie `HttpOnly` ký **HMAC-SHA256**.

Dự án được xây dựng theo kiến trúc **monorepo 2 lớp tách biệt hoàn toàn (`BE/` + `FE/`)**, kiểm duyệt tự động qua 2 CI Quality Gate độc lập (`be-quality-gate` & `fe-quality-gate`) và bám sát quy trình SDLC chuẩn (SRS/PRD → Architecture → Implementation → Automated Testing).

---

## Tính năng chính

### Cổng công khai (`/`)
- **Hero & Định hướng đội ngũ:** Giới thiệu tổng quan tên team, slogan, năng lực lõi và nút điều hướng nhanh tới hồ sơ thành viên & liên hệ.
- **Lọc thành viên theo vai trò (`All · PM · BA · FE · BE`):** Bộ lọc tương tác hỗ trợ đầy đủ khả năng tiếp cận (`aria-pressed`), bố cục lưới responsive (Desktop 4 cột · Tablet 2 cột · Mobile 1 cột).
- **Modal hồ sơ năng lực chi tiết:** Xem kinh nghiệm, kỹ năng chuyên môn, dự án nổi bật và liên kết LinkedIn / GitHub / Email (`mailto:`), đóng mượt bằng nút hoặc phím `Esc`.
- **Dự án tiêu biểu toàn team:** Trưng bày danh mục sản phẩm nổi bật (`tp-01` → `tp-03`) tải trực tiếp từ Backend API.
- **Form liên hệ trực tiếp:** Kiểm tra dữ liệu đầu vào bằng **Zod**, lưu tin nhắn bền vững tại `BE/data/contact-messages.json` và hiển thị phản hồi rõ ràng.
- **Trạng thái tải & khôi phục lỗi:** Skeleton loading khi tải dữ liệu và thông báo lỗi thân thiện kèm nút **Thử lại (Retry)**.

### Trung tâm quản trị (`/admin`)
- **Xác thực an toàn:** Đăng nhập bằng mật khẩu quản trị cấu hình qua biến môi trường `ADMIN_PASSWORD`, cấp phiên bằng Cookie `HttpOnly` ký **HMAC-SHA256**.
- **Chỉnh sửa hồ sơ thành viên:** Cập nhật trực tiếp thông tin 4 thành viên (`PUT /api/members/:id`) với xác thực schema Zod nghiêm ngặt.
- **Hộp thư liên hệ:** Theo dõi danh sách toàn bộ tin nhắn đối tác/khách hàng gửi từ trang chủ (`GET /api/contact`).

---

## Kiến trúc hệ thống

```mermaid
flowchart LR
  Browser["Trình duyệt người dùng\n(Desktop / Tablet / Mobile)"] --> FE["FE/ — Next.js 15 + React 19\nTailwind CSS · Port 3000"]
  FE -->|"Same-Origin Rewrite (/api/*)\n+ HMAC HttpOnly Cookie"| BE["BE/ — Native Node.js HTTP API\nTypeScript Strict · Zod · Port 4000"]
  BE --> Store[("JSON Repositories\nBE/data/*.json")]
```

| Lớp | Công nghệ | Điểm nổi bật |
|---|---|---|
| **Frontend (`FE/`)** | Next.js 15 · React 19 · TypeScript (`strict`) · Tailwind CSS · Lucide Icons · Zod | Proxy same-origin `/api/*` → `BACKEND_URL` trong `next.config.ts`, typed API clients, component test bằng Vitest + React Testing Library. |
| **Backend (`BE/`)** | Node.js Native `http` · TypeScript (`strict`) · Zod | Không phụ thuộc framework nặng, tách lớp `contracts/` · `middleware/` · `repositories/`, xác thực cookie `HttpOnly` ký HMAC-SHA256, integration test bằng Vitest. |
| **DevOps & CI** | Docker Compose · GitHub Actions | 2 container độc lập (`be` + `fe`) kèm volume `./BE/data`; CI tách riêng 2 job `be-quality-gate` và `fe-quality-gate`. |

---

## API Reference

| Nhóm | Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|---|
| **System** | `GET` | `/api/health` | Public | Kiểm tra trạng thái hoạt động của dịch vụ Backend |
| **Members** | `GET` | `/api/members` | Public | Lấy danh sách thành viên (hỗ trợ lọc `?role=PM\|BA\|FE\|BE`, trả `400` nếu sai role) |
| **Members** | `GET` | `/api/members/:id` | Public | Lấy hồ sơ chi tiết của một thành viên (trả `404` nếu không tồn tại) |
| **Members** | `PUT` | `/api/members/:id` | Admin | Cập nhật hồ sơ thành viên (validate bằng Zod schema) |
| **Projects** | `GET` | `/api/projects` | Public | Lấy danh sách dự án tiêu biểu của đội ngũ |
| **Contact** | `POST` | `/api/contact` | Public | Gửi tin nhắn liên hệ mới từ khách truy cập |
| **Contact** | `GET` | `/api/contact` | Admin | Lấy danh sách tin nhắn liên hệ đã gửi |
| **Admin Auth** | `GET` | `/api/admin/session` | Public | Kiểm tra trạng thái đăng nhập quản trị (`authenticated: boolean`) |
| **Admin Auth** | `POST` | `/api/admin/login` | Public | Đăng nhập quản trị và cấp Cookie phiên `HttpOnly` |
| **Admin Auth** | `POST` | `/api/admin/logout` | Public | Đăng xuất và xóa Cookie phiên quản trị |

---

## Hướng dẫn chạy cục bộ

### Cách 1 — Chạy Local với Node.js (20+)

```bash
git clone https://github.com/VectorNguyen/vector-core-team.git
cd vector-core-team
npm ci

# Terminal 1 — Khởi chạy Backend API (http://localhost:4000)
npm run dev:be

# Terminal 2 — Khởi chạy Frontend Next.js (http://localhost:3000)
npm run dev:fe
```

### Cách 2 — Chạy bằng Docker Compose (2 container `be` + `fe`)

```bash
docker compose up --build
```

### Địa chỉ truy cập & Cấu hình mặc định
- **Trang chủ:** `http://localhost:3000`
- **Trang Quản trị:** `http://localhost:3000/admin` *(mật khẩu mặc định local: `TeamAdmin2026!`, đổi qua biến môi trường `ADMIN_PASSWORD`)*
- **Health Check API:** `http://localhost:4000/api/health`

---

## Kiểm thử & Quality Gate

```bash
npm run typecheck   # Kiểm tra TypeScript strict cho cả BE và FE
npm test            # Chạy Vitest (BE integration/contract tests + FE React Testing Library)
npm run build       # Build production cho cả BE và FE
```

---

## Cấu trúc thư mục

```text
vector-core-team/
├── BE/                           # Backend REST API độc lập (Node.js + TS strict + Zod, port 4000)
│   ├── data/                     # members.seed.json, projects.seed.json, contact-messages.json
│   ├── src/
│   │   ├── contracts/            # Zod schemas: member.ts, project.ts, contact.ts
│   │   ├── middleware/           # admin-auth.ts (HMAC-SHA256 HttpOnly cookie)
│   │   ├── repositories/         # members, projects, contact repositories
│   │   ├── app.ts                # HTTP router & handlers
│   │   └── server.ts             # Entrypoint port 4000
│   ├── tests/                    # API integration & contract tests
│   └── Dockerfile
├── FE/                           # Frontend Web App độc lập (Next.js 15 + React 19 + Tailwind, port 3000)
│   ├── public/avatars/           # SVG avatars cho PM, BA, FE, BE
│   ├── src/
│   │   ├── app/                  # Trang chủ (/) và trang Quản trị (/admin)
│   │   ├── components/           # Navbar, HeroSection, TeamShowcase, MemberDetailModal, TeamProjectsSection, ContactSection, AdminDashboard, Footer
│   │   ├── contracts/            # Typed Zod client schemas
│   │   └── lib/                  # Typed API clients (members, projects, contact) & role styles
│   ├── tests/                    # React Testing Library component tests
│   ├── next.config.ts            # Same-origin proxy /api/* -> BACKEND_URL
│   └── Dockerfile
├── docs/                         # Tài liệu SDLC (Product SRS/PRD, User Stories & Architecture)
├── .github/workflows/ci.yml      # 2 CI jobs riêng biệt: be-quality-gate & fe-quality-gate
├── docker-compose.yml            # 2 services: be (4000) + fe (3000)
└── package.json                  # npm workspaces ["BE", "FE"]
```

---

## Tài liệu dự án

- **Đặc tả yêu cầu phần mềm (SRS — `accepted`):** [docs/product/srs-team-website.md](docs/product/srs-team-website.md)
- **User Stories:** [docs/product/user-story-team-website.md](docs/product/user-story-team-website.md)
- **Thiết kế kiến trúc hệ thống:** [docs/architecture/team-website.md](docs/architecture/team-website.md)
- **GitHub Project Board (12/12 Done):** [Project #2](https://github.com/users/VectorNguyen/projects/2)
