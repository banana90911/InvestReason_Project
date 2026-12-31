/**
 * description:    FRED 지표 카드. 화면이 먼저 열린 뒤 데이터가 오면 채워진다
 * author:         siheon jung
 * created date:   2026-12-31
 */

import { type ComponentProps, type ReactNode, Suspense } from "react";
import { type FredData, type FredId, getFredData } from "@/lib/fred";
import { MARKET } from "@/lib/market";
import ChartCard from "./ChartCard";
import { Failed, Loading } from "./Status";

type Props = {
  id: FredId & keyof typeof MARKET;
  needs?: FredId[]; // 함께 필요한 다른 지표
  years: number;
  baseline?: number;
  /** 조회한 값(id, needs 순서)으로 그래프의 선과 해석을 만든다 */
  content: (...data: FredData[]) => Pick<ComponentProps<typeof ChartCard>, "series" | "insight">;
};

/** 그래프 대신 안내 문구를 보여주는 카드 */
function EmptyCard({ id, children }: { id: Props["id"]; children: ReactNode }) {
  const { name, description } = MARKET[id];
  return (
    <article className="card waiting">
      <header>
        <h3>{name}</h3>
        <p className="comment"># {description}</p>
      </header>
      {children}
    </article>
  );
}

/** 데이터를 조회해 카드를 채운다. 실패하면 이 카드에만 안내를 보여준다 */
async function LoadedCard({ id, needs = [], years, baseline, content }: Props) {
  let data: FredData[];
  try {
    data = await Promise.all([id, ...needs].map((item) => getFredData(item, years)));
  } catch (error) {
    console.error(error);
    return (
      <EmptyCard id={id}>
        <Failed />
      </EmptyCard>
    );
  }
  return <ChartCard {...MARKET[id]} baseline={baseline} {...content(...data)} />;
}

/** FRED 지표 카드 */
export default function FredCard(props: Props) {
  return (
    <Suspense
      key={props.years}
      fallback={
        <EmptyCard id={props.id}>
          <Loading />
        </EmptyCard>
      }
    >
      <LoadedCard {...props} />
    </Suspense>
  );
}
