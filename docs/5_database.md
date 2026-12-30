# 5. DB 설계

[데이터 수집](./3_data_collection.md) 항목을 저장하는 구조. DB는 Supabase(PostgreSQL). 

범위 : 시장, 섹터, 종목, 기록 페이지.

## 1. 테이블

### 1.1. indicators (지표 목록)

지표 하나가 한 행. 지표를 추가할 때는 테이블을 바꾸지 않고 행만 추가한다.

| 컬럼 | 타입 | 설명 | 예시 |
| --- | --- | --- | --- |
| `id` | text, PK | 지표 ID | `us_vix` |
| `name` | text | 화면 표시 이름 | VIX |
| `country` | text | `US`, `KR` | `US` |
| `category` | text | `market` 시장, `sector` 섹터 | `market` |
| `unit` | text | 저장 단위 | `pt` |
| `frequency` | text | `D` 일, `W` 주, `M` 월 | `D` |
| `source` | text | 수집 소스 | `FRED` |
| `source_code` | text | 소스에서 쓰는 식별자 | `VIXCLS` |

### 1.2. indicator_values (지표 값)

지표 하나의 하루(주, 월) 값이 한 행.

| 컬럼 | 타입 | 설명 | 예시 |
| --- | --- | --- | --- |
| `indicator_id` | text, PK, FK | `indicators.id` | `us_vix` |
| `date` | date, PK | 값의 기준일 | `2026-12-23` |
| `value` | numeric | 저장 단위로 변환한 값 | `15.68` |
| `updated_at` | timestamptz | 마지막으로 저장한 시각 | |

### 1.3. company_numbers (회사 번호)

종목코드를 DART·SEC에서 쓰는 회사 번호로 바꾸는 표. 종목 검색, 주가, 재무제표는 저장하지 않고 그때마다 API에서 조회한다.

| 컬럼 | 타입 | 설명 | 예시 (한국) | 예시 (미국) |
| --- | --- | --- | --- | --- |
| `stock_id` | text, PK | 종목코드 또는 티커 | `005930` | `AAPL` |
| `company_number` | text | 한국은 DART 고유번호, 미국은 SEC CIK | `00126380` | `0000320193` |

| 나라 | 소스 |
| --- | --- |
| 한국 | DART `corpCode.xml` |
| 미국 | SEC `files/company_tickers.json` |

여기에 없는 종목(ETF, 우선주 등)은 재무제표가 없으므로 검색 결과에서 뺀다.

### 1.4. principles (투자 행동원칙)

사용자 한 명의 행동원칙이 한 행. 자유롭게 쓰는 글 하나이다.

| 컬럼 | 타입 | 설명 | 예시 |
| --- | --- | --- | --- |
| `user_id` | uuid, PK | 사용자 번호 (Supabase 로그인이 발급) | |
| `content` | text | 행동원칙 | 20% 떨어져도 근거가 그대로면 팔지 않는다 |

### 1.5. trades (거래)

매수 한 번이 한 행. 팔면 행을 지우지 않고 매도일과 매도가를 채운다.

| 컬럼 | 타입 | 필수 | 설명 | 예시 |
| --- | --- | --- | --- | --- |
| `id` | bigint, PK | 자동 | 거래 번호 | `1` |
| `user_id` | uuid | O | 사용자 번호 | |
| `price_code` | text | O | 현재가를 조회할 네이버 증권 코드 | `005930`, `AAPL.O` |
| `stock_name` | text | O | 종목 이름 | 삼성전자 |
| `buy_date` | date | O | 산 날짜 | `2026-12-30` |
| `buy_price` | numeric | O | 한 주를 산 가격 (한국 원, 미국 달러) | `180400` |
| `reason` | text | O | 투자 근거 | 반도체 수요가 늘 것이다 |
| `target_price` | numeric | | 팔 계획인 가격 | `250000` |
| `target_date` | date | | 팔 계획인 날짜 | `2028-12-31` |
| `sell_date` | date | | 실제로 판 날짜. 비어 있으면 보유 중 | |
| `sell_price` | numeric | | 실제로 판 가격 | |

- `sell_date`와 `sell_price`는 함께 채운다. `sell_date`는 `buy_date`보다 빠를 수 없다.
- 가격은 0보다 커야 한다.
- 행 삭제는 잘못 입력했을 때만 사용한다.

