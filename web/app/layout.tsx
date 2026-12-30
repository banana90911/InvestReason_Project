/**
 * description:    모든 페이지를 감싸는 틀과 사이트 제목
 * author:         siheon jung
 * created date:   2026-12-31
 */

import type { Metadata } from "next";
import type { ReactNode } from "react";
import Shell from "@/components/Shell";
import "./globals.css";

export const metadata: Metadata = {
  title: "InvestReason",
  description: "데이터로 시장을 읽고 나만의 투자 원칙을 세우는 곳",
};

/** 모든 페이지의 바깥 틀 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
