import { getProfitability } from "@/lib/financials";
import { yearlyInsight } from "@/lib/insights";
import ChartCard from "./ChartCard";

/** 종목의 성장성과 수익성 */
export default async function Profitability({ stockId }: { stockId: string }) {
  const data = await getProfitability(stockId);
  if (!data) {
    return <p className="comment"># 미국 종목의 성장성과 수익성은 준비 중입니다.</p>;
  }

  const cards = [
    {
      name: "매출 성장률",
      description: "작년보다 얼마나 더 팔았나",
      points: data.growth,
      texts: {
        negative: "매출이 줄었습니다. 업황 때문인지, 경쟁에서 밀린 것인지 확인이 필요합니다.",
        higher: "평소보다 빠르게 성장했습니다. 일시적인 호황인지 확인이 필요합니다.",
        similar: "평소와 비슷한 속도로 성장하고 있습니다.",
        lower: "성장하고 있지만 평소보다 느려졌습니다.",
      },
    },
    {
      name: "매출총이익률",
      description: "만드는 비용을 빼고 남는 비율",
      points: data.grossMargin,
      texts: {
        negative: "파는 가격보다 만드는 비용이 더 큽니다.",
        higher: "평소보다 많이 남깁니다. 가격을 올렸거나 만드는 비용이 줄었을 수 있습니다.",
        similar: "평소와 비슷하게 남기고 있습니다.",
        lower: "평소보다 적게 남깁니다. 가격을 내렸거나 만드는 비용이 늘었을 수 있습니다.",
      },
    },
    {
      name: "영업이익률",
      description: "월급, 광고비 등까지 빼고 본업으로 남는 비율",
      points: data.operatingMargin,
      texts: {
        negative: "본업에서 손해를 보고 있습니다.",
        higher: "본업의 수익성이 평소보다 좋습니다. 오래 이어지는지가 중요합니다.",
        similar: "본업의 수익성이 평소와 비슷합니다.",
        lower: "본업의 수익성이 평소보다 나쁩니다. 일시적인지 확인이 필요합니다.",
      },
    },
    {
      name: "FCF 마진",
      description: "설비에 쓴 돈까지 빼고 현금으로 남는 비율",
      points: data.cashMargin,
      texts: {
        negative: "들어온 현금보다 나간 현금이 많습니다. 설비 투자 때문인지, 본업이 부진해서인지 확인이 필요합니다.",
        higher: "평소보다 현금이 많이 남습니다.",
        similar: "평소와 비슷하게 현금이 남습니다.",
        lower: "현금이 남지만 평소보다 적습니다.",
      },
    },
  ].filter((card) => card.points.length > 2); // 과거와 비교하려면 3개 연도는 있어야 한다

  return (
    <section>
      <h2>성장성과 수익성</h2>
      {cards.length === 0 && <p className="comment"># 이 회사의 재무제표에는 계산에 필요한 항목이 없습니다.</p>}
      <div className="cards">
        {cards.map((card) => (
          <ChartCard
            key={card.name}
            name={card.name}
            description={card.description}
            series={[{ name: card.name, points: card.points }]}
            digits={1}
            unit="%"
            baseline={0}
            insight={yearlyInsight(card.points, card.texts)}
          />
        ))}
      </div>
    </section>
  );
}
