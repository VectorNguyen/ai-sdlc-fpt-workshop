# SRS: Website Giới Thiệu Team (PM, BA, FE, BE)

> **Chuẩn áp dụng:** `open-sdlc-skills` (`Product: Define`, `Architect: Design`, `PM: Sprint Delivery`, `_shared/labels.md`, `_shared/estimates.md`, `_shared/verification.md`)
> **Ngày lập:** 2026-11-30
> **Trạng thái:** `reviewed`, Q1–Q3 đã chốt ngày 2026-11-30 (xem mục 7.1); chờ Stakeholder duyệt toàn bộ SRS để chuyển sang `accepted`
> **Dữ liệu mẫu (seed):** `docs/product/sample-data/team-website.seed.json`
> **Chủ sở hữu (Owner):** Stakeholder / PM
> **Tài liệu nguồn:** `user-story-team-website (1).md` (bản sao giống hệt tại `adlc01-classroom/user-story-team-website.md`), PRD sơ bộ `docs/product/team-website.md`
> **GitHub Project đồng bộ:** https://github.com/users/VectorNguyen/projects/2

---

## 1. Tổng quan & Phát biểu vấn đề (Problem & Target User)

### 1.1. Bối cảnh & Vấn đề (Problem before Solution)
Đối tác, khách hàng tiềm năng và nhà tuyển dụng hiện chưa có một kênh tập trung, chuyên nghiệp để nhanh chóng nắm bắt:
- Team là ai, định hướng làm việc như thế nào.
- Từng vai trò trong đội ngũ 4 người (**PM, BA, FE, BE**) đảm nhận nhiệm vụ gì và có năng lực/dự án tiêu biểu nào.
- Cách thức liên hệ hợp tác trực tiếp với từng thành viên.

Hệ quả: mất thời gian trao đổi rời rạc qua nhiều kênh để đánh giá năng lực nhóm trước khi hợp tác.

> **Bằng chứng (Evidence):** Hiện chỉ có User Story đầu vào từ Stakeholder; chưa có số liệu truy cập thực tế, trích dẫn phỏng vấn người dùng hay dữ liệu đo lường trước đó (xem mục 7 — Giả định `A2`).

### 1.2. Người dùng mục tiêu (Target User)
- **Khách truy cập bên ngoài** (Đối tác / Nhà tuyển dụng / Khách hàng tiềm năng):
  - **Job-to-be-done:** Trong vài phút đánh giá được năng lực tổng thể của team và hồ sơ chuyên môn từng thành viên (PM, BA, FE, BE), sau đó nhấn liên hệ đúng người phù hợp.
- **Người duy trì hệ thống (Team Maintainer / BE):**
  - **Job-to-be-done:** Cập nhật thông tin hồ sơ thành viên qua dữ liệu Backend (seed/DB) mà không phải chỉnh sửa hardcode trên giao diện Frontend.

### 1.3. Chỉ số thành công (Success Metrics)

| Metric | Baseline hiện tại | Mục tiêu (Target) | Cách đo |
| :--- | :--- | :--- | :--- |
| Tỉ lệ phiên mở ít nhất 1 hồ sơ chi tiết | Chưa rõ — cần gắn tracking trước (`A2`) | ≥ 40% tổng số phiên | Sự kiện click mở chi tiết / tổng phiên |
| Lượt nhấn link liên hệ (LinkedIn / GitHub / Email) | Chưa rõ — cần gắn tracking trước (`A2`) | ≥ 5 lượt / tuần (sau 1 tháng launch) | Outbound link click event |
| Hiệu năng Mobile (Lighthouse Performance trang chủ) | Chưa có (website mới) | ≥ 90 điểm | Lighthouse CI trên viewport mobile |

---

## 2. Phạm vi MVP & Phân loại ưu tiên (Scope & Prioritization)

Theo nguyên tắc **"Make the flow work first, optimize next phase"** (`Product: Define` & `PM: Sprint Delivery`):

