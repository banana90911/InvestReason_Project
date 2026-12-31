/**
 * description:    지표 카드. 현재 값, 그래프, 인사이트, 최근 값을 묶어 보여준다
 * author:         siheon jung
 * created date:   2026-12-31
 */

import { format, type Insight } from "@/lib/insights";
import { sampleText } from "@/lib/reference";
import InsightText from "./InsightText";
import LineChart, { type ChartSeries } from "./LineChart";

type Props = {
  name: string;
  description: string;
  series: ChartSeries[];
  digits: number;
  unit: string;
  baseline?: number;
  insight: Insight;
};

/** 지표 하나: 이름과 현재 값, 그래프, 인사이트, 최근 값 표 */
export default function ChartCard({ name, description, series, digits, unit, baseline, insight }: Props) {
  const points = series[0].points;
  const [date, value] = points[points.length - 1];
  const recent = points.slice(-10).reverse();

  return (
    <article className="card">
      <header>
        <h3>{name}</h3>
        <p className="value">
          <span className="number">{format(value, digits)}</span>
          <span className="unit">{unit}</span>
        </p>
        <p className="comment">
          # {description} · {date}
        </p>
      </header>

      <div data-ref="그래프" data-content={series.map((item) => sampleText(item.name, item.points, digits, unit)).join("\n")}>
        <LineChart label={name} series={series} digits={digits} unit={unit} baseline={baseline} />
      </div>

      <InsightText insight={insight} date={date} />

      <details>
        <summary>최근 값 보기</summary>
        <table>
          <tbody>
            {recent.map((point) => (
              <tr key={point[0]}>
                <th scope="row">{point[0]}</th>
                <td>
                  {format(point[1], digits)}
                  {unit}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </article>
  );
}
