import { SYSTEM_PROMPT } from "./systemPrompt.js";
import { SceneCardSchema } from "../shared/schema.js";
import type { CardRequest } from "../shared/schema.js";

const TIMEOUT_MS = Number(process.env.LLM_TIMEOUT_MS ?? 120_000);

function stripJsonFence(text: string): string {
  const trimmed = text.trim();
  const fence = trimmed.match(/^```(?:json)?\s*([\s\S]*?)```$/);
  return fence ? fence[1].trim() : trimmed;
}

export async function callLlm(request: CardRequest) {
  const apiKey = process.env.LLM_API_KEY;
  const baseUrl = (process.env.LLM_BASE_URL ?? "https://api.openai.com/v1").replace(
    /\/$/,
    "",
  );
  const model = process.env.LLM_MODEL ?? "gpt-4o-mini";

  if (!apiKey) {
    return { error: "MISSING_API_KEY" as const, message: "未配置 LLM_API_KEY" };
  }

  const userContent = `请根据以下请求生成第一场卡。只输出 JSON。\n${JSON.stringify(request)}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.7,
        response_format: { type: "json_object" },
        // DeepSeek V4 默认可能开 thinking，关闭以加快场次卡生成
        thinking: { type: "disabled" },
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userContent },
        ],
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      const body = await res.text();
      return {
        error: "MODEL_JSON_INVALID" as const,
        message: `LLM 请求失败: ${res.status} ${body.slice(0, 200)}`,
      };
    }

    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const raw = data.choices?.[0]?.message?.content;
    if (!raw) {
      return {
        error: "MODEL_JSON_INVALID" as const,
        message: "LLM 返回空内容",
      };
    }

    const parsed = JSON.parse(stripJsonFence(raw)) as { card?: unknown };
    const cardResult = SceneCardSchema.safeParse(parsed.card ?? parsed);
    if (!cardResult.success) {
      return {
        error: "MODEL_JSON_INVALID" as const,
        message: cardResult.error.message,
      };
    }

    return { card: cardResult.data };
  } catch (e) {
    if (e instanceof Error && e.name === "AbortError") {
      return { error: "MODEL_TIMEOUT" as const, message: "LLM 请求超时" };
    }
    return {
      error: "MODEL_JSON_INVALID" as const,
      message: e instanceof Error ? e.message : "未知错误",
    };
  } finally {
    clearTimeout(timer);
  }
}
