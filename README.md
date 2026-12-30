# InvestReason

진정한 투자자라면 종목 개별이 아닌 시장 전체의 흐름을 이해할 수 있어야 한다. 또한, 감으로 투자하는 것이 아닌 데이터에 근거하여 투자한다. 그러기 위해서는 시장을 데이터로 파악할 수 있어야 하고, 본인만의 투자세계관(투자행동원칙)이 있어야 한다.

이 시스템은 투자자가 세계관을 형성할 수 있도록 투자 초보자가 시장의 흐름을 읽는 힘을 기르고, 자신의 투자 근거와 원칙을 기록하며 투자 종목을 스스로 결정하고 모니터링할 수 있도록 돕는 데이터 시각화 및 에이전트 웹사이트이다. 

에이전트의 목적은 종목 매매 판단을 대신 내려주는 것이 아닌 투자자가 더욱 쉽고 빠르게 세계관을 형성할 수 있도록 돕는 도우미 에이전트이다.

## 화면

### 시장

오늘 시장이 어떤 환경인지 보고 투자 속도를 조절하는 곳이다. 주요 지수와 시장 폭, 금리, 유동성, 공포와 신용, 경기와 물가, 주가 수준, 환율과 외국인 수급을 본다. 지표마다 데이터로 확인되는 사실과 그 해석을 나눠서 보여준다.

![시장 탭](docs/images/market.png)

### 섹터

사업별로 묶은 섹터 중 어디로 돈이 움직이는지 보는 곳이다. 미국과 한국의 섹터별 1, 3, 6, 12개월 수익률과 시장 대비 성과를 본다.

![섹터 탭](docs/images/sectors.png)

### 종목

관심 있는 기업이 좋은 기업인지, 가격이 합리적인지 숫자로 확인하는 곳이다. 최근 10년 주가, 성장성과 수익성, 재무 건전성, 주가 수준(PER, PBR)을 본다. 미국 종목은 아직 주가만 볼 수 있다.

![종목 탭](docs/images/stocks.png)

### 기록

나만의 투자 행동원칙과 거래별 투자 근거를 적어 두고, 흔들릴 때 다시 보는 곳이다. Google 로그인이 필요하고 다른 사용자에게는 보이지 않는다. 아래 화면은 예시 데이터이다.

![기록 탭](docs/images/journal.png)

### Agent

시장, 섹터, 종목 데이터의 뜻을 물어보는 AI이다. 화면의 그래프나 문장을 누르면 참조로 붙여 질문할 수 있고, 필요한 데이터는 Agent가 직접 조회한다. 기록은 읽지 않는다.

![Agent](docs/images/agent.png)

## 구성

- `web/`: 웹사이트와 Agent (Next.js, TypeScript, Gemini API, Supabase 로그인)
- `collector/`: 시장과 섹터 데이터 수집, DB 구조 (Python, PostgreSQL)
- `docs/`: 설계 문서

데이터는 네이버 증권, 금융위원회(공공데이터포털), FRED, 한국은행 ECOS, Robert Shiller, 금융감독원 DART에서 가져온다.

## 로컬에서 실행하기

Python 3.9, Node.js, PostgreSQL이 필요하다.

**1. 환경변수**

프로젝트 폴더에 `.env` 파일을 만든다.

```
FRED_API_KEY=
ECOS_API_KEY=
FSC_API_KEY=
DART_API_KEY=
LOCAL_DB_PASSWORD=
SUPABASE_URL=
SUPABASE_PUBLISHABLE_KEY=
GEMINI_API_KEY=
```

`FSC_API_KEY`는 공공데이터포털의 키이고, `LOCAL_DB_PASSWORD`는 PostgreSQL `postgres` 사용자의 비밀번호이다.

**2. DB 만들기**

```bash
createdb -h localhost -U postgres investreason
psql -h localhost -U postgres -d investreason \
  -c "create role anon" -c "create role authenticated" \
  -f collector/local_auth.sql -f collector/schema.sql -f collector/views.sql
```

**3. 데이터 수집**

```bash
python3 -m venv .venv
.venv/bin/pip install -r collector/requirements.txt
.venv/bin/python collector/company_numbers.py
.venv/bin/python collector/market.py --full
```

처음에는 `--full`로 최근 11년치를 받고, 그다음부터는 `--full` 없이 하루 한 번 실행한다.

**4. 웹사이트 실행**

```bash
cd web
npm install
npm run dev
```

http://localhost:3000 에서 볼 수 있다.
