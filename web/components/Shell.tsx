/**
 * description:    전체 틀. 상단 탭, 본문, 에이전트 창을 배치하고 화면에서 누른 곳을 참조로 넘긴다
 * author:         siheon jung
 * created date:   2026-12-31
 */

"use client";

import { usePathname } from "next/navigation";
import { type MouseEvent, type ReactNode, useEffect, useState } from "react";
import { MAX_REFERENCES, type Reference, toReference } from "@/lib/reference";
import Agent from "./Agent";
import Tabs from "./Tabs";

/** 전체 틀: 상단 탭, 본문, 오른쪽 에이전트 사이드바 */
export default function Shell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(true);
  const [references, setReferences] = useState<Reference[]>([]);
  const pathname = usePathname();
  const picking = open && pathname !== "/journal"; // 개인 기록은 에이전트에 보내지 않는다

  // 휴대폰에서는 나란히 놓을 자리가 없어 닫은 채로 시작한다
  useEffect(() => {
    if (window.innerWidth < 700) {
      setOpen(false);
    }
  }, []);

  /** 에이전트가 열려 있을 때 누른 곳을 참조에 추가한다. 글자를 드래그해 선택한 것은 제외한다. */
  function pick(event: MouseEvent) {
    if (!picking || !window.matchMedia("(hover: hover)").matches || !window.getSelection()?.isCollapsed) {
      return;
    }
    const reference = toReference(event.target as Element);
    if (reference && references.length < MAX_REFERENCES && !references.some((item) => item.label === reference.label)) {
      setReferences([...references, reference]);
    }
  }

  return (
    <div className="shell">
      <header className="topbar">
        <Tabs />
        <button type="button" className="toggle" aria-expanded={open} aria-controls="agent" onClick={() => setOpen(!open)}>
          Agent
        </button>
      </header>
      <main className={picking ? "content picking" : "content"} onClick={pick}>
        {children}
      </main>
      <Agent hidden={!open} references={references} setReferences={setReferences} />
    </div>
  );
}
