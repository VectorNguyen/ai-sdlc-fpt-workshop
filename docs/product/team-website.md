# PRD: Website giới thiệu Team (PM, BA, FE, BE)

**Date:** 2026-11-30
**Status:** draft
**Owner:** Stakeholder (người đề xuất user story)
**Source:** `user-story-team-website (1).md`

## Problem
Đối tác, khách hàng tiềm năng và nhà tuyển dụng hiện không có một nơi duy nhất để xem nhanh team là ai, mỗi thành viên làm vai trò gì, có kỹ năng gì và liên hệ bằng cách nào. Hệ quả là khó đánh giá năng lực team và phải hỏi qua nhiều kênh khác nhau trước khi hợp tác.

*Evidence:* chỉ có user story của Stakeholder. Chưa có dữ liệu truy cập, ticket hay trích dẫn từ người dùng (xem Open questions & assumptions).

## Target user
Khách truy cập bên ngoài (đối tác / nhà tuyển dụng / khách hàng tiềm năng). Việc họ cần làm: trong vài phút hiểu được team làm gì, mỗi người (PM, BA, FE, BE) giỏi gì, rồi liên hệ người phù hợp.

## Success metrics
| Metric | Baseline | Target |
|--------|----------|--------|
| Tỉ lệ phiên có mở ít nhất 1 hồ sơ chi tiết | chưa rõ, cần đo trước | ≥ 40% số phiên |
| Lượt nhấn link liên hệ (LinkedIn / GitHub / Email) mỗi tuần | chưa rõ, cần đo trước | ≥ 5 lượt/tuần sau 1 tháng |
| Lighthouse Performance trên mobile (trang chủ) | chưa có (site chưa tồn tại) | ≥ 90 |

## MVP scope: luồng chính
**Luồng:** Khách vào trang chủ → đọc phần Hero/About → bấm CTA cuộn xuống danh sách → (tuỳ chọn) lọc theo vai trò → mở hồ sơ một thành viên → bấm link liên hệ.
Luồng này cũng là happy path cho `/qa-e2e-test`.

### S1. BE: Mô hình dữ liệu thành viên + seed 4 thành viên (P0)
**Story:** As a team maintainer, I want member data stored in a structured backend store seeded with the 4 members so that the website shows no hardcoded profile data and can be updated later.
**Acceptance criteria:**
- [ ] Schema thành viên có: `id`, `name`, `role` (enum `PM|BA|FE|BE`), `avatarUrl`, `bio`, `skills[]`, `experience`, `highlightProjects[]`, `links` (`linkedin`, `github`, `email`)
- [ ] Seed/migration tạo đúng 4 thành viên, mỗi vai trò PM, BA, FE, BE đúng 1 người
- [ ] Đổi seed rồi chạy lại thì dữ liệu mới hiện lên mà không phải sửa code giao diện

### S2. BE: API danh sách & chi tiết thành viên (P0)
**Story:** As a visitor's browser, I want stable API endpoints for the member list and member details so that the UI renders live data.
**Acceptance criteria:**
- [ ] `GET /api/members` trả 200 với mảng thành viên (các trường dùng cho thẻ)
- [ ] `GET /api/members?role=FE` chỉ trả thành viên có role FE; `role` sai giá trị → 400
- [ ] `GET /api/members/:id` trả 200 với hồ sơ đầy đủ; id không tồn tại → 404 kèm JSON lỗi
- [ ] Contract của response có kiểu (typed) và có test

### S3. FE: Hero / About section với CTA (AC1, P0)
**Story:** As a visitor, I want to see the team name, slogan and a short mission statement with a CTA so that I immediately understand what the team does.
**Acceptance criteria:**
- [ ] Hiển thị tên team, slogan và mô tả ngắn
- [ ] Bấm CTA thì cuộn tới phần Team Members (hoặc Contact)
- [ ] Hiển thị gọn gàng ở viewport 375px và 1440px

