import { ApiError, type Content, type FunctionCall, type GenerateContentConfig, GoogleGenAI, type Part, ThinkingLevel } from "@google/genai";
import { getFinancials } from "./financials";
import { signed } from "./insights";
import { getMarketData } from "./market";
import { type Message, sampleText } from "./reference";
import { getSectorData } from "./sectors";
import { getStock, searchStocks } from "./stocks";

const MODELS = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite"]; // 앞의 모델이 붐비거나 한도를 넘으면 다음 모델을 쓴다
const MAX_ROUNDS = 5; // 질문 하나에 모델을 부르는 최대 횟수

const MARKET: Record<string, [name: string, unit: string]> = {
  us_sp500: ["S&P500", "pt"],
  us_nasdaq: ["나스닥", "pt"],
  kr_kospi: ["KOSPI", "pt"],
  kr_kosdaq: ["KOSDAQ", "pt"],
  us_equal_weight_ratio: ["시장 폭 RSP÷SPY", "배"],
  us_policy_rate: ["미국 기준금리", "%"],
  us_treasury_2y: ["미국 국채 2년", "%"],
  us_real_10y: ["미국 10년 실질금리", "%"],
  kr_policy_rate: ["한국 기준금리", "%"],
  kr_treasury_3y: ["한국 국고채 3년", "%"],
  kr_treasury_10y: ["한국 국고채 10년", "%"],
  us_net_liquidity: ["미국 순유동성", "조 달러"],
  us_vix: ["VIX", "pt"],
  kr_vkospi: ["VKOSPI", "pt"],
  us_high_yield_spread: ["미국 하이일드 스프레드", "%p"],
  kr_credit_spread: ["한국 회사채 스프레드", "%p"],
  us_yield_curve: ["미국 장단기 금리차 10년−2년", "%p"],
  kr_yield_curve: ["한국 장단기 금리차 10년−3년", "%p"],
  us_core_inflation: ["미국 근원물가 상승률", "%"],
  kr_core_inflation: ["한국 근원물가 상승률", "%"],
  us_cape: ["미국 CAPE", "배"],
  kr_usdkrw: ["원/달러 환율", "원"],
  kr_foreign_net_kospi_20d: ["외국인 코스피 순매수 20거래일 합계", "조 원"],
};

const FINANCIALS: Record<string, [name: string, unit: string]> = {
  growth: ["매출 성장률", "%"],
  grossMargin: ["매출총이익률", "%"],
  operatingMargin: ["영업이익률", "%"],
  cashMargin: ["FCF 마진", "%"],
  debtRatio: ["부채비율", "%"],
  cashConversion: ["FCF 전환율", "%"],
  cash: ["현금 보유", "억 원"],
};

const TOOLS = [
  {
    name: "get_market",
    description: `시장 지표의 흐름을 조회한다. 지표: ${Object.entries(MARKET)
      .map(([id, [name]]) => `${id}=${name}`)
      .join(", ")}`,
    parametersJsonSchema: {
      type: "object",
      properties: {
        ids: { type: "array", items: { type: "string", enum: Object.keys(MARKET) } },
        years: { type: "integer", enum: [1, 3, 10], description: "조회할 기간(년)" },
      },
      required: ["ids", "years"],
    },
  },
  {
    name: "get_sectors",
    description: "한 나라의 모든 섹터의 1, 3, 6, 12개월 수익률과 시장 대비 초과 수익률, 순위를 조회한다.",
    parametersJsonSchema: {
      type: "object",
      properties: { country: { type: "string", enum: ["US", "KR"] } },
      required: ["country"],
    },
  },
  {
    name: "search_stock",
    description: "종목 이름이나 코드로 종목을 찾는다. get_stock에 필요한 priceCode를 얻는다.",
    parametersJsonSchema: { type: "object", properties: { text: { type: "string" } }, required: ["text"] },
  },
  {
    name: "get_stock",
    description: "종목의 현재가, 최근 10년 주가, PER, PBR, 연간 재무 지표를 조회한다. 미국 종목은 주가만 있다.",
    parametersJsonSchema: { type: "object", properties: { priceCode: { type: "string" } }, required: ["priceCode"] },
  },
];

function systemPrompt() {
  const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });
  return `너는 투자 초보자가 시장, 섹터, 종목 데이터를 스스로 해석하도록 돕는다. 오늘은 ${today}이다.

- 기본은 짧게, 5문장 이내로 데이터가 무슨 뜻인지 해석한다. 이유, 비교, 자세한 분석을 물으면 필요한 데이터를 더 조회해 깊게 답한다.
- [참조]가 있으면 그 내용에 대한 질문이다.
- 숫자는 참조나 도구에서 얻은 값을 그대로 옮겨 쓰고, 언제의 값인지 밝힌다. 없는 데이터는 없다고 말한다. 최신 뉴스는 알 수 없다.
- 데이터로 확인되는 사실과 너의 해석을 구분한다. 해석이 갈릴 수 있으면 반대로 볼 근거도 말하고, 확신하는 것처럼 말하지 않는다.
- 사거나 팔라고 권하거나 주가를 예측하지 않는다. 대신 무엇을 더 확인하면 좋을지 알려준다.
- 어려운 용어는 처음 쓸 때 쉬운 말로 풀어준다.
- 모든 문장을 "~합니다" 같은 한국어 존댓말로 쓰고, 마크다운 기호(*, #, 표) 없이 쓴다. 음수는 "영하"가 아니라 "-"나 "순매도"처럼 쓴다. 문단은 빈 줄로 나눈다.`;
}

