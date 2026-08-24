import { z } from "zod";

export const SCENE_IDS = [
  "convenience_store",
  "rental",
  "parking_lot",
  "elevator",
] as const;

export type SceneId = (typeof SCENE_IDS)[number];

export const SCENE_LABELS: Record<SceneId, string> = {
  convenience_store: "便利店",
  rental: "出租屋",
  parking_lot: "停车场",
  elevator: "电梯",
};

export const ShotSchema = z.object({
  id: z.enum(["s1", "s2", "s3", "end"]),
  seconds: z.number().optional(),
  action: z.string(),
  prompt: z.string(),
});

export const SceneCardSchema = z.object({
  scene: z.enum(SCENE_IDS),
  title: z.string(),
  rules: z.array(z.string()).min(2).max(5),
  cannot_shoot: z.array(z.string()).min(2).max(4),
  first_30s: z.tuple([ShotSchema, ShotSchema, ShotSchema]),
  wrong_detail: z.object({
    text: z.string(),
    appears_in: z.enum(["s1", "s2", "s3", "end"]),
  }),
  scene_end: z.string(),
  dialogue: z.array(z.object({ who: z.string(), line: z.string() })).max(2),
  shots: z.array(ShotSchema).min(3).max(4),
});

export const TropeHitSchema = z.object({
  id: z.enum(["red_dress_woman", "mirror_big_face", "jumpscare_closeup"]),
  label: z.string(),
  hit: z.boolean(),
  where: z.string(),
  excerpt: z.string(),
  fix: z.string(),
});

export const CardResponseSchema = z.object({
  ok: z.literal(true),
  card: SceneCardSchema,
  tropes: z.array(TropeHitSchema).length(3),
  markdown: z.string(),
});

export const EditsSchema = z
  .object({
    rules: z.array(z.string()).min(1).max(5).optional(),
    wrong_detail: z.string().optional(),
    note: z.string().max(120).optional(),
  })
  .refine(
    (e) => e.rules || e.wrong_detail || e.note,
    "edits must change at least one field",
  );

export const CardRequestSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("generate"),
    scene: z.enum(SCENE_IDS),
    idea: z.string().max(80).optional(),
  }),
  z.object({
    action: z.literal("rearrange"),
    scene: z.enum(SCENE_IDS),
    previous_card: SceneCardSchema,
    edits: EditsSchema,
  }),
]);

export type Shot = z.infer<typeof ShotSchema>;
export type SceneCard = z.infer<typeof SceneCardSchema>;
export type TropeHit = z.infer<typeof TropeHitSchema>;
export type CardResponse = z.infer<typeof CardResponseSchema>;
export type CardRequest = z.infer<typeof CardRequestSchema>;

export const CardErrorSchema = z.object({
  ok: z.literal(false),
  error: z.enum([
    "BAD_REQUEST",
    "MISSING_API_KEY",
    "MODEL_JSON_INVALID",
    "MODEL_TIMEOUT",
  ]),
  message: z.string(),
});

export type CardError = z.infer<typeof CardErrorSchema>;
