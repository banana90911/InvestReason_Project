"use client";

import { type ReactNode, useEffect, useState } from "react";
import Tabs from "./Tabs";

/** 전체 틀: 상단 탭, 본문, 오른쪽 에이전트 사이드바 */
export default function Shell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(true);

  // 휴대폰에서는 나란히 놓을 자리가 없어 닫은 채로 시작한다
  useEffect(() => {
    if (window.innerWidth < 700) {
      setOpen(false);
    }
  }, []);

  return (
    <div className="shell">
      <header className="topbar">
        <Tabs />
        <button type="button" className="toggle" aria-expanded={open} aria-controls="agent" onClick={() => setOpen(!open)}>
          Agent
        </button>
      </header>
      <main className="content">{children}</main>
      <aside id="agent" className="agent" hidden={!open}>
        <h2>Agent</h2>
        <div className="messages">
          <p className="comment"># 아직 연결되지 않았습니다.</p>
          <p>시장 데이터의 뜻을 물어보거나, 내 기록을 함께 점검하는 공간입니다.</p>
        </div>
        <textarea rows={3} disabled placeholder="연결 후 질문할 수 있습니다" aria-label="Agent에게 질문" />
      </aside>
    </div>
  );
}
