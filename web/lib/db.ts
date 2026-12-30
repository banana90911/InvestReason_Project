/**
 * description:    DB 연결과 SQL 실행
 * author:         siheon jung
 * created date:   2026-12-31
 */

import { Pool } from "pg";

/** DB 연결 만들기. DATABASE_URL이 DB 주소이면 그 DB, 아니면 로컬 DB를 쓴다. */
function createPool() {
  const url = process.env.DATABASE_URL;
  if (url && url.startsWith("postgres")) {
    return new Pool({ connectionString: url });
  }
  return new Pool({
    host: "localhost",
    port: 5432,
    database: "investreason",
    user: "postgres",
    password: process.env.LOCAL_DB_PASSWORD,
    options: "-c role=anon", // 웹은 읽기만 가능한 권한으로 조회한다
  });
}

let pool: Pool | undefined;

/** DB 연결을 한 번만 만들어 다시 쓴다 */
function getPool() {
  if (!pool) {
    pool = createPool();
  }
  return pool;
}

/** SQL을 실행해 결과 행을 돌려준다. */
export async function query<Row>(sql: string, params: unknown[] = []): Promise<Row[]> {
  const result = await getPool().query(sql, params);
  return result.rows as Row[];
}

/** 로그인한 사용자의 권한으로 SQL을 실행한다. DB가 본인의 행만 보여주고 고치게 한다. */
export async function queryAs<Row>(userId: string, sql: string, params: unknown[] = []): Promise<Row[]> {
  const client = await getPool().connect();
  try {
    await client.query("begin");
    await client.query("select set_config('role', 'authenticated', true), set_config('request.jwt.claims', $1, true)", [
      JSON.stringify({ sub: userId }),
    ]);
    const result = await client.query(sql, params);
    await client.query("commit");
    return result.rows as Row[];
  } catch (error) {
    await client.query("rollback");
    throw error;
  } finally {
    client.release();
  }
}
