/**
 * description:    데이터를 불러오는 중이거나 실패했을 때의 안내 문구
 * author:         siheon jung
 * created date:   2026-12-31
 */

/** 불러오는 중 */
export function Loading() {
  return (
    <p className="comment" role="status">
      # 불러오는 중...
    </p>
  );
}

/** 불러오지 못함 */
export function Failed() {
  return (
    <p className="comment" role="status">
      # 데이터를 가져오지 못했습니다. 잠시 후 다시 시도해 주세요.
    </p>
  );
}
