import Link from "next/link";
import SearchForm from "@/components/SearchForm";
import StockDetail from "@/components/StockDetail";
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
        <ul className="results">
          {stocks.map((stock) => (
            <li key={stock.priceCode}>
              <Link
                href={{ query: { country, industry: industry?.id ?? "", q: text, stock: stock.priceCode } }}
                scroll={false}
                aria-current={stock.priceCode === selected ? "true" : undefined}
              >
                <span className="name">{stock.name}</span>
                <span className="comment">
                  {stock.id} · {stock.market}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {stocks.length === 0 && (industry || text) && (
        <p className="comment"># 검색 결과가 없습니다. 다른 이름이나 종목코드로 검색해 보세요.</p>
      )}

      {selected && <StockDetail priceCode={selected} />}
    </>
  );
}
