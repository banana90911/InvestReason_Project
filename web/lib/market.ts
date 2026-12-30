/**
 * description:    시장 페이지의 데이터 조회
 * author:         siheon jung
 * created date:   2026-12-31
 */

import { query } from "./db";

/** 그래프의 점 하나: [날짜, 값] */
export type Point = [string, number];

export type Percentile = { percentile: number; since: string };

export type IndexTrend = { drawdown: number; aboveMa200: boolean };

export type MarketData = {
  series: Record<string, Point[]>;
  percentiles: Record<string, Percentile>;
  trends: Record<string, IndexTrend>;
};

/** 지표의 이름, 설명, 단위, 소수점 자릿수. 화면과 에이전트가 함께 쓴다 */
export const MARKET = {
  us_sp500: { name: "S&P500", description: "미국 대표 기업 500개", unit: "pt", digits: 2 },
  kr_kospi: { name: "KOSPI", description: "한국 유가증권시장", unit: "pt", digits: 2 },
  us_nasdaq: { name: "나스닥", description: "미국 기술주 중심", unit: "pt", digits: 2 },
  kr_kosdaq: { name: "KOSDAQ", description: "한국 중소·기술주 중심", unit: "pt", digits: 2 },
  us_equal_weight_ratio: {
    name: "시장 폭 (RSP ÷ SPY)",
    description: "오르면 여러 종목으로 확산, 내리면 대형주 쏠림",
    unit: "배",
    digits: 4,
  },
  us_policy_rate: { name: "미국 기준금리", description: "연준이 정하는 금리", unit: "%", digits: 2 },
  us_treasury_2y: { name: "미국 단기 금리", description: "국채 2년, 시장이 예상하는 금리", unit: "%", digits: 2 },
  kr_policy_rate: { name: "한국 기준금리", description: "한국은행이 정하는 금리", unit: "%", digits: 2 },
  kr_treasury_3y: { name: "한국 단기 금리", description: "국고채 3년, 시장이 예상하는 금리", unit: "%", digits: 2 },
  us_real_10y: { name: "미국 10년 실질금리", description: "물가 상승분을 뺀 장기 이자", unit: "%", digits: 2 },
  kr_treasury_10y: { name: "한국 국고채 10년", description: "한국의 장기 금리", unit: "%", digits: 2 },
  us_net_liquidity: { name: "미국 순유동성", description: "연준 총자산 − 재무부 계좌 − 역레포", unit: "조 달러", digits: 2 },
  us_vix: { name: "VIX", description: "미국 공포 지수", unit: "pt", digits: 2 },
  kr_vkospi: { name: "VKOSPI", description: "한국 공포 지수", unit: "pt", digits: 2 },
  us_high_yield_spread: { name: "미국 하이일드 스프레드", description: "신용이 낮은 기업이 더 내는 이자", unit: "%p", digits: 2 },
  kr_credit_spread: { name: "한국 회사채 스프레드", description: "회사채 AA- 3년 − 국고채 3년", unit: "%p", digits: 2 },
  us_yield_curve: { name: "미국 장단기 금리차", description: "국채 10년 − 2년", unit: "%p", digits: 2 },
  kr_yield_curve: { name: "한국 장단기 금리차", description: "국고채 10년 − 3년", unit: "%p", digits: 2 },
  us_core_inflation: { name: "미국 근원물가 상승률", description: "식품·에너지 제외, 1년 전 대비", unit: "%", digits: 2 },
  kr_core_inflation: { name: "한국 근원물가 상승률", description: "농산물·석유류 제외, 1년 전 대비", unit: "%", digits: 2 },
  us_cape: { name: "미국 CAPE", description: "주가 ÷ 10년 평균 이익, 항상 전체 기간", unit: "배", digits: 2 },
  kr_usdkrw: { name: "원/달러 환율", description: "1달러의 원화 가격, 오르면 원화 약세", unit: "원", digits: 1 },
  kr_foreign_net_kospi_20d: { name: "외국인 순매수 (코스피)", description: "최근 20거래일 합계", unit: "조 원", digits: 1 },
};

type SeriesRow = { id: string; date: string; value: number };

/** 원본 테이블과 뷰의 값을 (id, date, value) 한 가지 모양으로 모아서 조회 */
const SERIES_SQL = `
  select id, date::text, value::float8 from (
    select indicator_id as id, date, value from indicator_values
    where indicator_id in (select id from indicators where category = 'market')
      and indicator_id not in ('us_fed_assets', 'us_tga', 'us_reverse_repo', 'us_core_cpi', 'kr_core_cpi',
                               'kr_foreign_net_kospi')
    union all select indicator_id || '_ma200', date, ma200 from index_trend
    union all select 'us_equal_weight_ratio', date, value from equal_weight_ratio
    union all select spread_id, date, value from rate_spreads
    union all select 'us_net_liquidity', date, value / 1000 from net_liquidity
    union all select replace(indicator_id, 'core_cpi', 'core_inflation'), date, value from core_inflation
    union all select indicator_id || '_20d', date, value from foreign_net_20d
  ) all_series
  where date >= $1 or id = 'us_cape'
  order by id, date
`;

/** 시장 페이지에 필요한 값을 모두 조회 (years: 그래프 기간) */
export async function getMarketData(years: number): Promise<MarketData> {
  const start = new Date();
  start.setFullYear(start.getFullYear() - years);

  const [seriesRows, percentileRows, trendRows] = await Promise.all([
    query<SeriesRow>(SERIES_SQL, [start.toISOString().slice(0, 10)]),
    query<{ id: string; percentile: number; since: string }>(
      "select indicator_id as id, percentile::float8, since::text from percentiles",
    ),
    query<{ id: string; drawdown: number; above_ma200: boolean }>(
      `select distinct on (indicator_id) indicator_id as id, drawdown_pct::float8 as drawdown, above_ma200
       from index_trend order by indicator_id, date desc`,
    ),
  ]);

  const data: MarketData = { series: {}, percentiles: {}, trends: {} };
  for (const row of seriesRows) {
    if (!data.series[row.id]) {
      data.series[row.id] = [];
    }
    data.series[row.id].push([row.date, row.value]);
  }
  for (const row of percentileRows) {
    data.percentiles[row.id] = { percentile: row.percentile, since: row.since };
  }
  for (const row of trendRows) {
    data.trends[row.id] = { drawdown: row.drawdown, aboveMa200: row.above_ma200 };
  }
  return data;
}
