# Class3D — Tình trạng triển khai

Cập nhật lần cuối: 2026-11-28

## Theo phase

| Phase | Nội dung                                                                   | Trạng thái    | Ghi chú                                                                                                                                                                                                                                                                          |
| ----- | -------------------------------------------------------------------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0     | Khảo sát repo, lập kế hoạch, viết doc                                      | ✅ Hoàn thành | Repo trống khi bắt đầu. Đã viết `PROJECT_PLAN.md`, `ARCHITECTURE.md`, `DATABASE_DESIGN.md`, file này                                                                                                                                                                             |
| 1     | Nền tảng: Next.js/TS/Tailwind/shadcn/Prisma, layout, điều hướng            | ✅ Hoàn thành | `npm run dev`, `npm run build`, `npm run lint`, `tsc --noEmit` đều sạch. DB sau đó đổi sang Neon (xem ghi chú bên dưới)                                                                                                                                                          |
| 2     | Database + backend: migration, auth, service layer, actions/route handlers | ✅ Hoàn thành | Migration áp dụng thật lên Neon (8 bảng). 30 test Vitest pass. `tsc`/lint/build sạch. Smoke test thủ công (tạo giáo viên/lớp/học sinh, verify mật khẩu, cascade delete) chạy đúng trên DB thật                                                                                   |
| 3     | Frontend chính: đăng nhập, CRUD lớp/học sinh, tìm kiếm/lọc                 | ✅ Hoàn thành | Đã test thủ công toàn bộ luồng trong trình duyệt thật (xem bên dưới). `tsc`/lint/build/test đều sạch                                                                                                                                                                             |
| 4     | Lớp học 3D                                                                 | ✅ Hoàn thành | Đã test trong trình duyệt thật: phòng/bàn ghế/giáo viên render đúng, camera xoay/zoom được, tùy chỉnh nhân vật giáo viên lưu DB thành công (toast xác nhận)                                                                                                                      |
| 5     | Sắp xếp chỗ ngồi                                                           | ✅ Hoàn thành | Đã test thật bằng toạ độ camera chính xác (không phải DOM-only): chọn học sinh → gán vào bàn trống → Lưu → xác nhận bằng truy vấn DB trực tiếp (`StudentSeat` có bản ghi đúng). Thu nhỏ lưới (5→1 hàng) → xác nhận cascade tự bỏ chỗ ngồi đúng như thiết kế                      |
| 6     | Chia nhóm ngẫu nhiên                                                       | ✅ Hoàn thành | Test thật: 3 học sinh → 2 nhóm (2/1), "Tạo lại" xáo trộn khác đi, xác nhận qua DB (`StudentGroup`/`GroupMember`) và `StudentSeat` không đổi. Input HTML `max` + validate server đều chặn số nhóm > số học sinh                                                                   |
| 7     | QA tổng thể                                                                | ✅ Hoàn thành | Rà toàn bộ 5 tab × 2 lớp (có/không học sinh) trên desktop + tablet (768×1024), không lỗi console. Cascade xóa lớp xác nhận bằng đếm số dòng DB trước/sau (7 bảng liên quan → 0, không rò rỉ). FPS 3D đo thật = 60. `npm audit`: 1 advisory cũ đã biết, chấp nhận được (dev-only) |
| 8     | Tài liệu + chuẩn bị deploy                                                 | ✅ Hoàn thành | README.md viết lại đầy đủ. Đã deploy thật lên Vercel (production), verify bằng đăng ký + đăng nhập thật trên domain production, xác nhận ghi/đọc đúng trên Neon — xem chi tiết bên dưới                                                                                          |

## Theo tiêu chí hoàn thành cuối cùng (mục 12 master prompt)

