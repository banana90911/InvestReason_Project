/**
 * description:    이용약관 페이지
 * author:         siheon jung
 * created date:   2026-12-31
 */

/** 이용약관 페이지 */
export default function TermsPage() {
  return (
    <>
      <h1>이용약관</h1>
      <p className="comment"># 시행일 2026-12-31</p>

      <section>
        <h2>서비스</h2>
        <article className="card">
          <p>InvestReason은 개인이 무료로 운영하는 투자 학습 사이트이다. 18세 이상만 이용할 수 있다.</p>
          <p>서비스는 예고 없이 바뀌거나 중단될 수 있다.</p>
        </article>
      </section>

      <section>
        <h2>투자 책임</h2>
        <article className="card">
          <p>특정 종목이나 투자 시점을 권유하지 않는다. 투자 판단과 그 결과에 대한 책임은 이용자 본인에게 있다.</p>
          <p>데이터와 해석, Agent의 답은 늦거나 틀릴 수 있으며, 정확성을 보장하지 않는다.</p>
        </article>
      </section>

      <section>
        <h2>데이터</h2>
        <article className="card">
          <p>데이터의 권리는 각 제공처에 있다. 데이터를 대량으로 수집하거나 다시 배포할 수 없다.</p>
          <p>
            이 사이트는 FRED® API를 사용한다. 이 사이트를 이용하면{" "}
            <a href="https://fred.stlouisfed.org/docs/api/terms_of_use.html">FRED® API 이용약관</a>에도 동의하는 것이다.
          </p>
        </article>
      </section>

      <section>
        <h2>이용자의 기록</h2>
        <article className="card">
          <p>기록 탭에 쓴 내용의 권리는 이용자에게 있다. 다른 사람의 계정을 쓰거나 서비스 운영을 방해해서는 안 된다.</p>
        </article>
      </section>
    </>
  );
}
