import type { CardResponse, SceneId } from "../../shared/schema.js";
import { SCENE_LABELS } from "../../shared/schema.js";
import { buildResponse } from "../tropes.js";

export const nightShiftSample: CardResponse = {
  ok: true,
  card: {
    scene: "convenience_store",
    title: "夜班便利店",
    rules: [
      "00:17 之后，冷柜第二层的盒饭不能正面入镜超过两秒",
      "每扫一件商品，店员必须先看一眼门口感应铃",
      "监控小屏里不能出现第二个活人",
    ],
    cannot_shoot: [
      "不要拍店外街道全景和来车",
      "不要拍顾客五官特写",
      "不要红衣女、镜子大脸、跳杀特写",
    ],
    first_30s: [
      {
        id: "s1",
        seconds: 10,
        action: "自动门内侧，地垫水渍未干，荧光灯正常，没有人进出",
        prompt: "便利店自动门内侧，湿脚印，均匀荧光灯，空门口，固定机位",
      },
      {
        id: "s2",
        seconds: 10,
        action: "店员从后仓推出一箱泡面，往货架上码，动作完全日常",
        prompt: "后仓门推开，年轻店员码泡面，货架中景，生活纪录感",
      },
      {
        id: "s3",
        seconds: 10,
        action: "收银台小电视播夜间天气预报，音量很低，店员擦扫描枪",
        prompt: "收银台，小电视天气预报，店员擦扫码枪，暖黄灯",
      },
    ],
    wrong_detail: {
      text: "冷柜价签「饭团」印成「饭圈」，只在店员伸手拿关东煮时闪过一次",
      appears_in: "s2",
    },
    scene_end:
      "感应铃响，门口没人。店员抬头：监控里自己还站在泡面货架前，而他此刻在收银台。切黑。",
    dialogue: [{ who: "店员", line: "……还没到点。" }],
    shots: [
      {
        id: "s1",
        seconds: 10,
        action: "自动门内侧，地垫水渍未干，荧光灯正常，没有人进出",
        prompt: "便利店自动门内侧，湿脚印，均匀荧光灯，空门口，固定机位",
      },
      {
        id: "s2",
        seconds: 10,
        action:
          "店员从后仓推出一箱泡面，往货架上码；伸手拿关东煮时价签闪过「饭圈」",
        prompt: "店员码泡面后伸手关东煮，冷柜价签饭圈一闪，中景",
      },
      {
        id: "s3",
        seconds: 10,
        action: "收银台小电视播夜间天气预报，音量很低，店员擦扫描枪",
        prompt: "收银台，小电视天气预报，店员擦扫码枪，暖黄灯",
      },
      {
        id: "end",
        action: "铃响门口无人；监控里货架前还有一个他",
        prompt: "双画面：空门口与监控里货架前的店员，切黑",
      },
    ],
  },
  tropes: [
    {
      id: "red_dress_woman",
      label: "红衣女",
      hit: false,
      where: "",
      excerpt: "",
      fix: "",
    },
    {
      id: "mirror_big_face",
      label: "镜子大脸",
      hit: false,
      where: "",
      excerpt: "",
      fix: "",
    },
    {
      id: "jumpscare_closeup",
      label: "跳杀特写",
      hit: false,
      where: "",
      excerpt: "",
      fix: "",
    },
  ],
  markdown: "",
};

nightShiftSample.markdown = `# 夜班便利店

## 规则
1. 00:17 之后，冷柜第二层的盒饭不能正面入镜超过两秒
2. 每扫一件商品，店员必须先看一眼门口感应铃
3. 监控小屏里不能出现第二个活人

## 这场不能拍什么
- 不要拍店外街道全景和来车
- 不要拍顾客五官特写
- 不要红衣女、镜子大脸、跳杀特写

## 前 30 秒（3 个正常镜头）
- s1 (10s)：自动门内侧，地垫水渍未干，荧光灯正常，没有人进出
  - 提示词：便利店自动门内侧，湿脚印，均匀荧光灯，空门口，固定机位
- s2 (10s)：店员从后仓推出一箱泡面，往货架上码，动作完全日常
  - 提示词：后仓门推开，年轻店员码泡面，货架中景，生活纪录感
- s3 (10s)：收银台小电视播夜间天气预报，音量很低，店员擦扫描枪
  - 提示词：收银台，小电视天气预报，店员擦扫码枪，暖黄灯

## 不对的细节（只出现一次）
- [s2] 冷柜价签「饭团」印成「饭圈」，只在店员伸手拿关东煮时闪过一次

## 第一场结束点
感应铃响，门口没人。店员抬头：监控里自己还站在泡面货架前，而他此刻在收银台。切黑。

## 对白
- 店员：「……还没到点。」

## 画面提示词
- s1：便利店自动门内侧，湿脚印，均匀荧光灯，空门口，固定机位
- s2：店员码泡面后伸手关东煮，冷柜价签饭圈一闪，中景
- s3：收银台，小电视天气预报，店员擦扫码枪，暖黄灯
- end：双画面：空门口与监控里货架前的店员，切黑
`;

function genericMock(scene: SceneId, idea?: string): CardResponse {
  const label = SCENE_LABELS[scene];
  const title = idea?.trim().slice(0, 16) || label;
  const base = structuredClone(nightShiftSample.card);
  base.scene = scene;
  base.title = title;
  base.rules = [
    `00:20 之后，${label}内不能出现未登记的人影`,
    "每个镜头切换前，先给环境一个正常的生活细节",
    "结束切黑前，必须有一个可被复盘的「不对」事实",
  ];
  base.cannot_shoot = [
    `不要拍${label}外的远景建立镜头`,
    "不要红衣女、镜子大脸、跳杀特写",
  ];
  base.wrong_detail = {
    text: `${label}里有一个只出现一次的不对细节（例如错位的标签或晚半拍的影子）`,
    appears_in: "s2",
  };
  base.scene_end = `${label}里某个日常物件的状态与上一镜矛盾。切黑。`;
  return buildResponse(base);
}

export function getMockResponse(
  scene: SceneId,
  idea?: string,
): CardResponse {
  if (
    scene === "convenience_store" &&
    (!idea || /便利店|夜班/.test(idea))
  ) {
    return structuredClone(nightShiftSample);
  }
  return genericMock(scene, idea);
}