### 2.1. Luồng người dùng cốt lõi (MVP Happy Path — chuẩn cho `/qa-e2e-test`)
1. Khách mở trang chủ → xem **Hero / About Section** (tên team, slogan, mô tả ngắn).
2. Nhấn **CTA** → cuộn mượt xuống khu vực **Danh sách 4 thành viên** (hoặc Liên hệ).
3. Xem đầy đủ 4 thẻ thành viên (`PM`, `BA`, `FE`, `BE`) tải động từ Backend API.
4. (Tuỳ chọn) Lọc danh sách theo vai trò (`All`, `PM`, `BA`, `FE`, `BE`).
5. Nhấn vào 1 thành viên / nút **Xem chi tiết** → xem hồ sơ đầy đủ (kinh nghiệm, dự án tiêu biểu, link liên hệ).
6. Nhấn link liên hệ (`LinkedIn` / `GitHub` / `mailto:` Email).

### 2.2. Phân loại phạm vi

| Nhóm | Hạng mục | Priority | Lý do |
| :--- | :--- | :--- | :--- |
| **Phase 1 — MVP (Flow)** | `S1`–`S7` (Data/Seed, Backend API, Hero+CTA, 4 Member Cards Responsive, Member Detail, Role Filter, Loading & Error States) | **P0** | Bắt buộc để hoàn thành luồng cốt lõi end-to-end theo AC1–AC5 |
| **Phase 2 — Later Phases** | Form gửi tin nhắn liên hệ trực tiếp trên web (`Q1`) | **P1** | Hữu ích nhưng không chặn MVP (MVP dùng link Email/LinkedIn) |
| **Phase 2 — Later Phases** | Mục "Dự án tiêu biểu của Team" (`Q2`) | **P1** | Giá trị gia tăng ở bản kế tiếp sau khi luồng hồ sơ hoạt động |
| **Phase 2 — Later Phases** | Trang quản trị (Admin) cập nhật hồ sơ thành viên (`Q3`) | **P2** | MVP cập nhật qua seed data / database theo yêu cầu |
| **Out of Scope** | Đăng nhập / tài khoản cho khách truy cập | Cut | Không có trong User Story |
| **Out of Scope** | Đa ngôn ngữ (i18n) | Cut | Chưa có yêu cầu ở giai đoạn đầu |
| **Out of Scope** | Blog / CMS tổng quát | Cut | Không phục vụ luồng chính giới thiệu 4 thành viên |

---

## 3. Yêu cầu chức năng (Functional Requirements & User Stories)

Mỗi yêu cầu được ánh xạ trực tiếp từ **AC1–AC5** trong `user-story-team-website (1).md` và gắn tiêu chí chấp nhận kiểm thử được:

### FR-01 / S1 — BE: Mô hình dữ liệu thành viên & Seed 4 thành viên (`P0`)
- **Type:** `feature-request` · **Size:** `size:S` · **Owner đề xuất:** BE · **Blocked by:** none
- **Story:** As a team maintainer, I want member data stored in a structured backend store seeded with 4 members (`PM`, `BA`, `FE`, `BE`) so that no profile data is hardcoded in the frontend and profiles can be updated cleanly.
- **Acceptance Criteria:**
  - [ ] Schema thành viên định nghĩa rõ ràng và typed gồm: `id`, `name`, `role` (`PM | BA | FE | BE`), `avatarUrl`, `bio`, `skills[]`, `experience`, `highlightProjects[]`, `links` (`linkedin`, `github`, `email`).
  - [ ] Seed/migration khởi tạo đúng **4 thành viên**, mỗi vai trò `PM`, `BA`, `FE`, `BE` đúng 1 người.
  - [ ] Khi thay đổi dữ liệu seed và chạy lại seed/khởi động lại BE, API trả dữ liệu mới mà không cần sửa code FE.
- **CI vs Verification:** CI đủ chứng minh (unit + migration/seed test).

### FR-02 / S2 — BE: API danh sách & chi tiết thành viên (`P0`)
- **Type:** `feature-request` · **Size:** `size:M` · **Owner đề xuất:** BE · **Blocked by:** S1
- **Story:** As a visitor's browser, I want stable, typed REST API endpoints for member listing (with role filtering) and member details so that the UI renders live data reliably.
- **Acceptance Criteria:**
  - [ ] `GET /api/members` trả HTTP `200` cùng mảng JSON 4 thành viên (đủ trường cho thẻ tóm tắt).
  - [ ] `GET /api/members?role=FE` (hỗ trợ `PM|BA|FE|BE`) chỉ trả các thành viên đúng vai trò; nếu `role` không hợp lệ trả HTTP `400` kèm JSON lỗi chuẩn.
  - [ ] `GET /api/members/:id` trả HTTP `200` với hồ sơ đầy đủ (kinh nghiệm, dự án tiêu biểu, links); nếu `:id` không tồn tại trả HTTP `404` kèm JSON lỗi chuẩn.
  - [ ] Request/Response được validate/typed tại boundary và có automated contract/unit tests.
