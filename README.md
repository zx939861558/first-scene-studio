# First Scene Studio

短剧 × 规则惊悚 × 只做第一场卡。

给惊悚短剧创作者：日常场景进，第一场可拍的规则卡出；人改规则或「不对的细节」，AI 按修改重排。不生成视频、不写全集。

本仓库与任何公司项目无关，专用于独立笔试提交。

## 做什么 / 不做什么

**做：** 选场景 → 生成第一场卡 → 改规则/细节后重排 → 复制 Markdown → 烂梗标红并给改法

**不做：** 登录、历史库、生图、生视频、写全集

## 真实可用 / Mock / 未完成

| 能力 | 状态 |
|------|------|
| 四场景选择 + 可选点子 | 真实可用（场景清单写死） |
| 生成场次卡 | 真实可用：接 OpenAI 兼容 LLM；也可 `USE_MOCK=1` 走黄金样例 |
| 改规则/不对的细节后重排 | 真实可用（LLM）；mock 下为本地改字段 |
| 复制 Markdown | 真实可用 |
| 烂梗检测与改法 | 真实可用（服务端关键词扫描，清单写死 3 条） |
| 「夜班便利店」黄金样例 | 真实可用（`server/mock/nightShift.ts`） |
| 登录 / 历史 / 生图生视频 / 多场串联 | 明确不做 |

LLM 失败时会回退样例，并在界面提示回退原因。

## 技术栈

- 前端：Vite + React + TypeScript
- 后端：Express + Zod（`POST /api/card`）
- 契约：`shared/schema.ts`；系统提示词：`server/systemPrompt.ts`

## 快速开始

需要 Node.js 18+。

```bash
npm install
cp .env.example .env
npm run dev
```

浏览器打开 http://localhost:5173

### 推荐体验路径

1. 选「便利店」，点子填「夜班便利店」
2. 点「生成场次卡」（接 LLM 时约数秒）
3. 修改「不对的细节」或规则，点「按修改重排」
4. 点「复制 Markdown」
5. （可选）点子里写「门口红衣女」，看烂梗是否标红并给出改法

无密钥时：`.env` 设 `USE_MOCK=1`，仍可走通完整 UI 路径。

## 环境变量

| 变量 | 说明 |
|------|------|
| `USE_MOCK=1` | 使用黄金样例，不调 LLM |
| `LLM_API_KEY` | API 密钥（勿提交到仓库） |
| `LLM_BASE_URL` | OpenAI 兼容 Base URL（勿把内网地址写进公开材料时可自行替换） |
| `LLM_MODEL` | 对话模型，如 `deepseek-v4-flash-0731`（不要用 embedding 模型） |
| `LLM_TIMEOUT_MS` | 超时毫秒，默认 120000 |
| `PORT` | 后端端口，默认 3001 |

接 LLM：`USE_MOCK=0`，并填写密钥、Base URL、模型。

## API

`POST /api/card`

生成：

```json
{ "action": "generate", "scene": "convenience_store", "idea": "夜班便利店" }
```

重排：

```json
{
  "action": "rearrange",
  "scene": "convenience_store",
  "previous_card": { "...": "..." },
  "edits": { "wrong_detail": "关东煮日期是明天" }
}
```
