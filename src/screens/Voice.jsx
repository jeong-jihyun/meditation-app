// 목소리 설정: 성우(여 3 · 남 3), 높낮이, 속도. 바꾸면 지금 명상에 바로 적용
import { useState, useEffect } from "react";
import { useStore } from "../lib/store.js";
import { openScreen, toast, ui } from "../lib/ui.js";
import { player, applyVoice, pause } from "../lib/player.js";
import { VOICES, voiceById, voicePref, setVoicePref, liveFor, pitchLabel, rateLabel, PITCH_STEP, playSample, sample, stopSample } from "../lib/voice.js";
import { BackIcon, PlayIcon, PauseIcon } from "../components/Icons.jsx";

const TABS = [["all", "전체"], ["f", "여성"], ["m", "남성"]];

export default function Voice() {
  const pref = useStore(voicePref);
  const { track } = useStore(player);
  const { screen } = useStore(ui);
  const smp = useStore(sample);
  const [tab, setTab] = useState("all");
  const [draft, setDraft] = useState(pref);
  useEffect(() => { if (screen === "voice") setDraft(voicePref.get()); }, [screen]);
  useEffect(() => { if (screen !== "voice") stopSample(); }, [screen]);

  const shownId = draft.id || track?.voiceId || "seoyeon";
  const live = track ? liveFor(track, draft) : draft.id || draft.pitch || draft.rate;
  const key = `${shownId}:${draft.pitch}:${draft.rate}`;
  const changed = draft.id !== pref.id || draft.pitch !== pref.pitch || draft.rate !== pref.rate;

  const save = () => {
    stopSample();
    if (changed) { setVoicePref(draft); applyVoice(true); toast(`${voiceById(shownId)?.name} 목소리로 들려 드려요`); }
    openScreen("player");
  };
  const reset = () => setDraft({ id: null, pitch: 0, rate: 0 });

  return (
    <>
      <div className="row" style={{ margin: "4px 0 10px" }}>
        <button className="icon-btn" onClick={() => { stopSample(); openScreen("player"); }} aria-label="플레이어로"><BackIcon /></button>
        <button className="vf-link" style={{ margin: 0 }} onClick={() => { stopSample(); openScreen("voiceFind"); }}>나에게 맞는 성우 찾기</button>
      </div>
      <h2 style={{ margin: "6px 0 14px" }}>목소리 설정</h2>
      <div className="chips" role="tablist" aria-label="성별">
        {TABS.map(([id, l]) => <button key={id} role="tab" aria-selected={tab === id} className={"chip" + (tab === id ? " on" : "")} onClick={() => setTab(id)}>{l}</button>)}
      </div>
      <div className="vs-grid">
        {VOICES.filter((v) => tab === "all" || v.g === tab).map((v) => (
          <button key={v.id} className={"vs-voice" + (shownId === v.id ? " on" : "")} aria-pressed={shownId === v.id}
            onClick={() => setDraft({ ...draft, id: v.id })}>
            <b>{v.name}</b><small>{v.short}</small>
          </button>
        ))}
      </div>
      <div className="vs-card">
        <div className="vs-row"><label htmlFor="vsPitch">높낮이</label><span>{pitchLabel(draft.pitch)}</span></div>
        <input id="vsPitch" type="range" min={-10} max={10} step={PITCH_STEP} value={draft.pitch}
          onChange={(e) => setDraft({ ...draft, pitch: Number(e.target.value) })} />
        <div className="vs-ends"><span>낮고 차분하게</span><span>밝고 높게</span></div>
        <div className="vs-row"><label htmlFor="vsRate">속도</label><span>{rateLabel(draft.rate)}</span></div>
        <input id="vsRate" type="range" min={-30} max={20} step={5} value={draft.rate}
          onChange={(e) => setDraft({ ...draft, rate: Number(e.target.value) })} />
        <div className="vs-ends"><span>더 느리게</span><span>더 빠르게</span></div>
        <div className="vs-actions">
          <button className="sample-btn" onClick={() => playSample(shownId, draft.pitch, draft.rate, pause)}>
            {smp.key === key ? <PauseIcon /> : <PlayIcon />}{smp.key === key ? (smp.loading ? "준비 중…" : "멈추기") : "미리 듣기"}
          </button>
          <button className="vs-reset" onClick={reset}>기본값</button>
        </div>
      </div>
      <div className="tip" style={{ marginTop: 14, fontSize: 12 }}>
        {live ? "바꾼 목소리는 재생할 때 그 자리에서 만들어요. 처음 몇 초 준비 시간이 있고, 인터넷이 필요해요."
          : "명상마다 정해진 기본 목소리예요. 미리 만든 파일이라 바로 재생돼요."}
      </div>
      <button className="primary-btn wide vf-cta" onClick={save}>{track ? "이 목소리로 듣기" : "저장하기"}</button>
    </>
  );
}