- **CI vs Verification:** CI đủ chứng minh (unit + API contract tests).

### FR-03 / S3 — FE: Hero / About Section với CTA (`AC1`, `P0`)
- **Type:** `feature-request` · **Size:** `size:S` · **Owner đề xuất:** FE · **Blocked by:** none
- **Story:** As a visitor, I want to see the team name, slogan, short working mission, and a CTA button so that I immediately understand the team and can jump to the member profiles or contact area.
- **Acceptance Criteria:**
  - [ ] Hiển thị tên team, slogan và mô tả ngắn gọn về định hướng làm việc của nhóm.
  - [ ] Có nút CTA nhấn vào cuộn tới khu vực danh sách thành viên (hoặc khu vực liên hệ).
  - [ ] Bố cục gọn gàng, không vỡ/tràn ngang trên viewport `375px` (Mobile) và `1440px` (Desktop).
- **Needs verification:** Có (`needs-verification`).
  - **Verify on dev:** Mở trang chủ trên viewport 1440px và 375px → kiểm tra hiển thị tên team, slogan, mô tả; nhấn CTA → màn hình cuộn đúng tới khu vực Team Members.

### FR-04 / S4 — FE: Danh sách 4 thẻ thành viên Responsive (`AC2 + AC5`, `P0`)
- **Type:** `feature-request` · **Size:** `size:M` · **Owner đề xuất:** FE · **Blocked by:** S2
- **Story:** As a visitor, I want to see a responsive grid of 4 member cards loaded dynamically from the API so that I can quickly compare roles and key skills on desktop and mobile.
- **Acceptance Criteria:**
  - [ ] Render đủ **4 thẻ thành viên** (`PM`, `BA`, `FE`, `BE`) lấy từ `GET /api/members` (không hardcode).
  - [ ] Mỗi thẻ hiển thị tối thiểu: ảnh đại diện, họ tên, vai trò (Role), giới thiệu ngắn (Bio), danh sách kỹ năng nổi bật (Tags).
  - [ ] Responsive: Desktop (`≥ 1024px`) hiển thị lưới 2 hoặc 4 cột; Mobile (`< 640px`) hiển thị 1 cột, không có thanh cuộn ngang (`horizontal overflow`).
- **Needs verification:** Có (`needs-verification`).
  - **Verify on dev:** Mở trang chủ tại 1440px (lưới 2/4 cột) và 375px (1 cột, không cuộn ngang) → xác nhận 4 thẻ `PM, BA, FE, BE` khớp dữ liệu trả về từ `GET /api/members`.

### FR-05 / S5 — FE: Xem hồ sơ chi tiết thành viên (`AC2`, `P0`)
- **Type:** `feature-request` · **Size:** `size:M` · **Owner đề xuất:** FE · **Blocked by:** S2, S4
- **Story:** As a visitor, I want to open a member's detailed profile so that I can evaluate their experience, highlight projects, and contact them directly.
- **Acceptance Criteria:**
  - [ ] Nhấn vào thẻ thành viên hoặc nút **Xem chi tiết** mở giao diện chi tiết (Modal/Drawer hoặc trang chi tiết) sử dụng dữ liệu từ `GET /api/members/:id`.
  - [ ] Hiển thị đầy đủ: kinh nghiệm, dự án tiêu biểu, các link liên hệ (`LinkedIn`, `GitHub`, `Email` dạng `mailto:`) bấm hoạt động đúng.
  - [ ] Đóng được giao diện chi tiết / quay lại danh sách dễ dàng (nút đóng, phím `Esc` nếu là modal), thao tác tốt trên Mobile.
