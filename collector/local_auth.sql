/*
description:    로컬 DB 전용 로그인 기능. (Supabase에는 이미 있음. schema.sql보다 먼저 실행)
author:         siheon jung
created date:   2026-12-31
*/

-- 로그인 관련 기능을 담는 공간
create schema auth;
-- 비로그인(anon), 로그인(authenticated) 사용자가 위 공간을 쓸 수 있게 하기
grant usage on schema auth to anon, authenticated;

-- 지금 로그인한 사용자 번호를 돌려준다. Supabase에 있는 것과 같은 방식이다.
create function auth.uid() returns uuid language sql stable as $$
  select (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')::uuid
$$;