### 1.6. 접근 권한

| 테이블 | 읽기 | 쓰기 |
| --- | --- | --- |
| `indicators`, `indicator_values`, `company_numbers` | 누구나 | 수집 배치만 |
| `principles`, `trades` | 로그인한 본인 행만 | 로그인한 본인 행만 |

## 2. indicators에 넣을 지표

### 2.1. 시장: 미국 (`market`)

| ID | 이름 | 저장 단위 | 주기 | 소스 | source_code | 데이터 번호 |
| --- | --- | --- | --- | --- | --- | --- |
| `us_sp500` | S&P500 | pt | D | 네이버 증권 | `.INX` | DATA-001 |
| `us_nasdaq` | 나스닥 | pt | D | 네이버 증권 | `.IXIC` | DATA-001 |
| `us_spy` | SPY (시총가중) | 달러 | D | 네이버 증권 | `SPY` | DATA-002 |
| `us_rsp` | RSP (동일가중) | 달러 | D | 네이버 증권 | `RSP` | DATA-002 |
| `us_policy_rate` | 기준금리 | % | D | FRED | `DFF` | DATA-004 |
| `us_treasury_2y` | 국채 2년 | % | D | FRED | `DGS2` | DATA-004 |
| `us_real_10y` | 10년 실질금리 | % | D | FRED | `DFII10` | DATA-005 |
| `us_fed_assets` | 연준 총자산 | 십억 달러 | W | FRED | `WALCL` | DATA-006 |
| `us_tga` | 재무부 계좌(TGA) | 십억 달러 | W | FRED | `WTREGEN` | DATA-006 |
| `us_reverse_repo` | 역레포 | 십억 달러 | D | FRED | `RRPONTSYD` | DATA-006 |
| `us_vix` | VIX | pt | D | FRED | `VIXCLS` | DATA-007 |
| `us_high_yield_spread` | 하이일드 스프레드 | %p | D | FRED | `BAMLH0A0HYM2` | DATA-008 |
| `us_yield_curve` | 장단기 금리차 (10년 − 2년) | %p | D | FRED | `T10Y2Y` | DATA-009 |
| `us_core_cpi` | 근원 CPI | 지수 | M | FRED | `CPILFESL` | DATA-010 |
| `us_cape` | CAPE | 배 | M | Shiller | `CAPE` | DATA-011 |

### 2.2. 시장: 한국 (`market`)

| ID | 이름 | 저장 단위 | 주기 | 소스 | source_code | 데이터 번호 |
| --- | --- | --- | --- | --- | --- | --- |
| `kr_kospi` | KOSPI | pt | D | 네이버 증권 | `KOSPI` | DATA-001 |
| `kr_kosdaq` | KOSDAQ | pt | D | 네이버 증권 | `KOSDAQ` | DATA-001 |
| `kr_policy_rate` | 기준금리 | % | D | ECOS | `722Y001/0101000` | DATA-004 |
| `kr_treasury_3y` | 국고채 3년 | % | D | ECOS | `817Y002/010200000` | DATA-004 |
| `kr_treasury_10y` | 국고채 10년 | % | D | ECOS | `817Y002/010210000` | DATA-005 |
| `kr_corp_aa_3y` | 회사채 3년 AA- | % | D | ECOS | `817Y002/010300000` | DATA-008 |
| `kr_core_cpi` | 근원물가 | 지수 | M | ECOS | `901Y010/QB` | DATA-010 |
| `kr_usdkrw` | 원/달러 환율 | 원 | D | ECOS | `731Y001/0000001` | DATA-012 |
| `kr_foreign_net_kospi` | 외국인 순매수 (코스피) | 억 원 | D | ECOS | `802Y001/0030000` | DATA-013 |
| `kr_foreign_net_kosdaq` | 외국인 순매수 (코스닥) | 억 원 | D | ECOS | `802Y001/0113000` | DATA-013 |
| `kr_vkospi` | VKOSPI | pt | D | 공공데이터포털 | `코스피 200 변동성지수` | DATA-007 |

### 2.3. 섹터: 미국 (`sector`)

섹터 ETF 11개의 종가. 비교할 시장은 `us_spy`.

