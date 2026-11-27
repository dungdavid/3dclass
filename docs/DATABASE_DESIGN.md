# Class3D — Thiết kế Database

## 1. Sơ đồ quan hệ (tóm tắt)

```
Teacher 1──* Class 1──1 ClassroomLayout 1──* Seat 1──* StudentSeat *──1 Student
                 │                                                        │
                 └─────────────────────* StudentGroup 1──* GroupMember ───┘
```

- 1 giáo viên có nhiều lớp. 1 lớp có đúng 1 cấu hình lưới (`ClassroomLayout`). 1 lưới có nhiều `Seat` (mỗi ô là một bàn, có `capacity`). 1 `Seat` có thể có nhiều `StudentSeat` (nhiều học sinh ngồi chung bàn, tối đa = `capacity`). 1 học sinh có tối đa 1 `StudentSeat` đang hoạt động (ràng buộc bằng PK).
- 1 lớp có nhiều `StudentGroup` (của lần chia nhóm hiện tại). 1 học sinh có tối đa 1 `GroupMember` đang hoạt động.

## 2. Prisma schema

```prisma
enum Gender {
  MALE
  FEMALE
}

enum Grade {
  GRADE_6
  GRADE_7
  GRADE_8
  GRADE_9
}

model Teacher {
  id           String   @id @default(cuid())
  email        String   @unique
  passwordHash String // bcrypt, không bao giờ lưu/trả plaintext
  fullName     String
  avatarId     String   @default("teacher_male") // tham chiếu catalog preset trong code, không có bảng riêng
  classes      Class[]
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
}

model Class {
  id          String            @id @default(cuid())
  teacherId   String
  teacher     Teacher           @relation(fields: [teacherId], references: [id], onDelete: Cascade)
  name        String
  grade       Grade
  schoolYear  String            // ví dụ "2026-2027", validate bằng Zod regex
  description String?
  students    Student[]
  layout      ClassroomLayout?
  groups      StudentGroup[]
  createdAt   DateTime          @default(now())
  updatedAt   DateTime          @updatedAt

  @@index([teacherId])
}

model Student {
  id          String       @id @default(cuid())
  classId     String
  class       Class        @relation(fields: [classId], references: [id], onDelete: Cascade)
  fullName    String
  gender      Gender
  avatarId    String       @default("male_1") // phải cùng gender với preset, validate ở service
  seat        StudentSeat?
  groupMember GroupMember?
  createdAt   DateTime     @default(now())
  updatedAt   DateTime     @updatedAt

  @@index([classId])
  @@index([classId, gender]) // phục vụ lọc theo giới tính
}

model ClassroomLayout {
  id              String   @id @default(cuid())
  classId         String   @unique
  class           Class    @relation(fields: [classId], references: [id], onDelete: Cascade)
  rows            Int      @default(5)
  columns         Int      @default(4)
  defaultCapacity Int      @default(2) // sức chứa mặc định mỗi bàn khi sinh Seat
  configuration   Json?    // { gaps: Array<{ row: number; column: number }> } — ô lối đi, không có bàn
  seats           Seat[]
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
}

model Seat {
  id          String        @id @default(cuid())
  layoutId    String
  layout      ClassroomLayout @relation(fields: [layoutId], references: [id], onDelete: Cascade)
  row         Int
  column      Int
  capacity    Int           @default(2)
  assignments StudentSeat[]
  createdAt   DateTime      @default(now())

  @@unique([layoutId, row, column])
}

model StudentSeat {
  studentId  String   @id // ràng buộc: 1 học sinh chỉ có 1 chỗ đang hoạt động
  student    Student  @relation(fields: [studentId], references: [id], onDelete: Cascade)
  seatId     String
  seat       Seat     @relation(fields: [seatId], references: [id], onDelete: Cascade)
  assignedAt DateTime @default(now())

  @@index([seatId])
}

model StudentGroup {
  id         String        @id @default(cuid())
  classId    String
  class      Class         @relation(fields: [classId], references: [id], onDelete: Cascade)
  name       String        // "Nhóm 1", "Nhóm 2", ... sinh tự động
  groupIndex Int           // dùng để map màu ổn định trong 3D
  members    GroupMember[]
  createdAt  DateTime      @default(now())

  @@unique([classId, groupIndex])
}

model GroupMember {
  studentId String       @id // ràng buộc: 1 học sinh chỉ thuộc 1 nhóm đang hoạt động
  student   Student      @relation(fields: [studentId], references: [id], onDelete: Cascade)
  groupId   String
  group     StudentGroup @relation(fields: [groupId], references: [id], onDelete: Cascade)

  @@index([groupId])
}
```

