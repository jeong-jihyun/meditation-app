// 감정 고르기 결과: 지금 마음에 맞는 명상 3편과 어울리는 자연 소리
import { useStore, mins } from "../lib/store.js";
import { player, pickTrack, pause } from "../lib/player.js";
import { ui, goBack, openScreen } from "../lib/ui.js";
import { startScape } from "../lib/scape.js";
import { MOODS, BG } from "../data.js";
import { BackIcon, PlayIcon } from "../components/Icons.jsx";

export default function Mood() {
  const { mood } = useStore(ui);
  const { tracks } = useStore(player);
  const m = MOODS.find((x) => x.id === mood) || MOODS[0];
  const list = m.tracks.map((id) => tracks.find((t) => t.id === id)).filter(Boolean);
  const playSound = (k) => { pause(); startScape(k); openScreen("sounds"); };
  return (
    <>
      <div className="row" style={{ margin: "4px 0 10px", justifyContent: "flex-start" }}>
        <button className="icon-btn" onClick={goBack} aria-label="뒤로"><BackIcon /></button>
        <p style={{ margin: 0 }}>지금 마음 · {m.label}</p>
      </div>
      <h2 className="mood-head">{m.head}</h2>
      <div className="tip">{m.tip}</div>
      <div className="rec-list">
        {list.length ? list.map((t, i) => (
          <button key={t.id} className={"rec" + (i === 0 ? " first" : "")} onClick={() => pickTrack(t.id, true)}>
            <span className="len">{mins(t.duration)}</span>
            <span className="t"><b>{t.title}</b><small>{t.desc}</small></span>
            <span className="go"><PlayIcon /></span>
          </button>
        )) : <p>음성을 준비하고 있어요. 잠시 뒤 다시 열어 주세요.</p>}
      </div>
      <h3 style={{ marginTop: 22 }}>함께 틀기 좋은 소리</h3>
      <div className="chips">
        {m.sounds.map((k) => <button key={k} className="chip" onClick={() => playSound(k)}>{BG[k].short}</button>)}
      </div>
      <p style={{ marginTop: 18, fontSize: 12 }}>고른 마음은 MY 탭 기록에 함께 남아요.</p>
    </>
  );
}
