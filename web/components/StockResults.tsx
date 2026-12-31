/**
 * description:    종목 페이지의 검색 결과. 검색창이 먼저 나온 뒤 결과가 오면 채워진다
 * author:         siheon jung
 * created date:   2026-12-31
 */

import { getIndustryStocks, type Industry, searchStocks, type Stock } from "@/lib/stocks";
import { Failed } from "./Status";
import StockList from "./StockList";

type Props = { country: string; industry?: Industry; text: string; selected?: string };

/** 검색 조건에 맞는 종목. 업종을 고르면 그 업종 안에서 이름과 종목코드로 찾는다 */
async function findStocks({ country, industry, text }: Props) {
  if (!industry) {
    return (await searchStocks(text)).filter((stock) => country === "" || stock.country === country);
  }
  const word = text.replaceAll(" ", "").toLowerCase();
  return (await getIndustryStocks(industry)).filter((stock) =>
    [stock.name, stock.id].some((value) => value.replaceAll(" ", "").toLowerCase().includes(word)),
  );
}

/** 검색 결과 */
export default async function StockResults(props: Props) {
  let stocks: Stock[];
  try {
    stocks = await findStocks(props);
  } catch (error) {
    console.error(error);
    return <Failed />;
  }
  if (stocks.length === 0) {
    return <p className="comment"># 검색 결과가 없습니다. 다른 이름이나 종목코드로 검색해 보세요.</p>;
  }
  const { country, industry, text, selected } = props;
  return <StockList stocks={stocks} selected={selected} params={{ country, industry: industry?.id ?? "", q: text }} />;
}
