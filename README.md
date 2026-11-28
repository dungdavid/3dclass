# Class3D

Phần mềm quản lý lớp học trực quan bằng mô hình 3D — dự án nghiên cứu Khoa học kỹ thuật (KHKT) cấp THCS.

Class3D giúp giáo viên quản lý lớp học, danh sách học sinh, xem lớp học dưới dạng phòng học 3D, sắp xếp chỗ ngồi bằng kéo-thả trong không gian 3D, và chia nhóm ngẫu nhiên — tất cả dữ liệu lưu thật trên PostgreSQL, không có phần nào là dữ liệu giả hoặc mock.

## Tính năng

- **Đăng ký / đăng nhập** giáo viên (mật khẩu hash bằng `bcryptjs`, session cookie tự ký bằng `jose`, không dùng Supabase/Auth.js).
- **Quản lý lớp học**: tạo/sửa/xóa lớp, gắn khối lớp và năm học.
- **Quản lý học sinh**: thêm/sửa/xóa, tìm kiếm theo tên, lọc theo giới tính.
- **Lớp học 3D**: phòng học dựng bằng React Three Fiber/Three.js theo phong cách lớp học THCS Việt Nam (bàn ghế liền, bảng xanh, bục giảng, cửa sổ + rèm, quạt trần, đèn huỳnh quang). Camera xoay/zoom tự do.
- **Tùy chỉnh nhân vật**: chọn preset nhân vật 3D (giáo viên/học sinh) theo giới tính.
- **Sắp xếp chỗ ngồi**: chọn học sinh và gán/chuyển/hoán đổi chỗ ngồi trực tiếp trong khung nhìn 3D, lưu vào PostgreSQL.
- **Chia nhóm ngẫu nhiên**: thuật toán round-robin chia nhóm cân bằng, không trùng học sinh giữa các nhóm, kết quả hiển thị bằng vòng màu dưới chân nhân vật trong 3D.

## Công nghệ sử dụng

| Lớp       | Công nghệ                                                                       |
| --------- | ------------------------------------------------------------------------------- |
| Framework | Next.js 16 (App Router, TypeScript strict, Turbopack)                           |
| UI        | Tailwind CSS v4, shadcn/ui (trên Base UI), lucide-react                         |
| 3D        | React Three Fiber, Drei, Three.js                                               |
| Backend   | Server Actions + Route Handlers (read-only), service layer riêng                |
| Database  | PostgreSQL (Neon), Prisma ORM 7 (driver adapter `@prisma/adapter-pg`)           |
| Validate  | Zod                                                                             |
| Auth      | Session cookie tự ký (`jose`) + `bcryptjs`, không dùng thư viện auth bên thứ ba |
| Test      | Vitest                                                                          |

Chi tiết kiến trúc, sơ đồ luồng dữ liệu, lý do lựa chọn công nghệ: xem [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md). Thiết kế schema: [`docs/DATABASE_DESIGN.md`](docs/DATABASE_DESIGN.md). Tiến độ từng phase: [`docs/IMPLEMENTATION_STATUS.md`](docs/IMPLEMENTATION_STATUS.md).

## Yêu cầu hệ thống

