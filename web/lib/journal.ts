/**
 * description:    투자 행동원칙과 거래의 조회와 저장
 * author:         siheon jung
 * created date:   2026-12-31
 */

import { getUser } from "./auth";
import { queryAs } from "./db";

export type Trade = {
  id: string;
  price_code: string;
  stock_name: string;
  buy_date: string;
  buy_price: number;
  reason: string;
  target_price: number | null;
  target_date: string | null;
  sell_date: string | null;
  sell_price: number | null;
};

/** 지금 로그인한 사용자로 SQL을 실행한다 */
async function run<Row>(sql: string, params: unknown[] = []) {
  const user = await getUser();
  if (!user) {
    throw new Error("로그인이 필요합니다");
  }
  return queryAs<Row>(user.id, sql, params);
}

/** 행동원칙. 아직 쓰지 않았으면 빈 글 */
export async function getPrinciples() {
  const rows = await run<{ content: string }>("select content from principles");
  return rows[0]?.content ?? "";
}

/** 행동원칙 저장. 이미 있으면 덮어쓴다 */
export async function savePrinciples(content: string) {
  await run("insert into principles (content) values ($1) on conflict (user_id) do update set content = excluded.content", [
    content,
  ]);
}

/** 거래 목록. 최근에 산 순서 */
export async function getTrades() {
  return run<Trade>(`
    select id, price_code, stock_name, reason,
           buy_date::text, buy_price::float8, target_price::float8, target_date::text, sell_date::text, sell_price::float8
    from trades
    order by buy_date desc, id desc`);
}

/** 거래 추가 */
export async function addTrade(trade: Omit<Trade, "id" | "sell_date" | "sell_price">) {
  await run(
    `insert into trades (price_code, stock_name, buy_date, buy_price, reason, target_price, target_date)
     values ($1, $2, $3, $4, $5, $6, $7)`,
    [trade.price_code, trade.stock_name, trade.buy_date, trade.buy_price, trade.reason, trade.target_price, trade.target_date],
  );
}

/** 거래 수정. 매도 내용을 비우면 보유 중으로 돌아간다 */
export async function updateTrade(trade: Omit<Trade, "price_code" | "stock_name">) {
  await run(
    `update trades
     set buy_date = $2, buy_price = $3, reason = $4, target_price = $5, target_date = $6, sell_date = $7, sell_price = $8
     where id = $1`,
    [
      trade.id,
      trade.buy_date,
      trade.buy_price,
      trade.reason,
      trade.target_price,
      trade.target_date,
      trade.sell_date,
      trade.sell_price,
    ],
  );
}

/** 매도한 날짜와 가격 저장 */
export async function sellTrade(id: string, date: string, price: number) {
  await run("update trades set sell_date = $2, sell_price = $3 where id = $1", [id, date, price]);
}

/** 거래 삭제 */
export async function deleteTrade(id: string) {
  await run("delete from trades where id = $1", [id]);
}
