"""
description:    시장 지표와 섹터 가격을 수집해 DB에 저장
author:         siheon jung
created date:   2026-12-28
"""

"""
python collector/market.py --full   첫 수집: 최근 11년치
python collector/market.py          매일: 일별은 최근 30일, 주별·월별은 최근 1년
"""

import argparse
import os
import re
import sys
import time
from datetime import date, datetime, timedelta
from decimal import Decimal

import xlrd

from common import connect, get, load_env, number, redact, ymd
from indicators import INDICATORS

RETENTION_YEARS = 11  # 보관 기간: 화면에 보여줄 10년 + 전년 대비·200일선 계산용 1년
KEEP_FOREVER = "us_cape"  # 오래돼도 지우지 않는 지표


def fetch_fred(code, frequency, start):
    """
    FRED에서 미국 경제지표 받기
    """
    data = get(
        "https://api.stlouisfed.org/fred/series/observations",
        series_id=code,
        api_key=os.environ["FRED_API_KEY"],
        file_type="json",
        observation_start=start.isoformat(),
    ).json()

    rows = []
    for item in data["observations"]:
        if item["value"] == ".":  # 휴장일은 값이 "."으로 온다
            continue
        value = number(item["value"])
        if code in ["WALCL", "WTREGEN"]:
            value = value / 1000
        rows.append((date.fromisoformat(item["date"]), value))
    return rows


def fetch_ecos(code, frequency, start):
    """
    ECOS에서 한국 경제지표 받기 (code는 "통계표/항목")
    """
    table, item_code = code.split("/")
    date_format = "%Y%m%d"
    if frequency == "M":
        date_format = "%Y%m"
    start_text = start.strftime(date_format)
    end_text = date.today().strftime(date_format)

    key = os.environ["ECOS_API_KEY"]
    data = get(
        f"https://ecos.bok.or.kr/api/StatisticSearch/{key}/json/kr/1/100000"
        f"/{table}/{frequency}/{start_text}/{end_text}/{item_code}"
    ).json()
    if "StatisticSearch" not in data:  # ECOS는 오류도 정상 응답처럼 보낸다
        raise RuntimeError(data)

    rows = []
    for item in data["StatisticSearch"]["row"]:
        day = datetime.strptime(item["TIME"], date_format).date()
        rows.append((day, number(item["DATA_VALUE"])))
    return rows


def fetch_naver(code, frequency, start):
    """
    네이버 증권에서 지수·ETF 종가 받기 (국내와 미국의 주소가 다름)
    """
    if code in ["KOSPI", "KOSDAQ"]:
        return fetch_naver_korea(code, start)

    kind = "item"
    if code.startswith("."):  # 지수 코드는 .INX처럼 점으로 시작한다
        kind = "index"
    data = get(
        f"https://api.stock.naver.com/chart/foreign/{kind}/{code}/day",
        startDateTime=start.strftime("%Y%m%d0000"),
        endDateTime=date.today().strftime("%Y%m%d0000"),
    ).json()

    rows = []
    for item in data:
        rows.append((ymd(item["localDate"]), number(item["closePrice"])))
    return rows


def fetch_naver_korea(code, start):
    """
    국내 지수 종가 받기 (한 번에 60일치만 주므로 시작일까지 페이지를 넘긴다)
    """
    rows = []
    page = 1
    while True:
        data = get(f"https://m.stock.naver.com/api/index/{code}/price", pageSize=60, page=page).json()
        for item in data:
            day = date.fromisoformat(item["localTradedAt"][:10])
            if day < start:
                return rows
            rows.append((day, number(item["closePrice"])))
        if not data:
            return rows
        page += 1
        time.sleep(0.1)


def fetch_data_go_kr(code, frequency, start):
    """
    공공데이터포털에서 VKOSPI와 KRX 섹터 지수 받기
    """
    endpoint = "getDerivationProductMarketIndex_V3"  # VKOSPI는 파생상품 지수로 분류된다
    if code.startswith("KRX "):
        endpoint = "getStockMarketIndex_V3"
    data = get(
        f"https://apis.data.go.kr/1160100/GetMarketIndexInfoService_V3/{endpoint}",
        serviceKey=os.environ["FSC_API_KEY"],
        resultType="json",
        numOfRows=5000,
        idxNm=code,
        beginBasDt=start.strftime("%Y%m%d"),
    ).json()

    rows = []
    for item in data["response"]["body"]["items"]["item"]:
        rows.append((ymd(item["basDt"]), number(item["clpr"])))
    return rows


