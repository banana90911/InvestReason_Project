/**
 * description:    FRED에서 미국 지표를 그때그때 조회. FRED 약관에 따라 DB에도 캐시에도 저장하지 않는다
 * author:         siheon jung
 * created date:   2026-12-31
 */

import { cache } from "react";
import { type Percentile, type Point, yearsAgo } from "./market";

export type FredData = { points: Point[]; percentile?: Percentile };

/** 지표 하나를 최근 11년치 조회 (그래프 10년 + 1년 전 대비 계산용 1년). 한 화면에서 여러 번 써도 한 번만 부른다 */
const getSeries = cache(async (code: string): Promise<Point[]> => {
  const params = new URLSearchParams({
    series_id: code,
    api_key: process.env.FRED_API_KEY ?? "",
    file_type: "json",
    observation_start: yearsAgo(11),
  });
  const response = await fetch(`https://api.stlouisfed.org/fred/series/observations?${params}`, {
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) {
    throw new Error(`FRED 응답 오류 ${response.status} (${code})`);
  }
  const data: { observations: { date: string; value: string }[] } = await response.json();
  // 휴장일은 값이 "."으로 온다
  return data.observations.filter((item) => item.value !== ".").map((item) => [item.date, Number(item.value)]);
});

/** 소수점 자릿수에 맞춰 반올림 */
function round(value: number, digits: number) {
  return Number(value.toFixed(digits));
}

/** 국채 2년 − 기준금리(%p). 음수면 인하 기대 */
async function getRateExpectation(): Promise<Point[]> {
  const [treasury, policy] = await Promise.all([getSeries("DGS2"), getSeries("DFF")]);
  const rates = new Map(policy);
  return treasury.flatMap(([date, value]): Point[] => {
    const rate = rates.get(date);
    return rate === undefined ? [] : [[date, round(value - rate, 2)]];
  });
}

/** 순유동성(조 달러) = 연준 총자산 − 재무부 계좌 − 역레포. 주 1회 기준이고, 역레포는 그날 값이 없으면 직전 값을 쓴다 */
async function getNetLiquidity(): Promise<Point[]> {
  const [assets, treasury, repo] = await Promise.all([getSeries("WALCL"), getSeries("WTREGEN"), getSeries("RRPONTSYD")]);
  const accounts = new Map(treasury);
  return assets.flatMap(([date, value]): Point[] => {
    const account = accounts.get(date);
    const latestRepo = repo.findLast((point) => point[0] <= date);
    if (account === undefined || !latestRepo) {
      return [];
    }
    return [[date, (value - account) / 1_000_000 - latestRepo[1] / 1000]]; // 앞의 둘은 백만 달러, 역레포는 십억 달러
  });
}

/** 근원물가 상승률(%): 1년 전 같은 달과 비교. 비교할 달의 값이 없으면 뺀다 */
async function getCoreInflation(): Promise<Point[]> {
  const prices = await getSeries("CPILFESL");
  const byDate = new Map(prices);
  return prices.flatMap(([date, value]): Point[] => {
    const before = byDate.get(yearsAgo(1, date));
    return before === undefined ? [] : [[date, round((value / before - 1) * 100, 2)]];
  });
}

/** 지표별 조회 방법 */
const LOADERS = {
  us_policy_rate: () => getSeries("DFF"),
  us_treasury_2y: () => getSeries("DGS2"),
  us_rate_expectation: getRateExpectation,
  us_real_10y: () => getSeries("DFII10"),
  us_net_liquidity: getNetLiquidity,
  us_vix: () => getSeries("VIXCLS"),
  us_high_yield_spread: () => getSeries("BAMLH0A0HYM2"),
  us_yield_curve: () => getSeries("T10Y2Y"),
  us_core_inflation: getCoreInflation,
};

export type FredId = keyof typeof LOADERS;

/** FRED에서 조회하는 지표인지 확인 */
export function isFred(id: string): id is FredId {
  return id in LOADERS;
}

/** 과거 대비 위치: 최근 10년 중 최신 값보다 낮았던 날의 비율 (DB의 percentiles 뷰와 같은 계산) */
function getPercentile(points: Point[]): Percentile {
  const [date, latest] = points[points.length - 1];
  const start = yearsAgo(10, date);
  const recent = points.filter((point) => point[0] > start);
  const lower = recent.filter((point) => point[1] < latest).length;
  return { percentile: round((100 * lower) / recent.length, 1), since: recent[0][0] };
}

/** 지표 하나 조회 (years: 그래프 기간) */
export async function getFredData(id: FredId, years: number): Promise<FredData> {
  const all = await LOADERS[id]();
  const start = yearsAgo(years);
  const points = all.filter((point) => point[0] >= start);
  if (points.length === 0) {
    throw new Error(`FRED에서 받은 값이 없음 (${id})`);
  }
  if (id === "us_vix" || id === "us_high_yield_spread") {
    return { points, percentile: getPercentile(all) };
  }
  return { points };
}
