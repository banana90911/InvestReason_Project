/**
 * description:    페이지를 열기 전에 실행되는 코드. 로그인 연장
 * author:         siheon jung
 * created date:   2026-12-31
 */

import { type NextRequest, NextResponse } from "next/server";
import { createAuth } from "@/lib/auth";

/** 기록 페이지를 열기 전에 만료된 로그인을 연장한다 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const auth = createAuth({
    getAll: () => request.cookies.getAll(),
    setAll: (items, headers) => {
      items.forEach(({ name, value }) => request.cookies.set(name, value));
      response = NextResponse.next({ request });
      items.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
    },
  });
  await auth.getClaims();
  return response;
}

export const config = { matcher: "/journal" };
