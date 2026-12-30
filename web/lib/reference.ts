/**
 * description:    화면의 한 부분을 에이전트에 보낼 참조로 바꾸기
 * author:         siheon jung
 * created date:   2026-12-31
 */

import { format } from "./insights";
import type { Point } from "./market";

/** 에이전트에 보낼 화면의 한 부분. label은 이름, content는 내용 */
export type Reference = { label: string; content: string };

export type Message = { role: "user" | "model"; text: string; references: Reference[] };

/** 참조는 질문마다 5개까지 */
export const MAX_REFERENCES = 5;

/** 이전 메시지는 20개(질문 10개와 답 10개)까지 기억한다 */
export const MAX_HISTORY = 20;

/** 그래프의 선 하나를 글로 바꾼다. 길면 24개 날짜만 추리고 실제 최고와 최저를 붙인다. */
export function sampleText(name: string, points: Point[], digits: number, unit: string) {
  const text = ([date, value]: Point) => `${date} ${format(value, digits)}`;
  if (points.length <= 24) {
    return `${name} (${unit}): ${points.map(text).join(", ")}`;
  }
  const sampled = Array.from({ length: 24 }, (_, i) => points[Math.round((i * (points.length - 1)) / 23)]);
  const highest = points.reduce((a, b) => (b[1] > a[1] ? b : a));
  const lowest = points.reduce((a, b) => (b[1] < a[1] ? b : a));
  return `${name} (${unit}, 일부 날짜만): ${sampled.map(text).join(", ")} / 기간 최고 ${text(highest)}, 최저 ${text(lowest)}`;
}

/** 화면에서 누른 곳을 참조로 바꾼다. 참조할 수 없는 곳이면 null */
export function toReference(target: Element): Reference | null {
  const element = target.closest<HTMLElement>("[data-ref]");
  if (!element || target.closest("a, button, summary, input, select")) {
    return null;
  }
  const subject = document.querySelector<HTMLElement>("[data-subject]")?.dataset.subject;
  const section = element.closest("section")!;
  const sectionTitle = section.querySelector("h2")!.innerText.replace(/^\d+ /, "");
  const kind = element.dataset.ref!;

  if (kind === "섹션") {
    const parts = [...section.querySelectorAll<HTMLElement>("[data-ref]:not(h2)")].map(
      (part) => `[${cardName(part) ?? sectionTitle} ${part.dataset.ref}] ${part.dataset.content ?? part.textContent}`,
    );
    return { label: join(subject, sectionTitle), content: parts.join("\n") };
  }
  return {
    label: join(subject, cardName(element) ?? sectionTitle, kind),
    content: element.dataset.content ?? element.innerText,
  };
}

/** 누른 곳이 들어 있는 카드의 이름 */
function cardName(element: HTMLElement) {
  return element.closest(".card")?.querySelector("h3")?.textContent;
}

/** 이름들을 " · "로 잇는다. 빈 이름과 종목 이름의 반복은 뺀다 */
function join(...names: (string | undefined)[]) {
  const [subject, ...others] = names;
  return [subject, ...others.filter((name) => name && !subject?.startsWith(name))].filter(Boolean).join(" · ");
}
