-- 로컬 DB 전용. Supabase에는 이미 있으므로 실행하지 않는다.
-- 지금 로그인한 사용자 번호를 돌려주는 auth.uid()를 Supabase와 같은 방식으로 만든다.
create schema auth;
grant usage on schema auth to anon, authenticated;

create function auth.uid() returns uuid language sql stable as $$
  select (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')::uuid
$$;
