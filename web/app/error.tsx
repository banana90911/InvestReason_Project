/**
 * description:    페이지에 오류가 났을 때 보여주는 화면
 * author:         siheon jung
 * created date:   2026-12-31
 */

"use client";

/** 페이지에 필요한 데이터를 받지 못했을 때 */
export default function PageError() {
  return <p className="comment"># 데이터를 가져오지 못했습니다. 잠시 후 다시 시도해 주세요.</p>;
}
