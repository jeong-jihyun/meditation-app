// 단계별 코스: 하루에 하나씩 열리고, 마친 날은 다시 들을 수 있다
import { useStore, mins } from "../lib/store.js";
import { player, pickTrack } from "../lib/player.js";
import { ui, goBack, toast } from "../lib/ui.js";
import { course, courseState, setCurrentCourse, resetCourse } from "../lib/course.js";
import { COURSES } from "../data.js";
import { BackIcon, CheckIcon, LockIcon } from "../components/Icons.jsx";

export default function Course() {
  const { courseId } = useStore(ui);
  const { prog } = useStore(course);
  const { tracks } = useStore(player);
  const cs = courseState(courseId || "beginner", prog);
  const len = (id) => { const t = tracks.find((x) => x.id === id); return t ? mins(t.duration) : ""; };

  const open = (d) => {
    if (d.state === "locked") { toast("앞의 날을 먼저 마쳐 주세요"); return; }
    if (d.state === "tomorrow") { toast("오늘 몫을 마쳤어요. 다음 날은 내일 열려요"); return; }
    setCurrentCourse(cs.c.id);
    pickTrack(d.track, true, d.state === "today" ? { course: cs.c.id, day: d.i } : null);
  };
  const choose = (id) => { setCurrentCourse(id); ui.set({ courseId: id }); };

  return (
    <>
      <div className="course-hero">
        <img src={cs.c.img} alt={cs.c.alt} />
        <button className="back-pill" onClick={goBack}><BackIcon /> 홈</button>
        <div className="cap"><small>단계별 코스 · 하루 하나씩</small><h2>{cs.c.title}</h2></div>
      </div>
      <div className="chips course-tabs">
        {COURSES.map((x) => <button key={x.id} className={"chip" + (x.id === cs.c.id ? " on" : "")} onClick={() => choose(x.id)}>{x.short}</button>)}
      </div>
      <p>{cs.c.sub}</p>
      <div className="row"><small>{cs.doneCount} / {cs.total}일 완료</small><small>{cs.finished ? "모두 마쳤어요" : "매일 하나씩 열려요"}</small></div>
      <div className="progress"><span style={{ width: (cs.doneCount / cs.total) * 100 + "%" }} /></div>
      <div className="days">
        {cs.days.map((d) => (
          <button key={d.i} className={"day " + d.state} onClick={() => open(d)}>
            <span className="mark">{d.state === "done" ? <CheckIcon /> : d.state === "locked" ? <LockIcon /> : d.i + 1}</span>
            <span className="t">{d.i + 1}일 · {d.title}</span>
            <small>{d.state === "today" ? "오늘" : d.state === "tomorrow" ? "내일" : len(d.track)}</small>
          </button>
        ))}
      </div>
      {!cs.finished && cs.next && (
        <button className="primary-btn wide" onClick={() => open(cs.next)}>
          {cs.next.state === "tomorrow" ? `${cs.next.i + 1}일째는 내일 열려요` : `${cs.next.i + 1}일째 시작하기`}
        </button>
      )}
      {cs.doneCount > 0 && (
        <button className="link-btn" style={{ marginTop: 14 }} onClick={() => { if (confirmReset()) { resetCourse(cs.c.id); toast("처음부터 다시 시작해요"); } }}>
          이 코스를 처음부터 다시 하기
        </button>
      )}
    </>
  );
}

// 두 번 눌러야 지워지도록 (실수 방지)
let armed = 0;
function confirmReset() {
  if (Date.now() - armed < 3000) { armed = 0; return true; }
  armed = Date.now(); toast("한 번 더 누르면 처음부터 다시 시작해요");
  return false;
}
