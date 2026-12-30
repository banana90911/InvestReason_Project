/**
 * description:    시장 페이지
 * author:         siheon jung
 * created date:   2026-12-31
 */

import Link from "next/link";
import type { ReactNode } from "react";
import ChartCard from "@/components/ChartCard";
import {
  breadthInsight,
  capeInsight,
  creditInsight,
  exchangeInsight,
  fearInsight,
  foreignInsight,
  indexInsight,
  inflationInsight,
  koreaCreditInsight,
  liquidityInsight,
  longRateInsight,
  rateExpectationInsight,
  yieldCurveInsight,
} from "@/lib/insights";
import { getMarketData, MARKET } from "@/lib/market";

const RANGES = [1, 3, 10];

const INDEXES = ["us_sp500", "kr_kospi", "us_nasdaq", "kr_kosdaq"] as const;

/** 번호와 제목이 붙은 카드 묶음 */
function Section({ number, title, children }: { number: number; title: string; children: ReactNode }) {
  return (
    <section>
      <h2 data-ref="섹션">
        <span className="number">{number}</span> {title}
      </h2>
      <div className="cards">{children}</div>
    </section>
  );
}

/** 시장 페이지 */
export default async function MarketPage({ searchParams }: { searchParams: Promise<{ years?: string }> }) {
  let years = Number((await searchParams).years);
  if (!RANGES.includes(years)) {
    years = 3;
  }
  const { series, percentiles, trends } = await getMarketData(years);

  return (
    <>
      <div className="page-head">
        <h1>시장</h1>
        <nav className="ranges" aria-label="그래프 기간">
          {RANGES.map((range) => (
            <Link key={range} href={`/?years=${range}`} scroll={false} aria-current={range === years ? "true" : undefined}>
              {range}년
            </Link>
          ))}
        </nav>
      </div>

      <Section number={1} title="주요 지수와 시장 폭">
        {INDEXES.map((id) => (
          <ChartCard
            key={id}
            {...MARKET[id]}
            series={[
              { name: "종가", points: series[id] },
              { name: "200일 평균선", points: series[`${id}_ma200`] },
            ]}
            insight={indexInsight(trends[id])}
          />
        ))}
        <ChartCard
          {...MARKET.us_equal_weight_ratio}
          series={[{ name: "RSP ÷ SPY", points: series.us_equal_weight_ratio }]}
          insight={breadthInsight(series.us_equal_weight_ratio)}
        />
      </Section>

      <Section number={2} title="금리">
        <ChartCard
          {...MARKET.us_treasury_2y}
          series={[
            { name: "국채 2년", points: series.us_treasury_2y },
            { name: "기준금리", points: series.us_policy_rate },
          ]}
          insight={rateExpectationInsight(series.us_rate_expectation, "국채 2년")}
        />
        <ChartCard
          {...MARKET.kr_treasury_3y}
          series={[
            { name: "국고채 3년", points: series.kr_treasury_3y },
            { name: "기준금리", points: series.kr_policy_rate },
          ]}
          insight={rateExpectationInsight(series.kr_rate_expectation, "국고채 3년")}
        />
        <ChartCard
          {...MARKET.us_real_10y}
          series={[{ name: "10년 실질금리", points: series.us_real_10y }]}
          insight={longRateInsight(series.us_real_10y)}
        />
        <ChartCard
          {...MARKET.kr_treasury_10y}
          series={[{ name: "국고채 10년", points: series.kr_treasury_10y }]}
          insight={longRateInsight(series.kr_treasury_10y)}
        />
      </Section>

      <Section number={3} title="유동성">
        <ChartCard
          {...MARKET.us_net_liquidity}
          series={[{ name: "순유동성", points: series.us_net_liquidity }]}
          insight={liquidityInsight(series.us_net_liquidity)}
        />
      </Section>

      <Section number={4} title="공포와 신용">
        <ChartCard
          {...MARKET.us_vix}
          series={[{ name: "VIX", points: series.us_vix }]}
          insight={fearInsight(percentiles.us_vix)}
        />
        <ChartCard
          {...MARKET.kr_vkospi}
          series={[{ name: "VKOSPI", points: series.kr_vkospi }]}
          insight={fearInsight(percentiles.kr_vkospi)}
        />
        <ChartCard
          {...MARKET.us_high_yield_spread}
          series={[{ name: "하이일드 스프레드", points: series.us_high_yield_spread }]}
          insight={creditInsight(percentiles.us_high_yield_spread, percentiles.us_vix)}
        />
        <ChartCard
          {...MARKET.kr_credit_spread}
          series={[{ name: "회사채 스프레드", points: series.kr_credit_spread }]}
          insight={koreaCreditInsight(percentiles.kr_credit_spread)}
        />
      </Section>

      <Section number={5} title="경기와 물가">
        <ChartCard
          {...MARKET.us_yield_curve}
          series={[{ name: "10년 − 2년", points: series.us_yield_curve }]}
          baseline={0}
          insight={yieldCurveInsight(series.us_yield_curve, "2년")}
        />
        <ChartCard
          {...MARKET.kr_yield_curve}
          series={[{ name: "10년 − 3년", points: series.kr_yield_curve }]}
          baseline={0}
          insight={yieldCurveInsight(series.kr_yield_curve, "3년")}
        />
        <ChartCard
          {...MARKET.us_core_inflation}
          series={[{ name: "근원물가 상승률", points: series.us_core_inflation }]}
          insight={inflationInsight(series.us_core_inflation)}
        />
        <ChartCard
          {...MARKET.kr_core_inflation}
          series={[{ name: "근원물가 상승률", points: series.kr_core_inflation }]}
          insight={inflationInsight(series.kr_core_inflation)}
        />
      </Section>

      <Section number={6} title="주가 수준">
        <ChartCard
          {...MARKET.us_cape}
          series={[{ name: "CAPE", points: series.us_cape }]}
          insight={capeInsight(percentiles.us_cape)}
        />
      </Section>

      <Section number={7} title="환율과 외국인 수급">
        <ChartCard
          {...MARKET.kr_usdkrw}
          series={[{ name: "원/달러", points: series.kr_usdkrw }]}
          insight={exchangeInsight(series.kr_usdkrw)}
        />
        <ChartCard
          {...MARKET.kr_foreign_net_kospi_20d}
          series={[{ name: "20거래일 합계", points: series.kr_foreign_net_kospi_20d }]}
          baseline={0}
          insight={foreignInsight(series.kr_foreign_net_kospi_20d)}
        />
      </Section>
    </>
  );
}
