/**
 * description:    DART 재무제표로 한국 종목의 재무 지표 계산
 * author:         siheon jung
 * created date:   2026-12-31
 */

import { query } from "./db";
import type { Point } from "./market";

type Row = { sj_div: string; account_id: string; account_nm: string; thstrm_amount: string; frmtrm_amount: string };

/** 재무제표 항목 [표, 표준 코드, 이름]. 코드를 비워두거나 잘못 적은 회사는 이름이 똑같은 항목을 쓴다. */
const ITEMS = {
  revenue: [["IS", "CIS"], "Revenue", ["매출액", "영업수익"]],
  grossProfit: [["IS", "CIS"], "GrossProfit", ["매출총이익"]],
  operatingIncome: [["IS", "CIS"], "OperatingIncomeLoss", ["영업이익", "영업이익(손실)"]],
  operatingCash: [["CF"], "CashFlowsFromUsedInOperatingActivities", ["영업활동현금흐름", "영업활동으로인한현금흐름"]],
  netIncome: [["IS", "CIS"], "ProfitLoss", ["당기순이익", "당기순이익(손실)", "연결당기순이익"]],
  liabilities: [["BS"], "Liabilities", ["부채총계"]],
  equity: [["BS"], "Equity", ["자본총계"]],
  currentAssets: [["BS"], "CurrentAssets", ["유동자산"]],
  cash: [["BS"], "CashAndCashEquivalents", ["현금및현금성자산"]],
  investment: [["CF"], "PurchaseOfPropertyPlantAndEquipmentClassifiedAsInvestingActivities", ["유형자산의취득"]],
} as const satisfies Record<string, [string[], string, string[]]>;

/** 재무 지표의 이름, 설명, 단위, 소수점 자릿수. 화면과 에이전트가 함께 쓴다 */
const LABELS: Record<string, { name: string; description: string; unit: string; digits: number }> = {
  growth: { name: "매출 성장률", description: "작년보다 얼마나 더 팔았나", unit: "%", digits: 1 },
  grossMargin: { name: "매출총이익률", description: "만드는 비용을 빼고 남는 비율", unit: "%", digits: 1 },
  operatingMargin: { name: "영업이익률", description: "월급, 광고비 등까지 빼고 본업으로 남는 비율", unit: "%", digits: 1 },
  cashMargin: { name: "FCF 마진", description: "설비에 쓴 돈까지 빼고 현금으로 남는 비율", unit: "%", digits: 1 },
  debtRatio: { name: "부채비율", description: "자기 돈 대비 갚아야 할 돈, 통상 200%를 넘으면 높은 편", unit: "%", digits: 1 },
  cashConversion: { name: "FCF 전환율", description: "순이익 100원 중 현금으로 남은 비율", unit: "%", digits: 1 },
  cash: { name: "현금 보유", description: "당장 쓸 수 있는 현금", unit: "억 원", digits: 0 },
};

/** DART에서 한 해의 사업보고서 재무제표 조회 (CFS: 연결, OFS: 자회사가 없는 회사의 개별) */
async function getReport(companyNumber: string, year: number, scope = "CFS"): Promise<Row[]> {
  const params = new URLSearchParams({
    crtfc_key: process.env.DART_API_KEY!,
    corp_code: companyNumber,
    bsns_year: String(year),
    reprt_code: "11011",
    fs_div: scope,
  });
  const response = await fetch(`https://opendart.fss.or.kr/api/fnlttSinglAcntAll.json?${params}`, {
    signal: AbortSignal.timeout(10000),
  });
  const data = await response.json();
  if (data.status === "013") {
    // 013: 데이터 없음
    return scope === "CFS" ? getReport(companyNumber, year, "OFS") : [];
  }
  if (data.status !== "000") {
    throw new Error(`DART 응답 오류 ${data.status}`);
  }
  return data.list;
}

/** 재무제표에서 항목 하나의 금액 찾기 (당기와 전기). 없으면 NaN */
function find(rows: Row[], item: keyof typeof ITEMS) {
  const [tables, code, names]: readonly [readonly string[], string, readonly string[]] = ITEMS[item];
  const candidates = rows.filter((row) => tables.includes(row.sj_div) && row.thstrm_amount);
  const found =
    candidates.find((row) => row.account_id.split("_")[1] === code) ??
    candidates.find((row) => names.includes(row.account_nm.replaceAll(" ", "")));
  return { now: Number(found?.thstrm_amount), before: Number(found?.frmtrm_amount) };
}

/** 한국 종목의 최근 10년 재무 지표. 회사 번호가 없으면 null */
export async function getFinancials(stockId: string) {
  const [company] = await query<{ company_number: string }>(
    "select company_number from company_numbers where stock_id = $1",
    [stockId],
  );
  if (!company) {
    return null;
  }

  const lastYear = new Date().getFullYear() - 1;
  const years = Array.from({ length: 10 }, (_, i) => lastYear - 9 + i);
  const reports = await Promise.all(years.map((year) => getReport(company.company_number, year)));

  const series: Record<string, Point[]> = {
    growth: [],
    grossMargin: [],
    operatingMargin: [],
    cashMargin: [],
    debtRatio: [],
    cashConversion: [],
    cash: [],
  };
  let latest = ""; // 가장 최근 재무제표의 날짜
  let latestEquity = 0;

  reports.forEach((rows, i) => {
    if (rows.length === 0) {
      return;
    }
    latest = `${years[i]}-12-31`;
    const add = (name: string, value: number) => {
      if (!Number.isFinite(value)) {
        return;
      }
      // 중간에 빈 해가 있으면 그 이후만 보여준다
      if (series[name].at(-1)?.[0] !== `${years[i] - 1}-12-31`) {
        series[name] = [];
      }
      series[name].push([latest, value]);
    };

    const revenue = find(rows, "revenue");
    add("growth", (revenue.now / revenue.before - 1) * 100);

    // 금융회사(유동자산 구분이 없음)는 빚과 현금의 의미가 달라 나머지를 계산하지 않는다
    if (!(revenue.now > 0) || Number.isNaN(find(rows, "currentAssets").now)) {
      return;
    }
    // 설비투자는 음수로 적는 회사도 있다
    const freeCash = find(rows, "operatingCash").now - Math.abs(find(rows, "investment").now);
    const netIncome = find(rows, "netIncome").now;
    latestEquity = find(rows, "equity").now;

    const grossProfit = find(rows, "grossProfit").now;
    if (grossProfit !== revenue.now) {
      // 매출을 매출총이익 코드로 잘못 적은 회사가 있다
      add("grossMargin", (grossProfit / revenue.now) * 100);
    }
    add("operatingMargin", (find(rows, "operatingIncome").now / revenue.now) * 100);
    add("cashMargin", (freeCash / revenue.now) * 100);
    add("cash", find(rows, "cash").now);
    if (netIncome > 0) {
      add("cashConversion", (freeCash / netIncome) * 100);
    }
    if (latestEquity > 0) {
      add("debtRatio", (find(rows, "liabilities").now / latestEquity) * 100);
    }
  });

  // 현금은 회사 크기에 맞는 단위로 바꾼다
  const labels = { ...LABELS };
  let cashSize = 1e8;
  if ((series.cash.at(-1)?.[1] ?? 0) >= 1e12) {
    cashSize = 1e12;
    labels.cash = { ...LABELS.cash, unit: "조 원", digits: 1 };
  }
  series.cash = series.cash.map(([date, value]) => [date, value / cashSize]);
  return { series, labels, latest, insolvent: latestEquity < 0 };
}
