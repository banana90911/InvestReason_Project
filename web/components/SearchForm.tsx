/**
 * description:    종목 페이지의 검색창과 필터
 * author:         siheon jung
 * created date:   2026-12-31
 */

"use client";

import Form from "next/form";
import type { ChangeEvent } from "react";
import type { Industry } from "@/lib/stocks";

const COUNTRIES = [
  { id: "US", name: "미국" },
  { id: "KR", name: "한국" },
];

type Props = { country: string; industry: string; text: string; industries: Industry[] };

/** 종목 검색창. 엔터를 누르거나 필터를 바꾸면 검색한다. */
export default function SearchForm({ country, industry, text, industries }: Props) {
  const submit = (event: ChangeEvent<HTMLSelectElement>) => event.target.form!.requestSubmit();
  const groups = COUNTRIES.filter((item) => country === "" || item.id === country);

  return (
    <Form action="/stocks" className="search">
      <select name="country" aria-label="시장" key={`country-${country}`} defaultValue={country} onChange={submit}>
        <option value="">시장 전체</option>
        {COUNTRIES.map((item) => (
          <option key={item.id} value={item.id}>
            {item.name}
          </option>
        ))}
      </select>
      <select name="industry" aria-label="업종" key={`industry-${country}-${industry}`} defaultValue={industry} onChange={submit}>
        <option value="">업종 전체</option>
        {groups.map((group) => (
          <optgroup key={group.id} label={group.name}>
            {industries
              .filter((item) => item.country === group.id)
              .map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
          </optgroup>
        ))}
      </select>
      <input name="q" type="text" aria-label="종목 검색" placeholder="종목 이름이나 코드를 입력하세요" defaultValue={text} autoComplete="off" />
    </Form>
  );
}