- **Needs verification:** Có (`needs-verification`).
  - **Verify on dev:** Nhấn từng thành viên trong 4 thẻ → xác nhận hiển thị kinh nghiệm, dự án tiêu biểu, link LinkedIn/GitHub/Email hợp lệ; đóng và quay lại danh sách trên cả Desktop & Mobile.

### FR-06 / S6 — FE: Lọc danh sách thành viên theo vai trò (`AC3`, `P0`)
- **Type:** `feature-request` · **Size:** `size:S` · **Owner đề xuất:** FE · **Blocked by:** S2, S4
- **Story:** As a visitor, I want to filter team members by role (`All`, `PM`, `BA`, `FE`, `BE`) so that I can quickly focus on the specialist I need.
- **Acceptance Criteria:**
  - [ ] Hiển thị bộ nút lọc: `All`, `PM`, `BA`, `FE`, `BE`; trạng thái mặc định là `All`.
  - [ ] Chọn một vai trò cụ thể (`PM`/`BA`/`FE`/`BE`) → chỉ hiển thị thành viên thuộc vai trò đó (gọi `GET /api/members?role=<ROLE>` hoặc lọc nhất quán với contract API); chọn `All` → hiển thị lại đủ 4 thành viên.
  - [ ] Nút bộ lọc đang chọn có trạng thái active rõ ràng (cả thị giác và `aria-pressed` / accessibility).
- **Needs verification:** Có (`needs-verification`).
  - **Verify on dev:** Nhấn lần lượt `PM`, `BA`, `FE`, `BE`, `All` → số lượng thẻ và vai trò hiển thị đúng 1 thẻ tương ứng và 4 thẻ khi về `All`.

### FR-07 / S7 — FE: Trạng thái Loading & Error Handling (`AC4`, `P0`)
- **Type:** `feature-request` · **Size:** `size:S` · **Owner đề xuất:** FE · **Blocked by:** S2, S4
- **Story:** As a visitor, I want clear loading indicators and friendly error recovery states so that the page never looks broken when the backend is slow or unavailable.
- **Acceptance Criteria:**
  - [ ] Khi đang gọi API danh sách hoặc chi tiết, hiển thị skeleton hoặc loading spinner giữ ổn định bố cục.
  - [ ] Khi API trả lỗi (`5xx`, `404` hoặc mất kết nối mạng), hiển thị thông báo lỗi thân thiện kèm nút **Thử lại (Retry)**, không làm vỡ layout.
  - [ ] Có unit/component test cho cả 2 trạng thái loading và error (dùng API mock).
- **Needs verification:** Có (`needs-verification`).
  - **Verify on dev:** Giả lập mạng chậm (Slow 3G) xác nhận thấy skeleton/spinner; ngắt API hoặc trả 500 xác nhận thấy thông báo thân thiện và nhấn "Thử lại" tải lại thành công khi API hoạt động.

### 3.1. Later Phases: đặc tả & tiêu chí chấp nhận

### FR-08 / P1-01: Form gửi tin nhắn liên hệ trực tiếp trên website (`P1`, theo Q1)
- **Type:** `feature-request` · **Size:** `size:M` · **Owner đề xuất:** FE + BE · **Blocked by:** MVP S1–S7 đã release
- **Story:** As a visitor, I want to send a message from a contact form on the website so that I can reach the team without opening my own mail client.
- **Acceptance Criteria:**
  - [ ] Form có các trường `Họ tên` (bắt buộc), `Email` (bắt buộc, đúng định dạng), `Chủ đề` (tuỳ chọn), `Nội dung` (bắt buộc, 10–2000 ký tự); sai/thiếu trường thì báo lỗi ngay dưới trường và không gửi.
  - [ ] `POST /api/contact` hợp lệ trả `201` và gửi email tới `thangnguyengia.se@gmail.com` có đủ họ tên, email người gửi, chủ đề, nội dung; dữ liệu không hợp lệ trả `400` với `{ "error": { "code": "INVALID_CONTACT", ... } }`.
  - [ ] Gửi thành công thì hiện thông báo "Đã gửi, team sẽ phản hồi sớm" và xoá form; gửi lỗi (`5xx`/mất mạng) thì hiện lỗi thân thiện, giữ nguyên nội dung đã nhập để gửi lại.
  - [ ] Chống spam: giới hạn 5 lần gửi/giờ/IP (vượt thì trả `429`) và có trường honeypot ẩn; request có honeypot được điền thì bị bỏ qua.
  - [ ] Link `mailto:thangnguyengia.se@gmail.com` vẫn hiển thị cạnh form làm kênh dự phòng.
