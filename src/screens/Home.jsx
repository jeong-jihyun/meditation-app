import { useStore, mins } from "../lib/store.js";
import { player, pickTrack, todayPick } from "../lib/player.js";
import { openScreen, toast } from "../lib/ui.js";
import { course, courseState } from "../lib/course.js";
import { addMood } from "../lib/records.js";
import { catOf, MOODS } from "../data.js";

const SHORTS = [["short-1min", "1분", "숨 고르기"], ["short-3min", "3분", "일하다 쉬기"], ["short-stretch", "5분", "목·어깨 풀기"]];
const SLEEP_IDS = ["sleep-hanok", "sleep-train", "sleep-lighthouse", "sleep-cabin", "sleep-garden"];

export default function Home() {
  const { tracks } = useStore(player);
  const { prog, current } = useStore(course);
  const cs = courseState(current, prog);
  const t = todayPick(tracks);
  const c = catOf(t);
  const byId = (id) => tracks.find((x) => x.id === id);
  const story = byId(SLEEP_IDS[new Date().getDate() % SLEEP_IDS.length]) || tracks.find((x) => x.category === "sleep");
  const nextTitle = cs.finished ? "코스를 모두 마쳤어요" : `${cs.next.i + 1}일째 · ${cs.next.title}`;
  const nextNote = cs.finished ? "다른 코스도 시작해 보세요" : cs.next.state === "tomorrow" ? `${cs.doneCount} / ${cs.total}일 완료 · 다음 날은 내일 열려요` : `${cs.doneCount} / ${cs.total}일 완료 · 오늘 들을 차례`;

  const pickMood = (m) => { addMood(m.id); openScreen("mood", { mood: m.id }); };

  return (
    <>
      <h2 style={{ marginBottom: 4 }}>지금 마음은 어떤가요?</h2>
      <p style={{ marginTop: 0 }}>고르면 지금 나에게 맞는 명상을 골라 드려요.</p>
      <div className="chips mood-chips">
        {MOODS.map((m) => <button key={m.id} className="chip" onClick={() => pickMood(m)}>{m.label}</button>)}
      </div>

      <div className="home-grid">
        <button className="feature course-card" onClick={() => openScreen("course", { courseId: cs.c.id })}>
          <small>{cs.doneCount ? "이어서 하기" : "처음이라면"} · {cs.c.title}</small>
          <h2>{nextTitle}</h2>
          <span className="cprog"><span style={{ width: (cs.doneCount / cs.total) * 100 + "%" }} /></span>
          <small>{nextNote}</small>
        </button>

        <div className="hero" onClick={() => t && pickTrack(t.id, false)}>
          <img src={c.img} alt={c.alt} />
          <div className="hero-label">
            <strong>{t ? t.title : "목소리 명상을 준비하고 있어요"}</strong>
            <span>{t ? `오늘의 추천 · ${mins(t.duration)} 음성 명상` : "잠시 뒤 다시 열어 주세요"}</span>
          </div>
        </div>
      </div>

      <div className="section-head">
        <h2>짧은 쉼</h2>
        <button className="link-btn" onClick={() => openScreen("sounds")}>전체 보기</button>
      </div>
      <div className="shorts">
        {SHORTS.map(([id, n, l]) => (
          <button key={id} className="short" onClick={() => (byId(id) ? pickTrack(id, true) : toast("음성을 준비하고 있어요. 잠시 뒤 다시 열어 주세요"))}>
            <b>{n}</b><small>{l}</small>
          </button>
        ))}
      </div>

      <div className="section-head"><h2>오늘 밤 수면 이야기</h2><button className="link-btn" onClick={() => openScreen("sleep")}>전체 보기</button></div>
      <button className="story-card" onClick={() => (story ? pickTrack(story.id, false) : openScreen("sleep"))}>
        <img src="/img/hanok.jpg" alt="기와지붕이 보이는 돌담길" />
        <span>
          <small>잠들기 전에 들어요</small>
          <b>{story ? story.title : "수면 이야기를 준비하고 있어요"}</b>
          <small>{story ? `${mins(story.duration)} · ${story.voiceName}` : "잠시 뒤 다시 열어 주세요"}</small>
        </span>
      </button>
    </>
  );
}
