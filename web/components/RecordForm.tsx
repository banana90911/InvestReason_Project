"use client";

import { type FormEvent, type ReactNode, useState, useTransition } from "react";

type Props = { action: (form: FormData) => Promise<string>; button: string; question?: string; children: ReactNode };

/** 기록 저장 폼. 저장에 실패해도 입력한 내용이 남는다. question이 있으면 먼저 확인을 받는다. */
export default function RecordForm({ action, button, question, children }: Props) {
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (question && !window.confirm(question)) {
      return;
    }
    const form = new FormData(event.currentTarget);
    startTransition(async () => setMessage(await action(form)));
  }

  return (
    <form className="record-form" onSubmit={submit}>
      {children}
      <footer>
        <button className="button" disabled={pending}>
          {button}
        </button>
        <span className="comment" role="status">
          {message}
        </span>
      </footer>
    </form>
  );
}
