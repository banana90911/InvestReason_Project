/**
 * description:    종목 검색 결과 목록
 * author:         siheon jung
 * created date:   2026-12-31
 */

import Link from "next/link";
import type { Stock } from "@/lib/stocks";

type Props = { stocks: Stock[]; selected?: string; params: Record<string, string> };

/** 종목 검색 결과. 누르면 지금 주소에 stock을 붙인다. params는 유지할 검색 조건 */
export default function StockList({ stocks, selected, params }: Props) {
  return (
    <ul className="results">
      {stocks.map((stock) => (
        <li key={stock.priceCode}>
          <Link
            href={{ query: { ...params, stock: stock.priceCode } }}
            scroll={false}
            aria-current={stock.priceCode === selected ? "true" : undefined}
          >
            <span className="name">{stock.name}</span>
            <span className="comment">
              {stock.id} · {stock.market}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
