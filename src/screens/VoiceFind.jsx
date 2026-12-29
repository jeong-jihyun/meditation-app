// 나에게 맞는 성우 찾기: 질문 3개 → 추천 성우 + 비슷한 목소리, 샘플 듣기
import { useState } from "react";
import { useStore } from "../lib/store.js";
import { goBack, openScreen, toast } from "../lib/ui.js";
import { pause, applyVoice } from "../lib/player.js";
import { recommend, setVoicePref, playSample, sample, stopSample } from "../lib/voice.js";
import { BackIcon, PlayIcon, PauseIcon } from "../components/Icons.jsx";

const Q = [
  ["a", "1. 목소리", ["여성", "남성", "상관없음"]],
  ["b", "2. 느낌", ["차분하게", "따뜻하게", "밝게"]],
  ["c", "3. 주로 언제 들으세요?", ["잠들 때", "쉬는 시간", "아침"]],
];

export function SampleBtn({ id, pitch = 0, rate = 0, wide, label }) {
  const s = useStore(sample);
  const on = s.key === `${id}:${pitch}:${rate}`;
  return (
    <button className={wide ? "sample-btn" : "go"} aria-label={(on ? "샘플 멈추기" : "샘플 듣기") + (label ? " · " + label : "")}
      onClick={(e) => { e.stopPropagation(); playSample(id, pitch, rate, pause); }}>
      {on ? <PauseIcon /> : <PlayIcon />}{wide ? (on ? (s.loading ? "준비 중…" : "멈추기") : "샘플 듣기 · 10초") : null}
    </button>
  );
}

export default function VoiceFind() {
  const [ans, setAns] = useState({ a: null, b: null, c: null });
  const [done, setDone] = useState(false);
  const n = Object.values(ans).filter(Boolean).length;
  const list = recommend(ans.a, ans.b, ans.c);
  const best = list[0];
  const back = () => { stopSample(); if (done) setDone(false); else goBack(); };
  const choose = () => {
    stopSample();
    setVoicePref({ id: best.id, pitch: 0, rate: 0 });
    applyVoice(false);
    toast(`이제 ${best.name} 목소리로 들려 드려요`);
    openScreen("voice");
  };

  if (!done) return (
    <>
      <div className="row" style={{ margin: "4px 0 10px" }}>
        <button className="icon-btn" onClick={back} aria-label="뒤로"><BackIcon /></button>
        <small>3개 중 {n}</small>
      </div>
      <div className="vf-bar"><span style={{ width: (n / 3) * 100 + "%" }} /></div>
      <p style={{ margin: "16px 0 0" }}>나에게 맞는 성우 찾기</p>
      <h2 className="mood-head">어떤 목소리가 편하세요?</h2>
      {Q.map(([k, title, opts]) => (
        <div key={k} className="vf-q" role="group" aria-label={title}>
          <h3>{title}</h3>
          <div className="vf-opts">
            {opts.map((o) => (
              <button key={o} className={"vf-opt" + (ans[k] === o ? " on" : "")} aria-pressed={ans[k] === o}
                onClick={() => setAns({ ...ans, [k]: o })}>{o}</button>
            ))}
          </div>
        </div>
      ))}
      <div className="tip" style={{ marginTop: 18 }}>고르면 가장 잘 맞는 성우를 추천하고, 바로 샘플을 들려 드려요. 나중에 언제든 바꿀 수 있어요.</div>
      <button className="primary-btn wide vf-cta" disabled={n < 3} onClick={() => setDone(true)}>
        {n < 3 ? `${3 - n}개 더 골라 주세요` : "추천 성우 보기"}
      </button>
    </>
  );

  return (
    <>
      <div className="row" style={{ margin: "4px 0 10px", justifyContent: "flex-start" }}>
        <button className="icon-btn" onClick={back} aria-label="다시 고르기"><BackIcon /></button>
        <p style={{ margin: 0 }}>{ans.a} · {ans.b} · {ans.c}</p>
      </div>
      <h2 className="mood-head">{"이 목소리가\n잘 맞을 것 같아요"}</h2>
      <div className="vf-best">
        <div className="vf-who">
          <span className="vf-av big" style={{ background: best.tint, color: best.ink }}>{best.name[0]}</span>
          <span><b>{best.name}</b><em>추천</em><small>{best.desc}</small></span>
        </div>
        <p>{best.about || best.desc + " 말하는 목소리예요."}</p>
        <SampleBtn id={best.id} wide label={best.name} />
      </div>
      <h3 style={{ marginTop: 20 }}>비슷한 목소리</h3>
      <div className="rec-list">
        {list.slice(1, 3).map((v) => (
          <div key={v.id} className="rec">
            <span className="vf-av" style={{ background: v.tint, color: v.ink }}>{v.name[0]}</span>
            <span className="t"><b>{v.name}</b><small>{v.desc}</small></span>
            <SampleBtn id={v.id} label={v.name} />
          </div>
        ))}
      </div>
      <button className="primary-btn wide vf-cta" onClick={choose}>{best.name}(으)로 정하기</button>
      <button className="vf-link" onClick={() => { stopSample(); openScreen("voice"); }}>모든 성우 보기 · 톤 조절</button>
    </>
  );
}
