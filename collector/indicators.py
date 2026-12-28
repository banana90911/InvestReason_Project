"""
description:    수집할 지표 목록
author:         siheon jung
created date:   2026-12-28
"""

INDICATORS = [
    ("us_sp500", "S&P500", "US", "pt", "D", "네이버 증권", ".INX"),
    ("us_nasdaq", "나스닥", "US", "pt", "D", "네이버 증권", ".IXIC"),
    ("us_spy", "SPY (시총가중)", "US", "달러", "D", "네이버 증권", "SPY"),
    ("us_rsp", "RSP (동일가중)", "US", "달러", "D", "네이버 증권", "RSP"),
    ("us_policy_rate", "기준금리", "US", "%", "D", "FRED", "DFF"),
    ("us_treasury_2y", "국채 2년", "US", "%", "D", "FRED", "DGS2"),
    ("us_real_10y", "10년 실질금리", "US", "%", "D", "FRED", "DFII10"),
    ("us_fed_assets", "연준 총자산", "US", "십억 달러", "W", "FRED", "WALCL"),
    ("us_tga", "재무부 계좌(TGA)", "US", "십억 달러", "W", "FRED", "WTREGEN"),
    ("us_reverse_repo", "역레포", "US", "십억 달러", "D", "FRED", "RRPONTSYD"),
    ("us_vix", "VIX", "US", "pt", "D", "FRED", "VIXCLS"),
    ("us_high_yield_spread", "하이일드 스프레드", "US", "%p", "D", "FRED", "BAMLH0A0HYM2"),
    ("us_yield_curve", "장단기 금리차 (10년 − 2년)", "US", "%p", "D", "FRED", "T10Y2Y"),
    ("us_core_cpi", "근원 CPI", "US", "지수", "M", "FRED", "CPILFESL"),
    ("us_cape", "CAPE", "US", "배", "M", "Shiller", "CAPE"),
    ("kr_kospi", "KOSPI", "KR", "pt", "D", "네이버 증권", "KOSPI"),
    ("kr_kosdaq", "KOSDAQ", "KR", "pt", "D", "네이버 증권", "KOSDAQ"),
    ("kr_policy_rate", "기준금리", "KR", "%", "D", "ECOS", "722Y001/0101000"),
    ("kr_treasury_3y", "국고채 3년", "KR", "%", "D", "ECOS", "817Y002/010200000"),
    ("kr_treasury_10y", "국고채 10년", "KR", "%", "D", "ECOS", "817Y002/010210000"),
    ("kr_corp_aa_3y", "회사채 3년 AA-", "KR", "%", "D", "ECOS", "817Y002/010300000"),
    ("kr_core_cpi", "근원물가", "KR", "지수", "M", "ECOS", "901Y010/QB"),
    ("kr_usdkrw", "원/달러 환율", "KR", "원", "D", "ECOS", "731Y001/0000001"),
    ("kr_foreign_net_kospi", "외국인 순매수 (코스피)", "KR", "억 원", "D", "ECOS", "802Y001/0030000"),
    ("kr_foreign_net_kosdaq", "외국인 순매수 (코스닥)", "KR", "억 원", "D", "ECOS", "802Y001/0113000"),
    ("kr_vkospi", "VKOSPI", "KR", "pt", "D", "공공데이터포털", "코스피 200 변동성지수"),
]
