# Class3D — Kiến trúc kỹ thuật

## 1. Tổng quan

Next.js App Router monolith (frontend + backend trong một app), triển khai trên Vercel. Dữ liệu trên **Neon Postgres** (project riêng cho Class3D). Xác thực tự xây dựng (không dùng Supabase/Auth.js — xem mục 3). Lớp học 3D dựng bằng React Three Fiber, hoàn toàn tách khỏi UI 2D thông thường.

```
Browser
  │
  ├─ Server Components (RSC) ──► Prisma ──► Neon Postgres
  │     (đọc dữ liệu, render trang)
  │
  ├─ Server Actions ──► Zod validate ──► Service layer ──► Prisma (transaction khi cần)
  │     (mọi mutation: tạo/sửa/xóa lớp, học sinh, chỗ ngồi, nhóm, avatar, đăng nhập/đăng ký)
  │
  ├─ Route Handlers (GET only) ──► Service layer (read-only)
  │     (dữ liệu JSON cho Client Component 3D fetch sau khi mount)
  │
  └─ Session cookie tự ký (jose) ──► proxy.ts đọc + verify ──► bảo vệ route (dashboard)
```

**Nguyên tắc phân chia**: Server Actions xử lý **mutation** (có side effect), Route Handlers chỉ dùng cho **read** mà Client Component 3D cần fetch độc lập (ví dụ khi người dùng tương tác trong canvas mà không reload trang). Không bao giờ gọi Prisma trực tiếp từ Client Component hay từ bất kỳ đoạn code chạy trong browser.

## 2. Service layer (business logic)

Toàn bộ nghiệp vụ nằm trong `src/services/`, không viết trực tiếp trong component hay trong action:

- `auth.service.ts` — đăng ký (hash mật khẩu, tạo `Teacher`), đăng nhập (verify mật khẩu, tạo session).
- `class.service.ts` — CRUD lớp, kiểm tra quyền sở hữu.
- `student.service.ts` — CRUD học sinh, tìm kiếm, lọc giới tính, kiểm tra học sinh thuộc đúng lớp của giáo viên.
- `layout.service.ts` — tạo/sửa cấu hình lưới lớp học (rows/columns/capacity/gaps), sinh `Seat`.
- `seat.service.ts` — gán/chuyển/hoán đổi chỗ ngồi, kiểm tra capacity, transaction.
- `group.service.ts` — thuật toán chia nhóm cân bằng, transaction ghi đè nhóm cũ.
- `avatar.service.ts` — gán avatar preset cho học sinh/giáo viên (chỉ validate preset hợp lệ theo giới tính, ghi DB).

Server Actions và Route Handlers là lớp mỏng: validate input bằng Zod → lấy `teacherId` từ session (không bao giờ tin `teacherId` do client gửi) → gọi service → trả kết quả. Service layer là nơi duy nhất chứa quy tắc nghiệp vụ, nên test được độc lập (unit test bằng Vitest, mock Prisma client).

## 3. Xác thực & phân quyền (tự xây dựng, không dùng Supabase/Auth.js)

**Vì sao không dùng Auth.js (NextAuth)**: phiên bản tương thích App Router (`next-auth@5`) vẫn đang ở tag `beta` (5.0.0-beta.32) sau nhiều năm — không phù hợp tiêu chí "stable, mutually compatible versions". Dự án cũng không còn dùng Supabase (đã chuyển DB sang Neon theo yêu cầu của bạn), nên không có Supabase Auth đi kèm nữa. Một hệ thống session tự viết, dựa hoàn toàn trên các thư viện ổn định (`bcryptjs`, `jose`), đơn giản hơn, dễ giải trình trong báo cáo KHKT, và không bị khoá vào API của một package đang beta.

**Cách hoạt động**:

- Mật khẩu băm bằng `bcryptjs`, lưu ở `Teacher.passwordHash` (không bao giờ lưu plaintext, không log).
- Đăng nhập thành công → ký một JWT (thư viện `jose`, thuật toán HS256, secret từ biến môi trường `AUTH_SECRET`) chứa `{ sub: teacherId }`, hạn 30 ngày → set vào cookie `class3d_session` (`httpOnly`, `secure` khi production, `sameSite: lax`).
- `src/lib/session.ts` cung cấp: `hashPassword`, `verifyPassword`, `createSession(teacherId)` (ký + set cookie), `destroySession()` (xoá cookie), `getCurrentTeacher()` (đọc cookie → verify JWT → `prisma.teacher.findUnique` → trả về `Teacher` hoặc `null`, dùng trong Server Component/Server Action).
- `proxy.ts` ở root (Next.js 16 đổi tên từ `middleware.ts` → `proxy.ts`, hàm `middleware()` → `proxy()`) chỉ **kiểm tra sự tồn tại + verify chữ ký** của cookie (dùng `jose` — chạy được trên Edge runtime vì dùng Web Crypto, không như `jsonwebtoken`) để quyết định redirect `/dang-nhap` hay cho qua; không query DB ở đây (giữ proxy nhẹ).
- Phân quyền dữ liệu: kiểm tra quyền sở hữu thực hiện ở service layer bằng cách luôn `WHERE teacherId = currentTeacherId` hoặc join qua `classId` → `teacherId`. Mọi service function nhận `teacherId` lấy từ session (`getCurrentTeacher()`), không bao giờ nhận từ input của client.
- Helper `requireOwnedClass(classId, teacherId)` dùng chung ở mọi service cần thao tác trong một lớp cụ thể — ném lỗi nghiệp vụ nếu lớp không tồn tại hoặc không thuộc giáo viên đó (trả về như "không tìm thấy", không lộ thông tin lớp của người khác).

## 4. Kiến trúc 3D

- `src/components/scene3d/` chứa toàn bộ 3D, là **Client Component**. `next/dynamic` với `ssr: false` **không được phép gọi trực tiếp trong Server Component** (Next.js 16 báo lỗi build) — phải tạo một Client Component mỏng (`ClassroomExplorerLoader.tsx`) chỉ để gọi `dynamic(..., { ssr: false })`, rồi Server Component (trang) render component mỏng đó. Nhờ vậy các trang không cần 3D (danh sách lớp, quản lý học sinh...) vẫn không tải Three.js.
- Thành phần cảnh: `Room` (tường/sàn/cửa/cửa sổ/rèm), `FrontArea` (bảng/bục giảng/bàn giáo viên), `StudentDesk` (hỗ trợ capacity 1 hoặc 2), `CeilingFan` (quay bằng `useFrame`), `FluorescentLight`, `PersonFigure` (dùng chung cho giáo viên/học sinh), `ClassroomExplorer` (Canvas + Drei `OrbitControls`, giới hạn góc/khoảng zoom hợp lý cho một phòng học).
- **Vị trí camera ban đầu phải nằm trong 4 bức tường**: lần đầu dựng cảnh, camera đặt ở `x = width * 0.7` (0.7 > 0.5 nửa chiều rộng phòng) nên camera nằm **ngoài** tường phải, nhìn sát vào mặt ngoài bức tường — toàn bộ khung hình chỉ thấy một màu phẳng, trông như cảnh bị lỗi dù WebGL vẫn render đúng (xác minh bằng cách đếm draw call thực tế, không chỉ nhìn ảnh chụp). Đã sửa bằng công thức giữ `|x| < width/2` và `0 < z < depth` (xem `ClassroomExplorer.tsx`). Bài học: với scene 3D, luôn kiểm tra vị trí camera nằm trong biên phòng trước khi kết luận "render lỗi" từ ảnh chụp màn hình.
- **Nhân vật**: khối hộp/trụ ghép (đầu, thân, tay, chân), bo góc nhẹ bằng `RoundedBox` của Drei, không dùng texture ảnh — màu sắc và hình khối tóc lấy từ avatar preset. Đồng phục: áo trắng/sơ mi + quần/váy xanh/đen theo preset — đúng tinh thần "quen thuộc với trường học Việt Nam" mà không cần mô hình phức tạp.
- **Chọn học sinh**: dùng event `onClick` có sẵn của React Three Fiber trên mesh nhân vật (raycast tự động) → set `selectedStudentId` trong Zustand store → highlight bằng viền sáng (Drei `<Outlines>`) + mở panel thông tin bên cạnh canvas.
- **Hiệu năng**: không shadow map (dùng ánh sáng ambient + vài directional/point nhẹ để tạo chiều sâu mà không tốn chi phí), giới hạn `pixelRatio` tối đa 1.5, tái sử dụng `geometry`/`material` qua `useMemo`/module-level constants để giảm số draw call, không tải asset ngoài (không phụ thuộc mạng/dịch vụ trả phí) — ứng dụng vẫn chạy được 100% nếu không có asset ngoài vì toàn bộ là primitives.
- **Fallback**: vì không dùng GLB/GLTF ngoài ở bản MVP, không có rủi ro asset lỗi tải; nếu sau này thêm model GLB thật, bọc bằng `<Suspense>` + fallback primitive tương ứng.