| Tiêu chí                                   | Trạng thái                                                                                   |
| ------------------------------------------ | -------------------------------------------------------------------------------------------- |
| Giáo viên đăng nhập được                   | ✅ (đăng ký + đăng nhập + đăng xuất đã test trên trình duyệt thật)                           |
| CRUD lớp học                               | ✅ (tạo/sửa/xóa đã test trên trình duyệt thật)                                               |
| Quản lý học sinh                           | ✅ (thêm/sửa/xóa/tìm kiếm/lọc giới tính đã test trên trình duyệt thật)                       |
| Mở được lớp học 3D                         | ✅ (camera xoay/zoom đã test bằng drag + wheel event thật trong trình duyệt)                 |
| Lớp học giống trường THCS Việt Nam         | ✅ (bàn ghế liền, bảng xanh, bục giảng, cửa, cửa sổ+rèm, quạt trần, đèn huỳnh quang)         |
| Có nhân vật giáo viên + học sinh           | ✅                                                                                           |
| Tùy chỉnh nhân vật học sinh                | ✅ (panel chọn preset theo giới tính; đường dẫn backend giống hệt đã verify qua giáo viên)   |
| Sắp xếp chỗ ngồi                           | ✅ (chọn/chuyển/hoán đổi/bỏ gán trong 3D, xác nhận qua truy vấn DB trực tiếp)                |
| Chỗ ngồi lưu vào PostgreSQL                | ✅ (bảng `StudentSeat`, xác nhận bằng script đọc DB thật, không chỉ xem UI)                  |
| Chia nhóm ngẫu nhiên                       | ✅ (test thật trên DB, "Tạo lại" xác nhận random mỗi lần khác nhau)                          |
| Số lượng nhóm cân bằng                     | ✅ (thuật toán round-robin + 6 test Vitest: 40→5=8/nhóm, 38→5=7 hoặc 8)                      |
| Không học sinh nào ở 2 nhóm                | ✅ (ràng buộc PK `GroupMember.studentId` + test Vitest)                                      |
| Kết quả nhóm hiển thị trong 3D             | ✅ (vòng màu dưới chân nhân vật theo `groupIndex`, cùng bảng màu với danh sách 2D)           |
| Loading/empty/error state đầy đủ           | ✅ (toàn bộ 6 module: lớp học, học sinh, 3D, chỗ ngồi, chia nhóm)                            |
| Authorization chặn truy cập chéo giáo viên | ✅ Đã test thật: tài khoản B truy cập lớp của tài khoản A → 404 tiếng Việt, không lộ dữ liệu |
| Có test tự động cho nghiệp vụ quan trọng   | ✅ (30 test Vitest: thuật toán chia nhóm, ownership, capacity chỗ ngồi)                      |
| Production build thành công                | ✅                                                                                           |
| Tài liệu đầy đủ                            | ✅ (README.md + 4 file trong `docs/`)                                                        |
| Deploy thật lên production, đã verify      | ✅ (Vercel, xem Phase 8 bên dưới — đăng ký/đăng nhập thật đã test trên domain production)    |

## File quan trọng đã tạo

- `docs/PROJECT_PLAN.md`, `docs/ARCHITECTURE.md`, `docs/DATABASE_DESIGN.md`, `docs/IMPLEMENTATION_STATUS.md`
- `prisma/schema.prisma`, migration `prisma/migrations/20261127150446_init`
- `src/lib/session.ts`, `src/lib/errors.ts`, `src/lib/action-state.ts`, `src/lib/avatar-presets.ts`, `src/lib/group-algorithm.ts` (+ test)
- `src/lib/validations/{auth,class,student,layout,seat,group,avatar}.ts`
- `src/services/{auth,class,student,layout,seat,group,avatar}.service.ts` (+ test cho class/student/seat/group)
- `src/actions/{auth,class,student,layout,seat,group,avatar}.ts`
- `src/proxy.ts` (bảo vệ route — xác nhận build log hiện `ƒ Proxy (Middleware)`)
- `src/app/(auth)/{dang-nhap,dang-ky}/page.tsx`, `src/app/(dashboard)/lop-hoc/**` (danh sách lớp, chi tiết lớp, danh sách học sinh + loading/error states)
- `src/components/auth/*`, `src/components/classroom/*` (dialog tạo/sửa lớp & học sinh, filter bar, nút xóa có xác nhận)
- `src/app/not-found.tsx` (trang 404 tiếng Việt — phát hiện trang mặc định của Next.js là tiếng Anh khi test authorization)

