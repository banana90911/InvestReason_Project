/**
 * description:    기록 페이지. 투자 행동원칙과 거래
 * author:         siheon jung
 * created date:   2026-12-31
 */

import Form from "next/form";
import Link from "next/link";
import RecordForm from "@/components/RecordForm";
import StockList from "@/components/StockList";
import TradeCard from "@/components/TradeCard";
import { BuyFields } from "@/components/TradeFields";
import { getUser } from "@/lib/auth";
import { getPrinciples, getTrades } from "@/lib/journal";
import { currency, searchStocks } from "@/lib/stocks";
import { signIn, signOut, submitPrinciples, submitTrade } from "./actions";

type Params = { error?: string; q?: string; stock?: string };

/** 기록 페이지. 로그인한 사용자만 쓴다. */
export default async function JournalPage({ searchParams }: { searchParams: Promise<Params> }) {
  const user = await getUser();
  const { error, q = "", stock: selected } = await searchParams;

  if (!user) {
    return (
      <div className="login">
        <h1>기록</h1>
        <p>로그인하면 나만의 투자 원칙과 거래를 기록할 수 있습니다.</p>
        <form action={signIn}>
          <button className="button">Google로 계속하기</button>
        </form>
        <p className="comment">
          # 계속하면 <Link href="/terms">이용약관</Link>과 <Link href="/privacy">개인정보 처리방침</Link>에 동의하는 것입니다.
        </p>
        {error && <p role="alert">로그인하지 못했습니다. 다시 시도해 주세요.</p>}
      </div>
    );
  }

  const text = q.trim();
  const [principles, trades, stocks] = await Promise.all([getPrinciples(), getTrades(), text ? searchStocks(text) : []]);
  const stock = stocks.find((item) => item.priceCode === selected);
  const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" }); // 2026-12-30 형태
  const groups = [
    { name: "보유 중", trades: trades.filter((trade) => trade.sell_date === null) },
    { name: "매도 완료", trades: trades.filter((trade) => trade.sell_date !== null) },
  ];

  return (
    <>
      <header className="account">
        <h1>기록</h1>
        <form action={signOut} className="account">
          <span className="comment">{user.email}</span>
          <button className="button">로그아웃</button>
        </form>
      </header>

      <section>
        <h2>투자 행동원칙</h2>
        <article className="card">
          <RecordForm action={submitPrinciples} button="저장">
            <textarea
              className="wide"
              name="content"
              rows={5}
              aria-label="투자 행동원칙"
              defaultValue={principles}
              placeholder="예: 20% 떨어져도 근거가 그대로면 팔지 않는다"
            />
          </RecordForm>
        </article>
      </section>

      <section>
        <h2>거래 추가</h2>
        <Form action="/journal" className="search" key={text}>
          <input name="q" type="text" aria-label="종목 검색" placeholder="산 종목의 이름이나 코드를 입력하세요" defaultValue={text} autoComplete="off" />
        </Form>
        {stocks.length > 0 && <StockList stocks={stocks} selected={selected} params={{ q: text }} />}
        {text && stocks.length === 0 && <p className="comment"># 검색 결과가 없습니다.</p>}
        {stock && (
          <article className="card">
            <h3>{stock.name}</h3>
            <RecordForm key={stock.priceCode} action={submitTrade} button="거래 저장">
              <input type="hidden" name="price_code" value={stock.priceCode} />
              <input type="hidden" name="stock_name" value={stock.name} />
              <BuyFields unit={currency(stock.priceCode).unit} today={today} />
            </RecordForm>
          </article>
        )}
      </section>

      {groups.map(
        (group) =>
          group.trades.length > 0 && (
            <section key={group.name}>
              <h2>{group.name}</h2>
              <div className="cards">
                {group.trades.map((trade) => (
                  <TradeCard key={trade.id} trade={trade} today={today} />
                ))}
              </div>
            </section>
          ),
      )}
    </>
  );
}
