/**
 * description:    에이전트 접수 창구. 대화 창의 질문을 받아 에이전트에 넘기고 답을 돌려준다
 * author:         siheon jung
 * created date:   2026-12-31
 */

import { ApiError } from "@google/genai";
import { answer } from "@/lib/agent";
import { MAX_HISTORY, MAX_REFERENCES, type Message } from "@/lib/reference";

const MAX_BODY = 200_000; // 누구나 부를 수 있는 주소라 지나치게 큰 요청은 거절한다

/** 메시지 하나의 형식이 맞는지 확인한다 */
function isMessage(value: Message) {
  return (
    (value.role === "user" || value.role === "model") &&
    typeof value.text === "string" &&
    Array.isArray(value.references) &&
    value.references.length <= MAX_REFERENCES &&
    value.references.every((item) => typeof item?.label === "string" && typeof item.content === "string")
  );
}

/** 요청에서 대화를 꺼낸다. 형식이 맞지 않으면 null */
async function readMessages(request: Request): Promise<Message[] | null> {
  const body = await request.text();
  if (body.length > MAX_BODY) {
    return null;
  }
  try {
    const { messages } = JSON.parse(body);
    const valid = messages.length <= MAX_HISTORY + 1 && messages.every(isMessage) && messages.at(-1).role === "user";
    return valid ? messages : null;
  } catch {
    return null;
  }
}

/** 에이전트에게 질문하고 답을 조금씩 받는다 */
export async function POST(request: Request) {
  const messages = await readMessages(request);
  if (!messages) {
    return new Response("질문을 읽지 못했습니다. 새 대화를 시작해 주세요.", { status: 400 });
  }

  const parts = answer(messages, request.signal);
  try {
    // 첫 글자를 받은 뒤에 응답을 시작해야 오류를 알릴 수 있다
    const first = await parts.next();
    if (first.done) {
      return new Response("답변을 만들지 못했습니다. 다시 질문해 주세요.", { status: 502 });
    }
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      start: (controller) => controller.enqueue(encoder.encode(first.value)),
      async pull(controller) {
        const { done, value } = await parts.next();
        if (done) {
          controller.close();
        } else {
          controller.enqueue(encoder.encode(value));
        }
      },
    });
    return new Response(stream, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
  } catch (error) {
    console.error(error);
    if (error instanceof ApiError && error.status === 429) {
      return new Response("무료 사용량을 모두 썼습니다. 1분 뒤에도 안 되면 내일 다시 시도해 주세요.", { status: 429 });
    }
    return new Response("답변을 받지 못했습니다. 잠시 후 다시 시도해 주세요.", { status: 502 });
  }
}