## Vấn đề còn tồn đọng / cần theo dõi

- **Đổi hạ tầng (sau Phase 1)**: ban đầu dùng chung Supabase project `kevanglai-dev` do giới hạn 2 project free. Theo yêu cầu của bạn, đã chuyển hẳn sang **Neon Postgres riêng** (project độc lập, không còn chung với kevanglai) và **bỏ Supabase Auth**, tự xây session (bcryptjs + jose) — xem `ARCHITECTURE.md` mục 3. Đã dọn schema `class3d` thừa trong Supabase (`kevanglai-dev`) vì không còn dùng.
- `DIRECT_URL`: hostname "direct" (bỏ "-pooler") của Neon không reachable từ môi trường phát triển hiện tại — đã xác nhận dùng chung connection string pooled cho cả `DATABASE_URL` và `DIRECT_URL` hoạt động tốt (migration đã chạy thật thành công).
- **Phase 4**: camera ban đầu đặt ngoài tường (lỗi vị trí, không phải lỗi render) — đã sửa, xem `ARCHITECTURE.md` mục 4.
- **Phase 5**: phát hiện và sửa 1 lỗi thật khi test — khoảng trống giữa chân bàn/ghế không có hình khối nào để tia raycast trúng, click vào giữa bàn trống sẽ không chọn được gì (`onPointerMissed` xử lý nhầm thành "bỏ chọn"). Đã thêm 1 mesh vô hình (`opacity: 0`) phủ cả bàn+ghế làm vùng click. Đã verify toàn bộ luồng bằng toạ độ camera tính chính xác qua ma trận `projectionMatrix`/`matrixWorldInverse` (không chỉ click DOM) kết hợp đọc DB trực tiếp sau mỗi bước — xác nhận chọn, chuyển vào bàn trống, lưu, và cascade khi thu nhỏ lưới đều đúng.
- `THREE.Clock: This module has been deprecated` — warning vô hại từ nội bộ `@react-three/fiber`/`three` (bản 9.8.2 / 0.187.0), không phải code của mình gọi, không ảnh hưởng render.
- Trong lúc test Phase 3 phát hiện và đã sửa 3 lỗi thật: (1) `<SelectValue>` của shadcn (nền Base UI) hiện raw enum value thay vì nhãn tiếng Việt nếu không truyền prop `items`; (2) ESLint rule mới (`react-hooks/set-state-in-effect`, `react-hooks/refs`) buộc đổi cách "đóng dialog khi submit thành công" từ `useEffect` sang xử lý trực tiếp trong `onSubmit`; (3) trang 404 mặc định của Next.js là tiếng Anh, vi phạm yêu cầu toàn bộ UI phải tiếng Việt — đã thêm `src/app/not-found.tsx`. Chi tiết ở `ARCHITECTURE.md` mục 10.
- Chưa có thiết kế Stitch/Figma tham khảo — tự thiết kế theo định hướng "Modern EdTech, thân thiện" ở mục 7 master prompt (đã chọn tông màu xanh dương làm primary, xem `globals.css`).
- `effect@3.20.0` (dependency gián tiếp của `prisma` CLI qua `@prisma/config`) có advisory ReDoS mức "high" (GHSA-7589-6fvf-x4pw). Chỉ ảnh hưởng CLI chạy local lúc dev (không nằm trong `@prisma/client` runtime), input là `schema.prisma` do chính mình viết — rủi ro thực tế thấp. Đã cân nhắc downgrade `prisma@6.12.0` (mất tính năng Prisma 7) hoặc dùng `8.0.0-rc.36` (release candidate, không ổn định) và quyết định giữ `prisma@7.10.1` (bản ổn định mới nhất). Theo dõi `npm audit` để nâng cấp khi Prisma phát hành bản vá.

### Phase 7 — chi tiết QA

