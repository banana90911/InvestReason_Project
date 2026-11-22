# 4. API 상세

[데이터 수집](./3_data_collection.md) 항목의 실제 호출 정보.

확인: **실호출** 값 수신 확인 · **응답만** 서버 응답만 확인 · **미확인**

## 1. 네이버 증권

| 주소 | 엔드포인트 | 식별자 | 용도 | 확인 |
| --- | --- | --- | --- | --- |
| `m.stock.naver.com/api` | `index/{코드}/price?pageSize={N}&page={P}` | `KOSPI`, `KOSDAQ` | 국내 지수 일별 가격 | 실호출 |
| `m.stock.naver.com/api` | `stocks/marketValue/{시장}?pageSize=100&page={P}` | `KOSPI`, `KOSDAQ` | 국내 전 종목 종가·시총 (`stockEndType`으로 종목/ETF 구분) | 실호출 |
| `m.stock.naver.com/api` | `stock/{코드}/price?pageSize={N}&page={P}` | 종목코드 (`005930`) | 국내 종목·ETF 일별 가격, 과거분 (10년 이상) | 실호출 |
| `m.stock.naver.com/api` | `stocks/industry` | — | 국내 업종 목록 | 실호출 |
| `m.stock.naver.com/api` | `stocks/industry/{업종번호}` | 업종번호 | 업종 구성 종목 | 실호출 |
| `api.stock.naver.com` | `chart/foreign/index/{코드}/day?startDateTime=&endDateTime=` | `.INX`, `.IXIC` | 미국 지수 일별 가격 | 실호출 |
| `api.stock.naver.com` | `chart/foreign/item/{코드}/day?startDateTime=&endDateTime=` | `RSP`, `SPY`, `XLK`, `AAPL.O` | 미국 종목·ETF 일별 가격 (2016년부터 확인) | 실호출 |

## 2. FRED

주소 `api.stlouisfed.org/fred` · 엔드포인트 `series/observations?series_id={식별자}&api_key={키}&file_type=json`

| 식별자 | 용도 | 확인 |
| --- | --- | --- |
| `DFF` | 미국 기준금리(실효) | 실호출 (CSV) |
| `DGS2` | 미국 2년물 | 실호출 (CSV) |
| `DFII10` | 미국 10년 실질금리 | 실호출 (CSV) |
| `T10Y2Y` | 미국 10년 − 2년 | 실호출 (CSV) |
| `WALCL` | 연준 총자산 (백만 달러) | 실호출 (CSV) |
| `WTREGEN` | 재무부 TGA (백만 달러) | 실호출 (CSV) |
| `RRPONTSYD` | 역레포 (십억 달러) | 실호출 (CSV) |
| `VIXCLS` | VIX | 실호출 (CSV) |
| `BAMLH0A0HYM2` | 하이일드 스프레드 | 실호출 (CSV) |
| `CPILFESL` | 근원 CPI | 실호출 (CSV) |

값은 키 없는 CSV(`fred.stlouisfed.org/graph/fredgraph.csv?id={식별자}`)로 확인함. API 키 호출은 미확인.

## 3. ECOS

주소 `ecos.bok.or.kr/api` · 엔드포인트 `StatisticSearch/{키}/json/kr/{시작}/{끝}/{통계표}/{주기}/{시작일}/{종료일}/{항목}`

| 통계표 / 항목 | 용도 | 주기 | 확인 |
| --- | --- | --- | --- |
| `722Y001` / `0101000` | 한국은행 기준금리 | D | 실호출 |
| `817Y002` / `010200000` | 국고채 3년 | D | 실호출 |
| `817Y002` / `010210000` | 국고채 10년 | D | 실호출 |
| `817Y002` / `010300000` | 회사채 3년 AA- | D | 실호출 |
| `901Y010` / `QB` | 근원물가 (농산물및석유류제외). 미국과 같은 기준은 `DB` | M | 실호출 |
| `731Y001` / `0000001` | 원/달러 매매기준율 | D | 실호출 |
| `802Y001` / `0030000` | 외국인 순매수 (코스피, 억원) | D | 실호출 |
| `802Y001` / `0113000` | 외국인 순매수 (코스닥, 억원) | D | 실호출 |

`sample` 키로 확인함.

## 4. SSGA

주소 `ssga.com/us/en/institutional/library-content/products/fund-data/etfs/us`

| 엔드포인트 | 식별자 | 용도 | 확인 |
| --- | --- | --- | --- |
| `holdings-daily-us-en-{코드}.xlsx` | `spy`, `Weight` 컬럼 | SPY 종목별 비중 | 실호출 |
| `holdings-daily-us-en-{코드}.xlsx` | `xlk` 외 10개, `Ticker` 컬럼 | 섹터 구성 종목 | 실호출 |