- **Needs verification:** Có. Gửi form thật trên dev và xác nhận email đến hộp thư `thangnguyengia.se@gmail.com`.

### FR-09 / P1-02: Mục Dự án tiêu biểu của Team (`P1`, theo Q2)
- **Type:** `feature-request` · **Size:** `size:M` · **Owner đề xuất:** FE + BE · **Blocked by:** MVP S1–S7 đã release
- **Story:** As a visitor, I want to see the team's highlighted projects on the home page so that I can judge what the team has delivered together.
- **Acceptance Criteria:**
  - [ ] Có entity `TeamProject` (`id`, `name`, `summary`, `techStack[]`, `memberIds[]`, `thumbnailUrl`, `url?`, `year`) và seed có ít nhất dự án `tp-01` "Website giới thiệu Team (Team Profile)" như trong file dữ liệu mẫu.
  - [ ] `GET /api/team-projects` trả `200` với danh sách dự án, sắp xếp theo `year` giảm dần.
  - [ ] Trang chủ có section "Dự án tiêu biểu" nằm sau danh sách thành viên; mỗi thẻ dự án có ảnh, tên, mô tả, các tag tech stack và avatar các thành viên tham gia.
  - [ ] Bấm avatar thành viên trên thẻ dự án thì mở đúng hồ sơ chi tiết của người đó (dùng lại S5); dự án có `url` thì có nút "Xem dự án" mở tab mới.
  - [ ] Khi danh sách rỗng thì ẩn section; khi API lỗi thì hiện trạng thái lỗi như S7 mà không ảnh hưởng các section khác.
- **Needs verification:** Có (E2E trên desktop và mobile).

### FR-10 / P2-01: Trang quản trị (Admin) cập nhật hồ sơ thành viên (`P2`, theo Q3)
- **Type:** `feature-request` · **Size:** `size:L` · **Owner đề xuất:** FE + BE · **Blocked by:** FR-09 (dùng chung schema), cần `/architect-design` chốt cách xác thực
- **Story:** As a team maintainer, I want an authenticated admin page to edit member profiles so that updates no longer require editing seed data or the database by hand.
- **Acceptance Criteria:**
  - [ ] Truy cập `/admin` khi chưa đăng nhập thì chuyển về trang đăng nhập; API ghi (`PUT /api/members/:id`, `POST`/`PUT`/`DELETE /api/team-projects`) không có token hợp lệ trả `401`, có token nhưng không phải admin trả `403`.
  - [ ] Admin xem được danh sách 4 thành viên và sửa được `name`, `avatarUrl`, `bio`, `skills`, `experience`, `highlightProjects`, `links`; `role` không cho sửa để giữ đúng 4 vai trò PM/BA/FE/BE.
  - [ ] Validate theo đúng schema mục 5 (cùng bộ parser với API đọc); sai thì báo lỗi theo từng trường và không lưu.
  - [ ] Lưu thành công thì trang public hiển thị dữ liệu mới sau khi tải lại, không cần deploy.
  - [ ] Mỗi lần sửa ghi audit log (`who`, `when`, `memberId`, trường đã đổi).
- **Needs verification:** Có (E2E: đăng nhập, sửa bio, kiểm tra trang public).

---

## 4. Yêu cầu phi chức năng (Non-Functional Requirements)

