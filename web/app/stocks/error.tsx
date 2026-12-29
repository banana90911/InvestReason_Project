"use client";

/** 네이버 증권에서 데이터를 받지 못했을 때 */
export default function StocksError() {
  return <p className="comment"># 데이터를 가져오지 못했습니다. 잠시 후 다시 시도해 주세요.</p>;
}
