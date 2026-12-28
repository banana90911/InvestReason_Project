import type { ReactNode } from "react";
import { format, type Insight } from "@/lib/insights";
import LineChart, { type ChartSeries } from "./LineChart";

type Props = {
  name: string;
  description: string;
  series: ChartSeries[];
  digits: number;
  unit: string;
  zeroLine?: boolean;
  insight: Insight;
};

/** `백틱`으로 감싼 부분을 숫자 색으로 바꾼다 */
function colored(text: string): ReactNode[] {
  return text.split("`").map((part, i) => {
    if (i % 2 === 1) {
      return (
        <span key={i} className="number">
          {part}
        </span>
      );
    }
    return part;
  });
}

/** 지표 하나: 이름과 현재 값, 그래프, 인사이트, 최근 값 표 */
export default function ChartCard({ name, description, series, digits, unit, zeroLine, insight }: Props) {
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

      <LineChart label={name} series={series} digits={digits} unit={unit} zeroLine={zeroLine} />

      <dl className="insight">
        <dt>사실</dt>
        <dd>{colored(insight.fact)}</dd>
        <dt className="meaning">해석</dt>
        <dd>{colored(insight.meaning)}</dd>
      </dl>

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