- Node.js ≥ 20
- Một database PostgreSQL (khuyến nghị [Neon](https://neon.tech) — có free tier, dùng connection pooling sẵn)

## Cài đặt và chạy local

1. Cài dependencies:

   ```bash
   npm install
   ```

2. Tạo file `.env` từ mẫu, điền connection string PostgreSQL và secret:

   ```bash
   cp .env.example .env
   ```

   - `DATABASE_URL`, `DIRECT_URL`: connection string Neon (xem hướng dẫn trong `.env.example`). Có thể dùng chung endpoint pooled cho cả hai.
   - `AUTH_SECRET`: sinh bằng `openssl rand -base64 32`.

3. Áp dụng migration (tạo toàn bộ 8 bảng trên database):

   ```bash
   npx prisma migrate deploy
   ```

   (Khi phát triển thêm migration mới, dùng `npx prisma migrate dev`.)

4. Chạy dev server:

   ```bash
   npm run dev
   ```

   Mở [http://localhost:3000](http://localhost:3000). Vì chưa có tài khoản nào, vào `/dang-ky` để tạo giáo viên đầu tiên — ứng dụng không cần (và không có) bước seed dữ liệu mẫu riêng, toàn bộ dữ liệu do người dùng tự tạo qua giao diện.

## Scripts

| Lệnh                     | Công dụng                                                  |
| ------------------------ | ---------------------------------------------------------- |
| `npm run dev`            | Chạy dev server (Turbopack)                                |
| `npm run build`          | Build production                                           |
| `npm run start`          | Chạy server đã build                                       |
| `npm run lint`           | ESLint                                                     |
| `npm run test`           | Chạy toàn bộ test Vitest một lần                           |
| `npm run test:watch`     | Vitest ở chế độ watch                                      |
| `npx tsc --noEmit`       | Kiểm tra type TypeScript                                   |
| `npx prisma studio`      | Xem/sửa dữ liệu database bằng UI                           |
| `npx prisma migrate dev` | Tạo + áp dụng migration mới khi sửa `prisma/schema.prisma` |

## Cấu trúc thư mục chính

```
src/
  app/                  # Next.js App Router: route (auth), (dashboard), route handlers
  actions/              # Server Actions (validate Zod → gọi service, không chứa nghiệp vụ)
  services/             # Toàn bộ business logic + Prisma queries, test được độc lập
  lib/                   # session, errors, action-state, group-algorithm, avatar-presets...
  components/
    scene3d/             # Toàn bộ thành phần 3D (room, desk, person, scene loader...)
    classroom/           # Panel/form 2D liên quan lớp học (chia nhóm, sắp xếp, avatar picker)
    ui/                   # shadcn/ui components
  generated/prisma/      # Prisma client sinh ra (gitignored)
prisma/
  schema.prisma          # Schema nguồn
  migrations/             # Lịch sử migration
docs/                     # Tài liệu kiến trúc, schema, kế hoạch, tiến độ
```

Chi tiết đầy đủ: xem mục "Cấu trúc thư mục" trong [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Triển khai production (Vercel)

1. Tạo project trên [Vercel](https://vercel.com), kết nối repo Git.
2. Khai báo biến môi trường trên Vercel (Project Settings → Environment Variables): `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET` — giá trị thật, **không commit** các giá trị này vào repo.
3. Trước lần deploy đầu tiên (hoặc sau khi đổi schema), chạy migration lên database production:

   ```bash
   DATABASE_URL="..." DIRECT_URL="..." npx prisma migrate deploy
   ```

4. Vercel tự build bằng `npm run build` (script `postinstall` đã chạy `prisma generate`). Không cần cấu hình thêm — không dùng Edge Runtime cho route cần Prisma.
5. Sau khi deploy, kiểm tra lại: đăng ký tài khoản mới, tạo lớp, mở lớp học 3D, sắp xếp chỗ ngồi, chia nhóm — xác nhận hoạt động đúng trên domain production trước khi coi là hoàn tất.

## Testing

- **Unit test** (Vitest): thuật toán chia nhóm (`src/lib/group-algorithm.test.ts`), và các service nghiệp vụ quan trọng (ownership, capacity chỗ ngồi, chia nhóm) — `npm run test`.
- **Kiểm thử thủ công tích hợp**: toàn bộ luồng (đăng ký → tạo lớp → thêm học sinh → xem 3D → sắp xếp chỗ ngồi → chia nhóm → xóa lớp) đã được xác nhận trực tiếp trên database thật (Neon), không chỉ qua giao diện. Chi tiết từng phase: [`docs/IMPLEMENTATION_STATUS.md`](docs/IMPLEMENTATION_STATUS.md).

## Tài liệu liên quan

- [`docs/PROJECT_PLAN.md`](docs/PROJECT_PLAN.md) — kế hoạch triển khai theo phase.
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — kiến trúc kỹ thuật, luồng dữ liệu, quyết định thiết kế.
- [`docs/DATABASE_DESIGN.md`](docs/DATABASE_DESIGN.md) — schema database chi tiết.
- [`docs/IMPLEMENTATION_STATUS.md`](docs/IMPLEMENTATION_STATUS.md) — tình trạng từng phase, kết quả kiểm thử.
