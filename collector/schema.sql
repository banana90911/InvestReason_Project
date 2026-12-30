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

create table indicator_values (
  indicator_id text not null references indicators (id),
  date         date not null,
  value        numeric not null,
  updated_at   timestamptz not null default now(),
  primary key (indicator_id, date)
);

create table company_numbers (
  stock_id       text primary key,
  company_number text not null
);

-- 누구나 읽기만 가능. 쓰기는 수집 배치의 비밀 키로만 한다.
alter table indicators enable row level security;
alter table indicator_values enable row level security;
alter table company_numbers enable row level security;

create policy "public read" on indicators for select using (true);
create policy "public read" on indicator_values for select using (true);
create policy "public read" on company_numbers for select using (true);

grant select on indicators, indicator_values, company_numbers to anon, authenticated;

create table principles (
  user_id uuid primary key default auth.uid(),
  content text not null
);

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
  check ((sell_date is null) = (sell_price is null))
);

create index on trades (user_id);

-- 로그인한 본인의 행만 읽고 쓸 수 있다.
alter table principles enable row level security;
alter table trades enable row level security;

create policy "own rows" on principles to authenticated using (user_id = (select auth.uid()));
create policy "own rows" on trades to authenticated using (user_id = (select auth.uid()));

grant select, insert, update, delete on principles, trades to authenticated;
