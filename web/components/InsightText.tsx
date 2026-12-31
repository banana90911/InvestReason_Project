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

/** 인사이트: 사실과 해석. date는 데이터의 날짜이고, 에이전트에 참조로 보낼 때 붙인다 */
export default function InsightText({ insight, date }: { insight: Insight; date?: string }) {
  /** 색 표시를 빼고 날짜를 붙인 글 */
  const content = (text: string) => text.replace(/[`*]/g, "") + (date ? ` (${date} 기준)` : "");
  return (
    <dl className="insight">
      <dt>사실</dt>
      <dd data-ref="사실" data-content={content(insight.fact)}>{colored(insight.fact)}</dd>
      <dt className="meaning">해석</dt>
      <dd data-ref="해석" data-content={content(insight.meaning)}>{colored(insight.meaning)}</dd>
    </dl>
  );
}
