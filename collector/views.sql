/*
description:    화면과 에이전트가 조회할 계산 값. 테(이블을 만든 뒤 실행 + 고치면 다시 실행)
author:         siheon jung
created date:   2026-12-31
*/

-- 지수 추세: 최근 1년 최고 종가 대비 낙폭(%), 200일 평균선
-- 1년 최고가를 구할 수 없는 첫 1년은 제외
create or replace view index_trend with (security_invoker = true) as
with calculated as (
  select
    indicator_id,
    date,
    value,
    max(value) over (
      partition by indicator_id order by date
      range between interval '1 year' preceding and current row
    ) as high_1y,
    avg(value) over (
      partition by indicator_id order by date
      rows between 199 preceding and current row
    ) as ma200,
    min(date) over (partition by indicator_id) as first_date
  from indicator_values
  where indicator_id in ('us_sp500', 'us_nasdaq', 'kr_kospi', 'kr_kosdaq')
)
select
  indicator_id,
  date,
  value,
  round((value / high_1y - 1) * 100, 2) as drawdown_pct,
  round(ma200, 2) as ma200,
  value > ma200 as above_ma200
from calculated
where date >= first_date + interval '1 year';


-- 동일가중 상대강도: 오르면 상승이 여러 종목에 퍼진 것, 내리면 대형주에 쏠린 것
create or replace view equal_weight_ratio with (security_invoker = true) as
select
  rsp.date,
  round(rsp.value / spy.value, 4) as value
from indicator_values rsp
join indicator_values spy on spy.date = rsp.date and spy.indicator_id = 'us_spy'
where rsp.indicator_id = 'us_rsp';


-- 금리 차이(%p): 같은 날짜의 두 금리를 뺀 값
--   us_rate_expectation  미국 국채 2년 - 기준금리 (음수면 인하 기대)
--   kr_rate_expectation  국고채 3년 - 기준금리 (음수면 인하 기대)
--   kr_credit_spread     회사채 AA- 3년 - 국고채 3년 (크면 신용 불안)
--   kr_yield_curve       국고채 10년 - 3년 (음수면 장단기 금리 역전)
create or replace view rate_spreads with (security_invoker = true) as
with pairs (spread_id, minuend, subtrahend) as (
  values
    ('us_rate_expectation', 'us_treasury_2y', 'us_policy_rate'),
    ('kr_rate_expectation', 'kr_treasury_3y', 'kr_policy_rate'),
    ('kr_credit_spread', 'kr_corp_aa_3y', 'kr_treasury_3y'),
    ('kr_yield_curve', 'kr_treasury_10y', 'kr_treasury_3y')
)
select
  pairs.spread_id,
  a.date,
  a.value - b.value as value
from pairs
join indicator_values a on a.indicator_id = pairs.minuend
join indicator_values b on b.indicator_id = pairs.subtrahend and b.date = a.date;


-- 순유동성(십억 달러) = 연준 총자산 - 재무부 계좌 - 역레포
-- 연준 총자산이 나오는 주 1회 기준. 역레포는 그날 값이 없으면 직전 값을 쓴다.
create or replace view net_liquidity with (security_invoker = true) as
select
  assets.date,
  assets.value - tga.value - repo.value as value
from indicator_values assets
join indicator_values tga on tga.date = assets.date and tga.indicator_id = 'us_tga'
cross join lateral (
  select value
  from indicator_values
  where indicator_id = 'us_reverse_repo' and date <= assets.date
  order by date desc
  limit 1
) repo
where assets.indicator_id = 'us_fed_assets';


-- 근원물가 상승률(%): 1년 전 같은 달과 비교. 비교할 달의 값이 없으면 행이 없다.
create or replace view core_inflation with (security_invoker = true) as
select
  now.indicator_id,
  now.date,
  round((now.value / before.value - 1) * 100, 2) as value
from indicator_values now
join indicator_values before
  on before.indicator_id = now.indicator_id
  and before.date = now.date - interval '1 year'
where now.indicator_id in ('us_core_cpi', 'kr_core_cpi');


