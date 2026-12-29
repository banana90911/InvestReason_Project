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

type SeriesRow = { id: string; date: string; value: string };

/** 원본 테이블과 뷰의 값을 (id, date, value) 한 가지 모양으로 모아서 조회 */
const SERIES_SQL = `
  select id, date::text, value from (
    select indicator_id as id, date, value from indicator_values
    where indicator_id in (select id from indicators where category = 'market')
      and indicator_id not in ('us_fed_assets', 'us_tga', 'us_reverse_repo', 'us_core_cpi', 'kr_core_cpi',
                               'kr_foreign_net_kospi', 'kr_foreign_net_kosdaq')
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
    query<{ id: string; percentile: string; since: string }>(
      "select indicator_id as id, percentile, since::text from percentiles",
    ),
    query<{ id: string; drawdown_pct: string; above_ma200: boolean }>(
      `select distinct on (indicator_id) indicator_id as id, drawdown_pct, above_ma200
       from index_trend order by indicator_id, date desc`,
    ),
  ]);

  const data: MarketData = { series: {}, percentiles: {}, trends: {} };
  for (const row of seriesRows) {
    if (!data.series[row.id]) {
      data.series[row.id] = [];
    }
    data.series[row.id].push([row.date, Number(row.value)]);
  }
  for (const row of percentileRows) {
    data.percentiles[row.id] = { percentile: Number(row.percentile), since: row.since };
  }
  for (const row of trendRows) {
    data.trends[row.id] = { drawdown: Number(row.drawdown_pct), aboveMa200: row.above_ma200 };
  }
  return data;
}
