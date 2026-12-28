/** 아직 만들지 않은 탭 */
export default function ComingSoon({ name }: { name: string }) {
  return (
    <div className="empty">
      <h1>{name}</h1>
      <p className="comment"># 준비 중입니다.</p>
    </div>
  );
}
