"""
description:    모든 수집 배치가 함께 쓰는 공통 기능
author:         siheon jung
created date:   2026-12-31
"""

import os
import time
from datetime import datetime
from decimal import Decimal
from pathlib import Path

import psycopg
import requests

ROOT = Path(__file__).resolve().parent.parent


def load_env():
    """
    .env 파일의 API 키와 비밀번호를 환경변수로 불러오기
    """
    path = ROOT / ".env"
    if not path.exists():
        return
    for line in path.read_text(encoding="utf-8").splitlines():
        if line.startswith("#"):
            continue
        if "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip())


def connect():
    """
    DB 접속 (DATABASE_URL이 있으면 그 DB, 없으면 로컬 DB)
    """
    if os.environ.get("DATABASE_URL"):
        return psycopg.connect(os.environ["DATABASE_URL"])
    return psycopg.connect(
        host="localhost",
        port=5432,
        dbname="investreason",
        user="postgres",
        password=os.environ["LOCAL_DB_PASSWORD"],
    )


def get(url, **params):
    """
    인터넷 요청 (실패하면 최대 3번까지 시도)
    """
    timeout = (5, 30)  # 연결은 5초, 응답은 30초까지 기다린다
    for attempt in range(3):
        try:
            res = requests.get(url, params=params, headers={"User-Agent": "Mozilla/5.0"}, timeout=timeout)
            res.raise_for_status()
            return res
        except requests.RequestException:
            if attempt == 2:
                raise
            time.sleep(2)


def ymd(text):
    """
    "20261228" 형태의 글자를 날짜로 변환
    """
    return datetime.strptime(text, "%Y%m%d").date()


def number(text):
    """
    "5,246.43" 형태의 글자를 숫자로 변환
    """
    return Decimal(str(text).replace(",", ""))


def redact(text):
    """
    오류 메시지에서 API 키 가리기
    """
    for key, value in os.environ.items():
        if key.endswith("_API_KEY"):
            text = text.replace(value, "***")
    return text