| ID | Danh mục | Yêu cầu cụ thể | Cách kiểm chứng |
| :--- | :--- | :--- | :--- |
| **NFR-01** | Hiệu năng (Performance) | Trang chủ đạt Lighthouse Performance ≥ 90 trên mobile; tải ảnh đại diện tối ưu (lazy-load / kích thước phù hợp). | Lighthouse / DevTools Audit |
| **NFR-02** | Tương thích thiết bị (Responsive) | Hiển thị chuẩn trên Desktop (`≥ 1024px`: 2 hoặc 4 cột), Tablet (`640px–1023px`), Mobile (`375px`: 1 cột, 0px tràn ngang). | Viewport tests + E2E screenshot |
| **NFR-03** | Độ tin cậy & Xử lý lỗi | Không crash trang khi API chậm/lỗi; có fallback avatar nếu URL ảnh lỗi; response lỗi API theo cấu trúc JSON thống nhất. | Unit/Component tests + Manual fault injection |
| **NFR-04** | Khả năng bảo trì & Type Safety | Dữ liệu thành viên tách hoàn toàn khỏi UI; mọi boundary API đều typed và kiểm tra kiểu trong CI (`tsc --noEmit` / schema parser như Zod hoặc Protobuf theo `Architect: Design`). | CI typecheck + Contract tests |
| **NFR-05** | Khả năng tiếp cận (Accessibility) | Tương phản màu đọc rõ, nút lọc & modal hỗ trợ bàn phím (`Tab`, `Enter`, `Esc`), ảnh đại diện có thuộc tính `alt` mô tả tên + vai trò. | Accessibility check trong E2E / code review |

---

## 5. Đặc tả dữ liệu & Hợp đồng API (Data Model & API Contract)

### 5.1. Thực thể `Member`

| Trường | Kiểu dữ liệu | Bắt buộc (MVP) | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | `string` (slug/UUID) | Có | Định danh duy nhất (VD: `pm-01`, `ba-01`, `fe-01`, `be-01`) |
| `name` | `string` | Có | Họ và tên thành viên |
| `role` | `enum("PM" \| "BA" \| "FE" \| "BE")` | Có | Vai trò cố định của 4 thành viên |
| `avatarUrl` | `string` (URL/path) | Có | Ảnh đại diện |
| `bio` | `string` | Có | Giới thiệu ngắn hiển thị trên thẻ |
| `skills` | `string[]` | Có | Danh sách kỹ năng nổi bật (Tags) |
| `experience` | `string` (hoặc `ExperienceItem[]`) | Có (chi tiết) | Kinh nghiệm làm việc hiển thị trong hồ sơ chi tiết |
| `highlightProjects` | `ProjectItem[]` (`name`, `role`, `summary`, `url?`) | Có (chi tiết) | Các dự án tiêu biểu |
| `links` | `{ linkedin?: string, github?: string, email: string }` | Có (tối thiểu 1 kênh) | Kênh liên hệ hợp tác |

### 5.1b. Thực thể `Team` và `TeamProject`

| Thực thể | Trường | Dùng cho |
| :--- | :--- | :--- |
| `Team` | `id`, `name`, `slogan`, `description`, `contactEmail` (= `thangnguyengia.se@gmail.com`, Q1), `cta { label, target }` | Hero/About (S3), link liên hệ chung |
| `TeamProject` | `id`, `name`, `summary`, `techStack[]`, `memberIds[]`, `thumbnailUrl`, `url?`, `year` | Mục Dự án tiêu biểu (FR-09, Q2) |

**Dữ liệu mẫu:** `docs/product/sample-data/team-website.seed.json` gồm 1 `Team`, 4 `Member` (PM, BA, FE, BE) và 1 `TeamProject` (chính website Team Profile). Tên, ảnh, bio, LinkedIn/GitHub là placeholder, phải thay bằng thông tin thật trước khi launch.

### 5.2. Hợp đồng API (REST Endpoints)

| Method & Path | Query / Params | Response `200 OK` | Lỗi chuẩn (`4xx` / `5xx`) |
| :--- | :--- | :--- | :--- |
| `GET /api/members` | `role` (tuỳ chọn: `PM\|BA\|FE\|BE`) | `{ "data": MemberSummary[] }` (hoặc `MemberSummary[]` — chốt thống nhất tại `/architect-design`) | `400 Bad Request`: `{ "error": { "code": "INVALID_ROLE", "message": "..." } }` |
| `GET /api/members/:id` | `id` (string) | `{ "data": MemberDetail }` | `404 Not Found`: `{ "error": { "code": "MEMBER_NOT_FOUND", "message": "..." } }` |

