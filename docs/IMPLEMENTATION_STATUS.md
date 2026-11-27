# Class3D — Tình trạng triển khai

Cập nhật lần cuối: 2026-11-27

## Theo phase

| Phase | Nội dung                                                                   | Trạng thái      | Ghi chú                                                                                              |
| ----- | -------------------------------------------------------------------------- | --------------- | ---------------------------------------------------------------------------------------------------- |
| 0     | Khảo sát repo, lập kế hoạch, viết doc                                      | ✅ Hoàn thành   | Repo trống khi bắt đầu. Đã viết `PROJECT_PLAN.md`, `ARCHITECTURE.md`, `DATABASE_DESIGN.md`, file này |
| 1     | Nền tảng: Next.js/TS/Tailwind/shadcn/Prisma/Supabase, layout, điều hướng   | ✅ Hoàn thành   | `npm run dev`, `npm run build`, `npm run lint`, `tsc --noEmit` đều sạch. Supabase project `class3d-dev` dùng chung `kevanglai-dev` (schema riêng `class3d`) |
| 2     | Database + backend: migration, auth, service layer, actions/route handlers | ⬜ Chưa bắt đầu |                                                                                                      |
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
| Authorization chặn truy cập chéo giáo viên | ⬜         |
| Có test tự động cho nghiệp vụ quan trọng   | ⬜         |
| Production build thành công                | ⬜         |
| Tài liệu đầy đủ                            | ⬜         |

## File quan trọng đã tạo

- `docs/PROJECT_PLAN.md`
- `docs/ARCHITECTURE.md`
- `docs/DATABASE_DESIGN.md`
- `docs/IMPLEMENTATION_STATUS.md` (file này)

## Vấn đề còn tồn đọng / cần theo dõi

- **Cần điền mật khẩu DB thật vào `.env`**: `DATABASE_URL`/`DIRECT_URL` trong `.env` đang có placeholder `<DB_PASSWORD>`. Lấy chuỗi kết nối thật tại Supabase Dashboard (project `kevanglai-dev`, ref `okcfuhndxulpagenssix`) > Project Settings > Database > Connect > ORM: Prisma, rồi thêm `&schema=class3d` vào cuối. Cần có trước khi chạy `prisma migrate dev` ở Phase 2.
- **Dùng chung Supabase project với kevanglai**: do tài khoản đã đạt giới hạn 2 project free, Class3D dùng chung project `kevanglai-dev` thay vì project riêng. Dữ liệu bảng (Teacher/Class/Student/...) đã tách sang schema Postgres riêng `class3d`, nhưng **Supabase Auth dùng chung 1 bảng `auth.users`** cho cả 2 app — tài khoản đăng ký ở Class3D và kevanglai nằm chung 1 user pool. Chấp nhận được cho giai đoạn dev/demo KHKT, nhưng cần nhớ nếu sau này tách hạ tầng.
- Chưa có thiết kế Stitch/Figma tham khảo — tự thiết kế theo định hướng "Modern EdTech, thân thiện" ở mục 7 master prompt (đã chọn tông màu xanh dương làm primary, xem `globals.css`).
- `effect@3.20.0` (dependency gián tiếp của `prisma` CLI qua `@prisma/config`) có advisory ReDoS mức "high" (GHSA-7589-6fvf-x4pw). Chỉ ảnh hưởng CLI chạy local lúc dev (không nằm trong `@prisma/client` runtime), input là `schema.prisma` do chính mình viết — rủi ro thực tế thấp. Đã cân nhắc downgrade `prisma@6.12.0` (mất tính năng Prisma 7) hoặc dùng `8.0.0-rc.36` (release candidate, không ổn định) và quyết định giữ `prisma@7.10.1` (bản ổn định mới nhất). Theo dõi `npm audit` để nâng cấp khi Prisma phát hành bản vá.
