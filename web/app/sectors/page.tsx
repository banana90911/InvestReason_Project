/**
 * description:    섹터 페이지
 * author:         siheon jung
 * created date:   2026-12-31
 */

import Link from "next/link";
import ChartCard from "@/components/ChartCard";
import InsightText from "@/components/InsightText";
import ReturnTable from "@/components/ReturnTable";
import { leadershipInsight, sectorInsight } from "@/lib/insights";
import { getSectorData } from "@/lib/sectors";

const COUNTRIES = [
  { id: "US", name: "미국", market: "SPY" },
  { id: "KR", name: "한국", market: "KOSPI" },
];

/** 섹터 페이지 */
export default async function SectorsPage({ searchParams }: { searchParams: Promise<{ country?: string }> }) {
  const { country: selected } = await searchParams;
  const country = COUNTRIES.find((item) => item.id === selected) ?? COUNTRIES[0];
  const { returns, strength } = await getSectorData(country.id);
  const recent = returns.filter((item) => item.months === 3);
  const year = returns.filter((item) => item.months === 12);

  return (
    <>
      <div className="page-head">
        <h1 data-subject={`${country.name} 섹터`}>섹터</h1>
        <nav className="ranges" aria-label="나라">
          {COUNTRIES.map((item) => (
            <Link key={item.id} href={`/sectors?country=${item.id}`} aria-current={item === country ? "true" : undefined}>
              {item.name}
            </Link>
          ))}
        </nav>
      </div>

      <section>
        <h2 data-ref="섹션">
          <span className="number">1</span> 섹터 기간별 수익률
        </h2>
        <article className="card">
          <p className="comment"># 기간별 수익률, 배당 제외, 3개월 순 · {recent[0].date}</p>
          <div data-ref="표">
            <ReturnTable returns={returns} marketName={country.market} />
          </div>
          <InsightText insight={leadershipInsight(returns)} date={recent[0].date} />
        </article>
      </section>

      <section>
        <h2 data-ref="섹션">
          <span className="number">2</span> 시장 대비 성과
        </h2>
        {recent.map((sector) => (
          <details key={sector.id} className="sector">
            <summary>{sector.name}</summary>
            <ChartCard
              name={sector.name}
              description={`${country.market} 대비 상대강도, 3년 전 = 100`}
              series={[{ name: "상대강도", points: strength[sector.id] }]}
              digits={1}
              unit="pt"
              baseline={100}
              insight={sectorInsight(sector, year.find((item) => item.id === sector.id)!)}
            />
          </details>
        ))}
      </section>
    </>
  );
}
