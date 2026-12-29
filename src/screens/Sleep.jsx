// 수면 탭: 수면 이야기 + 잠들기 좋은 명상 (이 탭에 있는 동안은 밤 테마)
import { useStore, mins } from "../lib/store.js";
import { player, pickTrack, togglePlay } from "../lib/player.js";
import { openScreen } from "../lib/ui.js";
import { NIGHT_TRACKS } from "../data.js";
import { PlayIcon, PauseIcon } from "../components/Icons.jsx";

export default function Sleep() {
  const p = useStore(player);
  const stories = p.tracks.filter((t) => t.category === "sleep");
  const feat = stories[new Date().getDate() % (stories.length || 1)];
  const calm = p.tracks.filter((t) => NIGHT_TRACKS.includes(t.id));
  const onTrack = (id) => (p.track?.id === id ? togglePlay() : pickTrack(id, true));
  const row = (t) => {
    const on = p.track?.id === t.id;
    return (
      <button key={t.id} className={"track" + (on ? " on" : "")} onClick={() => onTrack(t.id)}>
        <span className="t"><b>{t.title}<span className="badge">{mins(t.duration)}</span></b><small>{t.desc}</small></span>
        <span className="go">{on && p.playing ? <PauseIcon /> : <PlayIcon />}</span>
      </button>
    );
  };
  return (
    <>
      <div className="brand" style={{ letterSpacing: 3 }}>SLEEP</div>
      <h2 style={{ margin: "4px 0 4px" }}>수면 이야기</h2>
      <p>잔잔한 이야기를 듣다 보면 어느새 잠들어요. 이야기가 끝나도 빗소리 같은 배경음이 30분 더 흐르다 천천히 꺼져요.</p>
      {feat && (
        <div className="hero sleep-hero" onClick={() => pickTrack(feat.id, false)}>
          <img src="/img/hanok.jpg" alt="기와지붕이 보이는 돌담길" />
          <div className="hero-label">
            <span>오늘 밤 추천 · {mins(feat.duration)} · {feat.voiceName}</span>
            <strong>{feat.title}</strong>
            <span className="pill" onClick={(e) => { e.stopPropagation(); pickTrack(feat.id, true); }}>이야기 듣기</span>
          </div>
        </div>
      )}
      <div className="sleep-cols">
        <div className="card-list">
          <h3>이야기 {stories.length}편</h3>
          <div className="tracks">{stories.length ? stories.map(row) : <p>수면 이야기를 준비하고 있어요.</p>}</div>
        </div>
        <div className="card-list">
          <h3>잠들기 좋은 명상</h3>
          <div className="tracks">{calm.map(row)}</div>
          <button className="link-btn" style={{ marginTop: 10 }} onClick={() => openScreen("sounds")}>자연 소리만 틀어 두기 →</button>
        </div>
      </div>
    </>
  );
}
