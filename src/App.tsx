import { useState } from "react";
import type { SceneId, SceneCard, CardResponse } from "./types";
import { SCENE_IDS, SCENE_LABELS } from "./types";
import { fetchCard } from "./api";

export default function App() {
  const [scene, setScene] = useState<SceneId>("convenience_store");
  const [idea, setIdea] = useState("夜班便利店");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [response, setResponse] = useState<
    (CardResponse & { _fallback?: boolean; _fallbackReason?: string }) | null
  >(null);

  const [editRules, setEditRules] = useState("");
  const [editWrongDetail, setEditWrongDetail] = useState("");
  const [editNote, setEditNote] = useState("");

  async function handleGenerate() {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchCard({
        action: "generate",
        scene,
        idea: idea.trim() || undefined,
      });
      setResponse(data);
      syncEdits(data.card);
    } catch (e) {
      setError(e instanceof Error ? e.message : "生成失败");
    } finally {
      setLoading(false);
    }
  }

  function syncEdits(card: SceneCard) {
    setEditRules(card.rules.join("\n"));
    setEditWrongDetail(card.wrong_detail.text);
    setEditNote("");
  }

  async function handleRearrange() {
    if (!response) return;
    setLoading(true);
    setError(null);
    try {
      const rules = editRules
        .split("\n")
        .map((r) => r.trim())
        .filter(Boolean);
      const data = await fetchCard({
        action: "rearrange",
        scene,
        previous_card: response.card,
        edits: {
          ...(rules.length ? { rules } : {}),
          ...(editWrongDetail.trim()
            ? { wrong_detail: editWrongDetail.trim() }
            : {}),
          ...(editNote.trim() ? { note: editNote.trim() } : {}),
        },
      });
      setResponse(data);
      syncEdits(data.card);
    } catch (e) {
      setError(e instanceof Error ? e.message : "重排失败");
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy() {
    if (!response?.markdown) return;
    await navigator.clipboard.writeText(response.markdown);
  }

  const hitTropes = response?.tropes.filter((t) => t.hit) ?? [];

  return (
    <div className="app">
      <header className="header">
        <h1>First Scene Studio</h1>
        <p className="tagline">日常场景进，第一场可拍的规则卡出</p>
      </header>

      <section className="panel">
        <h2>1. 选场景</h2>
        <div className="scene-grid">
          {SCENE_IDS.map((id) => (
            <button
              key={id}
              type="button"
              className={`scene-btn ${scene === id ? "active" : ""}`}
              onClick={() => setScene(id)}
            >
              {SCENE_LABELS[id]}
            </button>
          ))}
        </div>
        <label className="field">
          <span>可选点子</span>
          <input
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            placeholder="例如：夜班便利店，冷柜灯晚灭半秒"
            maxLength={80}
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={handleGenerate}
          disabled={loading}
        >
          {loading ? "生成中…" : "生成场次卡"}
        </button>
      </section>

      {error && <div className="error">{error}</div>}

      {response && (
        <>
          {response._fallback && (
            <div className="warn">
              已回退黄金样例：{response._fallbackReason}
            </div>
          )}

          {hitTropes.length > 0 && (
            <section className="panel trope-panel">
              <h2>烂梗检测</h2>
              {hitTropes.map((t) => (
                <div key={t.id} className="trope-hit">
                  <strong>{t.label}</strong>
                  {t.excerpt && <span> — 「{t.excerpt}」</span>}
                  {t.fix && <p className="trope-fix">改法：{t.fix}</p>}
                </div>
              ))}
            </section>
          )}

          <section className="panel">
            <div className="panel-head">
              <h2>2. 场次卡 · {response.card.title}</h2>
              <button type="button" className="ghost" onClick={handleCopy}>
                复制 Markdown
              </button>
            </div>

            <CardBlock title="规则" items={response.card.rules} ordered />
            <CardBlock title="这场不能拍什么" items={response.card.cannot_shoot} />

            <h3>前 30 秒（3 个正常镜头）</h3>
            <ul className="shots">
              {response.card.first_30s.map((s) => (
                <li key={s.id}>
                  <strong>
                    {s.id} ({s.seconds}s)
                  </strong>
                  ：{s.action}
                  <div className="prompt">提示词：{s.prompt}</div>
                </li>
              ))}
            </ul>

            <div className="block">
              <h3>不对的细节（只出现一次）</h3>
              <p>
                [{response.card.wrong_detail.appears_in}]{" "}
                {response.card.wrong_detail.text}
              </p>
            </div>

            <div className="block">
              <h3>第一场结束点</h3>
              <p>{response.card.scene_end}</p>
            </div>

            {response.card.dialogue.length > 0 && (
              <div className="block">
                <h3>对白</h3>
                <ul>
                  {response.card.dialogue.map((d, i) => (
                    <li key={i}>
                      {d.who}：「{d.line}」
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          <section className="panel">
            <h2>3. 改规则或细节后重排</h2>
            <label className="field">
              <span>规则（每行一条）</span>
              <textarea
                rows={4}
                value={editRules}
                onChange={(e) => setEditRules(e.target.value)}
              />
            </label>
            <label className="field">
              <span>不对的细节</span>
              <input
                value={editWrongDetail}
                onChange={(e) => setEditWrongDetail(e.target.value)}
              />
            </label>
            <label className="field">
              <span>补充说明（可选）</span>
              <input
                value={editNote}
                onChange={(e) => setEditNote(e.target.value)}
                placeholder="例如：监控里不能出现第二个人的影子"
                maxLength={120}
              />
            </label>
            <button
              type="button"
              className="primary"
              onClick={handleRearrange}
              disabled={loading}
            >
              {loading ? "重排中…" : "按修改重排"}
            </button>
          </section>
        </>
      )}

      <footer className="footer">
        不生成视频 · 不写全集 · 无登录无历史
      </footer>
    </div>
  );
}

function CardBlock({
  title,
  items,
  ordered,
}: {
  title: string;
  items: string[];
  ordered?: boolean;
}) {
  const Tag = ordered ? "ol" : "ul";
  return (
    <div className="block">
      <h3>{title}</h3>
      <Tag>
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </Tag>
    </div>
  );
}
