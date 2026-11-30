# Vector Core Team — Website Giới Thiệu Đội Ngũ (PM, BA, FE, BE)

Ứng dụng web giới thiệu tổng quan đội ngũ và hồ sơ chi tiết 4 thành viên chủ chốt (**PM, BA, FE, BE**), được phân tích, thiết kế và triển khai theo bộ quy chuẩn **`open-sdlc-skills`** (`Product: Define` → `Architect: Design` → `PM: Sprint Delivery` → `Engineer: Implement` → `QA: Unit & E2E Test`).

- **GitHub Project:** https://github.com/users/VectorNguyen/projects/2
- **Tài liệu SRS:** [docs/product/srs-team-website.md](docs/product/srs-team-website.md)
- **Tài liệu thiết kế kiến trúc:** [docs/architecture/team-website.md](docs/architecture/team-website.md)

## Công nghệ sử dụng
- **Frontend:** Next.js 15 (App Router), React 19, TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`), Tailwind CSS, Lucide Icons
- **Backend API & Contracts:** Next.js Route Handlers (`/api/members`, `/api/members/[id]`), **Zod** runtime schema validation dùng chung làm Single Source of Truth giữa Server và Client
- **Data Store:** Seed dữ liệu có cấu trúc tại `data/members.seed.json` (tự động đọc động, hỗ trợ tùy chỉnh qua biến môi trường `MEMBERS_SEED_PATH`)
- **Testing & CI:** Vitest, React Testing Library, GitHub Actions CI (`typecheck` → `test` → `build`)
- **Containerization:** Multi-stage `Dockerfile` + `docker-compose.yml`

## Tính năng MVP đã hoàn thành (`#3`–`#9` / `S1`–`S7`)
- **S1 (`#3`)**: Schema thành viên typed bằng Zod + seed dữ liệu 4 thành viên (`PM`, `BA`, `FE`, `BE`) tách khỏi code UI
- **S2 (`#4`)**: REST API `GET /api/members`, `GET /api/members?role=PM|BA|FE|BE` (`400` khi role sai), `GET /api/members/:id` (`404` khi không tồn tại)
- **S3 (`#5`)**: Hero / About section hiển thị tên team, slogan, mô tả định hướng và CTA cuộn tới danh sách thành viên
- **S4 (`#6`)**: 4 thẻ thành viên responsive (Desktop 4 cột / Tablet 2 cột / Mobile 1 cột, không tràn ngang)
- **S5 (`#7`)**: Modal hồ sơ chi tiết (kinh nghiệm, dự án tiêu biểu, link LinkedIn / GitHub / Email `mailto:`, hỗ trợ đóng bằng nút / click ngoài / `Esc`)
- **S6 (`#8`)**: Bộ lọc vai trò `All`, `PM`, `BA`, `FE`, `BE` có trạng thái active rõ ràng và `aria-pressed`
- **S7 (`#9`)**: Trạng thái loading skeleton, thông báo lỗi thân thiện kèm nút **Thử lại (Retry)** và unit/component test với API mock

## Hướng dẫn chạy cục bộ

```bash
npm ci
npm run dev
```

Mở trình duyệt tại: `http://localhost:3000`

### Kiểm tra chất lượng (Quality Gate)

```bash
npm run typecheck
npm test
npm run build
```

### Chạy bằng Docker

```bash
docker compose up --build
```
