/**
 * description:    오른쪽 에이전트 대화 창
 * author:         siheon jung
 * created date:   2026-12-31
 */

"use client";

import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { MAX_HISTORY, type Message, type Reference } from "@/lib/reference";

type Props = { hidden: boolean; references: Reference[]; setReferences: (references: Reference[]) => void };

/** 오른쪽 에이전트 창: 대화, 참조, 질문 입력 */
export default function Agent({ hidden, references, setReferences }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const request = useRef<AbortController | null>(null); // 답을 받는 중이면 값이 있다
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    list.current!.scrollTop = list.current!.scrollHeight;
  }, [messages]);

  /** 새 대화: 받는 중인 답을 멈추고 모두 비운다 */
  function reset() {
    request.current?.abort();
    request.current = null;
    setMessages([]);
    setReferences([]);
    setText("");
    setError("");
  }

  /** 질문을 보내고 답이 오는 대로 보여준다 */
  async function ask() {
    const question = text.trim();
    if (!question || request.current) {
      return;
    }
    const controller = new AbortController();
    request.current = controller;
    const before = messages;
    const asked: Message[] = [...before, { role: "user", text: question, references }];
    setMessages([...asked, { role: "model", text: "", references: [] }]);
    setText("");
    setReferences([]);
    setError("");

    try {
      const response = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: asked.slice(-MAX_HISTORY - 1) }),
        signal: controller.signal,
      });
      if (!response.ok) {
        throw new Error(await response.text());
      }
      const reader = response.body!.pipeThrough(new TextDecoderStream()).getReader();
      let answer = "";
      for (let part = await reader.read(); !part.done; part = await reader.read()) {
        answer += part.value;
        setMessages([...asked, { role: "model", text: answer, references: [] }]);
      }
    } catch (reason) {
      if (controller.signal.aborted) {
        return; // 새 대화를 시작했다
      }
      // 다시 보낼 수 있게 질문을 되돌린다
      setMessages(before);
      setText(question);
      setReferences(references);
      setError(reason instanceof Error && reason.message ? reason.message : "답변을 받지 못했습니다.");
    }
    request.current = null;
  }

  /** 엔터는 보내기, Shift+엔터는 줄바꿈. 한글을 조합하는 중에는 보내지 않는다. */
  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      ask();
    }
  }

  return (
    <aside id="agent" className="agent" hidden={hidden}>
      <header>
        <h2>Agent</h2>
        <button type="button" className="button" onClick={reset}>
          새 대화
        </button>
      </header>
      <div className="messages" ref={list} aria-live="polite">
        {messages.length === 0 && (
          <p className="comment"># 시장, 섹터, 종목 데이터의 뜻을 물어보세요.</p>
        )}
        {messages.map((message, i) =>
          message.role === "user" ? (
            <div key={i} className="question">
              {message.references.length > 0 && (
                <ul className="references">
                  {message.references.map((reference) => (
                    <li key={reference.label}>
                      <span>{reference.label}</span>
                    </li>
                  ))}
                </ul>
              )}
              <p>{message.text}</p>
            </div>
          ) : (
            <p key={i} className={message.text ? undefined : "comment"}>
              {message.text || "# 데이터를 확인하는 중입니다..."}
            </p>
          ),
        )}
      </div>
      <div className="ask">
        {error && (
          <p className="comment" role="alert">
            # {error}
          </p>
        )}
        {references.length > 0 && (
          <ul className="references">
            {references.map((reference) => (
              <li key={reference.label}>
                <span title={reference.content}>{reference.label}</span>
                <button
                  type="button"
                  aria-label={`${reference.label} 참조 빼기`}
                  onClick={() => setReferences(references.filter((item) => item !== reference))}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
        <textarea
          rows={3}
          maxLength={2000}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={onKeyDown}
          placeholder="질문을 입력하세요"
          aria-label="Agent에게 질문"
        />
      </div>
    </aside>
  );
}