def fetch_shiller(code, frequency, start):
    """
    Shiller 엑셀에서 CAPE 받기 (파일이 하나라 start와 상관없이 항상 전체를 받는다)
    """
    html = get("https://shillerdata.com").text
    link = re.search(r'//[^"]*ie_data\.xls[^"]*', html).group()  # 파일 주소가 매번 바뀐다
    excel = get("https:" + link).content
    sheet = xlrd.open_workbook(file_contents=excel).sheet_by_name("Data")

    # 첫 칸이 "Date"인 행이 제목 행이다
    header = 0
    while sheet.cell_value(header, 0) != "Date":
        header += 1
    column = sheet.row_values(header).index(code)

    rows = []
    for i in range(header + 1, sheet.nrows):
        month = sheet.cell_value(i, 0)
        value = sheet.cell_value(i, column)
        if not isinstance(month, float) or not isinstance(value, float):  # 빈칸, "NA", 메모
            continue
        if value < 1 or value > 200:
            raise RuntimeError(f"CAPE 값이 이상함: {month} = {value}")
        day = datetime.strptime(f"{month:.2f}", "%Y.%m").date()  # 2026.1은 2026년 10월
        rows.append((day, round(Decimal(value), 4)))
    return rows


# 소스 이름별로 사용할 함수
FETCH = {
    "FRED": fetch_fred,
    "ECOS": fetch_ecos,
    "네이버 증권": fetch_naver,
    "공공데이터포털": fetch_data_go_kr,
    "Shiller": fetch_shiller,
}


def oldest_date():
    """
    보관할 가장 오래된 날짜 (11년 전 같은 달의 1일)
    """
    today = date.today()
    return date(today.year - RETENTION_YEARS, today.month, 1)


def start_date(frequency, full):
    """
    데이터를 언제부터 받을지 정하기
    """
    if full:
        return oldest_date()
    if frequency == "D":
        return date.today() - timedelta(days=30)
    return date.today() - timedelta(days=365)


def is_split(cur, indicator_id, rows):
    """
    ETF가 분할됐는지 확인 (분할되면 과거 가격도 바뀌어 DB에 저장된 값과 크게 달라진다)
    """
    day, value = min(rows)
    cur.execute(
        "select value from indicator_values where indicator_id = %s and date = %s",
        (indicator_id, day),
    )
    saved = cur.fetchone()
    if saved is None:
        return False
    return abs(value / saved[0] - 1) > 0.1


def save_indicators(cur):
    """
    지표 목록 저장 (이미 있으면 갱신)
    """
    cur.executemany(
        """
        insert into indicators (id, name, country, category, unit, frequency, source, source_code)
        values (%s, %s, %s, %s, %s, %s, %s, %s)
        on conflict (id) do update set
            name = excluded.name,
            country = excluded.country,
            category = excluded.category,
            unit = excluded.unit,
            frequency = excluded.frequency,
            source = excluded.source,
            source_code = excluded.source_code
        """,
        INDICATORS,
    )


def save_values(cur, indicator_id, rows):
    """
    지표 값 저장 (같은 날짜가 이미 있으면 값이 달라졌을 때만 갱신)
    """
    params = []
    for day, value in rows:
        params.append((indicator_id, day, value))
    cur.executemany(
        """
        insert into indicator_values (indicator_id, date, value)
        values (%s, %s, %s)
        on conflict (indicator_id, date) do update set
            value = excluded.value,
            updated_at = now()
        where indicator_values.value <> excluded.value
        """,
        params,
    )


def delete_old_values(cur):
    """
    보관 기간이 지난 값 삭제
    """
    cur.execute(
        "delete from indicator_values where date < %s and indicator_id <> %s",
        (oldest_date(), KEEP_FOREVER),
    )
    print(f"오래된 데이터 삭제 {cur.rowcount}건")


def main():
    """
    전체 실행: 지표를 하나씩 받아 저장하고, 오래된 값을 삭제
    """
    parser = argparse.ArgumentParser()
    parser.add_argument("--full", action="store_true", help="최근 11년치를 모두 받는다")
    full = parser.parse_args().full
    load_env()

    failed = 0
    with connect() as conn, conn.cursor() as cur:
        save_indicators(cur)
        for indicator_id, name, country, category, unit, frequency, source, source_code in INDICATORS:
            try:
                rows = FETCH[source](source_code, frequency, start_date(frequency, full))
                if not rows:
                    raise RuntimeError("받은 데이터가 없음")
                if unit == "달러" and is_split(cur, indicator_id, rows):
                    rows = FETCH[source](source_code, frequency, oldest_date())
            except Exception as e:  # 지표 하나가 실패해도 나머지는 계속한다
                failed += 1
                print(f"실패 | {indicator_id} | {type(e).__name__}: {redact(str(e))}")
                continue
            save_values(cur, indicator_id, rows)
            day, value = max(rows)
            print(f"성공 | {indicator_id} | {len(rows)}건 | {day} = {value}")
        delete_old_values(cur)

    print(f"지표 {len(INDICATORS)}개 중 실패 {failed}개")
    if failed > 0:
        sys.exit(1)


if __name__ == "__main__":
    main()
