/**
 * description:    종목 상세. 현재가와 주가 그래프, 재무 지표, 주가 수준
 * author:         siheon jung
 * created date:   2026-12-31
 */

import { Suspense } from "react";
import { signed, stockInsight } from "@/lib/insights";
import { getStock } from "@/lib/stocks";
import ChartCard from "./ChartCard";
import Financials from "./Financials";
import { Failed, Loading } from "./Status";
import ValuationTable from "./ValuationTable";

/** 종목 상세 정보 */
export default async function StockDetail({ priceCode }: { priceCode: string }) {
  let stock: Awaited<ReturnType<typeof getStock>>;
  try {
    stock = await getStock(priceCode);
  } catch (error) {
    console.error(error);
    return <Failed />;
  }

  return (
    <>
      <section>
        <h2 data-subject={`${stock.name} (${stock.id})`} data-ref="섹션">
          {stock.name}
        </h2>
        <article className="card stock-info">
          <p className="comment">
            # {stock.id} · {stock.market}
          </p>
          <dl className="facts" data-ref="현재가">
            <dt>현재가</dt>
            <dd>
              <span className="number">{stock.price}</span>
              {stock.unit} <span className={stock.change < 0 ? "down" : "up"}>{signed(stock.change, 2)}%</span>
            </dd>
            <dt>시가총액</dt>
            <dd className="number">{stock.marketCap}</dd>
          </dl>
        </article>
        {stock.prices.length > 1 && (
          <ChartCard
            name="주가"
            description="최근 10년 종가"
            series={[{ name: "종가", points: stock.prices }]}
            digits={stock.digits}
            unit={stock.unit}
            insight={stockInsight(stock.prices)}
          />
        )}
      </section>
      <Suspense fallback={<Loading />}>
        <Financials stockId={stock.id} />
      </Suspense>
      {stock.valuation && <ValuationTable valuation={stock.valuation} />}
    </>
  );
}
