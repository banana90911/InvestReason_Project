/**
 * description:    사실과 해석 문장
 * author:         siheon jung
 * created date:   2026-12-31
 */

import type { ReactNode } from "react";
import type { Insight } from "@/lib/insights";

/** `백틱`으로 감싼 부분은 숫자 색, *별표*로 감싼 부분은 이름 색으로 바꾼다 */
function colored(text: string): ReactNode[] {
  return text.split(/(`[^`]+`|\*[^*]+\*)/).map((part, i) => {
    if (i % 2 === 0) {
      return part;
    }
    return (
      <span key={i} className={part.startsWith("`") ? "number" : "name"}>
        {part.slice(1, -1)}
      </span>
    );
  });
}

/** 인사이트: 사실과 해석 */
export default function InsightText({ insight }: { insight: Insight }) {
  return (
    <dl className="insight">
      <dt>사실</dt>
      <dd data-ref="사실">{colored(insight.fact)}</dd>
      <dt className="meaning">해석</dt>
      <dd data-ref="해석">{colored(insight.meaning)}</dd>
    </dl>
  );
}
