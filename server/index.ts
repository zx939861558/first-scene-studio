import "dotenv/config";
import express from "express";
import cors from "cors";
import {
  CardRequestSchema,
  type CardRequest,
  type SceneCard,
} from "../shared/schema.js";
import { buildResponse } from "./tropes.js";
import { getMockResponse } from "./mock/nightShift.js";
import { callLlm } from "./llm.js";

const app = express();
const PORT = Number(process.env.PORT ?? 3001);
const USE_MOCK = process.env.USE_MOCK === "1" || process.env.USE_MOCK === "true";

app.use(cors());
app.use(express.json({ limit: "256kb" }));

function applyEdits(card: SceneCard, edits: CardRequest & { action: "rearrange" }["edits"]): SceneCard {
  const next = structuredClone(card);
  if (edits.rules) next.rules = edits.rules;
  if (edits.wrong_detail) next.wrong_detail.text = edits.wrong_detail;
  if (edits.note) {
    next.scene_end = `${next.scene_end}（改：${edits.note}）`;
  }
  return next;
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, mock: USE_MOCK });
});

app.post("/api/card", async (req, res) => {
  const parsed = CardRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      ok: false,
      error: "BAD_REQUEST",
      message: parsed.error.message,
    });
    return;
  }

  const request = parsed.data;

  if (USE_MOCK) {
    if (request.action === "generate") {
      res.json(getMockResponse(request.scene, request.idea));
      return;
    }
    if (request.action === "rearrange") {
      const next = applyEdits(request.previous_card, request.edits);
      res.json(buildResponse(next));
      return;
    }
  }

  const llm = await callLlm(request);
  if ("error" in llm) {
    if (request.action === "generate") {
      res.json({
        ...getMockResponse(request.scene, request.idea),
        _fallback: true,
        _fallbackReason: llm.message,
      });
      return;
    }
    res.status(502).json({
      ok: false,
      error: llm.error,
      message: llm.message,
    });
    return;
  }

  res.json(buildResponse(llm.card));
});

app.listen(PORT, () => {
  console.log(`API http://localhost:${PORT} (mock=${USE_MOCK})`);
});
