// 소리 탭: 실제로 녹음한 자연 소리를 틀어 두기 + 짧은 쉼
import { useStore, mins, fmt } from "../lib/store.js";
import { player, pickTrack, pause } from "../lib/player.js";
import { scape, startScape, setScapeTimer } from "../lib/scape.js";
import { BG, SOUND_ORDER, SOUND_TIMERS } from "../data.js";
import { PathIcon, PlayIcon, PauseIcon } from "../components/Icons.jsx";

export default function Sounds() {
  const s = useStore(scape);
  const { tracks } = useStore(player);
  const shorts = tracks.filter((t) => t.category === "short");
  const cur = s.key ? BG[s.key] : null;
  const tap = (k) => { pause(); startScape(k); };
  const left = s.endAt ? fmt((s.endAt - s.now) / 1000) + " 뒤 꺼져요" : s.playing ? "직접 멈출 때까지 흘러요" : "멈춤";

  return (
    <>
      <h2 style={{ marginBottom: 4 }}>소리</h2>
      <p style={{ marginTop: 0 }}>사람이 직접 녹음한 자연의 소리예요. 틀어 두기만 해도 마음이 쉬어 가요.</p>
      <div className="sounds-grid">
        {SOUND_ORDER.map((k) => (
          <button key={k} className={"snd" + (s.key === k ? " on" : "")} onClick={() => tap(k)} aria-pressed={s.key === k && s.playing}>
            <PathIcon d={BG[k].icon} />
            <b>{BG[k].short}</b>
          </button>
        ))}
      </div>
      <div className="now-card">
        <div className="row">
          <span className="t"><b>{cur ? `${cur.label} ${s.playing ? "재생 중" : "멈춤"}` : "소리를 골라 주세요"}</b><small>{cur ? left : "위에서 듣고 싶은 소리를 누르세요"}</small></span>
          <button className="play small" disabled={!cur} onClick={() => cur && tap(s.key)} aria-label={s.playing ? "멈춤" : "재생"}>
            {s.playing ? <PauseIcon /> : <PlayIcon />}
          </button>
        </div>
        <small className="lbl">타이머 · 끝나면 천천히 작아져요</small>
        <div className="chips timers">
          {SOUND_TIMERS.map((m) => (
            <button key={m} className={"chip" + (s.timer === m ? " on" : "")} onClick={() => setScapeTimer(m)}>{m < 0 ? "계속" : m >= 60 ? m / 60 + "시간" : m + "분"}</button>
          ))}
        </div>
        {cur && <p className="credit">녹음: {cur.credit} · <a href="https://commons.wikimedia.org" target="_blank" rel="noopener">Wikimedia Commons</a></p>}
      </div>
      <div className="section-head"><h2>짧은 쉼</h2></div>
      <div className="card-list">
        <div className="tracks">
          {shorts.length ? shorts.map((t) => (
            <button key={t.id} className="track" onClick={() => pickTrack(t.id, true)}>
              <span className="t"><b>{t.title}<span className="badge">{mins(t.duration)}</span></b><small>{t.desc}</small></span>
              <span className="go"><PlayIcon /></span>
            </button>
          )) : <p>짧은 쉼을 준비하고 있어요.</p>}
        </div>
      </div>
    </>
  );
}
