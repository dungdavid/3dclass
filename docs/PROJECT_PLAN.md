# Class3D — Kế hoạch dự án

## 1. Mục tiêu

Xây dựng Class3D: hệ thống quản lý lớp học cho giáo viên THCS Việt Nam, với lớp học 3D trực quan làm trải nghiệm trung tâm. Giáo viên quản lý lớp, học sinh, sắp xếp chỗ ngồi, tùy chỉnh nhân vật 3D và chia nhóm ngẫu nhiên.

## 2. Phạm vi — 6 module, không hơn

1. Quản lý lớp học (CRUD lớp: tên, khối 6-9, năm học, mô tả).
2. Quản lý học sinh (CRUD, tìm kiếm, lọc theo giới tính).
3. Lớp học 3D (môi trường 3D, camera, chọn học sinh).
4. Tùy chỉnh nhân vật 3D (preset dựng sẵn cho học sinh nam/nữ, giáo viên nam/nữ).
5. Sắp xếp chỗ ngồi (hỗ trợ nhiều học sinh/bàn, lưu/hủy, đồng bộ DB ↔ UI ↔ 3D).
6. Chia nhóm ngẫu nhiên (cân bằng số lượng, hiển thị màu nhóm trong 3D).

**Ngoài phạm vi** (không tự thêm): điểm danh, quản lý điểm số, nhận xét học sinh, học phí, dashboard phân tích, AI assistant.

## 3. Công nghệ đã chốt

| Lớp             | Lựa chọn                                                                                  |
| --------------- | ----------------------------------------------------------------------------------------- |
| Framework       | Next.js (App Router, bản ổn định mới nhất) + React + TypeScript strict                    |
| UI              | Tailwind CSS + shadcn/ui                                                                  |
| 3D              | React Three Fiber + Three.js + Drei                                                       |
| Backend logic   | Server Actions (mutation) + Route Handlers (read API cho client 3D) + service layer       |
| DB              | PostgreSQL (Neon) + Prisma ORM                                                            |
| Auth            | Tự xây (bcryptjs băm mật khẩu + jose ký session cookie JWT) — xem `ARCHITECTURE.md` mục 3 |
| Validate        | Zod                                                                                       |
| State 3D cục bộ | Zustand (chọn học sinh, diff tạm khi sắp xếp chỗ)                                         |
| Test            | Vitest (unit test cho service layer: class/student/seat/group)                            |
| Lint/Format     | ESLint, Prettier                                                                          |
| Deploy          | Vercel                                                                                    |

## 4. Quyết định kỹ thuật tự chốt (không cần hỏi lại)

Theo đúng chỉ dẫn "chỉ hỏi khi thực sự cần quyết định quan trọng", các điểm sau đã được quyết định và ghi lý do trong `ARCHITECTURE.md` / `DATABASE_DESIGN.md`:

- DB chuyển từ Supabase sang Neon (dedicated, theo yêu cầu của bạn) → không còn Supabase Auth đi kèm. Thay vì cài `next-auth` (Auth.js, bản App Router vẫn đang `beta` sau nhiều năm — không đạt tiêu chí "stable"), tự xây session bằng `bcryptjs` + `jose` — xem lý do đầy đủ ở `ARCHITECTURE.md` mục 3.
- Avatar là **preset dựng sẵn** lưu dưới dạng catalog trong code (không tạo bảng DB riêng), `Student.avatarId` / `Teacher.avatarId` chỉ lưu khóa tham chiếu.
- Tương tác sắp xếp chỗ ngồi trong 3D: **click chọn → click mục tiêu để chuyển/hoán đổi**, không kéo-thả tự do trong không gian 3D (raycast-drag dễ vỡ, khó kiểm thử trong thời gian gấp). Đây là cách diễn giải "drag-and-drop where practical" phù hợp với web 3D.
- Sức chứa bàn (capacity > 1) được kiểm tra ở service layer trong transaction, không cần `SELECT FOR UPDATE` vì ứng dụng chỉ có 1 giáo viên chỉnh sửa lớp của mình tại một thời điểm.
- Giáo viên có thêm trường `avatarId` (không có trong schema phác thảo ban đầu của bạn) để đáp ứng Module 4 (giáo viên nam/nữ) — xem phần "Điều chỉnh so với schema phác thảo" trong `DATABASE_DESIGN.md`.

