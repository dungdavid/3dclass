import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const SESSION_COOKIE = "class3d_session";
const PUBLIC_PATHS = ["/", "/dang-nhap", "/dang-ky"];

async function hasValidSession(request: NextRequest): Promise<boolean> {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return false;

  const secret = process.env.AUTH_SECRET;
  if (!secret) return false;

  try {
    await jwtVerify(token, new TextEncoder().encode(secret));
    return true;
  } catch {
    return false;
  }
}

// Chỉ chặn truy cập trái phép vào route riêng tư ở đây (kiểm tra JWT, nhẹ,
// chạy trên Edge). Không redirect "đã đăng nhập thì rời khỏi trang khách"
// ở tầng này: chữ ký JWT còn hợp lệ không đảm bảo giáo viên đó còn tồn tại
// trong DB (ví dụ tài khoản vừa bị xóa) — nếu làm vậy, một cookie còn hợp lệ
// chữ ký nhưng trỏ tới giáo viên đã xóa sẽ tạo vòng lặp redirect vô hạn giữa
// proxy (nói "đã đăng nhập") và layout (tra DB, trả về chưa đăng nhập).
// Logic "đã đăng nhập thì chuyển sang /lop-hoc" do chính trang (auth) tự
// kiểm tra qua getCurrentTeacher() (có tra DB) — xem dang-nhap/dang-ky page.tsx.
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isPublic = PUBLIC_PATHS.includes(pathname);
  const authenticated = await hasValidSession(request);

  if (!isPublic && !authenticated) {
    return NextResponse.redirect(new URL("/dang-nhap", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
