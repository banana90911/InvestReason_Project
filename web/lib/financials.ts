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

/** 한국 종목의 최근 10년 재무 지표. 비율은 %, 현금은 원. 회사 번호가 없으면 null */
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
  return { series, latest, insolvent: latestEquity < 0 };
}
