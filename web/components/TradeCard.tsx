/**
 * description:    기록 페이지의 거래 카드
 * author:         siheon jung
 * created date:   2026-12-31
 */

import { submitDelete, submitEdit, submitSell } from "@/app/journal/actions";
import { format, signed } from "@/lib/insights";
import type { Trade } from "@/lib/journal";
import { currency, getPrice } from "@/lib/stocks";
import RecordForm from "./RecordForm";
import { BuyFields, SellFields } from "./TradeFields";

/** 거래 하나. 보유 중이면 현재가로, 팔았으면 판 가격으로 수익률을 보여준다. */
export default async function TradeCard({ trade, today }: { trade: Trade; today: string }) {
  const { unit, digits } = currency(trade.price_code);
  const sold = trade.sell_date !== null;
  const price = sold ? trade.sell_price : await getPrice(trade.price_code);
  const money = (value: number) => `${format(value, digits)}${unit}`;
  const profit = price === null ? null : (price / trade.buy_price - 1) * 100;
  const plan = [trade.target_price && money(trade.target_price), trade.target_date].filter(Boolean).join(" · ");

  return (
    <article className="card trade">
      <header>
        <h3>{trade.stock_name}</h3>
        {profit !== null && <span className={`value ${profit < 0 ? "down" : "up"}`}>{signed(profit, 1)}%</span>}
        <p className="comment"># {sold ? `${trade.buy_date} ~ ${trade.sell_date}` : `${trade.buy_date}부터 보유 중`}</p>
      </header>
      <dl className="facts">
        <dt>산 가격</dt>
        <dd className="number">{money(trade.buy_price)}</dd>
        <dt>{sold ? "판 가격" : "현재가"}</dt>
        <dd className="number">{price === null ? "조회하지 못했습니다" : money(price)}</dd>
        {plan && (
          <>
            <dt>매도 계획</dt>
            <dd className="number">{plan}</dd>
          </>
        )}
        <dt>투자 근거</dt>
        <dd className="reason">{trade.reason}</dd>
      </dl>
      {!sold && (
        <details>
          <summary>매도 완료</summary>
          <RecordForm action={submitSell} button="매도 완료로 저장">
            <input type="hidden" name="id" value={trade.id} />
            <SellFields unit={unit} today={today} trade={trade} required />
          </RecordForm>
        </details>
      )}
      <details>
        <summary>수정</summary>
        <RecordForm action={submitEdit} button="저장">
          <input type="hidden" name="id" value={trade.id} />
          <BuyFields unit={unit} today={today} trade={trade} />
          {sold && <SellFields unit={unit} today={today} trade={trade} required={false} />}
          {sold && <p className="comment wide"># 판 날짜와 가격을 모두 지우면 보유 중으로 돌아갑니다.</p>}
        </RecordForm>
      </details>
      <details>
        <summary>삭제</summary>
        <RecordForm action={submitDelete} button="삭제" question={`${trade.stock_name} 거래를 삭제할까요? 되돌릴 수 없습니다.`}>
          <input type="hidden" name="id" value={trade.id} />
          <p className="comment wide"># 잘못 입력했을 때만 삭제하세요. 팔았다면 매도 완료를 사용하세요.</p>
        </RecordForm>
      </details>
    </article>
  );
}
