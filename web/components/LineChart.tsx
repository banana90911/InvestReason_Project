/**
 * description:    선 그래프
 * author:         siheon jung
 * created date:   2026-12-31
 */

"use client";

import { type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from "react";
import { format } from "@/lib/insights";
import type { Point } from "@/lib/market";

export type ChartSeries = { name: string; points: Point[] };

type Props = {
  label: string;
  series: ChartSeries[];
  digits: number;
  unit: string;
  baseline?: number; // 기준선을 그릴 값
};

const HEIGHT = 170;
const LEFT = 52;
const RIGHT = 10;
const TOP = 10;
const BOTTOM = 22;
const DATE_ANCHORS = ["start", "middle", "middle", "end"] as const;
const COLORS = ["var(--series-1)", "var(--series-2)"];

/** 세로축에 쓸 깔끔한 눈금 (1, 2, 5의 배수) */
function makeTicks(min: number, max: number) {
  const rough = (max - min) / 3;
  const power = 10 ** Math.floor(Math.log10(rough));
  let step = power;
  for (const multiple of [2, 5]) {
    if (power * multiple <= rough) {
      step = power * multiple;
    }
  }
  const ticks = [];
  for (let i = Math.ceil(min / step); i * step <= max; i += 1) {
    ticks.push(i * step + 0); // + 0은 "-0"을 "0"으로 바꾼다
  }
  return { ticks, digits: Math.max(0, -Math.floor(Math.log10(step) + 1e-9)) };
}

/** 날짜순 목록에서 time에 가장 가까운 점 찾기 */
function nearest(points: Point[], time: number) {
  let low = 0;
  let high = points.length - 1;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (Date.parse(points[middle][0]) < time) {
      low = middle + 1;
    } else {
      high = middle;
    }
  }
  if (low > 0 && time - Date.parse(points[low - 1][0]) < Date.parse(points[low][0]) - time) {
    return low - 1;
  }
  return low;
}

/** 선 그래프. 첫 번째 선을 기준으로 마우스나 화살표 키로 날짜별 값을 읽는다. */
export default function LineChart({ label, series, digits, unit, baseline }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(460);
  const [selected, setSelected] = useState<number | null>(null);

  useEffect(() => {
    const observer = new ResizeObserver((entries) => setWidth(entries[0].contentRect.width));
    observer.observe(box.current!);
    return () => observer.disconnect();
  }, []);

  const main = series[0].points;
  const startTime = Date.parse(main[0][0]);
  const endTime = Date.parse(main[main.length - 1][0]);

  const values = series.flatMap((item) => item.points.map((point) => point[1]));
  if (baseline !== undefined) {
    values.push(baseline);
  }
  let min = values.reduce((a, b) => Math.min(a, b));
  let max = values.reduce((a, b) => Math.max(a, b));
  const padding = (max - min) * 0.06 || 1;
  min -= padding;
  max += padding;

  const plotWidth = width - LEFT - RIGHT;
  const plotHeight = HEIGHT - TOP - BOTTOM;
  const x = (time: number) => LEFT + ((time - startTime) / (endTime - startTime)) * plotWidth;
  const y = (value: number) => TOP + ((max - value) / (max - min)) * plotHeight;

  const { ticks, digits: tickDigits } = makeTicks(min, max);
  const dateTicks = [0, 1, 2, 3].map((i) => startTime + ((endTime - startTime) * i) / 3);
  const longRange = endTime - startTime > 20 * 365 * 86400000;

  /** 가로축에 쓸 날짜. 20년이 넘으면 연도만 쓴다 */
  function dateLabel(time: number) {
    const text = new Date(time).toISOString();
    if (longRange) {
      return text.slice(0, 4);
    }
    return text.slice(0, 7).replace("-", ".");
  }

  /** 점들을 잇는 선의 경로 */
  function path(points: Point[]) {
    return points
      .map((point, i) => `${i === 0 ? "M" : "L"}${x(Date.parse(point[0])).toFixed(1)},${y(point[1]).toFixed(1)}`)
      .join("");
  }

  /** 마우스에서 가장 가까운 날짜를 선택한다 */
  function onPointerMove(event: PointerEvent<SVGSVGElement>) {
    const position = event.clientX - event.currentTarget.getBoundingClientRect().left;
    const time = startTime + ((position - LEFT) / plotWidth) * (endTime - startTime);
    setSelected(nearest(main, time));
  }

  /** 좌우 화살표 키로 선택한 날짜를 옮긴다 */
  function onKeyDown(event: KeyboardEvent) {
    const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 };
    const move = moves[event.key];
    if (!move) {
      return;
    }
    event.preventDefault();
    const current = selected ?? main.length - 1;
    setSelected(Math.min(main.length - 1, Math.max(0, current + move)));
  }

  /** 선택한 날짜에 각 선의 값 */
  function readout(date: string) {
    const time = Date.parse(date);
    return series.map((item, i) => {
      const point = item.points[nearest(item.points, time)];
      return { name: item.name, color: COLORS[i], value: point[1] };
    });
  }

  let tooltip = null;
  let crosshair = null;
  if (selected !== null && main[selected]) {
    const date = main[selected][0];
    const position = x(Date.parse(date));
    const rows = readout(date);
    crosshair = (
      <g>
        <line x1={position} x2={position} y1={TOP} y2={HEIGHT - BOTTOM} className="crosshair" />
        {rows.map((row) => (
          <circle key={row.name} cx={position} cy={y(row.value)} r={4} fill={row.color} className="dot" />
        ))}
      </g>
    );
    const side = position > width / 2 ? { right: width - position + 10 } : { left: position + 10 };
    tooltip = (
      <div className="tooltip" style={side} role="status">
        <div className="comment">{date}</div>
        {rows.map((row) => (
          <div key={row.name}>
            <i className="key" style={{ background: row.color }} />
            <strong>
              {format(row.value, digits)}
              {unit}
            </strong>{" "}
            {row.name}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="chart" ref={box}>
      <div className="legend">
        <span className="chart-unit">단위: {unit}</span>
        {series.length > 1 &&
          series.map((item, i) => (
            <span key={item.name}>
              <i className="key" style={{ background: COLORS[i] }} />
              {item.name}
            </span>
          ))}
      </div>
      <svg
        width="100%"
        height={HEIGHT}
        role="img"
        aria-label={`${label} 그래프. 좌우 화살표 키로 날짜별 값을 읽을 수 있습니다.`}
        tabIndex={0}
        onPointerMove={onPointerMove}
        onPointerLeave={() => setSelected(null)}
        onKeyDown={onKeyDown}
        onBlur={() => setSelected(null)}
      >
        {ticks.map((tick) => (
          <g key={tick}>
            <line x1={LEFT} x2={width - RIGHT} y1={y(tick)} y2={y(tick)} className="grid" />
            <text x={LEFT - 8} y={y(tick) + 4} textAnchor="end">
              {format(tick, tickDigits)}
            </text>
          </g>
        ))}
        {baseline !== undefined && (
          <line x1={LEFT} x2={width - RIGHT} y1={y(baseline)} y2={y(baseline)} className="baseline" />
        )}
        {dateTicks.map((time, i) => (
          <text key={time} x={x(time)} y={HEIGHT - 5} textAnchor={DATE_ANCHORS[i]}>
            {dateLabel(time)}
          </text>
        ))}
        {series.map((item, i) => (
          <path key={item.name} d={path(item.points)} className="line" stroke={COLORS[i]} />
        ))}
        {crosshair}
      </svg>
      {tooltip}
    </div>
  );
}
