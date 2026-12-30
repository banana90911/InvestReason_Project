import { format, valuationInsight } from "@/lib/insights";
import type { Valuation } from "@/lib/stocks";
import InsightText from "./InsightText";

function cell(value: number) {
  if (Number.isNaN(value)) {
    return "-";
  }
  if (value < 0) {
    return "적자";
  }
  return `${format(value, 1)}배`;
}

/** 종목의 주가 수준: 연도 말과 현재의 PER, PBR */
export default function ValuationTable({ valuation }: { valuation: Valuation }) {
  const rows = [
    {
      name: "PER",
      values: valuation.per,
      texts: {
        higher: "버는 돈에 비해 주가가 과거보다 높습니다. 이익이 늘 것이라는 기대가 있거나, 이익이 잠시 줄었을 수 있습니다.",
        lower: "버는 돈에 비해 주가가 과거보다 낮습니다. 시장이 지금의 이익이 오래가지 않을 것으로 보는 것일 수도 있습니다.",
      },
    },
    {
      name: "PBR",
      values: valuation.pbr,
      texts: {
        higher: "가진 재산에 비해 주가가 과거보다 높습니다. 회사에 대한 기대가 커진 상태일 수 있습니다.",
        lower: "가진 재산에 비해 주가가 과거보다 낮습니다. 회사에 대한 기대가 낮아진 상태일 수 있습니다.",
      },
    },
  ];

  return (
    <section>
      <h2 data-ref="섹션">주가 수준</h2>
      <article className="card">
        <p className="comment"># PER: 주가가 1년 이익의 몇 배인가 · PBR: 주가가 회사 순자산의 몇 배인가</p>
        <div data-ref="표">
          <table className="returns">
            <thead>
              <tr>
                <th scope="col">지표</th>
                {valuation.columns.map((column) => (
                  <th key={column} scope="col">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.name}>
                  <th scope="row">{row.name}</th>
                  {row.values.map((value, i) => (
                    <td key={valuation.columns[i]}>{cell(value)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows.map((row) => (
          <InsightText key={row.name} insight={valuationInsight(row.name, row.values, row.texts)} />
        ))}
      </article>
    </section>
  );
}
