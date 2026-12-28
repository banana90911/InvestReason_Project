import Link from "next/link";
import type { ReactNode } from "react";
import ChartCard from "@/components/ChartCard";
import {
  breadthInsight,
  creditInsight,
  exchangeInsight,
  foreignInsight,
  indexInsight,
  inflationInsight,
  liquidityInsight,
  longRateInsight,
  percentileInsight,
  rateExpectationInsight,
  yieldCurveInsight,
} from "@/lib/insights";
import { getMarketData } from "@/lib/market";

const RANGES = [1, 3, 10];

const INDEXES = [
  { id: "us_sp500", name: "S&P500", description: "미국 대표 기업 500개" },
  { id: "kr_kospi", name: "KOSPI", description: "한국 유가증권시장" },
  { id: "us_nasdaq", name: "나스닥", description: "미국 기술주 중심" },
  { id: "kr_kosdaq", name: "KOSDAQ", description: "한국 중소·기술주 중심" },
];

const FEAR = {
  high: "시장이 크게 흔들릴 것이라는 불안이 높은 구간입니다. 미리 정한 원칙대로 움직이는지 점검할 때입니다.",
  middle: "불안이 평소 범위에 있습니다.",
  low: "시장이 매우 평온하게 보고 있습니다.",
};

function Section({ number, title, children }: { number: number; title: string; children: ReactNode }) {
  return (
    <section>
      <h2>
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

      <Section number={1} title="시장은 지금 어디에 있나">
        {INDEXES.map((index) => (
          <ChartCard
            key={index.id}
            name={index.name}
            description={index.description}
            series={[
              { name: "종가", points: series[index.id] },
              { name: "200일 평균선", points: series[`${index.id}_ma200`] },
            ]}
            digits={2}
            unit="pt"
            insight={indexInsight(trends[index.id])}
          />
        ))}
        <ChartCard
          name="시장 폭 (RSP ÷ SPY)"
          description="오르면 여러 종목으로 확산, 내리면 대형주 쏠림"
          series={[{ name: "RSP ÷ SPY", points: series.us_equal_weight_ratio }]}
          digits={4}
          unit="배"
          insight={breadthInsight(series.us_equal_weight_ratio)}
        />
      </Section>

      <Section number={2} title="돈의 값은 어떤가">
        <ChartCard
          name="미국 단기 금리"
          description="국채 2년, 시장이 예상하는 금리"
          series={[
            { name: "국채 2년", points: series.us_treasury_2y },
            { name: "기준금리", points: series.us_policy_rate },
          ]}
          digits={2}
          unit="%"
          insight={rateExpectationInsight(series.us_rate_expectation, "국채 2년")}
        />
        <ChartCard
          name="한국 단기 금리"
          description="국고채 3년, 시장이 예상하는 금리"
          series={[
            { name: "국고채 3년", points: series.kr_treasury_3y },
            { name: "기준금리", points: series.kr_policy_rate },
          ]}
          digits={2}
          unit="%"
          insight={rateExpectationInsight(series.kr_rate_expectation, "국고채 3년")}
        />
        <ChartCard
          name="미국 10년 실질금리"
          description="물가 상승분을 뺀 장기 이자"
          series={[{ name: "10년 실질금리", points: series.us_real_10y }]}
          digits={2}
          unit="%"
          insight={longRateInsight(series.us_real_10y)}
        />
        <ChartCard
          name="한국 국고채 10년"
          description="한국의 장기 금리"
          series={[{ name: "국고채 10년", points: series.kr_treasury_10y }]}
          digits={2}
          unit="%"
          insight={longRateInsight(series.kr_treasury_10y)}
        />
      </Section>

      <Section number={3} title="시장에 돈이 얼마나 도는가">
        <ChartCard
          name="미국 순유동성"
          description="연준 총자산 − 재무부 계좌 − 역레포"
          series={[{ name: "순유동성", points: series.us_net_liquidity }]}
          digits={2}
          unit="조 달러"
          insight={liquidityInsight(series.us_net_liquidity)}
        />
      </Section>

      <Section number={4} title="사람들은 얼마나 불안해하는가">
        <ChartCard
          name="VIX"
          description="미국 공포 지수"
          series={[{ name: "VIX", points: series.us_vix }]}
          digits={2}
          unit="pt"
          insight={percentileInsight(percentiles.us_vix, FEAR)}
        />
        <ChartCard
          name="VKOSPI"
          description="한국 공포 지수"
          series={[{ name: "VKOSPI", points: series.kr_vkospi }]}
          digits={2}
          unit="pt"
          insight={percentileInsight(percentiles.kr_vkospi, FEAR)}
        />
        <ChartCard
          name="미국 하이일드 스프레드"
          description="신용이 낮은 기업이 더 내는 이자"
          series={[{ name: "하이일드 스프레드", points: series.us_high_yield_spread }]}
          digits={2}
          unit="%p"
          insight={creditInsight(percentiles.us_high_yield_spread, percentiles.us_vix)}
        />
        <ChartCard
          name="한국 회사채 스프레드"
          description="회사채 AA- 3년 − 국고채 3년"
          series={[{ name: "회사채 스프레드", points: series.kr_credit_spread }]}
          digits={2}
          unit="%p"
          insight={percentileInsight(percentiles.kr_credit_spread, {
            high: "기업이 돈을 빌리기 어려워진 구간입니다. 급하게 커지고 있는지 확인합니다.",
            middle: "신용시장은 평소 범위에 있습니다.",
            low: "돈을 빌려주는 쪽이 부도 위험을 낮게 보고 있습니다.",
          })}
        />
      </Section>

      <Section number={5} title="경기와 물가는 어떤가">
        <ChartCard
          name="미국 장단기 금리차"
          description="국채 10년 − 2년"
          series={[{ name: "10년 − 2년", points: series.us_yield_curve }]}
          digits={2}
          unit="%p"
          zeroLine
          insight={yieldCurveInsight(series.us_yield_curve, "2년")}
        />
        <ChartCard
          name="한국 장단기 금리차"
          description="국고채 10년 − 3년"
          series={[{ name: "10년 − 3년", points: series.kr_yield_curve }]}
          digits={2}
          unit="%p"
          zeroLine
          insight={yieldCurveInsight(series.kr_yield_curve, "3년")}
        />
        <ChartCard
          name="미국 근원물가 상승률"
          description="식품·에너지 제외, 1년 전 대비"
          series={[{ name: "근원물가 상승률", points: series.us_core_inflation }]}
          digits={2}
          unit="%"
          insight={inflationInsight(series.us_core_inflation)}
        />
        <ChartCard
          name="한국 근원물가 상승률"
          description="농산물·석유류 제외, 1년 전 대비"
          series={[{ name: "근원물가 상승률", points: series.kr_core_inflation }]}
          digits={2}
          unit="%"
          insight={inflationInsight(series.kr_core_inflation)}
        />
      </Section>

      <Section number={6} title="지금 가격은 비싼가">
        <ChartCard
          name="미국 CAPE"
          description="주가 ÷ 10년 평균 이익, 항상 전체 기간"
          series={[{ name: "CAPE", points: series.us_cape }]}
          digits={2}
          unit="배"
          insight={percentileInsight(percentiles.us_cape, {
            high: "역사적으로 비싼 편입니다. 비쌀수록 장기 기대수익률이 낮아지는 경향이 있지만, 단기 시점을 알려주지는 않습니다.",
            middle: "역사적으로 평범한 수준입니다.",
            low: "역사적으로 싼 편입니다. 쌀수록 장기 기대수익률이 높아지는 경향이 있습니다.",
          })}
        />
      </Section>

      <Section number={7} title="한국에만 있는 변수">
        <ChartCard
          name="원/달러 환율"
          description="1달러의 원화 가격, 오르면 원화 약세"
          series={[{ name: "원/달러", points: series.kr_usdkrw }]}
          digits={1}
          unit="원"
          insight={exchangeInsight(series.kr_usdkrw)}
        />
        <ChartCard
          name="외국인 순매수 (코스피)"
          description="최근 20거래일 합계"
          series={[{ name: "20거래일 합계", points: series.kr_foreign_net_kospi_20d }]}
          digits={1}
          unit="조 원"
          zeroLine
          insight={foreignInsight(series.kr_foreign_net_kospi_20d)}
        />
      </Section>
    </>
  );
}
