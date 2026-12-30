/**
 * description:    기록 페이지의 버튼을 눌렀을 때 서버에서 실행하는 일 (로그인, 저장, 삭제)
 * author:         siheon jung
 * created date:   2026-12-31
 */

"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth } from "@/lib/auth";
import { addTrade, deleteTrade, savePrinciples, sellTrade, updateTrade } from "@/lib/journal";

/** 구글 로그인 화면으로 보낸다 */
export async function signIn() {
  const origin = (await headers()).get("origin");
  const auth = await getAuth();
  const { data } = await auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${origin}/auth/callback` },
  });
  redirect(data.url ?? "/journal?error=login");
}

/** 이 브라우저에서 로그아웃한다 */
export async function signOut() {
  const auth = await getAuth();
  await auth.signOut({ scope: "local" });
  redirect("/journal");
}

/** 폼에서 글자를 꺼낸다 */
const text = (form: FormData, name: string) => String(form.get(name) ?? "").trim();
/** 폼에서 글자를 꺼낸다. 비어 있으면 null */
const optional = (form: FormData, name: string) => text(form, name) || null;
/** 폼에서 가격을 꺼낸다. 비어 있으면 null */
const price = (form: FormData, name: string) => (text(form, name) ? Number(text(form, name)) : null);

const SAVED = "저장했습니다.";

/** 저장을 실행하고 화면에 보여줄 문장을 돌려준다 */
async function save(work: Promise<void>) {
  try {
    await work;
  } catch (error) {
    console.error(error);
    return "저장하지 못했습니다. 날짜와 가격을 확인하거나 다시 로그인해 주세요.";
  }
  revalidatePath("/journal");
  return SAVED;
}

/** 폼에서 매수 내용을 꺼낸다 */
function purchase(form: FormData) {
  return {
    buy_date: text(form, "buy_date"),
    buy_price: Number(text(form, "buy_price")),
    reason: text(form, "reason"),
    target_price: price(form, "target_price"),
    target_date: optional(form, "target_date"),
  };
}

/** 행동원칙 저장 */
export async function submitPrinciples(form: FormData) {
  return save(savePrinciples(text(form, "content")));
}

/** 거래 추가 */
export async function submitTrade(form: FormData) {
  const message = await save(
    addTrade({ price_code: text(form, "price_code"), stock_name: text(form, "stock_name"), ...purchase(form) }),
  );
  if (message === SAVED) {
    redirect("/journal"); // 입력 폼을 닫아 두 번 저장하지 않게 한다
  }
  return message;
}

/** 거래 수정 */
export async function submitEdit(form: FormData) {
  return save(
    updateTrade({
      id: text(form, "id"),
      ...purchase(form),
      sell_date: optional(form, "sell_date"),
      sell_price: price(form, "sell_price"),
    }),
  );
}

/** 매도 완료로 저장 */
export async function submitSell(form: FormData) {
  return save(sellTrade(text(form, "id"), text(form, "sell_date"), Number(text(form, "sell_price"))));
}

/** 거래 삭제 */
export async function submitDelete(form: FormData) {
  return save(deleteTrade(text(form, "id")));
}
