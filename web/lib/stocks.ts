/**
 * description:    네이버 증권에서 종목 검색, 업종, 주가, PER과 PBR 조회
 * author:         siheon jung
 * created date:   2026-12-31
 */

import { query } from "./db";
import type { Point } from "./market";
import { US_INDUSTRIES } from "./us-industries";

const KOREA = "https://m.stock.naver.com/api";
const WORLD = "https://api.stock.naver.com";

/** 검색 결과를 10분 동안 기억한다. 결과에서 종목을 누를 때 다시 조회하지 않게 한다 */
const REMEMBER = { next: { revalidate: 600 } };

type Country = "US" | "KR";

/** 검색 결과의 종목 하나. priceCode는 네이버에서 주가를 조회할 때 쓰는 코드 */
export type Stock = { id: string; name: string; country: Country; market: string; priceCode: string };

export type Industry = { id: string; name: string; country: Country };

/** 네이버 증권 조회 */
async function get(url: string, init?: RequestInit) {
  const response = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(10000), ...init });
  if (!response.ok) {
    throw new Error(`네이버 증권 응답 오류 ${response.status}`);
  }
  return response.json();
}

/** 한국 종목 중 회사 번호가 없는 종목(ETF, 우선주)을 뺀다 */
async function onlyCompanies(stocks: Stock[]) {
  const rows = await query<{ stock_id: string }>("select stock_id from company_numbers where stock_id = any($1)", [
    stocks.map((stock) => stock.id),
  ]);
  const companies = new Set(rows.map((row) => row.stock_id));
  return stocks.filter((stock) => stock.country === "US" || companies.has(stock.id));
}

/** 업종 목록 */
export async function getIndustries(): Promise<Industry[]> {
  const data = await get(`${KOREA}/stocks/industry?pageSize=100`, { next: { revalidate: 86400 } });
  const korea = data.groups
    .filter((item: { name: string }) => item.name !== "기타")
    .map((item: { no: number; name: string }) => ({ id: `KR-${item.no}`, name: item.name, country: "KR" }))
    .sort((a: Industry, b: Industry) => a.name.localeCompare(b.name, "ko"));
  const us = US_INDUSTRIES.map(([code, name]) => ({ id: `US-${code}`, name, country: "US" as const }));
  return [...us, ...korea];
}

/** 이름, 초성, 종목코드로 검색 */
export async function searchStocks(text: string): Promise<Stock[]> {
  const data = await get(`https://ac.stock.naver.com/ac?target=stock&q=${encodeURIComponent(text)}`, REMEMBER);
  const stocks: Stock[] = [];
  for (const item of data.items) {
    const stock = { id: item.code, name: item.name, market: item.typeCode, priceCode: item.reutersCode };
    if (item.nationCode === "KOR") {
      stocks.push({ ...stock, country: "KR" });
    } else if (item.nationCode === "USA" && item.url.startsWith("/worldstock/stock/")) {
      stocks.push({ ...stock, country: "US" });
    }
  }
  return onlyCompanies(stocks);
}

/** 업종의 종목을 시가총액이 큰 순서로 조회 */
export async function getIndustryStocks({ id, country }: Industry): Promise<Stock[]> {
  const code = id.slice(3);
  let url = `${WORLD}/stock/nation/USA/industry/${code}?pageSize=100`;
  if (country === "KR") {
    url = `${KOREA}/stocks/industry/${code}?pageSize=100`;
  }
  const first = await get(`${url}&page=1`, REMEMBER);
  const others = [];
  for (let page = 2; page <= Math.ceil(first.totalCount / 100); page += 1) {
    others.push(get(`${url}&page=${page}`, REMEMBER));
  }
  const pages = [first, ...(await Promise.all(others))];

  // 장중에는 순서가 바뀌어 같은 종목이 두 페이지에 나올 수 있다
  const unique = new Map(pages.flatMap((page) => page.stocks).map((item) => [item.reutersCode, item]));
  const items = [...unique.values()];
  items.sort((a, b) => Number(b.marketValueRaw) - Number(a.marketValueRaw));
  return onlyCompanies(
    items.map((item) => ({
      id: item.symbolCode ?? item.itemCode,
      name: item.stockName,
      country,
      market: item.stockExchangeType.name,
      priceCode: item.reutersCode,
    })),
  );
}

