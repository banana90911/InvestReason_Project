import { getFinancials } from "@/lib/financials";
import { yearlyInsight } from "@/lib/insights";
import ChartCard from "./ChartCard";

/** 종목의 재무 지표: 성장성과 수익성, 재무 건전성 */
export default async function Financials({ stockId }: { stockId: string }) {
  const data = await getFinancials(stockId);
  if (!data) {
    return <p className="comment"># 미국 종목의 재무 지표는 준비 중입니다.</p>;
  }

  const { series, latest, insolvent } = data;
  // 현금은 회사 크기에 맞는 단위로 보여준다
  const latestCash = series.cash.at(-1)?.[1] ?? 0;
  const [cashUnit, cashSize] = latestCash >= 1e12 ? ["조 원", 1e12] : ["억 원", 1e8];

  const profitability = [
    {
      name: "매출 성장률",
      description: "작년보다 얼마나 더 팔았나",
      points: series.growth,
      unit: "%",
      digits: 1,
      gap: 1,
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
      points: series.grossMargin,
      unit: "%",
      digits: 1,
      gap: 1,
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
      points: series.operatingMargin,
      unit: "%",
      digits: 1,
      gap: 1,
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
      points: series.cashMargin,
      unit: "%",
      digits: 1,
      gap: 1,
      texts: {
        negative: "들어온 현금보다 나간 현금이 많습니다. 설비 투자 때문인지, 본업이 부진해서인지 확인이 필요합니다.",
        higher: "평소보다 현금이 많이 남습니다.",
        similar: "평소와 비슷하게 현금이 남습니다.",
        lower: "현금이 남지만 평소보다 적습니다.",
      },
    },
  ];

  const health = [
    {
      name: "부채비율",
      description: "자기 돈 대비 갚아야 할 돈, 통상 200%를 넘으면 높은 편",
      points: series.debtRatio,
      unit: "%",
      digits: 1,
      gap: 10,
      texts: {
        higher: "빚의 비중이 평소보다 큽니다. 투자를 위해 빌린 것인지, 형편이 나빠진 것인지 확인이 필요합니다.",
        similar: "빚의 비중이 평소와 비슷합니다.",
        lower: "빚의 비중이 평소보다 작습니다. 위기를 버틸 여력이 커지는 방향입니다.",
      },
    },
    {
      name: "FCF 전환율",
      description: "순이익 100원 중 현금으로 남은 비율",
      points: series.cashConversion,
      unit: "%",
      digits: 1,
      gap: 10,
      texts: {
        negative: "장부에는 이익이 났지만 현금은 오히려 줄었습니다. 설비 투자 때문인지, 돈을 못 받고 있는지 확인이 필요합니다.",
        higher: "이익이 평소보다 현금으로 잘 이어졌습니다.",
        similar: "이익이 현금으로 이어지는 정도가 평소와 비슷합니다.",
        lower: "이익에 비해 남은 현금이 평소보다 적습니다. 설비 투자가 늘었는지 확인이 필요합니다.",
      },
    },
    {
      name: "현금 보유",
      description: "당장 쓸 수 있는 현금",
      points: series.cash.map(([date, value]): [string, number] => [date, value / cashSize]),
      unit: cashUnit,
      digits: cashUnit === "조 원" ? 1 : 0,
      gap: (latestCash / cashSize) * 0.1,
      texts: {
        higher: "평소보다 현금이 많습니다. 위기를 버티거나 투자할 여력이 있습니다.",
        similar: "평소와 비슷한 현금을 가지고 있습니다.",
        lower: "평소보다 현금이 적습니다. 어디에 썼는지 확인이 필요합니다.",
      },
    },
  ];

  return [
    { title: "성장성과 수익성", cards: profitability },
    { title: "재무 건전성", cards: health },
  ].map((section) => {
    // 최신 값이 있고, 과거와 비교할 수 있게 3개 연도 이상 있는 지표만 보여준다
    const cards = section.cards.filter((card) => card.points.length > 2 && card.points.at(-1)![0] === latest);
    return (
      <section key={section.title}>
        <h2 data-ref="섹션">{section.title}</h2>
        {cards.length === 0 && <p className="comment"># 이 회사의 재무제표에는 계산에 필요한 항목이 없습니다.</p>}
        {section.cards === health && insolvent && (
          <p className="comment"># 갚아야 할 돈이 가진 재산보다 많아(완전자본잠식) 부채비율을 계산할 수 없습니다.</p>
        )}
        <div className="cards">
          {cards.map((card) => (
            <ChartCard
              key={card.name}
              name={card.name}
              description={card.description}
              series={[{ name: card.name, points: card.points }]}
              digits={card.digits}
              unit={card.unit}
              baseline={0}
              insight={yearlyInsight(card.points, card.texts, card)}
            />
          ))}
        </div>
      </section>
    );
  });
}
