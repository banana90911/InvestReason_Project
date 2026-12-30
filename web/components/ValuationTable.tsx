/**
 * description:    종목 상세의 주가 수준 표 (PER, PBR)
 * author:         siheon jung
 * created date:   2026-12-31
 */

import { format, valuationInsight } from "@/lib/insights";
import type { Valuation } from "@/lib/stocks";
import InsightText from "./InsightText";

/** 표의 한 칸. 값이 없으면 "-", 음수면 "적자" */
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
    { name: "PER", values: valuation.per },
    { name: "PBR", values: valuation.pbr },
  ] as const;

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
          <InsightText key={row.name} insight={valuationInsight(row.name, row.values)} />
        ))}
      </article>
    </section>
  );
}