## 5. Phase triển khai (theo đúng thứ tự trong yêu cầu)

| Phase | Nội dung                                                                                                      | Tiêu chí hoàn thành                                                 |
| ----- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| 0     | Khảo sát repo, lập kế hoạch, viết 4 doc                                                                       | Doc đầy đủ, không placeholder                                       |
| 1     | Nền tảng: Next.js, TS strict, Tailwind, shadcn, Prisma, Supabase, layout, điều hướng                          | `npm run dev` chạy, trang trống có layout                           |
| 2     | DB + backend: schema, migration, auth, service layer, Zod, actions/route handlers                             | Test service layer pass, tạo lớp/học sinh qua API/action thành công |
| 3     | Frontend chính: đăng nhập, danh sách lớp, CRUD lớp/học sinh, tìm kiếm/lọc, loading/empty/error                | Thao tác CRUD thật trên Supabase, không mock                        |
| 4     | Lớp học 3D: phòng học, bảng, bục giảng, bàn ghế, cửa, cửa sổ, rèm, quạt, đèn, nhân vật, camera, chọn học sinh | Mở lớp thấy đúng số bàn/học sinh theo DB                            |
| 5     | Sắp xếp chỗ ngồi: chuyển/hoán đổi, lưu/hủy, đồng bộ 3D ↔ DB ↔ UI danh sách                                    | Đổi chỗ, reload vẫn đúng, không trùng chỗ khi capacity đầy          |
| 6     | Chia nhóm ngẫu nhiên: thuật toán cân bằng, UI kết quả, tô màu nhóm trong 3D, test tự động                     | Test thuật toán pass, không đổi seat khi chia nhóm                  |
| 7     | QA tổng thể: rà toàn bộ trang/form/API, authorization, hiệu năng 3D, responsive, TS/ESLint/build              | `npm run build` sạch, không lỗi console                             |
| 8     | Tài liệu + chuẩn bị deploy: README, hướng dẫn migrate/seed, hướng dẫn deploy Vercel                           | Deploy thật và xác minh chạy được                                   |

`docs/IMPLEMENTATION_STATUS.md` cập nhật sau mỗi phase.

## 6. Rủi ro & cách giảm thiểu

| Rủi ro                                          | Giảm thiểu                                                                                                                                                               |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Không có asset 3D sẵn → cảnh có thể đơn giản    | Dùng primitives + bảng màu phẳng chủ đích (phong cách low-poly thân thiện), đầu tư vào bố cục đúng-kiểu-lớp-học-VN hơn là độ chi tiết                                    |
| Deadline vài tuần                               | Ưu tiên Module 1-2-3-5 (chiếm phần lớn acceptance criteria) trước Module 4/6                                                                                             |
| Prisma + Neon serverless connection pooling     | Dùng connection string pooled (`DATABASE_URL`) cho runtime qua driver adapter, direct connection riêng (`DIRECT_URL`) cho migration — chi tiết ở `ARCHITECTURE.md` mục 9 |
| Tự xây hệ thống auth (không dùng thư viện)      | Giữ tối giản: chỉ Credentials-style login, không cần OAuth/MFA — rủi ro thấp hơn so với khoá vào 1 package đang beta                                                     |
| Hiệu năng 3D trên laptop yếu                    | Giới hạn vật liệu/ánh sáng, không shadow nặng, tái sử dụng geometry, giới hạn pixelRatio                                                                                 |
| Capacity bàn > 1 học sinh có thể race condition | Chấp nhận rủi ro thấp (ứng dụng đơn người dùng/lớp), không over-engineer locking                                                                                         |

## 7. Tiêu chí hoàn thành dự án

Theo đúng mục 12 của master prompt — xem checklist đầy đủ trong `IMPLEMENTATION_STATUS.md`.