## 5. Sắp xếp chỗ ngồi — luồng tương tác

`SeatingEditor.tsx` là component 3D riêng cho trang này (không dùng chung `ClassroomExplorer` của mục 4, vì 2 trang có logic tương tác khác hẳn nhau — tách riêng cho đúng tinh thần "mỗi component một việc rõ ràng"):

1. Click học sinh A → chọn (`selectedId` lưu bằng `useState` cục bộ trong `SeatingEditor`, chỉ ở client, chưa đụng DB).
2. Click học sinh B → hoán đổi chỗ giữa A và B trong **pending diff** cục bộ (`Record<studentId, seatId | null>`, khởi tạo từ dữ liệu server). Click một bàn còn trống (kiểm tra capacity theo pending diff) → chuyển A vào đó. Mọi thao tác chỉ cập nhật state cục bộ, cảnh 3D re-render theo diff tạm để giáo viên thấy trước kết quả — chưa gọi server.
3. Nút **Lưu**: chỉ gửi những học sinh có `seatId` thay đổi so với dữ liệu gốc lên Server Action `commitSeatChangesAction`, chạy trong `prisma.$transaction` (kiểm tra lại capacity + cross-class ngay trong transaction trước khi ghi), rồi `revalidatePath`.
4. Sau khi lưu thành công, Server Component (trang) nhận dữ liệu mới → truyền `key={assignmentSignature}` (chuỗi nối `studentId:seatId` của toàn lớp) xuống `SeatingEditorLoader` → key đổi khiến React **remount** `SeatingEditor`, tự động reset pending diff về đúng dữ liệu mới mà không cần `useEffect`/ref đồng bộ state (tránh đúng 2 rule ESLint chặt đã nêu ở mục 10).
5. Nút **Hủy**: reset pending diff về dữ liệu gốc (không remount, không gọi server).

Cách này đồng bộ 3 nơi (DB, danh sách học sinh, 3D) vì cả 3 đều đọc từ cùng một nguồn dữ liệu sau khi `commit` — không có state trùng lặp lưu riêng ở nhiều chỗ.