- **Database consistency**: xóa 1 lớp có đủ học sinh/sơ đồ/nhóm → đếm lại 7 bảng liên quan, tất cả về 0, không còn dòng mồ côi. Xác nhận bằng script đọc DB thật, không chỉ nhìn UI.
- **Authorization**: đã test ở Phase 3 (tài khoản khác không truy cập được lớp của người khác, trả về 404 tiếng Việt).
- **Responsive**: kiểm tra cả 5 tab (Tổng quan/Học sinh/Lớp học 3D/Sắp xếp chỗ ngồi/Chia nhóm) ở độ rộng tablet (768px) — canvas 3D và panel bên cạnh tự xếp chồng dọc đúng theo breakpoint `lg:flex-row`, không tràn/vỡ layout.
- **Empty state**: tạo 1 lớp trắng (0 học sinh), kiểm tra cả 5 tab không lỗi console, hiển thị đúng thông báo trống và vô hiệu hóa nút hành động không hợp lệ (ví dụ nút "Chia nhóm ngẫu nhiên" tự động `disabled` khi chưa có học sinh).
- **Hiệu năng 3D**: đo FPS thật bằng `requestAnimationFrame` trong 2 giây ngay trên cảnh đầy đủ (phòng + bàn ghế + giáo viên + đèn/quạt) → 60 FPS ổn định, không giật.
- **Code quality**: không còn `console.log`/`TODO`/`FIXME` sót lại, không có `any`/`@ts-ignore` trong code tự viết (các chỗ có `any` chỉ nằm trong `src/generated/prisma/` do Prisma tự sinh).
- Dữ liệu demo đã dọn sạch, chỉ còn lại 1 lớp "7B2" với 3 học sinh mẫu cho bạn tiếp tục khám phá.

### Phase 8 — chi tiết tài liệu + deploy

- **README.md**: viết lại hoàn toàn (trước đó là boilerplate `create-next-app`) — giới thiệu, tính năng, tech stack, cài đặt local, scripts, cấu trúc thư mục, hướng dẫn deploy Vercel, testing, link tới toàn bộ docs.
- **Repo Git**: đẩy lên GitHub riêng (`github.com/dungdavid/3dclass`, private) — do agent không được tự ý tạo repo GitHub (chính sách an toàn), bạn đã tạo repo trống và cung cấp link, agent chỉ push code lên.
- **Deploy Vercel (thật, không phải dry-run)**:
  - Project `class3d` tạo trong team Vercel `dungdavids-projects`, liên kết trực tiếp với repo GitHub trên.
  - 3 biến môi trường production (`DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`) đã khai báo trên Vercel (type `encrypted`), dùng chung Neon database với môi trường dev (không cần migrate riêng vì schema đã áp dụng từ Phase 2).
  - Deployment production đầu tiên (`dpl_DhSK5oLGMkX1kh4Zo13mygHYw8sL`) build thành công, trạng thái `READY`.
  - **Domain**: `https://class3d-lime.vercel.app`
  - **Verify thật trên production** (không chỉ xem build log): mở `/dang-ky` trên domain production, điền form đăng ký bằng tài khoản tạm (`deploy-check@class3d.vn`), submit → chuyển hướng đúng sang `/lop-hoc` với tên hiển thị đúng ("Xin chào, Kiểm tra Deploy") → xác nhận session cookie + ghi `Teacher` vào Neon từ môi trường production hoạt động đúng, không phải chỉ UI tĩnh. Sau khi xác nhận, đã xóa tài khoản test này khỏi DB bằng script trực tiếp (không để lại dữ liệu rác).
  - Deployment Protection (Vercel Authentication/SSO) ở mức mặc định của team; đã kiểm tra domain production trả `HTTP 200` công khai (không bị chặn bởi SSO), phù hợp để giám khảo KHKT truy cập trực tiếp mà không cần tài khoản Vercel.
- Chưa cấu hình custom domain riêng (không bắt buộc theo yêu cầu dự án) — dùng domain `*.vercel.app` mặc định.
