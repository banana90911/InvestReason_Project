/**
 * description:    상단 탭 메뉴
 * author:         siheon jung
 * created date:   2026-12-31
 */

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", name: "시장" },
  { href: "/sectors", name: "섹터" },
  { href: "/stocks", name: "종목" },
  { href: "/journal", name: "기록" },
  { href: "/about", name: "About" },
];

/** 상단 탭 메뉴 */
export default function Tabs() {
  const pathname = usePathname();
  return (
    <nav className="tabs" aria-label="메뉴">
      {TABS.map((tab) => (
        <Link key={tab.href} href={tab.href} aria-current={pathname === tab.href ? "page" : undefined}>
          {tab.name}
        </Link>
      ))}
    </nav>
  );
}
