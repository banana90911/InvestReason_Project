/**
 * description:    Supabase 로그인 연결과 로그인한 사용자 확인
 * author:         siheon jung
 * created date:   2026-12-31
 */

import { type CookieMethodsServer, createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/** Supabase 연결. 로그인 상태는 브라우저 코드가 읽을 수 없는 쿠키에 저장한다. */
export function createAuth(cookieMethods: CookieMethodsServer) {
  const url = process.env.SUPABASE_URL!;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY!;
  return createServerClient(url, key, {
    cookies: cookieMethods,
    cookieOptions: { httpOnly: true, secure: process.env.NODE_ENV === "production" },
  }).auth;
}

/** 페이지, 서버 액션, 라우트에서 쓰는 로그인 기능 */
export async function getAuth() {
  const store = await cookies();
  return createAuth({
    getAll: () => store.getAll(),
    setAll: (items) => {
      try {
        items.forEach(({ name, value, options }) => store.set(name, value, options));
      } catch {
        // 페이지를 그리는 중에는 쿠키를 쓸 수 없다. 로그인 연장은 proxy.ts가 한다.
      }
    },
  });
}

/** 로그인한 사용자. 로그인하지 않았으면 null */
export async function getUser() {
  const auth = await getAuth();
  const { data } = await auth.getClaims(); // 위조된 로그인 정보인지 서명을 확인한다
  if (!data) {
    return null;
  }
  return { id: data.claims.sub, email: data.claims.email };
}