### 5.3. Chiến lược kiểm thử (TDD Test Strategy — theo `Architect: Design`)
- **Backend Unit & Contract Tests:** Kiểm tra schema validation, lọc `role` hợp lệ/không hợp lệ (`400`), tìm `:id` hợp lệ/không tồn tại (`404`), đảm bảo seed tạo đúng 4 vai trò.
- **Frontend Component Tests:** Kiểm tra render 4 thẻ, thao tác chọn filter `All/PM/BA/FE/BE`, mở/đóng chi tiết, và mock API cho trạng thái loading & error + nút Retry.
- **E2E Happy Path (`/qa-e2e-test`):** Vào trang chủ → nhấn CTA → kiểm tra 4 thẻ → lọc `FE` → quay lại `All` → mở chi tiết 1 thành viên → kiểm tra link liên hệ (kèm ảnh chụp mỗi bước trên Desktop & Mobile).

---

## 6. Kế hoạch phân công & Sprint Backlog (Đồng bộ GitHub Project)

### 6.1. Phân công theo vai trò (từ User Story)
- **PM:** Chốt phạm vi MVP, quản lý Timeline/Critical Path và điều phối tiến độ giữa BA, FE, BE.
- **BA:** Làm rõ câu hỏi mở `Q1–Q3` với Stakeholder, chốt trường bắt buộc của hồ sơ và chuẩn hóa bộ AC.
- **FE:** Dựng giao diện responsive (Hero, 4 cards, Detail, Filter, Loading/Error states).
- **BE:** Thiết kế cấu trúc dữ liệu thành viên, seed 4 thành viên, xây dựng API danh sách & chi tiết ổn định có test.

### 6.2. Đường găng & Lịch dự kiến (Timetable — *uncalibrated*, Sprint 1 bắt đầu `2026-11-30`)

> **Lưu ý hiệu chuẩn (`_shared/estimates.md`):** Sprint đầu tiên chưa có dữ liệu đo lường chu kỳ thực tế (**uncalibrated**), phạm vi P50/P80 đã cộng thêm buffer 1 ngày cho batched deploy + QA verification.

**Critical Path:** `S1 (BE Data & Seed)` → `S2 (BE API)` → `S4 (FE Cards)` → `S5 (FE Detail)` → `Deploy & Batched QA Verify`
- `S3 (FE Hero/About)` và `BA-Q1..Q3` chạy **song song** ngay từ ngày đầu.
- `S6 (FE Role Filter)` và `S7 (FE Loading/Error)` chạy song song sau khi `S2` & `S4` sẵn sàng (hoặc sớm hơn bằng contract stub).

| Item | Tiêu đề | Type Label | Phase / Priority | Size | Owner | Blocked by | Verify | Dự kiến Ship (P50 / P80) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Epic** | `[Epic] Website giới thiệu Team (PM, BA, FE, BE) — MVP` | `epic` | Phase 1 / P0 | — | PM | none | Batched | `2026-12-04` / `2026-12-07` |
| **BA-01** | `[BA] Làm rõ câu hỏi mở Q1–Q3 & trường bắt buộc hồ sơ` | `docs` | Phase 1 / P0 | `size:S` | BA | none | CI/Review | Q1–Q3 đã chốt 2026-11-30; còn A1, A3 |
| **S1** | `S1. BE: Mô hình dữ liệu thành viên + seed 4 thành viên (P0)` | `feature-request` | Phase 1 / P0 | `size:S` | BE | none | CI | `2026-12-01` / `2026-12-02` |
| **S2** | `S2. BE: API danh sách & chi tiết thành viên (P0)` | `feature-request` | Phase 1 / P0 | `size:M` | BE | S1 | CI | `2026-12-02` / `2026-12-03` |
| **S3** | `S3. FE: Hero / About section với CTA (AC1, P0)` | `feature-request` | Phase 1 / P0 | `size:S` | FE | none | `needs-verification` | `2026-12-01` / `2026-12-02` |
| **S4** | `S4. FE: Danh sách 4 thẻ thành viên, responsive (AC2 + AC5, P0)` | `feature-request` | Phase 1 / P0 | `size:M` | FE | S2 | `needs-verification` | `2026-12-03` / `2026-12-04` |
| **S5** | `S5. FE: Xem hồ sơ chi tiết thành viên (AC2, P0)` | `feature-request` | Phase 1 / P0 | `size:M` | FE | S2, S4 | `needs-verification` | `2026-12-04` / `2026-12-05` |
| **S6** | `S6. FE: Lọc danh sách thành viên theo vai trò (AC3, P0)` | `feature-request` | Phase 1 / P0 | `size:S` | FE | S2, S4 | `needs-verification` | `2026-12-04` / `2026-12-05` |
| **S7** | `S7. FE: Trạng thái loading & xử lý lỗi API (AC4, P0)` | `feature-request` | Phase 1 / P0 | `size:S` | FE | S2, S4 | `needs-verification` | `2026-12-04` / `2026-12-05` |
| **P1-01** | `[P1] Form gửi tin nhắn liên hệ trực tiếp trên website` | `feature-request` | Phase 2 / P1 | `size:M` | FE+BE | MVP release | `needs-verification` | Deferred (Sprint sau) |
| **P1-02** | `[P1] Mục Dự án tiêu biểu của Team` | `feature-request` | Phase 2 / P1 | `size:M` | FE+BE | MVP release | `needs-verification` | Deferred (Sprint sau) |
| **P2-01** | `[P2] Trang quản trị (Admin) cập nhật hồ sơ thành viên` | `feature-request` | Phase 2 / P2 | `size:L` | FE+BE | FR-09, A4 | `needs-verification` | Deferred (Phase 2) |

