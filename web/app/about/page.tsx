/**
 * description:    About 페이지. 이 사이트의 목적과 각 탭의 설명, 유의사항
 * author:         siheon jung
 * created date:   2026-12-31
 */

import Link from "next/link";

const TABS = [
  {
    href: "/",
    name: "시장",
    description: "오늘 시장이 어떤 환경인지 보고 투자 속도를 조절하는 곳이다. 시장의 방향을 맞히는 도구가 아니다.",
    sections: [
      ["주요 지수와 시장 폭", "고점에서 얼마나 내려왔고, 여러 종목이 함께 오르는지"],
      ["금리", "돈의 값은 어떻고, 시장은 금리가 어떻게 될 것으로 보는지"],
      ["유동성", "시장에 도는 돈이 늘고 있는지"],
      ["공포와 신용", "사람들이 얼마나 불안해하는지"],
      ["경기와 물가", "경기 둔화를 걱정하는 신호가 있는지, 물가가 오르는지"],
      ["주가 수준", "미국 주식이 역사적으로 비싼지"],
      ["환율과 외국인 수급", "외국인 자금이 한국에 들어오는지"],
    ],
  },
  {
    href: "/sectors",
    name: "섹터",
    description: "반도체, 금융처럼 사업별로 묶은 섹터 중 어디로 돈이 움직이는지 보는 곳이다. 미국과 한국을 나눠서 본다.",
    sections: [
      ["섹터 기간별 수익률", "1, 3, 6, 12개월 동안 어느 섹터가 강했는지"],
      ["시장 대비 성과", "섹터가 시장 전체보다 잘하고 있는지"],
    ],
  },
  {
    href: "/stocks",
    name: "종목",
    description: "관심 있는 기업이 좋은 기업인지, 가격이 합리적인지 숫자로 확인하는 곳이다. 미국 종목은 아직 주가만 볼 수 있다.",
    sections: [
      ["주가", "최근 10년의 주가와 가장 크게 떨어졌던 폭"],
      ["성장성과 수익성", "매출이 늘고 있는지, 팔아서 얼마나 남기는지"],
      ["재무 건전성", "빚이 많지 않은지, 이익이 실제 현금으로 이어지는지"],
      ["주가 수준", "이익과 재산에 비해 주가가 과거보다 비싼지 (PER, PBR)"],
    ],
  },
  {
    href: "/journal",
    name: "기록",
    description: "나만의 원칙과 투자 근거를 적어 두고, 흔들릴 때 다시 보는 곳이다. 로그인해야 쓸 수 있고 다른 사용자에게는 보이지 않는다.",
    sections: [
      ["투자 행동원칙", "어떤 상황에서 어떻게 행동할지 미리 정한 규칙"],
      ["거래", "산 날짜와 가격, 투자 근거, 매도 계획, 매도 결과"],
    ],
  },
];

/** About 페이지 */
export default function AboutPage() {
  return (
    <>
      <h1>About</h1>

      <section>
        <article className="card">
          <p>
            진정한 투자자라면 종목 개별이 아닌 시장 전체의 흐름을 이해할 수 있어야 한다. 또한, 감으로 투자하는 것이 아닌 데이터에 근거하여
            투자한다. 그러기 위해서는 시장을 데이터로 파악할 수 있어야 하고, 본인만의 투자세계관(투자행동원칙)이 있어야 한다.
          </p>
          <p>
            이 시스템은 투자자가 세계관을 형성할 수 있도록 투자 초보자가 시장의 흐름을 읽는 힘을 기르고, 자신의 투자 근거와 원칙을 기록하며
            투자 종목을 스스로 결정하고 모니터링할 수 있도록 돕는 데이터 시각화 및 에이전트 웹사이트이다.
          </p>
          <p>
            에이전트의 목적은 종목 매매 판단을 대신 내려주는 것이 아닌 투자자가 더욱 쉽고 빠르게 세계관을 형성할 수 있도록 돕는 도우미
            에이전트이다.
          </p>
        </article>
      </section>

      {TABS.map((tab) => (
        <section key={tab.href}>
          <h2>
            {tab.name}{" "}
            <Link href={tab.href} className="shortcut" aria-label={`${tab.name} 바로가기`}>
              바로가기
            </Link>
          </h2>
          <article className="card">
            <p>{tab.description}</p>
            <dl className="facts">
              {tab.sections.map(([name, text]) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>{text}</dd>
                </div>
              ))}
            </dl>
          </article>
        </section>
      ))}

      <section>
        <h2>Agent</h2>
        <article className="card">
          <p>
            시장, 섹터, 종목 데이터의 뜻을 물어보는 AI이다. 컴퓨터에서는 Agent를 연 채로 화면의 그래프나 문장을 누르면 그 내용을 참조로 붙여
            질문할 수 있다.
          </p>
          <p>질문과 참조한 내용은 Google Gemini로 보내지므로 개인정보는 적지 않아야 한다. 기록 탭의 내용은 Agent가 읽지 않는다.</p>
        </article>
      </section>

      <section>
        <h2>유의사항</h2>
        <article className="card">
          <p>
            이 사이트는 정보 제공과 학습을 위한 것이며, 특정 종목이나 투자 시점을 권유하지 않는다. 투자 판단과 그 결과에 대한 책임은 투자자
            본인에게 있다.
          </p>
          <p>데이터는 늦거나 틀릴 수 있다. 해석 문장은 정해진 규칙으로, Agent의 답은 AI로 만든 것이라 사실과 다를 수 있다.</p>
        </article>
      </section>

      <section>
        <h2>데이터 출처</h2>
        <article className="card">
          <dl className="facts">
            <dt>주가와 지수</dt>
            <dd>네이버 증권, 금융위원회(공공데이터포털)</dd>
            <dt>경제지표</dt>
            <dd>FRED(미국 세인트루이스 연방준비은행), 한국은행 ECOS</dd>
            <dt>VIX</dt>
            <dd>Cboe (FRED에서 조회)</dd>
            <dt>하이일드</dt>
            <dd>ICE BofA (FRED에서 조회)</dd>
            <dt>CAPE</dt>
            <dd>Robert Shiller</dd>
            <dt>재무제표</dt>
            <dd>금융감독원 DART</dd>
          </dl>
          <p className="comment">
            # This product uses the FRED® API but is not endorsed or certified by the Federal Reserve Bank of St. Louis.{" "}
            <a href="https://fred.stlouisfed.org/docs/api/terms_of_use.html">FRED® API Terms of Use</a>
          </p>
        </article>
      </section>

      <section>
        <h2>Contact</h2>
        <article className="card">
          <p>
            오류 제보와 문의: <a href="mailto:siheonjung9091@gmail.com">siheonjung9091@gmail.com</a>
          </p>
          <p>
            <Link href="/terms">이용약관</Link> · <Link href="/privacy">개인정보 처리방침</Link>
          </p>
        </article>
      </section>
    </>
  );
}
