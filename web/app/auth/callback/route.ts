/**
 * description:    구글 로그인을 마치고 돌아오는 주소
 * author:         siheon jung
 * created date:   2026-12-31
 */

import { type NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";

/** 구글 로그인을 마치고 돌아오는 주소. 받은 코드를 로그인 상태로 바꾼다. */
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  if (code) {
    const auth = await getAuth();
    const { error } = await auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(new URL("/journal", request.url));
    }
  }
  return NextResponse.redirect(new URL("/journal?error=login", request.url));
}