-- 과거 대비 위치: 최신 값보다 낮았던 날의 비율(%). 90이면 과거의 90%보다 높다는 뜻
-- 최근 10년과 비교하고, CAPE만 전체 기간과 비교한다. 비교 시작일은 since.
create or replace view percentiles with (security_invoker = true) as
with series as (
  select indicator_id, date, value
  from indicator_values
  where indicator_id in ('us_vix', 'kr_vkospi', 'us_high_yield_spread', 'us_cape')
  union all
  select spread_id, date, value
  from rate_spreads
  where spread_id = 'kr_credit_spread'
),
latest as (
  select distinct on (indicator_id) indicator_id, date, value
  from series
  order by indicator_id, date desc
)
select
  latest.indicator_id,
  latest.date,
  latest.value,
  round(100.0 * count(*) filter (where series.value < latest.value) / count(*), 1) as percentile,
  min(series.date) as since
from latest
join series on series.indicator_id = latest.indicator_id
where latest.indicator_id = 'us_cape'
   or series.date > latest.date - interval '10 years'
group by latest.indicator_id, latest.date, latest.value;


-- 외국인 순매수(코스피) 최근 20거래일 합계(조 원). 하루치는 변동이 커서 합계로 본다.
create or replace view foreign_net_20d with (security_invoker = true) as
with calculated as (
  select
    indicator_id,
    date,
    sum(value) over recent as total,
    count(*) over recent as days
  from indicator_values
  where indicator_id = 'kr_foreign_net_kospi'
  window recent as (
    order by date
    rows between 19 preceding and current row
  )
)
select indicator_id, date, round(total / 10000, 2) as value
from calculated
where days = 20;


-- 섹터 상대강도: 섹터 가격 ÷ 시장 가격 (미국은 SPY, 한국은 KOSPI)
-- 오르면 섹터가 시장보다 잘하는 중. 값의 크기는 의미가 없고 방향만 본다.
create or replace view sector_strength with (security_invoker = true) as
select
  sector.id as sector_id,
  sector.country,
  price.date,
  price.value as sector_price,
  market.value as market_price,
  round(price.value / market.value, 6) as value
from indicators sector
join indicator_values price on price.indicator_id = sector.id
join indicator_values market
  on market.date = price.date
  and market.indicator_id = case sector.country when 'US' then 'us_spy' else 'kr_kospi' end
where sector.category = 'sector';


-- 섹터 기간 수익률(%): 최신 종가를 1, 3, 6, 12개월 전 종가와 비교 (배당 제외)
-- 그날이 휴장일이면 직전 거래일과 비교한다.
--   excess_pct  섹터 수익률 - 시장 수익률(%p). 양수면 시장보다 잘한 것
--   rank        같은 나라, 같은 기간 안에서의 수익률 순위
create or replace view sector_returns with (security_invoker = true) as
with latest as (
  select distinct on (sector_id) *
  from sector_strength
  order by sector_id, date desc
),
calculated as (
  select
    latest.sector_id,
    latest.country,
    periods.months,
    latest.date,
    (latest.sector_price / past.sector_price - 1) * 100 as return_pct,
    (latest.market_price / past.market_price - 1) * 100 as market_return_pct
  from latest
  cross join (values (1), (3), (6), (12)) as periods (months)
  cross join lateral (
    select sector_price, market_price
    from sector_strength
    where sector_id = latest.sector_id
      and date <= latest.date - make_interval(months => periods.months)
    order by date desc
    limit 1
  ) past
)
select
  sector_id,
  country,
  months,
  date,
  round(return_pct, 2) as return_pct,
  round(market_return_pct, 2) as market_return_pct,
  round(return_pct - market_return_pct, 2) as excess_pct,
  rank() over (partition by country, months order by return_pct desc) as rank
from calculated;


-- 비로그인(anon), 로그인(authenticated) 사용자에게 모든 뷰의 읽기 권한 주기
grant select on
  index_trend, equal_weight_ratio, rate_spreads, net_liquidity, core_inflation, percentiles,
  foreign_net_20d, sector_strength, sector_returns
to anon, authenticated;
