"""
description:    종목코드와 회사 번호(DART 고유번호)를 수집해 DB에 저장
author:         siheon jung
created date:   2026-12-30
"""

"""
python collector/company_numbers.py    새로 상장한 회사를 반영할 때 실행
"""

import io
import os
import sys
import xml.etree.ElementTree as ET
import zipfile

from common import connect, get, load_env, redact


def fetch_dart():
    """
    DART에서 종목코드와 고유번호 받기 (전체 회사가 압축된 XML 파일 하나로 온다)
    """
    content = get("https://opendart.fss.or.kr/api/corpCode.xml", crtfc_key=os.environ["DART_API_KEY"]).content
    with zipfile.ZipFile(io.BytesIO(content)) as file:
        root = ET.fromstring(file.read("CORPCODE.xml"))

    rows = []
    for company in root.iter("list"):
        stock_id = company.findtext("stock_code").strip()
        if stock_id:  # 상장하지 않은 회사는 종목코드가 비어 있다
            rows.append((stock_id, company.findtext("corp_code")))
    return rows


def main():
    """
    전체 실행: 회사 번호를 받아 저장 (이미 있으면 갱신)
    """
    load_env()
    try:
        rows = fetch_dart()
    except Exception as e:
        sys.exit(f"실패 | {type(e).__name__}: {redact(str(e))}")

    with connect() as conn, conn.cursor() as cur:
        cur.executemany(
            """
            insert into company_numbers (stock_id, company_number)
            values (%s, %s)
            on conflict (stock_id) do update set company_number = excluded.company_number
            """,
            rows,
        )
    print(f"성공 | 한국 {len(rows)}건")


if __name__ == "__main__":
    main()