SPY 파일의 `Sector` 컬럼은 비어 있음(`-`).

## 5. Shiller

| 주소 | 식별자 | 용도 | 확인 |
| --- | --- | --- | --- |
| `shillerdata.com` 페이지의 `ie_data.xls` 링크 | `Data` 시트 `CAPE` 컬럼 | CAPE | 실호출 |

파일 URL에 UUID가 있어 매번 페이지에서 링크를 찾는다. `econ.yale.edu/~shiller/data/ie_data.xls`는 2023.09에서 갱신 중단.

## 6. SEC EDGAR

요청 헤더 `User-Agent`에 연락처 필요 (`www.sec.gov`는 없으면 403).

| 주소 | 엔드포인트 | 식별자 | 용도 | 확인 |
| --- | --- | --- | --- | --- |
| `data.sec.gov` | `api/xbrl/companyfacts/CIK{10자리}.json` | 아래 태그 | 재무제표 (분기·연간 누적값) | 실호출 |
| `data.sec.gov` | `submissions/CIK{10자리}.json` | CIK | 공시 목록 | 실호출 |
| `www.sec.gov` | `files/company_tickers.json` | 티커 | 티커 → CIK | 실호출 |
| `www.sec.gov` | `Archives/edgar/data/{CIK}/{접수번호}/{문서}` | 10-K | 원문 | 실호출 |

| 계정 | 태그 (왼쪽부터 있는 것 사용) |
| --- | --- |
| 매출 | `RevenueFromContractWithCustomerExcludingAssessedTax`, `Revenues` |
| 매출원가 | `CostOfRevenue`, `CostOfGoodsAndServicesSold` |
| 매출총이익 | `GrossProfit` |
| 영업이익 | `OperatingIncomeLoss` |
| 세전이익 | `IncomeLossFromContinuingOperationsBeforeIncomeTaxesExtraordinaryItemsNoncontrollingInterest` |
| 법인세 | `IncomeTaxExpenseBenefit` |
| 순이익 | `NetIncomeLoss` |
| 영업현금흐름 | `NetCashProvidedByUsedInOperatingActivities` |
| 설비투자 | `PaymentsToAcquirePropertyPlantAndEquipment` |
| 주식보상비용 | `ShareBasedCompensation` |
| 감가상각비 | `DepreciationDepletionAndAmortization`, `DepreciationAndAmortization`, `Depreciation` |
| 이자비용 | `InterestExpense`, `InterestExpenseNonoperating` |
| 현금 | `CashAndCashEquivalentsAtCarryingValue` |
| 차입금 | `LongTermDebt`, `ShortTermBorrowings`, `CommercialPaper` |
| 자본총계 | `StockholdersEquity` |
| 주식수 | `WeightedAverageNumberOfDilutedSharesOutstanding` |

애플·MS·JP모건으로 확인. 은행은 `GrossProfit`, `OperatingIncomeLoss` 없음.

## 7. DART

주소 `opendart.fss.or.kr/api` · 인증 `crtfc_key`

| 엔드포인트 | 식별자 | 용도 | 확인 |
| --- | --- | --- | --- |
| `fnlttSinglAcntAll.json` | 기업코드, 아래 계정 ID | 재무제표 | 응답만 |
| `list.json` | 기업코드 | 공시 목록 | 응답만 |
| `document.xml` | 접수번호 | 사업보고서 원문 | 응답만 |
| `stockTotqySttus.json` | 기업코드 | 발행주식수 | 응답만 |
| `corpCode.xml` | — | 종목코드 → 기업코드 | 미확인 |

| 계정 | 계정 ID |
| --- | --- |
| 매출 | `ifrs-full_Revenue` |
| 매출원가 | `ifrs-full_CostOfSales` |
| 매출총이익 | `ifrs-full_GrossProfit` |
| 영업이익 | `dart_OperatingIncomeLoss` |
| 세전이익 | `ifrs-full_ProfitLossBeforeTax` |
| 법인세 | `ifrs-full_IncomeTaxExpenseContinuingOperations` |
| 순이익 | `ifrs-full_ProfitLoss` |
| 영업현금흐름 | `ifrs-full_CashFlowsFromUsedInOperatingActivities` |
| 설비투자 | `ifrs-full_PurchaseOfPropertyPlantAndEquipment` |
| 현금 | `ifrs-full_CashAndCashEquivalents` |
| 자본총계 | `ifrs-full_Equity` |
| 주식보상비용, 감가상각비, 이자비용, 차입금 | 미정 |

계정 ID는 키 발급 후 확정.

## 8. KRX

| 주소 | 엔드포인트 | 용도 | 확인 |
| --- | --- | --- | --- |
| `data-dbg.krx.co.kr/svc/apis` | `idx/drvprod_dd_trd` | VKOSPI (파생상품지수, 포함 여부 미확인) | 응답만 |
