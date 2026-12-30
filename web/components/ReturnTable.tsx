/**
 * description:    섹터별 기간 수익률 표
 * author:         siheon jung
 * created date:   2026-12-31
 */

import { signed } from "@/lib/insights";
import type { SectorReturn } from "@/lib/sectors";

const PERIODS = [1, 3, 6, 12];

/** 섹터별 기간 수익률 표. 오르면 빨강, 내리면 파랑이고 같은 기간 안에서 폭이 클수록 진하다. */
export default function ReturnTable({ returns, marketName }: { returns: SectorReturn[]; marketName: string }) {
  const columns = PERIODS.map((months) => returns.filter((item) => item.months === months));
  const sectors = columns[1]; // 3개월 수익률 순서

  /** 수익률 한 칸. 폭이 클수록 배경이 진하다 */
  function cell(value: number, column: SectorReturn[]) {
    const largest = Math.max(...column.map((item) => Math.abs(item.value)));
    const strength = Math.min(Math.abs(value) / largest, 1) * 45;
    const color = value > 0 ? "var(--up)" : "var(--down)";
    return (
      <td key={column[0].months} style={{ background: `color-mix(in srgb, ${color} ${strength}%, var(--surface))` }}>
        {signed(value, 1)}%
      </td>
    );
  }

  return (
    <table className="returns">
      <thead>
        <tr>
          <th scope="col">섹터</th>
          {PERIODS.map((months) => (
            <th key={months} scope="col">
              {months}개월
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        <tr className="market">
          <th scope="row">시장 ({marketName})</th>
          {columns.map((column) => cell(column[0].market, column))}
        </tr>
        {sectors.map((sector) => (
          <tr key={sector.id}>
            <th scope="row">{sector.name}</th>
            {columns.map((column) => cell(column.find((item) => item.id === sector.id)!.value, column))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
