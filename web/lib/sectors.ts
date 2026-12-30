/**
 * description:    섹터 페이지의 데이터 조회
 * author:         siheon jung
 * created date:   2026-12-31
 */

import { query } from "./db";
import type { Point } from "./market";

/** 섹터 하나의 기간 수익률 */
export type SectorReturn = {
  id: string;
  name: string;
  months: number;
  date: string;
  value: number;
  market: number;
  excess: number;
  rank: number;
};

/** 섹터 페이지에 필요한 값을 모두 조회 */
export async function getSectorData(country: string) {
  const [returns, strengthRows] = await Promise.all([
    query<SectorReturn>(
      `select sector_id as id, name, months, date::text, return_pct::float8 as value,
              market_return_pct::float8 as market, excess_pct::float8 as excess, rank::int
       from sector_returns join indicators on indicators.id = sector_id
       where sector_returns.country = $1
       order by months, rank`,
      [country],
    ),
    // 3년 전 값을 100으로 맞춘다
    query<{ id: string; date: string; value: number }>(
      `select sector_id as id, date::text,
              (value / first_value(value) over (partition by sector_id order by date) * 100)::float8 as value
       from sector_strength
       where country = $1 and date >= current_date - interval '3 years'
       order by date`,
      [country],
    ),
  ]);

  const strength: Record<string, Point[]> = {};
  for (const row of strengthRows) {
    if (!strength[row.id]) {
      strength[row.id] = [];
    }
    strength[row.id].push([row.date, row.value]);
  }
  return { returns, strength };
}
