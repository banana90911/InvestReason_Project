/**
 * description:    거래의 매수, 매도 입력 칸
 * author:         siheon jung
 * created date:   2026-12-31
 */

import type { Trade } from "@/lib/journal";

/** 매수 입력 칸. trade가 있으면 그 값을 채워 수정에 쓴다. */
export function BuyFields({ unit, today, trade }: { unit: string; today: string; trade?: Trade }) {
  return (
    <>
      <label>
        산 날짜
        <input name="buy_date" type="date" required max={today} defaultValue={trade?.buy_date ?? today} />
      </label>
      <label>
        산 가격 ({unit})
        <input name="buy_price" type="number" required min="0.0001" step="any" defaultValue={trade?.buy_price} />
      </label>
      <label>
        팔 날짜 (선택)
        <input name="target_date" type="date" defaultValue={trade?.target_date ?? ""} />
      </label>
      <label>
        팔 가격 ({unit}, 선택)
        <input name="target_price" type="number" min="0.0001" step="any" defaultValue={trade?.target_price ?? ""} />
      </label>
      <label className="wide">
        투자 근거
        <textarea name="reason" rows={3} required defaultValue={trade?.reason} placeholder="왜 샀는지, 어떤 일이 생기면 생각을 바꿀지 적어보세요" />
      </label>
    </>
  );
}

/** 매도 입력 칸 */
export function SellFields({ unit, today, trade, required }: { unit: string; today: string; trade: Trade; required: boolean }) {
  return (
    <>
      <label>
        판 날짜
        <input name="sell_date" type="date" required={required} min={trade.buy_date} max={today} defaultValue={trade.sell_date ?? today} />
      </label>
      <label>
        판 가격 ({unit})
        <input name="sell_price" type="number" required={required} min="0.0001" step="any" defaultValue={trade.sell_price ?? ""} />
      </label>
    </>
  );
}
