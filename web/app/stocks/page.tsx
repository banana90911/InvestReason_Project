/**
 * description:    종목 페이지. 검색과 선택한 종목의 상세
 * author:         siheon jung
 * created date:   2026-12-31
 */

import { Suspense } from "react";
import SearchForm from "@/components/SearchForm";
import { Failed, Loading } from "@/components/Status";
import StockDetail from "@/components/StockDetail";
import StockResults from "@/components/StockResults";
import { getIndustries, type Industry } from "@/lib/stocks";

type Params = { country?: string; industry?: string; q?: string; stock?: string };

/** 종목 페이지. key가 바뀌면 이전 내용 대신 불러오는 중 문구를 보여준다 */
export default async function StocksPage({ searchParams }: { searchParams: Promise<Params> }) {
  const { country = "", industry: industryId, q = "", stock: selected } = await searchParams;
  const text = q.trim();

  let industries: Industry[];
  try {
    industries = await getIndustries();
  } catch (error) {
    console.error(error);
    return (
      <>
        <h1>종목</h1>
        <Failed />
      </>
    );
  }
  // 나라를 바꾸면 다른 나라의 업종은 선택이 풀린다
  const industry = industries.find((item) => item.id === industryId && (country === "" || item.country === country));

  return (
    <>
      <h1>종목</h1>
      <SearchForm country={country} industry={industry?.id ?? ""} text={text} industries={industries} />

      {(industry || text) && (
        <Suspense key={`${country}/${industry?.id}/${text}`} fallback={<Loading />}>
          <StockResults country={country} industry={industry} text={text} selected={selected} />
        </Suspense>
      )}

      {selected && (
        <Suspense key={selected} fallback={<Loading />}>
          <StockDetail priceCode={selected} />
        </Suspense>
      )}
    </>
  );
}
