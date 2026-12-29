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
