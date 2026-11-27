# Class3D — Tình trạng triển khai

Cập nhật lần cuối: 2026-11-27

## Theo phase

| Phase | Nội dung | Trạng thái | Ghi chú |
|---|---|---|---|
| 0 | Khảo sát repo, lập kế hoạch, viết doc | ✅ Hoàn thành | Repo trống khi bắt đầu. Đã viết `PROJECT_PLAN.md`, `ARCHITECTURE.md`, `DATABASE_DESIGN.md`, file này |
| 1 | Nền tảng: Next.js/TS/Tailwind/shadcn/Prisma/Supabase, layout, điều hướng | ⬜ Chưa bắt đầu | |
| 2 | Database + backend: migration, auth, service layer, actions/route handlers | ⬜ Chưa bắt đầu | |
| 3 | Frontend chính: đăng nhập, CRUD lớp/học sinh, tìm kiếm/lọc | ⬜ Chưa bắt đầu | |
| 4 | Lớp học 3D | ⬜ Chưa bắt đầu | |
| 5 | Sắp xếp chỗ ngồi | ⬜ Chưa bắt đầu | |
| 6 | Chia nhóm ngẫu nhiên | ⬜ Chưa bắt đầu | |
| 7 | QA tổng thể | ⬜ Chưa bắt đầu | |
| 8 | Tài liệu + chuẩn bị deploy | ⬜ Chưa bắt đầu | |

## Theo tiêu chí hoàn thành cuối cùng (mục 12 master prompt)

| Tiêu chí | Trạng thái |
|---|---|
| Giáo viên đăng nhập được | ⬜ |
| CRUD lớp học | ⬜ |
| Quản lý học sinh | ⬜ |
| Mở được lớp học 3D | ⬜ |
| Lớp học giống trường THCS Việt Nam | ⬜ |
| Có nhân vật giáo viên + học sinh | ⬜ |
| Tùy chỉnh nhân vật học sinh | ⬜ |
| Sắp xếp chỗ ngồi | ⬜ |
| Chỗ ngồi lưu vào PostgreSQL | ⬜ |
| Chia nhóm ngẫu nhiên | ⬜ |
| Số lượng nhóm cân bằng | ⬜ |
| Không học sinh nào ở 2 nhóm | ⬜ |
| Kết quả nhóm hiển thị trong 3D | ⬜ |
| Loading/empty/error state đầy đủ | ⬜ |
| Authorization chặn truy cập chéo giáo viên | ⬜ |
| Có test tự động cho nghiệp vụ quan trọng | ⬜ |
| Production build thành công | ⬜ |
| Tài liệu đầy đủ | ⬜ |

## File quan trọng đã tạo

- `docs/PROJECT_PLAN.md`
- `docs/ARCHITECTURE.md`
- `docs/DATABASE_DESIGN.md`
- `docs/IMPLEMENTATION_STATUS.md` (file này)

## Vấn đề còn tồn đọng / cần theo dõi

- Chưa tạo Supabase project thật — sẽ thực hiện ở Phase 1.
- Chưa có thiết kế Stitch/Figma tham khảo — tự thiết kế theo định hướng "Modern EdTech, thân thiện" ở mục 7 master prompt.