/** 연도 말과 현재의 PER, PBR(배). 음수는 적자, NaN은 값이 없음 */
export type Valuation = { columns: string[]; per: number[]; pbr: number[] };

type Info = { key: string; value: string };
type Finance = {
  trTitleList: { key: string; title: string; isConsensus: string }[];
  rowList: { title: string; columns: Record<string, { value: string }> }[];
};

/** 네이버가 발표한 과거 PER, PBR과 현재 값을 합친다 (예상치는 뺀다) */
function toValuation(finance: Finance, infos: Info[]): Valuation {
  const toNumber = (text = "") => parseFloat(text.replaceAll(",", ""));
  const now = (key: string) => toNumber(infos.find((item) => item.key === key)?.value);
  const years = finance.trTitleList.filter((item) => item.isConsensus === "N");
  const past = (title: string) => {
    const row = finance.rowList.find((item) => item.title === title);
    return years.map((year) => toNumber(row?.columns[year.key]?.value));
  };
  return {
    columns: [...years.map((year) => `${year.title.slice(0, 4)}년 말`), "현재"],
    per: [...past("PER"), now("EPS") < 0 ? -1 : now("PER")], // 적자면 현재 PER이 N/A로 온다
    pbr: [...past("PBR"), now("PBR")],
  };
}

/** 한국 종목코드만 숫자로 시작한다 */
function isKorean(priceCode: string) {
  return /^\d/.test(priceCode);
}

/** 가격의 단위와 소수점 자릿수 */
export function currency(priceCode: string) {
  if (isKorean(priceCode)) {
    return { unit: "원", digits: 0 };
  }
  return { unit: "달러", digits: 2 };
}

/** 종목의 이름, 현재가 같은 기본 정보 조회 */
function getBasic(priceCode: string) {
  const code = encodeURIComponent(priceCode);
  return get(isKorean(priceCode) ? `${KOREA}/stock/${code}/basic` : `${WORLD}/stock/${code}/basic`);
}

/** 현재가. 조회하지 못하면 null */
export async function getPrice(priceCode: string): Promise<number | null> {
  try {
    const basic = await getBasic(priceCode);
    return Number(basic.closePrice.replaceAll(",", ""));
  } catch {
    return null;
  }
}

/** 종목 상세: 현재가, 시가총액, 최근 10년 주가, 주가 수준 */
export async function getStock(priceCode: string) {
  const code = encodeURIComponent(priceCode);
  const korean = isKorean(priceCode);
  const day = (date: Date) => date.toISOString().slice(0, 10).replaceAll("-", "") + "0000";
  const today = new Date();
  const start = new Date();
  start.setFullYear(start.getFullYear() - 10);
  const chartUrl = `${WORLD}/chart/${korean ? "domestic" : "foreign"}/item/${code}/day`;

  const [basic, totals, chart, annual] = await Promise.all([
    getBasic(priceCode),
    korean ? get(`${KOREA}/stock/${code}/integration`) : null,
    get(`${chartUrl}?startDateTime=${day(start)}&endDateTime=${day(today)}`),
    korean ? get(`${KOREA}/stock/${code}/finance/annual`) : null, // 미국은 값이 정확하지 않아 쓰지 않는다
  ]);

  const infos: Info[] = korean ? totals.totalInfos : basic.stockItemTotalInfos;
  const marketCap = infos.find((item) => item.key === "시총")!.value;
  const prices: Point[] = chart.map((item: { localDate: string; closePrice: number }) => [
    item.localDate.replace(/(\d{4})(\d{2})(\d{2})/, "$1-$2-$3"),
    item.closePrice,
  ]);
  return {
    id: basic.symbolCode ?? basic.itemCode,
    name: basic.stockName,
    market: basic.stockExchangeName,
    ...currency(priceCode),
    price: basic.closePrice,
    change: Number(basic.fluctuationsRatio),
    marketCap: korean ? `${marketCap}원` : marketCap.replace("USD", "달러"),
    prices,
    valuation: annual?.financeInfo ? toValuation(annual.financeInfo, infos) : null,
  };
}
