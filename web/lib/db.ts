import path from "node:path";
import { Pool } from "pg";

/** DB 연결 만들기. DATABASE_URL이 DB 주소이면 그 DB, 아니면 로컬 DB를 쓴다. */
function createPool() {
  if (!process.env.LOCAL_DB_PASSWORD && !process.env.DATABASE_URL) {
    process.loadEnvFile(path.resolve("../.env"));
  }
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

/** SQL을 실행해 결과 행을 돌려준다. */
export async function query<Row>(sql: string, params: unknown[] = []): Promise<Row[]> {
  if (!pool) {
    pool = createPool();
  }
  const result = await pool.query(sql, params);
  return result.rows as Row[];
}