**Lỗi thật phát hiện khi test**: giữa chân bàn và chân ghế (xem `StudentDesk.tsx`) có nhiều khoảng trống không có mesh nào — tia raycast của React Three Fiber click vào giữa bàn trống sẽ không trúng gì, rơi vào `onPointerMissed` (xử lý thành "bỏ chọn" thay vì "chuyển vào bàn này"). Đã sửa bằng cách thêm 1 `mesh` vô hình (`meshBasicMaterial transparent opacity={0}`) kích thước phủ cả bàn+ghế làm vùng click, gắn `onClick` ở `<group>` bao ngoài mỗi seat. Bài học: với UI click dựa trên raycasting, luôn cần vùng hit-area đủ lớn, không dựa vào việc "trúng đúng hình khối nhìn thấy được".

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
      layout.tsx                           # fetch teacher, DashboardNav
      lop-hoc/page.tsx                     # danh sách lớp
      lop-hoc/[classId]/layout.tsx         # ownership check 1 lần + header + ClassTabs
      lop-hoc/[classId]/page.tsx           # tab Tổng quan
      lop-hoc/[classId]/hoc-sinh/page.tsx
      lop-hoc/[classId]/3d/page.tsx
      lop-hoc/[classId]/cho-ngoi/page.tsx
      lop-hoc/[classId]/chia-nhom/page.tsx
    not-found.tsx    # 404 tiếng Việt (mặc định của Next.js là tiếng Anh)
    layout.tsx
  proxy.ts          # Next.js 16: thay cho middleware.ts (xem mục 9) — đặt trong src/ vì dùng --src-dir
  actions/        # auth.ts, class.ts, student.ts, layout.ts, seat.ts, group.ts, avatar.ts
  services/       # business logic — xem mục 2 (+ *.test.ts cho class/student/seat/group)
  components/
    ui/           # shadcn
    auth/         # LoginForm, RegisterForm
    layout/       # DashboardNav, ClassTabs
    classroom/    # dialog/form quản lý lớp, học sinh, layout, avatar giáo viên (2D)
    scene3d/      # Three.js/R3F — xem mục 4; ClassroomExplorer (xem) và SeatingEditor (sửa)
                  # là 2 component Canvas riêng biệt, mỗi cái 1 Loader.tsx để gọi
                  # next/dynamic({ssr:false}) (bắt buộc nằm trong Client Component)
  lib/
    prisma.ts, session.ts, errors.ts, action-state.ts, labels.ts
    avatar-presets.ts, group-algorithm.ts (+ test)
    validations/    # zod schemas theo domain
