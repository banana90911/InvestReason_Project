# 4. API 상세

[데이터 수집](./3_data_collection.md) 항목의 실제 호출 정보.

확인: **실호출** 값 수신 확인 · **응답만** 서버 응답만 확인 · **미확인**

## 1. 네이버 증권

| 수집 항목                                                                               | 주소                      | 엔드포인트                                                      | 식별자                           | 확인  |
| ----------------------------------------------------------------------------------- | ----------------------- | ---------------------------------------------------------- | ----------------------------- | --- |
| [COL-001](./3_data_collection.md#2-수집-항목)                                           | `m.stock.naver.com/api` | `index/{코드}/price?pageSize={N}&page={P}`                   | `KOSPI`, `KOSDAQ`             | 실호출 |
| [COL-003](./3_data_collection.md#2-수집-항목)                                           | `m.stock.naver.com/api` | `stocks/marketValue/{시장}?pageSize=100&page={P}`            | `KOSPI`, `KOSDAQ`             | 실호출 |
| [COL-003](./3_data_collection.md#2-수집-항목)                                           | `m.stock.naver.com/api` | `stock/{코드}/price?pageSize={N}&page={P}`                   | 종목코드 (`005930`)               | 실호출 |
| [COL-005](./3_data_collection.md#2-수집-항목)                                           | `m.stock.naver.com/api` | `stocks/industry`                                          | —                             | 실호출 |
| [COL-005](./3_data_collection.md#2-수집-항목)                                           | `m.stock.naver.com/api` | `stocks/industry/{업종번호}`                                   | 업종번호                          | 실호출 |
| [COL-004](./3_data_collection.md#2-수집-항목) [COL-008](./3_data_collection.md#2-수집-항목) | `api.stock.naver.com`   | `stock/nation/USA/marketValue?pageSize=100&page={P}`       | —                             | 실호출 |
| [COL-001](./3_data_collection.md#2-수집-항목)                                           | `api.stock.naver.com`   | `chart/foreign/index/{코드}/day?startDateTime=&endDateTime=` | `.INX`, `.IXIC`               | 실호출 |
| [COL-002](./3_data_collection.md#2-수집-항목) [COL-004](./3_data_collection.md#2-수집-항목) | `api.stock.naver.com`   | `chart/foreign/item/{코드}/day?startDateTime=&endDateTime=`  | `RSP`, `SPY`, `XLK`, `AAPL.O` | 실호출 |

## 2. FRED

주소 `api.stlouisfed.org/fred` · 엔드포인트 `series/observations?series_id={식별자}&api_key={키}&file_type=json`

| 수집 항목 | 식별자 | 확인 |
| --- | --- | --- |
| [COL-006](./3_data_collection.md#2-수집-항목) | `DFF` | 실호출 (CSV) |
| [COL-006](./3_data_collection.md#2-수집-항목) | `DGS2` | 실호출 (CSV) |
| [COL-006](./3_data_collection.md#2-수집-항목) | `DFII10` | 실호출 (CSV) |
| [COL-006](./3_data_collection.md#2-수집-항목) | `T10Y2Y` | 실호출 (CSV) |
| [COL-006](./3_data_collection.md#2-수집-항목) | `WALCL` | 실호출 (CSV) |
| [COL-006](./3_data_collection.md#2-수집-항목) | `WTREGEN` | 실호출 (CSV) |
| [COL-006](./3_data_collection.md#2-수집-항목) | `RRPONTSYD` | 실호출 (CSV) |
| [COL-006](./3_data_collection.md#2-수집-항목) | `VIXCLS` | 실호출 (CSV) |
| [COL-006](./3_data_collection.md#2-수집-항목) | `BAMLH0A0HYM2` | 실호출 (CSV) |
| [COL-006](./3_data_collection.md#2-수집-항목) | `CPILFESL` | 실호출 (CSV) |

값은 키 없는 CSV(`fred.stlouisfed.org/graph/fredgraph.csv?id={식별자}`)로 확인함. API 키 호출은 미확인.

## 3. ECOS

주소 `ecos.bok.or.kr/api` · 엔드포인트 `StatisticSearch/{키}/json/kr/{시작}/{끝}/{통계표}/{주기}/{시작일}/{종료일}/{항목}`

| 수집 항목 | 통계표 / 항목 | 주기 | 확인 |
| --- | --- | --- | --- |
| [COL-007](./3_data_collection.md#2-수집-항목) | `722Y001` / `0101000` | D | 실호출 |
| [COL-007](./3_data_collection.md#2-수집-항목) | `817Y002` / `010200000` | D | 실호출 |
| [COL-007](./3_data_collection.md#2-수집-항목) | `817Y002` / `010210000` | D | 실호출 |
| [COL-007](./3_data_collection.md#2-수집-항목) | `817Y002` / `010300000` | D | 실호출 |
| [COL-007](./3_data_collection.md#2-수집-항목) | `901Y010` / `QB` | M | 실호출 |
| [COL-007](./3_data_collection.md#2-수집-항목) | `731Y001` / `0000001` | D | 실호출 |
| [COL-007](./3_data_collection.md#2-수집-항목) | `802Y001` / `0030000` | D | 실호출 |
| [COL-007](./3_data_collection.md#2-수집-항목) | `802Y001` / `0113000` | D | 실호출 |

`sample` 키로 확인함.

## 4. Shiller

| 수집 항목 | 주소 | 식별자 | 확인 |
| --- | --- | --- | --- |
| [COL-009](./3_data_collection.md#2-수집-항목) | `shillerdata.com` 페이지의 `ie_data.xls` 링크 | `Data` 시트 `CAPE` 컬럼 | 실호출 |

파일 URL에 UUID가 있어 매번 페이지에서 링크를 찾는다. `econ.yale.edu/~shiller/data/ie_data.xls`는 2023.09에서 갱신 중단.

## 5. SEC EDGAR

요청 헤더 `User-Agent`에 연락처 필요 (`www.sec.gov`는 없으면 403).

| 수집 항목                                                                               | 주소             | 엔드포인트                                              | 식별자   | 확인  |
| ----------------------------------------------------------------------------------- | -------------- | -------------------------------------------------- | ----- | --- |
| [COL-011](./3_data_collection.md#2-수집-항목)                                           | `data.sec.gov` | `api/xbrl/companyfacts/CIK{10자리}.json`             | 아래 태그 | 실호출 |
| [COL-012](./3_data_collection.md#2-수집-항목)                                           | `data.sec.gov` | `submissions/CIK{10자리}.json`                       | CIK   | 실호출 |
| [COL-011](./3_data_collection.md#2-수집-항목) [COL-012](./3_data_collection.md#2-수집-항목) | `www.sec.gov`  | `files/company_tickers.json`                       | 티커    | 실호출 |
| [COL-011](./3_data_collection.md#2-수집-항목)                                           | `www.sec.gov`  | `Archives/edgar/daily-index/xbrl/companyfacts.zip` | —     | 실호출 |
| [COL-012](./3_data_collection.md#2-수집-항목)                                           | `www.sec.gov`  | `Archives/edgar/data/{CIK}/{접수번호}/{문서}`            | 10-K  | 실호출 |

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

## 6. DART

주소 `opendart.fss.or.kr/api` · 인증 `crtfc_key`

| 수집 항목                                                                               | 엔드포인트                    | 식별자            | 확인  |
| ----------------------------------------------------------------------------------- | ------------------------ | -------------- | --- |
| [COL-013](./3_data_collection.md#2-수집-항목)                                           | `fnlttSinglAcntAll.json` | 기업코드, 아래 계정 ID | 응답만 |
| [COL-014](./3_data_collection.md#2-수집-항목)                                           | `list.json`              | 기업코드           | 응답만 |
| [COL-014](./3_data_collection.md#2-수집-항목)                                           | `document.xml`           | 접수번호           | 응답만 |
| [COL-013](./3_data_collection.md#2-수집-항목)                                           | `stockTotqySttus.json`   | 기업코드           | 응답만 |
| [COL-013](./3_data_collection.md#2-수집-항목) [COL-014](./3_data_collection.md#2-수집-항목) | `corpCode.xml`           | —              | 미확인 |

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

## 7. 공공데이터포털 (금융위원회 지수시세정보)

주소 `apis.data.go.kr/1160100/GetMarketIndexInfoService_V3` · 인증 `serviceKey`

| 수집 항목 | 엔드포인트 | 식별자 | 확인 |
| --- | --- | --- | --- |
| [COL-010](./3_data_collection.md#2-수집-항목) | `getDerivationProductMarketIndex_V3?serviceKey={키}&resultType=json&numOfRows={N}&pageNo={P}&idxNm={지수명}` | `코스피 200 변동성지수` (VKOSPI) | 실호출 |
| [COL-015](./3_data_collection.md#2-수집-항목) | `getStockMarketIndex_V3?serviceKey={키}&resultType=json&numOfRows={N}&pageNo={P}&idxNm={지수명}` | `KRX 반도체` 등 16개 ([목록](./5_database.md#24-섹터-한국-sector)) | 실호출 |

날짜는 `basDt`, 값은 `clpr`(종가). 2020-01-02부터 제공. 