/** 모델이 요청한 데이터를 조회한다. 모델이 숫자를 헷갈리지 않게 이름과 단위를 붙인 글로 돌려준다. */
async function runTool({ name, args = {} }: FunctionCall): Promise<string> {
  if (name === "get_market") {
    const { series, percentiles, trends } = await getMarketData(Number(args.years));
    const lines = (args.ids as string[]).flatMap((id) => {
      const [title, unit] = MARKET[id];
      const texts = [sampleText(title, series[id], 2, unit)];
      if (percentiles[id]) {
        const { percentile, since } = percentiles[id];
        texts.push(`${title}의 현재 위치: ${since} 이후 기록 중 ${percentile}%가 지금보다 낮았다 (0%면 가장 낮고 100%면 가장 높다)`);
      }
      if (trends[id]) {
        const { drawdown, aboveMa200 } = trends[id];
        texts.push(`${title}: 최근 1년 최고 종가 대비 ${drawdown}%, 200일 평균선보다 ${aboveMa200 ? "위" : "아래"}`);
      }
      return texts;
    });
    return lines.join("\n");
  }
  if (name === "get_sectors") {
    const { returns } = await getSectorData(String(args.country));
    return returns
      .map(
        (item) =>
          `${item.name} 최근 ${item.months}개월 수익률 ${signed(item.value, 1)}% (시장 ${signed(item.market, 1)}%, 시장 대비 ${signed(item.excess, 1)}%p, ${item.rank}위, ${item.date} 기준)`,
      )
      .join("\n");
  }
  if (name === "search_stock") {
    return JSON.stringify(await searchStocks(String(args.text)));
  }
  if (name === "get_stock") {
    const stock = await getStock(String(args.priceCode));
    const lines = [
      `${stock.name} (${stock.id}, ${stock.market}) 현재가 ${stock.price}${stock.unit}, 전일 대비 ${signed(stock.change, 2)}%, 시가총액 ${stock.marketCap}`,
      sampleText("주가", stock.prices, stock.digits, stock.unit),
    ];
    if (stock.valuation) {
      const { columns, per, pbr } = stock.valuation;
      const text = (values: number[]) => values.map((value, i) => `${columns[i]} ${value < 0 ? "적자" : value}`).join(", ");
      lines.push(`PER (배): ${text(per)}`, `PBR (배): ${text(pbr)}`);
    }
    const financials = await getFinancials(stock.id);
    if (!financials) {
      lines.push("재무 지표: 이 서비스에 없음");
    }
    for (const [key, points] of Object.entries(financials?.series ?? {})) {
      const [title, unit] = FINANCIALS[key];
      const size = key === "cash" ? 1e8 : 1;
      if (points.length > 0) {
        lines.push(sampleText(title, points.map(([date, value]) => [date, value / size]), 1, unit));
      }
    }
    return lines.join("\n");
  }
  throw new Error("없는 도구입니다");
}

async function answerCall(call: FunctionCall): Promise<Part> {
  let response: Record<string, unknown>;
  try {
    response = { output: await runTool(call) };
  } catch (error) {
    console.error(error);
    response = { error: "데이터를 조회하지 못했습니다" };
  }
  return { functionResponse: { id: call.id, name: call.name, response } };
}

function toContent({ role, text, references }: Message): Content {
  const parts = references.map((reference) => ({ text: `[참조: ${reference.label}]\n${reference.content}` }));
  return { role, parts: [...parts, { text }] };
}

/** 모델을 부른다. 모두 실패하면 마지막 오류를 던진다. */
async function generate(ai: GoogleGenAI, contents: Content[], config: GenerateContentConfig) {
  let lastError: unknown;
  for (const model of MODELS) {
    try {
      return await ai.models.generateContentStream({ model, contents, config });
    } catch (error) {
      if (!(error instanceof ApiError && [429, 503].includes(error.status))) {
        throw error;
      }
      lastError = error;
    }
  }
  throw lastError;
}

/** 질문에 답한다. 모델이 데이터를 요청하면 조회해서 돌려주고, 답이 나오는 대로 글자를 내보낸다. */
export async function* answer(messages: Message[], signal: AbortSignal) {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const contents = messages.map(toContent);

  for (let round = 1; round <= MAX_ROUNDS; round += 1) {
    const stream = await generate(ai, contents, {
      systemInstruction: systemPrompt(),
      // 마지막에는 도구를 빼서 지금까지 조회한 것으로 답하게 한다
      tools: round < MAX_ROUNDS ? [{ functionDeclarations: TOOLS }] : undefined,
      thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM }, // 낮추면 숫자를 틀리기 쉽다
      abortSignal: signal,
    });
    const parts: Part[] = [];
    for await (const chunk of stream) {
      for (const part of chunk.candidates?.[0]?.content?.parts ?? []) {
        parts.push(part);
        if (part.text && !part.thought) {
          yield part.text;
        }
      }
    }
    const calls = parts.flatMap((part) => part.functionCall ?? []);
    if (calls.length === 0) {
      return;
    }
    contents.push({ role: "model", parts }, { role: "user", parts: await Promise.all(calls.map(answerCall)) });
  }
}