---

## 7. Đã chốt & Câu hỏi mở / Giả định (Decided vs Open Questions)

### 7.1. Decided

| ID | Câu hỏi | Quyết định | Người trả lời | Ngày |
| :--- | :--- | :--- | :--- | :--- |
| **Q1** | Form liên hệ hay chỉ link? | MVP hiển thị email liên hệ `thangnguyengia.se@gmail.com` (link `mailto:` ở Hero/Contact và trong hồ sơ chi tiết). Form gửi tin nhắn để P1 (FR-08), gửi về chính email này. | Stakeholder (trả lời trong phiên làm việc) | 2026-11-30 |
| **Q2** | Có mục Dự án tiêu biểu của Team? | Có, ở P1 (FR-09). Dự án đầu tiên là chính website Profile giới thiệu Team (`tp-01` trong dữ liệu mẫu). | Stakeholder | 2026-11-30 |
| **Q3** | Admin hay seed/database? | MVP dùng seed data theo file mẫu `sample-data/team-website.seed.json`; trang Admin để P2 (FR-10). | Stakeholder | 2026-11-30 |

### 7.2. Open Questions & Assumptions

| ID | Câu hỏi / Giả định | Default nếu chưa trả lời | Người quyết định | Trạng thái |
| :--- | :--- | :--- | :--- | :--- |
| **A1** | Giả định: giai đoạn MVP cố định đúng 4 thành viên (`PM`, `BA`, `FE`, `BE`), mỗi vai trò 1 người. | Theo User Story | BA / Stakeholder | Cần xác nhận |
| **A2** | Giả định: chưa có dữ liệu analytics nền; cần gắn đo lường cơ bản khi launch để xác lập baseline cho Success Metrics. | Gắn event tracking tối thiểu | PM / FE | Cần xác nhận |
| **A3** | Giả định: tên, ảnh, bio, LinkedIn/GitHub trong file dữ liệu mẫu là placeholder; mọi thành viên tạm dùng chung email `thangnguyengia.se@gmail.com`. | Thay bằng dữ liệu thật trước launch | BA / từng thành viên | Cần dữ liệu thật |
| **A4** | Giả định: cách đăng nhập cho Admin (FR-10) chưa chọn. | Chốt tại `/architect-design` | Architect / PM | Mở (P2) |

---

## 8. Bước tiếp theo theo quy trình `open-sdlc-skills`
1. **Đồng bộ SRS lên GitHub Project** (`https://github.com/users/VectorNguyen/projects/2`) bằng script `docs/product/sync-srs-github-project.ps1`.
2. ~~Chốt Q1–Q3~~ (xong 2026-11-30). Còn lại: Stakeholder duyệt SRS để chuyển sang `accepted`, BA thay dữ liệu mẫu bằng dữ liệu thật (A3).
3. Chạy `/architect-design team-website` để chốt kiến trúc chi tiết (stack, schema, contract, Docker compose).
4. Chạy `/pm-sprint-delivery` để tạo Sprint Umbrella & child issues trên repository mục tiêu và bắt đầu implement theo luồng TDD.