## 3. Giải thích các ràng buộc quan trọng

| Yêu cầu                                   | Cách đảm bảo                                                                                                                                |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Mỗi học sinh tối đa 1 chỗ đang hoạt động  | `StudentSeat.studentId` là **primary key** (không phải unique thường) → không thể có 2 dòng cho 1 học sinh                                  |
| Không trùng ô trong lưới                  | `Seat` có `@@unique([layoutId, row, column])`                                                                                               |
| Capacity bàn không bị vượt                | Service kiểm tra `count(StudentSeat where seatId = X) < seat.capacity` trong `prisma.$transaction` trước khi insert                         |
| Không gán học sinh sai lớp                | Service kiểm tra `seat.layout.classId === student.classId` trước khi tạo `StudentSeat`, ném lỗi nghiệp vụ nếu sai                           |
| Mỗi học sinh tối đa 1 nhóm đang hoạt động | `GroupMember.studentId` là **primary key**                                                                                                  |
| Chia nhóm lại không ảnh hưởng chỗ ngồi    | `StudentGroup`/`GroupMember` hoàn toàn độc lập với `Seat`/`StudentSeat` — không có khóa ngoại nào nối 2 nhánh này                           |
| Xóa lớp → dọn sạch dữ liệu liên quan      | `onDelete: Cascade` xuyên suốt: xóa `Class` → xóa `Student`, `ClassroomLayout` (→ `Seat` → `StudentSeat`), `StudentGroup` (→ `GroupMember`) |
| Không lưu tọa độ 3D                       | Không có cột x/y/z ở đâu cả — scene 3D tự tính world position từ `Seat.row`/`Seat.column` và kích thước bàn cố định trong code              |

## 4. Transaction

- **Gán/chuyển/hoán đổi chỗ ngồi** (`seat.service.ts`): đọc capacity hiện tại của seat đích, kiểm tra cross-class, rồi `delete` + `create` (hoặc `update`) các dòng `StudentSeat` liên quan trong **1 transaction duy nhất** — đảm bảo không có trạng thái trung gian (ví dụ 1 học sinh bị "mất chỗ" nếu lỗi giữa chừng).
- **Chia nhóm lại** (`group.service.ts`): xóa toàn bộ `StudentGroup`/`GroupMember` cũ của lớp và tạo bộ mới trong 1 transaction — nếu lỗi giữa chừng, rollback về trạng thái nhóm cũ, không để lớp ở trạng thái "nửa chia nhóm".
- **Sửa cấu hình lưới** (`layout.service.ts`): nếu rows/columns/gaps thay đổi khiến một số `Seat` bị xóa, `onDelete: Cascade` tự xóa `StudentSeat` tương ứng (học sinh đó trở thành "chưa có chỗ"). UI phải cảnh báo giáo viên trước khi lưu thay đổi layout nếu lớp đã có học sinh được gán chỗ.

## 5. Điều chỉnh so với schema phác thảo bạn gửi

| Thay đổi                                       | Lý do                                                                                                                                            |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Giữ `passwordHash` (bcrypt)                    | DB chuyển sang Neon (dedicated, không còn Supabase) → tự xây session, mật khẩu băm lưu trực tiếp trong bảng — đúng với gợi ý gốc của bạn          |
| Thêm `Teacher.avatarId`                        | Module 4 yêu cầu avatar giáo viên nam/nữ nhưng schema gốc không có trường nào cho việc này                                                       |
| `grade` dùng enum thay vì số nguyên tự do      | Strict typing, tránh giá trị khối ngoài 6-9 lọt vào DB                                                                                           |
| Không tạo bảng `AvatarPreset`                  | Preset là dữ liệu tĩnh, không do giáo viên tạo — lưu trong code (`src/lib/avatar-presets.ts`) để tránh một bảng DB chỉ chứa dữ liệu seed cố định |
| Không lưu toạ độ 3D ở `Seat`/`ClassroomLayout` | Đúng yêu cầu của bạn — tính từ `row`/`column` khi render                                                                                         |

## 6. Index

- `Class.teacherId` — truy vấn "lớp của giáo viên hiện tại" là truy vấn phổ biến nhất.
- `Student.classId` và `Student.classId+gender` — phục vụ danh sách học sinh theo lớp và lọc theo giới tính (Module 2).
- `StudentSeat.seatId`, `GroupMember.groupId` — phục vụ đếm số học sinh/bàn và liệt kê thành viên nhóm.
