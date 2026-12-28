# 5. DB 설계

[데이터 수집](./3_data_collection.md) 항목을 저장하는 구조. DB는 Supabase(PostgreSQL). 

범위 : 시장 페이지.

## 1. 테이블

### 1.1. indicators (지표 목록)

지표 하나가 한 행. 지표를 추가할 때는 테이블을 바꾸지 않고 행만 추가한다.

| 컬럼 | 타입 | 설명 | 예시 |
| --- | --- | --- | --- |
| `id` | text, PK | 지표 ID | `us_vix` |
| `name` | text | 화면 표시 이름 | VIX |
| `country` | text | `US`, `KR` | `US` |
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

## 2. indicators에 넣을 지표

### 2.1. 미국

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

### 2.2. 한국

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
