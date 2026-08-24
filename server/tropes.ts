import type { SceneCard, TropeHit } from "../shared/schema.js";

export const TROPE_DEFS = [
  {
    id: "red_dress_woman" as const,
    label: "红衣女",
    patterns: [/红衣/, /红裙/, /穿红.*女/],
  },
  {
    id: "mirror_big_face" as const,
    label: "镜子大脸",
    patterns: [/镜子里突然/, /镜中大脸/, /镜面贴脸/, /镜子.*放大.*脸/],
  },
  {
    id: "jumpscare_closeup" as const,
    label: "跳杀特写",
    patterns: [/跳杀/, /突然特写/, /猛地凑到镜头/, /猛地.*镜头/],
  },
];

export function cardToText(card: SceneCard): string {
  const parts = [
    card.title,
    ...card.rules,
    ...card.cannot_shoot,
    ...card.shots.map((s) => s.action + " " + s.prompt),
    card.wrong_detail.text,
    card.scene_end,
    ...card.dialogue.map((d) => d.line),
  ];
  return parts.join("\n");
}

export function scanTropes(card: SceneCard): TropeHit[] {
  const text = cardToText(card);
  const shotsText = card.shots.map((s, i) => ({
    ref: `shots[${i}].prompt`,
    content: s.prompt + " " + s.action,
  }));

  return TROPE_DEFS.map((def) => {
    let hit = false;
    let where = "";
    let excerpt = "";

    for (const p of def.patterns) {
      if (p.test(text)) {
        hit = true;
        for (const s of shotsText) {
          if (p.test(s.content)) {
            where = s.ref;
            const m = s.content.match(p);
            excerpt = m ? m[0] : s.content.slice(0, 30);
            break;
          }
        }
        if (!excerpt) {
          const m = text.match(p);
          excerpt = m ? m[0] : "";
        }
        break;
      }
    }

    const fixes: Record<string, string> = {
      red_dress_woman: "改成感应铃响了但门外只有被风吹动的促销旗",
      mirror_big_face: "改成监控小屏里自己的影子晚半拍才动",
      jumpscare_closeup: "改成铃响后镜头停在空门口，不切特写",
    };

    return {
      id: def.id,
      label: def.label,
      hit,
      where,
      excerpt,
      fix: hit ? fixes[def.id] : "",
    };
  });
}

export function cardToMarkdown(card: SceneCard): string {
  const lines: string[] = [`# ${card.title}`, "", "## 规则"];
  card.rules.forEach((r, i) => lines.push(`${i + 1}. ${r}`));
  lines.push("", "## 这场不能拍什么");
  card.cannot_shoot.forEach((c) => lines.push(`- ${c}`));
  lines.push("", "## 前 30 秒（3 个正常镜头）");
  for (const s of card.first_30s) {
    lines.push(`- ${s.id} (${s.seconds ?? "?"}s)：${s.action}`);
    lines.push(`  - 提示词：${s.prompt}`);
  }
  lines.push(
    "",
    "## 不对的细节（只出现一次）",
    `- [${card.wrong_detail.appears_in}] ${card.wrong_detail.text}`,
    "",
    "## 第一场结束点",
    card.scene_end,
  );
  if (card.dialogue.length > 0) {
    lines.push("", "## 对白");
    card.dialogue.forEach((d) => lines.push(`- ${d.who}：「${d.line}」`));
  }
  lines.push("", "## 画面提示词");
  card.shots.forEach((s) => lines.push(`- ${s.id}：${s.prompt}`));
  return lines.join("\n");
}

export function buildResponse(card: SceneCard): {
  ok: true;
  card: SceneCard;
  tropes: TropeHit[];
  markdown: string;
} {
  return {
    ok: true,
    card,
    tropes: scanTropes(card),
    markdown: cardToMarkdown(card),
  };
}
