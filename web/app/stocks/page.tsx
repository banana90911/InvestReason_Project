/**
 * description:    종목 페이지. 검색과 선택한 종목의 상세
 * author:         siheon jung
 * created date:   2026-12-31
 */

import SearchForm from "@/components/SearchForm";
import StockDetail from "@/components/StockDetail";
import StockList from "@/components/StockList";
import { getIndustries, getIndustryStocks, searchStocks, type Stock } from "@/lib/stocks";

type Params = { country?: string; industry?: string; q?: string; stock?: string };

/** 종목 페이지 */
export default async function StocksPage({ searchParams }: { searchParams: Promise<Params> }) {
  const { country = "", industry: industryId, q = "", stock: selected } = await searchParams;
  const text = q.trim();
  const industries = await getIndustries();
  // 나라를 바꾸면 다른 나라의 업종은 선택이 풀린다
  const industry = industries.find((item) => item.id === industryId && (country === "" || item.country === country));

  let stocks: Stock[] = [];
  if (industry) {
    const word = text.replaceAll(" ", "").toLowerCase();
    stocks = (await getIndustryStocks(industry)).filter((stock) =>
      [stock.name, stock.id].some((value) => value.replaceAll(" ", "").toLowerCase().includes(word)),
    );
  } else if (text) {
    stocks = (await searchStocks(text)).filter((stock) => country === "" || stock.country === country);
  }

  return (
    <>
      <h1>종목</h1>
      <SearchForm country={country} industry={industry?.id ?? ""} text={text} industries={industries} />

      {stocks.length > 0 && (
        <StockList stocks={stocks} selected={selected} params={{ country, industry: industry?.id ?? "", q: text }} />
      )}
      {stocks.length === 0 && (industry || text) && (
        <p className="comment"># 검색 결과가 없습니다. 다른 이름이나 종목코드로 검색해 보세요.</p>
      )}

      {selected && <StockDetail priceCode={selected} />}
    </>
  );
}
