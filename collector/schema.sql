/*
description:    DB 테이블과 접근 권한. (새 DB에서 한 번만 실행)
author:         siheon jung
created date:   2026-12-31
*/

-- Supabase가 새 테이블에 자동으로 주는 권한 끄기. 필요한 권한만 아래에서 직접 준다.
alter default privileges in schema public revoke all on tables from anon, authenticated;

-- 지표 목록: 지표 하나가 한 행
create table indicators (
  id          text primary key,
  name        text not null,
  country     text not null check (country in ('US', 'KR')),
  category    text not null check (category in ('market', 'sector')),
  unit        text not null,
  frequency   text not null check (frequency in ('D', 'W', 'M')),
  source      text not null,
  source_code text not null
);

-- 지표 값: 지표 하나의 하루(주, 월) 값이 한 행
create table indicator_values (
  indicator_id text not null references indicators (id),
  date         date not null,
  value        numeric not null,
  updated_at   timestamptz not null default now(),
  primary key (indicator_id, date)
);

-- 회사 번호: 종목코드를 DART, SEC에서 쓰는 회사 번호로 바꾸는 표
create table company_numbers (
  stock_id       text primary key,
  company_number text not null
);

-- 행 단위 보안 켜기: 아래에서 허용한 것 말고는 모두 막는다.
alter table indicators enable row level security;
alter table indicator_values enable row level security;
alter table company_numbers enable row level security;

-- 누구나 읽기만 가능. 쓰기는 수집 배치만 한다.
create policy "public read" on indicators for select using (true);
create policy "public read" on indicator_values for select using (true);
create policy "public read" on company_numbers for select using (true);

-- 비로그인(anon), 로그인(authenticated) 사용자에게 읽기 권한 주기
grant select on indicators, indicator_values, company_numbers to anon, authenticated;

-- 투자 행동원칙: 사용자 한 명이 한 행
create table principles (
  user_id uuid primary key default auth.uid(),
  content text not null
);

-- 거래: 매수 한 번이 한 행. 팔면 sell_date와 sell_price를 채운다.
create table trades (
  id           bigint generated always as identity primary key,
  user_id      uuid not null default auth.uid(),
  price_code   text not null,
  stock_name   text not null,
  buy_date     date not null,
  buy_price    numeric not null check (buy_price > 0),
  reason       text not null,
  target_price numeric check (target_price > 0),
  target_date  date,
  sell_date    date check (sell_date >= buy_date),
  sell_price   numeric check (sell_price > 0),
  check ((sell_date is null) = (sell_price is null)) -- 매도일과 매도가는 함께 채운다
);

-- 사용자별 거래를 빨리 찾기 위한 색인
create index on trades (user_id);

-- 행 단위 보안 켜기
alter table principles enable row level security;
alter table trades enable row level security;

-- 로그인한 본인의 행만 읽고 쓸 수 있다.
create policy "own rows" on principles to authenticated using (user_id = (select auth.uid()));
create policy "own rows" on trades to authenticated using (user_id = (select auth.uid()));

-- 로그인한 사용자에게 읽기, 쓰기 권한 주기. 비로그인 사용자는 접근할 수 없다.
grant select, insert, update, delete on principles, trades to authenticated;
