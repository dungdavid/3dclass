# Class3D — Tình trạng triển khai

Cập nhật lần cuối: 2026-11-27

## Theo phase

| Phase | Nội dung                                                                   | Trạng thái      | Ghi chú                                                                                              |
| ----- | -------------------------------------------------------------------------- | --------------- | ---------------------------------------------------------------------------------------------------- |
| 0     | Khảo sát repo, lập kế hoạch, viết doc                                      | ✅ Hoàn thành   | Repo trống khi bắt đầu. Đã viết `PROJECT_PLAN.md`, `ARCHITECTURE.md`, `DATABASE_DESIGN.md`, file này |
| 1     | Nền tảng: Next.js/TS/Tailwind/shadcn/Prisma, layout, điều hướng            | ✅ Hoàn thành   | `npm run dev`, `npm run build`, `npm run lint`, `tsc --noEmit` đều sạch. DB sau đó đổi sang Neon (xem ghi chú bên dưới) |
| 2     | Database + backend: migration, auth, service layer, actions/route handlers | ✅ Hoàn thành   | Migration áp dụng thật lên Neon (8 bảng). 30 test Vitest pass. `tsc`/lint/build sạch. Smoke test thủ công (tạo giáo viên/lớp/học sinh, verify mật khẩu, cascade delete) chạy đúng trên DB thật |
| 3     | Frontend chính: đăng nhập, CRUD lớp/học sinh, tìm kiếm/lọc                 | ⬜ Chưa bắt đầu |                                                                                                      |
| 4     | Lớp học 3D                                                                 | ⬜ Chưa bắt đầu |                                                                                                      |
| 5     | Sắp xếp chỗ ngồi                                                           | ⬜ Chưa bắt đầu |                                                                                                      |
| 6     | Chia nhóm ngẫu nhiên                                                       | ⬜ Chưa bắt đầu |                                                                                                      |
| 7     | QA tổng thể                                                                | ⬜ Chưa bắt đầu |                                                                                                      |
| 8     | Tài liệu + chuẩn bị deploy                                                 | ⬜ Chưa bắt đầu |                                                                                                      |

## Theo tiêu chí hoàn thành cuối cùng (mục 12 master prompt)

| Tiêu chí                                   | Trạng thái |
| ------------------------------------------ | ---------- |
| Giáo viên đăng nhập được                   | ⬜         |
| CRUD lớp học                               | ⬜         |
| Quản lý học sinh                           | ⬜         |
| Mở được lớp học 3D                         | ⬜         |
| Lớp học giống trường THCS Việt Nam         | ⬜         |
| Có nhân vật giáo viên + học sinh           | ⬜         |
| Tùy chỉnh nhân vật học sinh                | ⬜         |
| Sắp xếp chỗ ngồi                           | ⬜         |
| Chỗ ngồi lưu vào PostgreSQL                | ⬜         |
| Chia nhóm ngẫu nhiên                       | ⬜         |
| Số lượng nhóm cân bằng                     | ⬜         |
| Không học sinh nào ở 2 nhóm                | ⬜         |
| Kết quả nhóm hiển thị trong 3D             | ⬜         |
| Loading/empty/error state đầy đủ           | ⬜         |
| Authorization chặn truy cập chéo giáo viên | ✅ (service layer, chưa có UI để demo) |
| Có test tự động cho nghiệp vụ quan trọng   | ✅ (30 test Vitest: thuật toán chia nhóm, ownership, capacity chỗ ngồi) |
| Production build thành công                | ✅         |
| Tài liệu đầy đủ                            | ⬜         |

## File quan trọng đã tạo

- `docs/PROJECT_PLAN.md`, `docs/ARCHITECTURE.md`, `docs/DATABASE_DESIGN.md`, `docs/IMPLEMENTATION_STATUS.md`
- `prisma/schema.prisma`, migration `prisma/migrations/20261127150446_init`
- `src/lib/session.ts`, `src/lib/errors.ts`, `src/lib/action-state.ts`, `src/lib/avatar-presets.ts`, `src/lib/group-algorithm.ts` (+ test)
- `src/lib/validations/{auth,class,student,layout,seat,group,avatar}.ts`
- `src/services/{auth,class,student,layout,seat,group,avatar}.service.ts` (+ test cho class/student/seat/group)
- `src/actions/{auth,class,student,layout,seat,group,avatar}.ts`
- `src/proxy.ts` (bảo vệ route — xác nhận build log hiện `ƒ Proxy (Middleware)`)

## Vấn đề còn tồn đọng / cần theo dõi

- **Đổi hạ tầng (sau Phase 1)**: ban đầu dùng chung Supabase project `kevanglai-dev` do giới hạn 2 project free. Theo yêu cầu của bạn, đã chuyển hẳn sang **Neon Postgres riêng** (project độc lập, không còn chung với kevanglai) và **bỏ Supabase Auth**, tự xây session (bcryptjs + jose) — xem `ARCHITECTURE.md` mục 3. Đã dọn schema `class3d` thừa trong Supabase (`kevanglai-dev`) vì không còn dùng.
- `DIRECT_URL`: hostname "direct" (bỏ "-pooler") của Neon không reachable từ môi trường phát triển hiện tại — đã xác nhận dùng chung connection string pooled cho cả `DATABASE_URL` và `DIRECT_URL` hoạt động tốt (migration đã chạy thật thành công).
- Chưa có UI (Phase 3-6) nên các tiêu chí liên quan tới trải nghiệm người dùng (đăng nhập, 3D, sắp xếp chỗ, chia nhóm trên giao diện) chưa thể demo trực tiếp — logic nghiệp vụ đã có và đã test.
- Chưa có thiết kế Stitch/Figma tham khảo — tự thiết kế theo định hướng "Modern EdTech, thân thiện" ở mục 7 master prompt (đã chọn tông màu xanh dương làm primary, xem `globals.css`).
- `effect@3.20.0` (dependency gián tiếp của `prisma` CLI qua `@prisma/config`) có advisory ReDoS mức "high" (GHSA-7589-6fvf-x4pw). Chỉ ảnh hưởng CLI chạy local lúc dev (không nằm trong `@prisma/client` runtime), input là `schema.prisma` do chính mình viết — rủi ro thực tế thấp. Đã cân nhắc downgrade `prisma@6.12.0` (mất tính năng Prisma 7) hoặc dùng `8.0.0-rc.36` (release candidate, không ổn định) và quyết định giữ `prisma@7.10.1` (bản ổn định mới nhất). Theo dõi `npm audit` để nâng cấp khi Prisma phát hành bản vá.
