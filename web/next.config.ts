/**
 * description:    Next.js 설정
 * author:         siheon jung
 * created date:   2026-12-31
 */

import { existsSync } from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";

// 로컬에서는 프로젝트 루트의 .env를 쓴다. 배포 환경에는 이 파일이 없다.
if (existsSync("../.env")) {
  process.loadEnvFile("../.env");
}

const config: NextConfig = {
  turbopack: { root: path.resolve(".") },
  devIndicators: false,
};

export default config;
