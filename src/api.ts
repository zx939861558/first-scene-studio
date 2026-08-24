import type { CardRequest, CardResponse, CardError } from "./types";

export async function fetchCard(
  request: CardRequest,
): Promise<CardResponse & { _fallback?: boolean; _fallbackReason?: string }> {
  const res = await fetch("/api/card", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });
  const data = await res.json();
  if (!res.ok || data.ok === false) {
    const err = data as CardError;
    throw new Error(err.message ?? "请求失败");
  }
  return data;
}
