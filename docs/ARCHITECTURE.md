# Class3D — Kiến trúc kỹ thuật

## 1. Tổng quan

Next.js App Router monolith (frontend + backend trong một app), triển khai trên Vercel. Dữ liệu và xác thực trên Supabase (PostgreSQL + Auth). Lớp học 3D dựng bằng React Three Fiber, hoàn toàn tách khỏi UI 2D thông thường.

```
Browser
  │
  ├─ Server Components (RSC) ──► Prisma ──► Supabase Postgres
  │     (đọc dữ liệu, render trang)
  │
  ├─ Server Actions ──► Zod validate ──► Service layer ──► Prisma (transaction khi cần)
  │     (mọi mutation: tạo/sửa/xóa lớp, học sinh, chỗ ngồi, nhóm, avatar)
  │
  ├─ Route Handlers (GET only) ──► Service layer (read-only)
  │     (dữ liệu JSON cho Client Component 3D fetch sau khi mount)
  │
  └─ Supabase Auth (@supabase/ssr) ──► cookie session ──► middleware bảo vệ route
```

**Nguyên tắc phân chia**: Server Actions xử lý **mutation** (có side effect), Route Handlers chỉ dùng cho **read** mà Client Component 3D cần fetch độc lập (ví dụ khi người dùng tương tác trong canvas mà không reload trang). Không bao giờ gọi Prisma trực tiếp từ Client Component hay từ bất kỳ đoạn code chạy trong browser.

## 2. Service layer (business logic)

Toàn bộ nghiệp vụ nằm trong `src/services/`, không viết trực tiếp trong component hay trong action:

- `class.service.ts` — CRUD lớp, kiểm tra quyền sở hữu.
- `student.service.ts` — CRUD học sinh, tìm kiếm, lọc giới tính, kiểm tra học sinh thuộc đúng lớp của giáo viên.
- `layout.service.ts` — tạo/sửa cấu hình lưới lớp học (rows/columns/capacity/gaps), sinh `Seat`.
- `seat.service.ts` — gán/chuyển/hoán đổi chỗ ngồi, kiểm tra capacity, transaction.
- `group.service.ts` — thuật toán chia nhóm cân bằng, transaction ghi đè nhóm cũ.
- `avatar.service.ts` — gán avatar preset cho học sinh/giáo viên (chỉ validate preset hợp lệ theo giới tính, ghi DB).

Server Actions và Route Handlers là lớp mỏng: validate input bằng Zod → lấy `teacherId` từ session (không bao giờ tin `teacherId` do client gửi) → gọi service → trả kết quả. Service layer là nơi duy nhất chứa quy tắc nghiệp vụ, nên test được độc lập (unit test bằng Vitest, mock Prisma client).

## 3. Xác thực & phân quyền

- Supabase Auth quản lý đăng nhập/đăng ký (email + password). `Teacher.id` trong Prisma = `auth.users.id` của Supabase (uuid), tạo đồng thời khi đăng ký thành công (nếu tạo `Teacher` thất bại, xóa lại user vừa tạo ở Supabase Auth để tránh rác — compensating action).
- `proxy.ts` ở root (Next.js 16 đổi tên từ `middleware.ts` → `proxy.ts`, hàm `middleware()` → `proxy()`) chặn mọi route trong nhóm `(dashboard)` khi chưa đăng nhập, redirect `/dang-nhap`.
- **Không dùng Supabase RLS** cho các bảng nghiệp vụ: vì toàn bộ truy cập đi qua Prisma ở server (không có client gọi trực tiếp Supabase REST/Realtime vào các bảng này), kiểm tra quyền sở hữu thực hiện ở service layer bằng cách luôn `WHERE teacherId = currentTeacherId` hoặc join qua `classId` → `teacherId`. Mọi service function nhận `teacherId` lấy từ session, không nhận từ input của client.
- Helper `requireOwnedClass(classId, teacherId)` dùng chung ở mọi service cần thao tác trong một lớp cụ thể — ném lỗi nghiệp vụ nếu lớp không tồn tại hoặc không thuộc giáo viên đó (trả về như "không tìm thấy", không lộ thông tin lớp của người khác).

## 4. Kiến trúc 3D

