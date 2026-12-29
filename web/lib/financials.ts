import { query } from "./db";
import type { Point } from "./market";

type Row = { sj_div: string; account_id: string; account_nm: string; thstrm_amount: string; frmtrm_amount: string };

/** 재무제표 항목 [표, 표준 코드, 이름]. 코드를 비워둔 회사는 이름이 똑같을 때만 사용한다. */
const ITEMS = {
  revenue: [["IS", "CIS"], "Revenue", ["매출액", "영업수익"]],
  grossProfit: [["IS", "CIS"], "GrossProfit", ["매출총이익"]],
  operatingIncome: [["IS", "CIS"], "OperatingIncomeLoss", ["영업이익", "영업이익(손실)"]],
  operatingCash: [["CF"], "CashFlowsFromUsedInOperatingActivities", ["영업활동현금흐름", "영업활동으로인한현금흐름"]],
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

/** 재무제표에서 항목 하나 찾기 */
function find(rows: Row[], item: keyof typeof ITEMS) {
  const [tables, code, names]: readonly [readonly string[], string, readonly string[]] = ITEMS[item];
  const candidates = rows.filter((row) => tables.includes(row.sj_div) && row.thstrm_amount);
  return (
    candidates.find((row) => row.account_id.split("_")[1] === code) ??
    candidates.find((row) => row.account_id.startsWith("-") && names.includes(row.account_nm.replaceAll(" ", "")))
  );
}

/** 한국 종목의 최근 10년 성장성과 수익성(%). 회사 번호가 없으면 null */
export async function getProfitability(stockId: string) {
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

  const growth: Point[] = [];
  const grossMargin: Point[] = [];
  const operatingMargin: Point[] = [];
  const cashMargin: Point[] = [];
  reports.forEach((rows, i) => {
    const date = `${years[i]}-12-31`;
    const revenueRow = find(rows, "revenue");
    const revenue = Number(revenueRow?.thstrm_amount);
    const before = Number(revenueRow?.frmtrm_amount);
    const grossProfit = find(rows, "grossProfit");
    const operatingIncome = find(rows, "operatingIncome");
    const operatingCash = find(rows, "operatingCash");
    const investment = find(rows, "investment");
    if (!(revenue > 0)) {
      return;
    }
    if (before > 0) {
      growth.push([date, (revenue / before - 1) * 100]);
    }
    if (grossProfit) {
      grossMargin.push([date, (Number(grossProfit.thstrm_amount) / revenue) * 100]);
    }
    if (operatingIncome) {
      operatingMargin.push([date, (Number(operatingIncome.thstrm_amount) / revenue) * 100]);
    }
    if (operatingIncome && operatingCash && investment) {
      // 설비투자는 음수로 적는 회사도 있다
      const freeCash = Number(operatingCash.thstrm_amount) - Math.abs(Number(investment.thstrm_amount));
      cashMargin.push([date, (freeCash / revenue) * 100]);
    }
  });
  return { growth, grossMargin, operatingMargin, cashMargin };
}
