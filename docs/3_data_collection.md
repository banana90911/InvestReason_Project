# 3. 데이터 수집

[필요한 데이터](./2_data.md)를 어디서 어떻게 수집하는지 정리한다. 호출 정보는 [API 상세](./4_api_detail.md).

확인: **실호출** 값 수신 확인 · **응답만** 서버 응답만 확인 · **미확인**

## 1. 데이터 소스

| 소스 | 방식 | 형식 | 인증 | 국내 IP | 해외 IP |
| --- | --- | --- | --- | --- | --- |
| 네이버 증권 | API (비공식) | JSON | 없음 | 실호출 | 미확인 |
| FRED | API | JSON | 무료 키 | 응답만 | 미확인 |
| ECOS | API | JSON | 무료 키 | 실호출 | 실호출 |
| SSGA | 파일 다운로드 | XLSX | 없음 | 실호출 | 실호출 |
| Shiller | 파일 다운로드 | XLS | 없음 | 실호출 | 실호출 |
| KRX | API | JSON | 무료 키 | 응답만 | 미확인 |
| SEC EDGAR | API | JSON, HTML | 없음 | 실호출 | 실호출 |
| DART | API | JSON, XML | 무료 키 | 응답만 | 응답만 |

## 2. 수집 항목

| 수집 번호 | 수집 항목 | 내용 | 소스 | 주기 | 데이터 번호 |
| --- | --- | --- | --- | --- | --- |
| COL-001 | 지수 일별 가격 | S&P500, 나스닥, KOSPI, KOSDAQ | 네이버 증권 | 일 | [DATA-001](./2_data.md#data-001)<br>[DATA-015](./2_data.md#data-015)<br>[DATA-017](./2_data.md#data-017) |
| COL-002 | ETF 일별 가격 | RSP, SPY, 미국 섹터 ETF 11개, 국내·미국 테마 ETF | 네이버 증권 | 일 | [DATA-002](./2_data.md#data-002)<br>[DATA-014](./2_data.md#data-014)<br>[DATA-015](./2_data.md#data-015)<br>[DATA-019](./2_data.md#data-019) |
| COL-003 | 국내 종목 일별 가격·시총 | 코스피·코스닥 전 종목 | 네이버 증권 | 일 | [DATA-002](./2_data.md#data-002)<br>[DATA-003](./2_data.md#data-003)<br>[DATA-011](./2_data.md#data-011)<br>[DATA-014](./2_data.md#data-014)<br>[DATA-015](./2_data.md#data-015)<br>[DATA-016](./2_data.md#data-016)<br>[DATA-017](./2_data.md#data-017)<br>[DATA-018](./2_data.md#data-018)<br>[DATA-019](./2_data.md#data-019)<br>[DATA-023](./2_data.md#data-023)<br>[DATA-024](./2_data.md#data-024)<br>[DATA-043](./2_data.md#data-043)<br>[DATA-044](./2_data.md#data-044)<br>[DATA-045](./2_data.md#data-045)<br>[DATA-046](./2_data.md#data-046)<br>[DATA-047](./2_data.md#data-047)<br>[DATA-048](./2_data.md#data-048) |
| COL-004 | 미국 종목 일별 가격 | S&P500 구성 종목, 테마 종목 | 네이버 증권 | 일 | [DATA-016](./2_data.md#data-016)<br>[DATA-017](./2_data.md#data-017)<br>[DATA-018](./2_data.md#data-018)<br>[DATA-019](./2_data.md#data-019)<br>[DATA-023](./2_data.md#data-023)<br>[DATA-024](./2_data.md#data-024)<br>[DATA-043](./2_data.md#data-043)<br>[DATA-044](./2_data.md#data-044)<br>[DATA-045](./2_data.md#data-045)<br>[DATA-046](./2_data.md#data-046)<br>[DATA-047](./2_data.md#data-047)<br>[DATA-048](./2_data.md#data-048) |
| COL-005 | 국내 업종 구성 종목 | 네이버 업종별 종목 | 네이버 증권 | 주 | [DATA-014](./2_data.md#data-014)<br>[DATA-015](./2_data.md#data-015)<br>[DATA-016](./2_data.md#data-016)<br>[DATA-025](./2_data.md#data-025) |
| COL-006 | 미국 경제지표 | 기준금리, 2년물, 10년 실질금리, 장단기 금리차, 연준 총자산, TGA, 역레포, VIX, 하이일드 스프레드, 근원 CPI | FRED | 일 | [DATA-004](./2_data.md#data-004)<br>[DATA-005](./2_data.md#data-005)<br>[DATA-006](./2_data.md#data-006)<br>[DATA-007](./2_data.md#data-007)<br>[DATA-008](./2_data.md#data-008)<br>[DATA-009](./2_data.md#data-009)<br>[DATA-010](./2_data.md#data-010)<br>[DATA-011](./2_data.md#data-011) |
| COL-007 | 한국 경제지표 | 기준금리, 국고채 3·10년, 회사채 AA-, 근원물가, 원/달러 환율, 외국인 순매수 | ECOS | 일 | [DATA-004](./2_data.md#data-004)<br>[DATA-005](./2_data.md#data-005)<br>[DATA-008](./2_data.md#data-008)<br>[DATA-009](./2_data.md#data-009)<br>[DATA-010](./2_data.md#data-010)<br>[DATA-012](./2_data.md#data-012)<br>[DATA-013](./2_data.md#data-013) |
| COL-008 | 미국 ETF 보유종목 | SPY, 섹터 ETF 11개의 구성 종목·비중 | SSGA | 일 | [DATA-003](./2_data.md#data-003)<br>[DATA-016](./2_data.md#data-016)<br>[DATA-025](./2_data.md#data-025) |
| COL-009 | CAPE | 월별 CAPE | Shiller | 월 | [DATA-011](./2_data.md#data-011) |
| COL-010 | VKOSPI | 일별 값 | KRX | 일 | [DATA-007](./2_data.md#data-007) |
| COL-011 | 미국 재무제표 | S&P500 구성 종목, 테마 종목 | SEC EDGAR | 분기 | [DATA-016](./2_data.md#data-016)<br>[DATA-020](./2_data.md#data-020)<br>[DATA-021](./2_data.md#data-021)<br>[DATA-022](./2_data.md#data-022)<br>[DATA-023](./2_data.md#data-023)<br>[DATA-024](./2_data.md#data-024)<br>[DATA-030](./2_data.md#data-030)<br>[DATA-031](./2_data.md#data-031)<br>[DATA-032](./2_data.md#data-032)<br>[DATA-033](./2_data.md#data-033)<br>[DATA-034](./2_data.md#data-034)<br>[DATA-035](./2_data.md#data-035)<br>[DATA-036](./2_data.md#data-036)<br>[DATA-037](./2_data.md#data-037)<br>[DATA-038](./2_data.md#data-038)<br>[DATA-039](./2_data.md#data-039)<br>[DATA-040](./2_data.md#data-040)<br>[DATA-041](./2_data.md#data-041)<br>[DATA-042](./2_data.md#data-042)<br>[DATA-043](./2_data.md#data-043)<br>[DATA-044](./2_data.md#data-044)<br>[DATA-045](./2_data.md#data-045)<br>[DATA-046](./2_data.md#data-046) |
| COL-012 | 미국 공시 | 공시 목록, 10-K 원문 | SEC EDGAR | 일 | [DATA-026](./2_data.md#data-026)<br>[DATA-027](./2_data.md#data-027)<br>[DATA-028](./2_data.md#data-028)<br>[DATA-029](./2_data.md#data-029) |
| COL-013 | 국내 재무제표 | 코스피·코스닥 전 종목 | DART | 분기 | [DATA-011](./2_data.md#data-011)<br>[DATA-016](./2_data.md#data-016)<br>[DATA-020](./2_data.md#data-020)<br>[DATA-021](./2_data.md#data-021)<br>[DATA-022](./2_data.md#data-022)<br>[DATA-023](./2_data.md#data-023)<br>[DATA-030](./2_data.md#data-030)<br>[DATA-031](./2_data.md#data-031)<br>[DATA-032](./2_data.md#data-032)<br>[DATA-033](./2_data.md#data-033)<br>[DATA-034](./2_data.md#data-034)<br>[DATA-035](./2_data.md#data-035)<br>[DATA-036](./2_data.md#data-036)<br>[DATA-037](./2_data.md#data-037)<br>[DATA-038](./2_data.md#data-038)<br>[DATA-039](./2_data.md#data-039)<br>[DATA-040](./2_data.md#data-040)<br>[DATA-041](./2_data.md#data-041)<br>[DATA-042](./2_data.md#data-042)<br>[DATA-043](./2_data.md#data-043)<br>[DATA-044](./2_data.md#data-044)<br>[DATA-045](./2_data.md#data-045)<br>[DATA-046](./2_data.md#data-046) |
| COL-014 | 국내 공시 | 공시 목록, 사업보고서 원문 | DART | 일 | [DATA-026](./2_data.md#data-026)<br>[DATA-027](./2_data.md#data-027)<br>[DATA-028](./2_data.md#data-028)<br>[DATA-029](./2_data.md#data-029) |
| COL-015 | 테마 바스켓 | 종목, 비중 | 사용자 입력 | 수시 | [DATA-017](./2_data.md#data-017)<br>[DATA-018](./2_data.md#data-018)<br>[DATA-019](./2_data.md#data-019)<br>[DATA-023](./2_data.md#data-023)<br>[DATA-025](./2_data.md#data-025) |

## 3. 남은 확인

1. 네이버 증권 해외 IP 접근
2. FRED·ECOS·DART·KRX 개인 키로 호출 확인 (KRX는 VKOSPI 제공 여부 포함)
3. 미국 종목 범위 (현재는 S&P500 구성 종목·테마 종목)
4. 미국 티커 → 네이버 코드 변환 규칙 (`AAPL.O`, `XLK` 등 거래소별 접미사)
5. 국내 업종 분류: 네이버 업종 사용 (KRX 업종·WICS 아님)