- `src/components/scene3d/` chứa toàn bộ 3D, là **Client Component**, import bằng `dynamic(() => import(...), { ssr: false })` tại nơi sử dụng — các trang không cần 3D (danh sách lớp, quản lý học sinh...) không tải Three.js.
- Thành phần cảnh: `ClassroomRoom` (tường/sàn/cửa/cửa sổ/rèm), `Blackboard`, `TeacherPodium`, `TeacherDesk`, `StudentDesk` (hỗ trợ capacity 1 hoặc 2), `CeilingFan` (quay bằng `useFrame`), `FluorescentLight`, `TeacherAvatar`, `StudentAvatar`, `CameraRig` (Drei `OrbitControls`, giới hạn góc/khoảng zoom hợp lý cho một phòng học).
- **Nhân vật**: khối hộp/trụ ghép (đầu, thân, tay, chân), bo góc nhẹ bằng `RoundedBox` của Drei, không dùng texture ảnh — màu sắc và hình khối tóc lấy từ avatar preset. Đồng phục: áo trắng/sơ mi + quần/váy xanh/đen theo preset — đúng tinh thần "quen thuộc với trường học Việt Nam" mà không cần mô hình phức tạp.
- **Chọn học sinh**: dùng event `onClick` có sẵn của React Three Fiber trên mesh nhân vật (raycast tự động) → set `selectedStudentId` trong Zustand store → highlight bằng viền sáng (Drei `<Outlines>`) + mở panel thông tin bên cạnh canvas.
- **Hiệu năng**: không shadow map (dùng ánh sáng ambient + vài directional/point nhẹ để tạo chiều sâu mà không tốn chi phí), giới hạn `pixelRatio` tối đa 1.5, tái sử dụng `geometry`/`material` qua `useMemo`/module-level constants để giảm số draw call, không tải asset ngoài (không phụ thuộc mạng/dịch vụ trả phí) — ứng dụng vẫn chạy được 100% nếu không có asset ngoài vì toàn bộ là primitives.
- **Fallback**: vì không dùng GLB/GLTF ngoài ở bản MVP, không có rủi ro asset lỗi tải; nếu sau này thêm model GLB thật, bọc bằng `<Suspense>` + fallback primitive tương ứng.

## 5. Sắp xếp chỗ ngồi — luồng tương tác

1. Trang "Sắp xếp chỗ ngồi" render cảnh 3D ở chế độ chỉnh sửa (`editable=true`).
2. Click học sinh A → chọn (lưu `selectedStudentId` trong Zustand, chỉ ở client, chưa đụng DB).
3. Click học sinh B hoặc một bàn còn trống → tính toán thay đổi (move hoặc swap) và lưu vào **pending diff** cục bộ (không gọi server ngay) → cảnh 3D re-render theo diff tạm để giáo viên thấy trước kết quả.
4. Nút **Lưu**: gửi diff lên Server Action `commitSeatChanges`, chạy trong `prisma.$transaction`, kiểm tra lại capacity + cross-class ngay trong transaction trước khi ghi, rồi revalidate dữ liệu.
5. Nút **Hủy**: xóa pending diff, scene load lại từ dữ liệu server (props gốc).

Cách này đồng bộ 3 nơi (DB, danh sách học sinh, 3D) vì cả 3 đều đọc từ cùng một nguồn dữ liệu sau khi `commit` — không có state trùng lặp lưu riêng ở nhiều chỗ.

## 6. Avatar preset (Module 4)

Không tạo bảng DB cho preset vì đây là dữ liệu tĩnh, không do giáo viên tạo ra. Catalog định nghĩa trong `src/lib/avatar-presets.ts`:

```ts
type AvatarPreset = {
  id: string; // "male_1" | "female_2" | "teacher_male" | ...
  gender: "MALE" | "FEMALE";
  role: "STUDENT" | "TEACHER";
  label: string; // tên tiếng Việt hiển thị, ví dụ "Học sinh nam 1"
  bodyColor: string;
  hairStyle: "STYLE_1" | "STYLE_2" | "STYLE_3";
  hairColor: string;
  outfitColor: string;
};
```

`Student.avatarId` / `Teacher.avatarId` chỉ lưu `id` này (string). Service `avatar.service.ts` validate: preset tồn tại trong catalog và `preset.gender === student.gender` trước khi lưu — tránh gán nhầm preset nam cho học sinh nữ. UI customization panel chỉ hiển thị preset đúng giới tính + đúng role (học sinh/giáo viên).

## 7. Cấu trúc thư mục

