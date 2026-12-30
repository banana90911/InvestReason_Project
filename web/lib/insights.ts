/**
 * description:    지표 값을 사실과 해석 문장으로 바꾸는 규칙
 * author:         siheon jung
 * created date:   2026-12-31
 */

import type { IndexTrend, Percentile, Point } from "./market";
import type { SectorReturn } from "./sectors";

/**
 * 그래프 아래에 보여줄 설명.
 * fact는 데이터 그대로의 사실, meaning은 해석이다. `백틱`으로 감싼 부분은 숫자 색, *별표*로 감싼 부분은 이름 색으로 표시된다.
 */
export type Insight = { fact: string; meaning: string };

/** 소수점 자릿수를 맞추고 천 단위 쉼표를 넣는다 */
export function format(value: number, digits: number) {
  return value.toLocaleString("ko-KR", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

/** 양수에 +를 붙인다 */
export function signed(value: number, digits: number) {
  const text = format(value, digits);
  if (value > 0) {
    return "+" + text;
  }
  return text;
}

/** 가장 최근 점 */
function last(points: Point[]) {
  return points[points.length - 1];
}

/** 마지막 날짜에서 3개월 전의 값 (그날 값이 없으면 직전 값) */
function threeMonthsAgo(points: Point[]) {
  const day = new Date(last(points)[0]);
  day.setMonth(day.getMonth() - 3);
  const target = day.toISOString().slice(0, 10);
  let found = points[0];
  for (const point of points) {
    if (point[0] > target) {
      break;
    }
    found = point;
  }
  return found[1];
}

/** "2016년 12월" 형태의 글자 */
function sinceText(since: string) {
  return `${since.slice(0, 4)}년 ${Number(since.slice(5, 7))}월`;
}

/** 지수: 고점 대비 낙폭과 200일선 */
export function indexInsight(trend: IndexTrend): Insight {
  const drop = Math.abs(trend.drawdown);
  let position = "200일 평균선보다 아래에 있습니다.";
  let trendText = "장기 추세는 약해진 상태로 읽습니다.";
  if (trend.aboveMa200) {
    position = "200일 평균선보다 위에 있습니다.";
    trendText = "장기 상승 추세는 유지되는 상태로 읽습니다.";
  }

  let stage = "고점에서 크게 벗어나지 않았습니다.";
  if (drop >= 20) {
    stage = "통상 20% 넘게 빠지면 약세장이라고 부릅니다.";
  } else if (drop >= 10) {
    stage = "통상 10% 넘게 빠지면 조정이라고 부릅니다.";
  }

  let fact = `최근 1년 최고 종가보다 \`${format(drop, 1)}%\` 낮고, ${position}`;
  if (drop === 0) {
    fact = `최근 1년 최고 종가이고, ${position}`;
  }
  return { fact, meaning: `${stage} ${trendText}` };
}

/** 동일가중 ÷ 시총가중 */
export function breadthInsight(points: Point[]): Insight {
  const change = (last(points)[1] / threeMonthsAgo(points) - 1) * 100;
  let meaning = "대형주와 나머지 종목이 비슷하게 움직이고 있습니다.";
  if (change >= 1) {
    meaning = "평균적인 종목이 대형주보다 나은 성과를 냈습니다. 대형주 쏠림이 줄어드는 방향입니다.";
  } else if (change <= -1) {
    meaning = "대형주가 나머지 종목보다 나은 성과를 냈습니다. 지수만 보고 시장 전체가 좋다고 판단하기 어렵습니다.";
  }
  return { fact: `3개월 전보다 \`${signed(change, 1)}%\` 변했습니다.`, meaning };
}

/** 시장금리 - 기준금리 */
export function rateExpectationInsight(points: Point[], marketRate: string): Insight {
  const gap = last(points)[1];
  let meaning = "시장금리가 기준금리와 비슷합니다. 시장은 당분간 큰 변화를 기대하지 않는 편입니다.";
  if (gap <= -0.25) {
    meaning = "시장금리가 기준금리보다 낮습니다. 시장은 금리 인하를 기대하고 있습니다.";
  } else if (gap >= 0.25) {
    meaning = "시장금리가 기준금리보다 높습니다. 시장은 금리 인하보다 유지나 인상을 예상하고 있습니다.";
  }
  return { fact: `${marketRate} 금리와 기준금리의 차이는 \`${signed(gap, 2)}%p\`입니다.`, meaning };
}

/** 장기 금리의 3개월 변화 */
export function longRateInsight(points: Point[]): Insight {
  const change = last(points)[1] - threeMonthsAgo(points);
  let meaning = "장기 금리가 안정적이라 주식 평가에 주는 영향이 크지 않습니다.";
  if (change >= 0.2) {
    meaning = "장기 금리가 올랐습니다. 이익이 먼 미래에 몰린 성장주에 부담이 되는 방향입니다.";
  } else if (change <= -0.2) {
    meaning = "장기 금리가 내렸습니다. 이익이 먼 미래에 몰린 성장주의 부담이 줄어드는 방향입니다.";
  }
  return { fact: `3개월 전보다 \`${signed(change, 2)}%p\` 변했습니다.`, meaning };
}

/** 순유동성(조 달러)의 3개월 변화 */
export function liquidityInsight(points: Point[]): Insight {
  const before = threeMonthsAgo(points);
  const change = last(points)[1] - before;
  const rate = (change / before) * 100;
  let meaning = "시중에 도는 돈의 크기가 거의 그대로입니다.";
  if (rate >= 1) {
    meaning = "시중에 돈이 풀리는 쪽입니다.";
  } else if (rate <= -1) {
    meaning = "시중에서 돈이 빠지는 쪽입니다.";
  }
  return {
    fact: `3개월 전보다 \`${signed(change, 2)}조 달러\`(\`${signed(rate, 1)}%\`) 변했습니다.`,
    meaning: `${meaning} 주가와의 관계는 해석이 갈려 참고용으로 봅니다.`,
  };
}

/** 과거 대비 위치를 읽는 지표의 공통 규칙 (공포, 신용, CAPE) */
function percentileInsight(
  item: Percentile,
  texts: { high: string; middle: string; low: string },
): Insight {
  let meaning = texts.middle;
  if (item.percentile >= 80) {
    meaning = texts.high;
  } else if (item.percentile <= 20) {
    meaning = texts.low;
  }
  return {
    fact: `${sinceText(item.since)} 이후 기록 중 \`${format(item.percentile, 1)}%\`가 지금보다 낮았습니다.`,
    meaning,
  };
}

/** 공포 지수 (VIX, VKOSPI) */
export function fearInsight(item: Percentile): Insight {
  return percentileInsight(item, {
    high: "시장이 크게 흔들릴 것이라는 불안이 높은 구간입니다. 미리 정한 원칙대로 움직이는지 점검할 때입니다.",
    middle: "불안이 평소 범위에 있습니다.",
    low: "시장이 매우 평온하게 보고 있습니다.",
  });
}

/** 하이일드 스프레드: VIX와 함께 읽는다. 받을 수 있는 과거 기록이 짧아 그 한계를 함께 알린다 */
export function creditInsight(credit: Percentile, vix: Percentile): Insight {
  let fear = "주식시장의 공포(VIX)는 높지 않아 두 신호가 엇갈립니다.";
  if (vix.percentile >= 80) {
    fear = "주식시장의 공포(VIX)도 함께 높아 불안이 신용시장까지 번졌을 가능성이 있습니다.";
  }
  return percentileInsight(credit, {
    high: `이 기간 중에서는 신용 불안이 높은 편이고, ${fear} 비교 기간이 짧아 역사적으로 높다는 뜻은 아닙니다.`,
    middle: "이 기간 중에서는 평소 범위에 있습니다. 비교 기간이 짧아 참고용으로 봅니다.",
    low: "이 기간 중에서는 부도 위험을 낮게 보는 편입니다. 비교 기간이 짧아 역사적으로 낮다는 뜻은 아닙니다.",
  });
}

/** 한국 회사채 스프레드 */
export function koreaCreditInsight(item: Percentile): Insight {
  return percentileInsight(item, {
    high: "기업이 돈을 빌리기 어려워진 구간입니다. 급하게 커지고 있는지 확인합니다.",
    middle: "신용시장은 평소 범위에 있습니다.",
    low: "돈을 빌려주는 쪽이 부도 위험을 낮게 보고 있습니다.",
  });
}

/** 미국 CAPE */
export function capeInsight(item: Percentile): Insight {
  return percentileInsight(item, {
    high: "역사적으로 비싼 편입니다. 비쌀수록 장기 기대수익률이 낮아지는 경향이 있지만, 단기 시점을 알려주지는 않습니다.",
    middle: "역사적으로 평범한 수준입니다.",
    low: "역사적으로 싼 편입니다. 쌀수록 장기 기대수익률이 높아지는 경향이 있습니다.",
  });
}

/** 장단기 금리차 */
export function yieldCurveInsight(points: Point[], shortTerm: string): Insight {
  const gap = last(points)[1];
  if (gap < 0) {
    return {
      fact: `10년 금리가 ${shortTerm} 금리보다 \`${format(Math.abs(gap), 2)}%p\` 낮습니다.`,
      meaning: "장단기 금리가 역전됐습니다. 채권시장이 경기 둔화를 걱정한다는 신호로 자주 언급됩니다.",
    };
  }
  return {
    fact: `10년 금리가 ${shortTerm} 금리보다 \`${format(gap, 2)}%p\` 높습니다.`,
    meaning: "지금은 역전 상태가 아닙니다. 다만 역전이 풀린 뒤에 경기가 나빠진 적도 있어 다른 지표와 함께 봅니다.",
  };
}

/** 근원물가 상승률 */
export function inflationInsight(points: Point[]): Insight {
  const change = last(points)[1] - threeMonthsAgo(points);
  let meaning = "물가의 기조가 크게 바뀌지 않았습니다.";
  if (change >= 0.2) {
    meaning = "물가 상승률이 3개월 전보다 높습니다. 중앙은행이 금리를 내리기 어려워지는 방향입니다.";
  } else if (change <= -0.2) {
    meaning = "물가 상승률이 3개월 전보다 낮습니다. 금리를 내릴 여지가 생기는 방향입니다.";
  }
  return { fact: `상승률이 3개월 전보다 \`${signed(change, 2)}%p\` 변했습니다.`, meaning };
}

/** 원/달러 환율 */
export function exchangeInsight(points: Point[]): Insight {
  const change = (last(points)[1] / threeMonthsAgo(points) - 1) * 100;
  let meaning = "환율이 비교적 안정적입니다.";
  if (change >= 3) {
    meaning = "원화가 약해졌습니다. 외국인 자금에는 부담이지만 수출기업 실적에는 유리할 수 있습니다.";
  } else if (change <= -3) {
    meaning = "원화가 강해졌습니다. 외국인 자금에는 우호적이지만 수출기업 실적에는 불리할 수 있습니다.";
  }
  return { fact: `3개월 전보다 \`${signed(change, 1)}%\` 변했습니다.`, meaning };
}

/** 외국인 순매수 20거래일 합계(조 원) */
export function foreignInsight(points: Point[]): Insight {
  const total = last(points)[1];
  if (total < 0) {
    return {
      fact: `최근 20거래일 동안 \`${format(Math.abs(total), 1)}조 원\`을 순매도했습니다.`,
      meaning: "외국인 자금이 빠지는 중입니다. 환율 급등이 겹치는지 함께 확인합니다.",
    };
  }
  return {
    fact: `최근 20거래일 동안 \`${format(total, 1)}조 원\`을 순매수했습니다.`,
    meaning: "외국인 자금이 들어오는 중입니다.",
  };
}

/** 섹터 전체: 12개월 상위 3개가 최근 3개월에도 상위 3개인지 */
export function leadershipInsight(returns: SectorReturn[]): Insight {
  const recent = returns.filter((item) => item.months === 3);
  const leaders = returns.filter((item) => item.months === 12 && item.rank <= 3);
  const kept = leaders.filter((leader) => recent.some((item) => item.id === leader.id && item.rank <= 3));

  let meaning = "주도 섹터가 일부만 유지되고 있습니다.";
  if (kept.length >= 2) {
    meaning = "기존 주도 섹터가 이어지는 편입니다.";
  } else if (kept.length === 0) {
    meaning = "주도 섹터가 바뀌는 중일 수 있습니다. 일시적인 흐름일 수도 있어 실적이 함께 좋아지는지 확인합니다.";
  }
  const leaderNames = leaders.map((item) => `*${item.name}*`).join(", ");
  const recentNames = recent.slice(0, 3).map((item) => `*${item.name}*`).join(", ");
  return {
    fact: `12개월 상위 3개는 ${leaderNames}이고, 최근 3개월 상위 3개는 ${recentNames}입니다. 두 기간 모두 상위 3개에 든 섹터는 \`${kept.length}개\`입니다.`,
    meaning,
  };
}

/** 시장 대비 성과를 "`3.2%p` 높고"처럼 쓴다 */
function versusMarket(excess: number, higher: string, lower: string) {
  return `\`${format(Math.abs(excess), 1)}%p\` ${excess >= 0 ? higher : lower}`;
}

/** 섹터 하나: 시장 대비 성과가 3개월과 12개월에 같은 방향인지 (2%p 이상 차이 나야 강하거나 약하다고 본다) */
export function sectorInsight(recent: SectorReturn, year: SectorReturn): Insight {
  const gap = 2;
  let meaning = "시장과 비슷하게 움직이고 있습니다.";
  if (recent.excess >= gap && year.excess >= gap) {
    meaning = "시장보다 강한 흐름이 이어지고 있습니다. 실적이나 정책 같은 이유가 있는지 찾아볼 만합니다.";
  } else if (recent.excess <= -gap && year.excess <= -gap) {
    meaning = "계속 시장보다 약합니다. 돈이 다른 섹터로 가 있는 상태일 수 있습니다.";
  } else if (recent.excess >= gap) {
    const before = year.excess <= -gap ? "시장보다 약했지만" : "시장과 비슷했지만";
    meaning = `1년으로는 ${before} 최근 3개월은 시장보다 나았습니다. 일시적인 흐름인지 확인이 필요합니다.`;
  } else if (recent.excess <= -gap) {
    const before = year.excess >= gap ? "시장보다 강했지만" : "시장과 비슷했지만";
    meaning = `1년으로는 ${before} 최근 약해졌습니다. 식어가는 중일 수 있습니다.`;
  } else if (year.excess >= gap) {
    meaning = "1년으로는 시장보다 강했지만 최근 3개월은 시장과 비슷합니다.";
  } else if (year.excess <= -gap) {
    meaning = "1년으로는 시장보다 약했지만 최근 3개월은 시장과 비슷합니다.";
  }
  if (recent.excess >= gap && recent.value < 0) {
    meaning += " 다만 최근 3개월 가격은 떨어졌고, 시장이 더 많이 떨어진 것입니다.";
  }
  return {
    fact: `수익률이 시장보다 3개월은 ${versusMarket(recent.excess, "높고", "낮고")}, 12개월은 ${versusMarket(year.excess, "높습니다", "낮습니다")}.`,
    meaning,
  };
}

/** 종목 주가: 최고가 대비 낙폭과 과거 최대 낙폭 */
export function stockInsight(points: Point[]): Insight {
  let peak = 0;
  let drop = 0;
  let largestDrop = 0;
  for (const [, price] of points) {
    peak = Math.max(peak, price);
    drop = (1 - price / peak) * 100;
    largestDrop = Math.max(largestDrop, drop);
  }
  return {
    fact: `${sinceText(points[0][0])} 이후 최고 종가보다 \`${format(drop, 1)}%\` 낮습니다. 이 기간에 고점에서 가장 크게 빠진 폭은 \`${format(largestDrop, 1)}%\`입니다.`,
    meaning: `고점에서 산 100만 원이 \`${format(100 - largestDrop, 0)}만 원\`까지 줄어든 적이 있습니다. 그때 팔지 않고 버틸 수 있었을지 생각해 보세요.`,
  };
}

/** 연간 재무 지표의 해석. gap 이상 차이 나야 변화로 본다. 현금은 회사마다 크기가 달라 gap이 없다 */
const YEARLY: Record<string, { gap?: number; negative?: string; higher: string; similar: string; lower: string }> = {
  growth: {
    gap: 1,
    negative: "매출이 줄었습니다. 업황 때문인지, 경쟁에서 밀린 것인지 확인이 필요합니다.",
    higher: "평소보다 빠르게 성장했습니다. 일시적인 호황인지, 다른 회사를 합친 영향인지 확인이 필요합니다.",
    similar: "평소와 비슷한 속도로 성장하고 있습니다.",
    lower: "성장하고 있지만 평소보다 느려졌습니다.",
  },
  grossMargin: {
    gap: 1,
    negative: "파는 가격보다 만드는 비용이 더 큽니다.",
    higher: "평소보다 많이 남깁니다. 가격을 올렸거나 만드는 비용이 줄었을 수 있습니다.",
    similar: "평소와 비슷하게 남기고 있습니다.",
    lower: "평소보다 적게 남깁니다. 가격을 내렸거나 만드는 비용이 늘었을 수 있습니다.",
  },
  operatingMargin: {
    gap: 1,
    negative: "본업에서 손해를 보고 있습니다.",
    higher: "본업의 수익성이 평소보다 좋습니다. 오래 이어지는지가 중요합니다.",
    similar: "본업의 수익성이 평소와 비슷합니다.",
    lower: "본업의 수익성이 평소보다 나쁩니다. 일시적인지 확인이 필요합니다.",
  },
  cashMargin: {
    gap: 1,
    negative: "들어온 현금보다 나간 현금이 많습니다. 설비 투자 때문인지, 본업이 부진해서인지 확인이 필요합니다.",
    higher: "평소보다 현금이 많이 남습니다.",
    similar: "평소와 비슷하게 현금이 남습니다.",
    lower: "현금이 남지만 평소보다 적습니다.",
  },
  debtRatio: {
    gap: 10,
    higher: "빚의 비중이 평소보다 큽니다. 투자를 위해 빌린 것인지, 형편이 나빠진 것인지 확인이 필요합니다.",
    similar: "빚의 비중이 평소와 비슷합니다.",
    lower: "빚의 비중이 평소보다 작습니다. 위기를 버틸 여력이 커지는 방향입니다.",
  },
  cashConversion: {
    gap: 10,
    negative: "장부에는 이익이 났지만 현금은 오히려 줄었습니다. 설비 투자 때문인지, 돈을 못 받고 있는지 확인이 필요합니다.",
    higher: "이익이 평소보다 현금으로 잘 이어졌습니다.",
    similar: "이익이 현금으로 이어지는 정도가 평소와 비슷합니다.",
    lower: "이익에 비해 남은 현금이 평소보다 적습니다. 설비 투자가 늘었는지 확인이 필요합니다.",
  },
  cash: {
    higher: "평소보다 현금이 많습니다. 벌어서 쌓은 돈인지, 빌린 돈인지 부채비율과 FCF 마진을 함께 확인합니다.",
    similar: "평소와 비슷한 현금을 가지고 있습니다.",
    lower: "평소보다 현금이 적습니다. 어디에 썼는지 확인이 필요합니다.",
  },
};

/** 연간 재무 지표: 최근 연도를 그 전 5개 연도의 평균과 비교 */
export function yearlyInsight(id: string, points: Point[], { digits, unit }: { digits: number; unit: string }): Insight {
  const texts = YEARLY[id];
  const [date, value] = last(points);
  const before = points.slice(-6, -1);
  const average = before.reduce((sum, point) => sum + point[1], 0) / before.length;
  const gap = texts.gap ?? value * 0.1;

  let meaning = texts.similar;
  if (value < 0 && texts.negative) {
    meaning = texts.negative;
  } else if (value - average >= gap) {
    meaning = texts.higher;
  } else if (value - average <= -gap) {
    meaning = texts.lower;
  }
  return {
    fact: `${date.slice(0, 4)}년은 \`${format(value, digits)}${unit}\`이고, 그 전 ${before.length}개 연도의 평균은 \`${format(average, digits)}${unit}\`입니다.`,
    meaning,
  };
}

/** PER, PBR의 해석 */
const VALUATION = {
  PER: {
    higher: "버는 돈에 비해 주가가 과거보다 높습니다. 이익이 늘 것이라는 기대가 있거나, 이익이 잠시 줄었을 수 있습니다.",
    lower: "버는 돈에 비해 주가가 과거보다 낮습니다. 이익이 크게 늘었거나, 시장이 지금의 이익이 오래가지 않을 것으로 볼 수 있습니다. 과거에 이익이 거의 없던 해가 있으면 평균이 부풀려지니 연도별 값도 확인합니다.",
  },
  PBR: {
    higher: "가진 재산에 비해 주가가 과거보다 높습니다. 회사에 대한 기대가 커진 상태일 수 있습니다.",
    lower: "가진 재산에 비해 주가가 과거보다 낮습니다. 회사에 대한 기대가 낮아진 상태일 수 있습니다.",
  },
};

/** PER, PBR: 현재 값(마지막)을 과거 연도 말 평균과 비교. 적자(음수)인 해는 평균에서 뺀다 */
export function valuationInsight(name: "PER" | "PBR", values: number[]): Insight {
  const now = values[values.length - 1];
  const past = values.slice(0, -1).filter((value) => value > 0);
  if (now < 0) {
    return {
      fact: `최근 1년 이익이 적자라 ${name}을 계산할 수 없습니다.`,
      meaning: "이익으로는 주가가 비싼지 판단하기 어렵습니다. 언제 흑자로 돌아설지가 중요합니다.",
    };
  }
  if (Number.isNaN(now) || past.length < 2) {
    return { fact: `${name}을 비교할 값이 부족합니다.`, meaning: "과거보다 비싼지 판단하기 어렵습니다." };
  }

  const average = past.reduce((sum, value) => sum + value, 0) / past.length;
  let meaning = "과거와 비슷한 수준입니다.";
  if (now >= average * 1.1) {
    meaning = VALUATION[name].higher;
  } else if (now <= average * 0.9) {
    meaning = VALUATION[name].lower;
  }
  return {
    fact: `현재 ${name}은 \`${format(now, 1)}배\`이고, 과거 ${past.length}개 연도 말 평균은 \`${format(average, 1)}배\`입니다.`,
    meaning,
  };
}