| ID | 이름 | 저장 단위 | 주기 | 소스 | source_code | 데이터 번호 |
| --- | --- | --- | --- | --- | --- | --- |
| `us_sector_technology` | 기술 | 달러 | D | 네이버 증권 | `XLK` | DATA-014, DATA-015 |
| `us_sector_financials` | 금융 | 달러 | D | 네이버 증권 | `XLF` | DATA-014, DATA-015 |
| `us_sector_health_care` | 헬스케어 | 달러 | D | 네이버 증권 | `XLV` | DATA-014, DATA-015 |
| `us_sector_consumer_discretionary` | 경기소비재 | 달러 | D | 네이버 증권 | `XLY` | DATA-014, DATA-015 |
| `us_sector_communication` | 커뮤니케이션 | 달러 | D | 네이버 증권 | `XLC` | DATA-014, DATA-015 |
| `us_sector_industrials` | 산업재 | 달러 | D | 네이버 증권 | `XLI` | DATA-014, DATA-015 |
| `us_sector_consumer_staples` | 필수소비재 | 달러 | D | 네이버 증권 | `XLP` | DATA-014, DATA-015 |
| `us_sector_energy` | 에너지 | 달러 | D | 네이버 증권 | `XLE` | DATA-014, DATA-015 |
| `us_sector_utilities` | 유틸리티 | 달러 | D | 네이버 증권 | `XLU` | DATA-014, DATA-015 |
| `us_sector_real_estate` | 부동산 | 달러 | D | 네이버 증권 | `XLRE.K` | DATA-014, DATA-015 |
| `us_sector_materials` | 소재 | 달러 | D | 네이버 증권 | `XLB` | DATA-014, DATA-015 |

커뮤니케이션(`XLC`)은 2018-06-19부터 있다.

### 2.4. 섹터: 한국 (`sector`)

KRX 섹터 지수 16개의 종가. 비교할 시장은 `kr_kospi`. 2020-01-02부터 있다.

| ID | 이름 | 저장 단위 | 주기 | 소스 | source_code | 데이터 번호 |
| --- | --- | --- | --- | --- | --- | --- |
| `kr_sector_semiconductor` | 반도체 | pt | D | 공공데이터포털 | `KRX 반도체` | DATA-014, DATA-015 |
| `kr_sector_technology` | 정보기술 | pt | D | 공공데이터포털 | `KRX 정보기술` | DATA-014, DATA-015 |
| `kr_sector_auto` | 자동차 | pt | D | 공공데이터포털 | `KRX 자동차` | DATA-014, DATA-015 |
| `kr_sector_banks` | 은행 | pt | D | 공공데이터포털 | `KRX 은행` | DATA-014, DATA-015 |
| `kr_sector_securities` | 증권 | pt | D | 공공데이터포털 | `KRX 증권` | DATA-014, DATA-015 |
| `kr_sector_insurance` | 보험 | pt | D | 공공데이터포털 | `KRX 보험` | DATA-014, DATA-015 |
| `kr_sector_health_care` | 헬스케어 | pt | D | 공공데이터포털 | `KRX 헬스케어` | DATA-014, DATA-015 |
| `kr_sector_machinery` | 기계장비 | pt | D | 공공데이터포털 | `KRX 기계장비` | DATA-014, DATA-015 |
| `kr_sector_construction` | 건설 | pt | D | 공공데이터포털 | `KRX 건설` | DATA-014, DATA-015 |
| `kr_sector_steel` | 철강 | pt | D | 공공데이터포털 | `KRX 철강` | DATA-014, DATA-015 |
| `kr_sector_energy_chemicals` | 에너지화학 | pt | D | 공공데이터포털 | `KRX 에너지화학` | DATA-014, DATA-015 |
| `kr_sector_transportation` | 운송 | pt | D | 공공데이터포털 | `KRX 운송` | DATA-014, DATA-015 |
| `kr_sector_utilities` | 유틸리티 | pt | D | 공공데이터포털 | `KRX 유틸리티` | DATA-014, DATA-015 |
| `kr_sector_telecom` | 방송통신 | pt | D | 공공데이터포털 | `KRX 방송통신` | DATA-014, DATA-015 |
| `kr_sector_consumer_discretionary` | 경기소비재 | pt | D | 공공데이터포털 | `KRX 경기소비재` | DATA-014, DATA-015 |
| `kr_sector_consumer_staples` | 필수소비재 | pt | D | 공공데이터포털 | `KRX 필수소비재` | DATA-014, DATA-015 |