.env.example
```

## 8. UI states & error handling

Mọi trang tải dữ liệu bắt buộc có 4 trạng thái: loading (`loading.tsx` hoặc skeleton), success, empty (ví dụ "Chưa có lớp học nào — tạo lớp đầu tiên"), error (`error.tsx` + thông báo tiếng Việt, không lộ chi tiết kỹ thuật). Mọi form bắt buộc: validate required/invalid (Zod + hiển thị lỗi theo field), trạng thái submitting (disable nút + spinner), thông báo thành công/thất bại (toast shadcn).

## 9. Ghi chú framework (các bản cài thực tế khác đáng kể so với kiến thức huấn luyện)

`create-next-app@latest` đã cài **Next.js 16.4.6** — đã đọc `node_modules/next/dist/docs/` trước khi code vì framework này có breaking changes so với Next 14/15:

- **`middleware.ts` → `proxy.ts`**: tên file và tên hàm export đổi thành `proxy()`. Dùng cho bảo vệ route ở mục 3.
- **Cache Components bật mặc định** (`cacheComponents: true` trong `next.config.ts` do scaffold tạo ra) — biến Server Component thành prerender-tĩnh-theo-mặc-định, chỉ phần trong `<Suspense>`/dùng `connection()` mới chạy động. Vì Class3D là dashboard đăng nhập, gần như mọi trang đều đọc session + dữ liệu riêng của giáo viên → không có "phần tĩnh" nào đáng kể để tận dụng. **Đã tắt `cacheComponents` trong `next.config.ts`**, dùng mô hình "dynamic by default" quen thuộc.
- `params`/`searchParams` trong page/layout/route handler vẫn là `Promise`, luôn phải `await`.
- `cookies()`/`headers()` vẫn là async, phải `await` — quan trọng vì session tự xây dựng đọc/ghi cookie qua các API này.

**Prisma 7.10.1**: datasource URL không còn khai báo trong `schema.prisma` mà chuyển vào `prisma7.config.ts` (`prisma init` tự đặt tên file có số phiên bản). File config này chỉ phục vụ **CLI** (`migrate`, `db pull`...); `PrismaClient` lúc runtime lấy connection string riêng qua driver adapter (`@prisma/adapter-pg`) trong `src/lib/prisma.ts`, không đọc từ file config đó. Type `Datasource` của bản 7.10.1 chỉ có trường `url` (không có `directUrl`), nên: `prisma7.config.ts.datasource.url` = connection **trực tiếp** (`DIRECT_URL` — migrate cần giữ 1 session), còn `src/lib/prisma.ts` dùng connection **pooled** (`DATABASE_URL`) cho app lúc chạy.

## 10. Ghi chú UI (shadcn trên nền Base UI, không phải Radix)

`npx shadcn@latest init` ở bản này sinh component dùng **`@base-ui/react`** làm primitive (không phải Radix UI như đa số hướng dẫn shadcn khác) — vài khác biệt quan trọng phát hiện khi build Phase 3:

- **Không có `asChild`**: Base UI dùng prop `render` để "biến" trigger/button thành phần tử khác. Thay `<DialogTrigger asChild><Button>...</Button></DialogTrigger>` bằng `<DialogTrigger render={<Button>...</Button>} />`.
- **`<Button render={<Link .../>}>` cần thêm `nativeButton={false}`**: mặc định Base UI Button giả định phần tử thay thế là `<button>` thật; dùng để render `<Link>` (thẻ `<a>`) phải tắt cờ này, nếu không sẽ có warning trong console.
- **`<Select>` không tự suy ra label hiển thị từ `<SelectItem>`**: phải truyền `items={{ VALUE: "Nhãn hiển thị" }}` vào `<Select>` thì `<SelectValue>` mới hiện đúng nhãn tiếng Việt thay vì hiện raw enum value (ví dụ "GRADE_6" thay vì "Khối 6"). Đây là bug thật đã phát hiện và sửa khi test trên trình duyệt, không phải chỉ lý thuyết.
- **ESLint (`eslint-config-next` 16) có 2 rule `react-hooks` mới rất chặt**: `set-state-in-effect` (cấm gọi `setState` đồng bộ trong `useEffect`) và `refs` (cấm đọc/ghi `ref.current` trong lúc render, kể cả pattern "so sánh ref với giá trị trước đó" chính thức trong tài liệu React). Hệ quả: mẫu "đóng dialog khi Server Action thành công" không thể dùng `useActionState` + `useEffect`/ref như thường thấy — phải chuyển sang gọi action thủ công trong `onSubmit` (qua `useTransition`), set state ngay trong handler (xem `class-form-dialog.tsx`, `student-form-dialog.tsx`).
- **Chọn item trong `<Select>` qua "pointer event" giả lập không đáng tin 100%**: khi test tự động, đôi khi phải click lại; đã xác minh hành vi thật (không phải bug code) bằng cách thử nhiều lần và kiểm tra URL/DOM state sau mỗi lần.

## 11. Điều chỉnh so với schema phác thảo của bạn

- Thêm `Teacher.avatarId`: schema phác thảo bạn gửi không có trường avatar cho giáo viên, nhưng Module 4 yêu cầu "giáo viên nam/nữ preset" — cần một nơi lưu lựa chọn này.
- Dùng `passwordHash` (đúng như gợi ý gốc của bạn): sau khi chuyển DB sang Neon và bỏ Supabase, không còn provider xác thực ngoài nào để tham chiếu — mật khẩu băm bằng `bcryptjs`, lưu trực tiếp ở `Teacher.passwordHash`.
- Chi tiết đầy đủ và lý do từng bảng: xem `DATABASE_DESIGN.md`.
