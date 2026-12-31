/**
 * description:    종목 상세의 성장성과 수익성, 재무 건전성
 * author:         siheon jung
 * created date:   2026-12-31
 */

import { getFinancials } from "@/lib/financials";
import { yearlyInsight } from "@/lib/insights";
import ChartCard from "./ChartCard";
import { Failed } from "./Status";

const SECTIONS = [
  { title: "성장성과 수익성", ids: ["growth", "grossMargin", "operatingMargin", "cashMargin"] },
  { title: "재무 건전성", ids: ["debtRatio", "cashConversion", "cash"] },
];

/** 종목의 재무 지표: 성장성과 수익성, 재무 건전성 */
export default async function Financials({ stockId }: { stockId: string }) {
  let data: Awaited<ReturnType<typeof getFinancials>>;
  try {
    data = await getFinancials(stockId);
  } catch (error) {
    console.error(error);
    return <Failed />;
  }
  if (!data) {
    return <p className="comment"># 미국 종목의 재무 지표는 준비 중입니다.</p>;
  }

  const { series, labels, latest, insolvent } = data;
  return SECTIONS.map(({ title, ids }) => {
    // 최신 값이 있고, 과거와 비교할 수 있게 3개 연도 이상 있는 지표만 보여준다
    const shown = ids.filter((id) => series[id].length > 2 && series[id].at(-1)![0] === latest);
    return (
      <section key={title}>
        <h2 data-ref="섹션">{title}</h2>
        {shown.length === 0 && <p className="comment"># 이 회사의 재무제표에는 계산에 필요한 항목이 없습니다.</p>}
        {ids.includes("debtRatio") && insolvent && (
          <p className="comment"># 갚아야 할 돈이 가진 재산보다 많아(완전자본잠식) 부채비율을 계산할 수 없습니다.</p>
        )}
        <div className="cards">
          {shown.map((id) => (
            <ChartCard
              key={id}
              {...labels[id]}
              series={[{ name: labels[id].name, points: series[id] }]}
              baseline={0}
              insight={yearlyInsight(id, series[id], labels[id])}
            />
          ))}
        </div>
      </section>
    );
  });
}