### S4. FE: Danh sách thẻ thành viên, responsive (AC2 + AC5, P0)
**Story:** As a visitor, I want to see a card for each of the 4 members so that I can compare roles and skills at a glance.
**Acceptance criteria:**
- [ ] Có 4 thẻ (PM, BA, FE, BE) render từ `GET /api/members`
- [ ] Mỗi thẻ có ảnh đại diện, họ tên, vai trò, bio ngắn và các tag kỹ năng
- [ ] Desktop (≥1024px) xếp lưới 2 hoặc 4 cột; mobile (<640px) 1 cột, không có cuộn ngang

### S5. FE: Xem chi tiết thành viên (AC2, P0)
**Story:** As a visitor, I want to open a member's full profile so that I can judge their experience and contact them.
**Acceptance criteria:**
- [ ] Bấm vào thẻ hoặc nút "Xem chi tiết" thì mở chi tiết (modal hoặc trang) dùng dữ liệu từ `GET /api/members/:id`
- [ ] Chi tiết hiển thị kinh nghiệm, dự án tiêu biểu và các link LinkedIn / GitHub / Email (`mailto:`) bấm được
- [ ] Đóng được chi tiết hoặc quay lại danh sách; dùng được trên mobile

### S6. FE: Lọc theo vai trò (AC3, P0)
**Story:** As a visitor, I want to filter members by role so that I can find the person relevant to my need.
**Acceptance criteria:**
- [ ] Có các nút lọc `All`, `PM`, `BA`, `FE`, `BE`; mặc định là `All`
- [ ] Chọn một vai trò thì chỉ còn thẻ của vai trò đó; chọn `All` thì hiện lại cả 4
- [ ] Bộ lọc đang chọn được đánh dấu rõ ràng

### S7. FE: Trạng thái loading & lỗi (AC4, P0)
**Story:** As a visitor, I want clear loading and error states so that the page never looks broken when the API is slow or down.
**Acceptance criteria:**
- [ ] Trong lúc request danh sách/chi tiết đang chạy, hiện skeleton hoặc spinner
- [ ] API lỗi (5xx hoặc mất mạng) thì hiện thông báo thân thiện kèm nút "Thử lại"; layout không vỡ
- [ ] Có test cho trạng thái loading và lỗi bằng API giả lập (mock)

## Later phases
- **P1: Form liên hệ trực tiếp trên web** (Open question Q1): MVP chỉ có link Email/LinkedIn
- **P1: Mục "Dự án tiêu biểu của Team"** (Q2): có ích nhưng không cần cho luồng chính
- **P2: Trang Admin để sửa thông tin thành viên** (Q3): MVP cập nhật qua seed data/database

## Out of scope
- Đăng nhập/tài khoản cho khách truy cập: không có trong user story
- Đa ngôn ngữ (i18n): chưa có yêu cầu
- Blog/CMS: không phục vụ luồng chính

## Decided
*(chưa có. Các default bên dưới chưa được ai xác nhận)*

## Open questions & assumptions
| # | Câu hỏi | Default đang dùng | Trạng thái |
|---|---------|-------------------|------------|
| Q1 | Có cần form gửi tin nhắn trên web không? | Không, MVP chỉ có link Email/LinkedIn; form để P1 | mở, chờ BA/Stakeholder |
| Q2 | Có cần mục Dự án tiêu biểu của Team ở bản sau không? | Có, để P1 | mở |
| Q3 | Có cần trang Admin không? | Không, MVP dùng seed data/database; Admin để P2 | mở |
| A1 | Giả định: 4 thành viên cố định, mỗi vai trò 1 người | theo user story | cần xác nhận |
| A2 | Giả định: chưa có dữ liệu analytics, phải gắn đo lường trước khi đặt baseline | — | cần xác nhận |

Next: `/architect-design team-website` cho thiết kế kỹ thuật, sau đó `/pm-sprint-delivery` để lên lịch các story P0.