```
src/
  app/
    (auth)/dang-nhap/  (auth)/dang-ky/
    (dashboard)/
      lop-hoc/page.tsx
      lop-hoc/[classId]/page.tsx
      lop-hoc/[classId]/hoc-sinh/page.tsx
      lop-hoc/[classId]/3d/page.tsx
      lop-hoc/[classId]/cho-ngoi/page.tsx
      lop-hoc/[classId]/chia-nhom/page.tsx
      layout.tsx
    api/
      classes/[classId]/scene/route.ts   # GET, data cho 3D client fetch
    layout.tsx
  actions/        # class.ts, student.ts, layout.ts, seat.ts, group.ts, avatar.ts
  services/       # business logic — xem mục 2
  components/
    ui/           # shadcn
    classroom/    # bảng, form, dialog quản lý lớp/học sinh (2D)
    scene3d/      # toàn bộ Three.js/R3F — xem mục 4
  lib/
    supabase/server.ts, client.ts
    prisma.ts
    session.ts     # getCurrentTeacher(), requireOwnedClass()
    avatar-presets.ts
    validations/    # zod schemas theo domain
  store/
    seat-editor.store.ts   # Zustand: selection + pending diff
  types/
proxy.ts          # Next.js 16: thay cho middleware.ts (xem mục 10)
.env.example
```

## 10. Ghi chú Next.js 16 (framework vừa cài khác đáng kể so với kiến thức huấn luyện)

`create-next-app@latest` đã cài **Next.js 16.4.6**, có vài thay đổi phải lưu ý khi code:

- **`middleware.ts` → `proxy.ts`**: tên file và tên hàm export đổi thành `proxy()`. Dùng cho bảo vệ route ở mục 3.
- **Cache Components bật mặc định** (`cacheComponents: true` trong `next.config.ts` do scaffold tạo ra) — biến Server Component thành prerender-tĩnh-theo-mặc-định, chỉ phần trong `<Suspense>`/dùng `connection()` mới chạy động. Vì Class3D là dashboard đăng nhập, gần như mọi trang đều đọc session + dữ liệu riêng của giáo viên → không có "phần tĩnh" nào đáng kể để tận dụng. **Đã tắt `cacheComponents` trong `next.config.ts`**, dùng mô hình "dynamic by default" quen thuộc (route nào cần cache sẽ tự khai báo sau, không cần ngay trong scope này).
- `params`/`searchParams` trong page/layout/route handler vẫn là `Promise`, luôn phải `await`.
- `cookies()`/`headers()` vẫn là async, phải `await` — quan trọng vì `@supabase/ssr` đọc/ghi cookie qua các API này.

**Ghi chú Prisma 7** (cài cùng lúc, version 7.10.1): datasource URL không còn khai báo trong `schema.prisma` mà chuyển vào `prisma7.config.ts` (`prisma init` tự đặt tên file có số phiên bản). File config này chỉ phục vụ **CLI** (`migrate`, `db pull`...); `PrismaClient` lúc runtime lấy connection string riêng qua driver adapter (`@prisma/adapter-pg`) trong `src/lib/prisma.ts`, không đọc từ file config đó. Type `Datasource` của bản 7.10.1 chỉ có trường `url` (không có `directUrl`), nên: `prisma7.config.ts.datasource.url` = connection **trực tiếp** (`DIRECT_URL`, port 5432 — migrate cần giữ 1 session), còn `src/lib/prisma.ts` dùng connection **pooled** (`DATABASE_URL`, port 6543) cho app lúc chạy.

## 8. UI states & error handling

Mọi trang tải dữ liệu bắt buộc có 4 trạng thái: loading (`loading.tsx` hoặc skeleton), success, empty (ví dụ "Chưa có lớp học nào — tạo lớp đầu tiên"), error (`error.tsx` + thông báo tiếng Việt, không lộ chi tiết kỹ thuật). Mọi form bắt buộc: validate required/invalid (Zod + hiển thị lỗi theo field), trạng thái submitting (disable nút + spinner), thông báo thành công/thất bại (toast shadcn).

## 9. Điều chỉnh so với schema phác thảo của bạn

- Thêm `Teacher.avatarId`: schema phác thảo bạn gửi không có trường avatar cho giáo viên, nhưng Module 4 yêu cầu "giáo viên nam/nữ preset" — cần một nơi lưu lựa chọn này.
- Bỏ `passwordHash`: vì dùng Supabase Auth, Supabase tự quản lý mật khẩu; `Teacher.id` chính là tham chiếu đến provider xác thực (đúng với gợi ý "passwordHash **or** authentication provider reference" trong schema của bạn).
- Chi tiết đầy đủ và lý do từng bảng: xem `DATABASE_DESIGN.md`.
