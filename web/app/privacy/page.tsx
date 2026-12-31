/**
 * description:    개인정보 처리방침 페이지
 * author:         siheon jung
 * created date:   2026-12-31
 */

const ITEMS = [
  ["Google 로그인", "이메일, 이름, 프로필 사진 주소", "로그인과 본인 확인"],
  ["기록 탭", "투자 행동원칙, 거래 내용", "본인에게 다시 보여주기"],
  ["Agent", "질문, 대화, 참조한 화면 내용", "답변 만들기 (이 사이트에는 저장하지 않음)"],
  ["접속", "IP 주소, 접속 시각", "서비스 운영과 오류 확인"],
];

const COMPANIES = [
  ["Supabase", "로그인 정보와 기록 보관", "로그인하거나 기록을 저장할 때"],
  ["Google", "로그인, Agent 답변(Gemini)", "로그인하거나 Agent에게 질문할 때"],
  ["Vercel", "사이트 운영", "사이트에 접속할 때"],
];

/** 표 하나 */
function Table({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <table className="plain">
      <thead>
        <tr>
          {head.map((name) => (
            <th key={name} scope="col">
              {name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(([name, ...texts]) => (
          <tr key={name}>
            <th scope="row">{name}</th>
            {texts.map((text) => (
              <td key={text}>{text}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** 개인정보 처리방침 페이지 */
export default function PrivacyPage() {
  return (
    <>
      <h1>개인정보 처리방침</h1>
      <p className="comment"># 시행일 2026-12-31</p>

      <section>
        <h2>수집하는 정보</h2>
        <article className="card">
          <Table head={["언제", "무엇을", "왜"]} rows={ITEMS} />
        </article>
      </section>

      <section>
        <h2>보관과 삭제</h2>
        <article className="card">
          <p>로그인 정보와 기록은 이용자가 삭제하거나 탈퇴를 요청할 때까지 보관하고, 요청을 받으면 지체 없이 복구할 수 없게 삭제한다.</p>
        </article>
      </section>

      <section>
        <h2>정보를 처리하는 회사</h2>
        <article className="card">
          <Table head={["회사", "맡긴 일", "보내는 때"]} rows={COMPANIES} />
          <p>모두 미국 회사이며, 정보는 인터넷을 통해 암호화되어 해외로 전송된다. 로그인 정보와 기록은 호주 시드니에 저장된다. 원하지 않으면 로그인과 Agent를 쓰지 않으면 된다.</p>
          <p>Agent에게 보낸 내용은 Google이 서비스 개선에 쓰고 사람이 읽을 수도 있으므로 개인정보를 적지 않아야 한다.</p>
          <p>이 밖에는 다른 곳에 정보를 팔거나 제공하지 않는다.</p>
        </article>
      </section>

      <section>
        <h2>쿠키와 보호 조치</h2>
        <article className="card">
          <p>쿠키는 로그인 상태를 유지하는 데만 쓴다. 브라우저 설정에서 막을 수 있지만, 그러면 로그인할 수 없다.</p>
          <p>기록은 로그인한 본인만 읽고 고칠 수 있게 DB에서 제한한다.</p>
        </article>
      </section>

      <section>
        <h2>이용자의 권리와 문의</h2>
        <article className="card">
          <p>언제든지 자신의 정보를 보거나 고치고, 삭제하거나 처리를 멈추도록 요구할 수 있다.</p>
          <p>
            개인정보 담당: InvestReason 운영자, <a href="mailto:siheonjung9091@gmail.com">siheonjung9091@gmail.com</a>
          </p>
        </article>
      </section>
    </>
  );
}
