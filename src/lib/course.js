// 단계별 코스 진행 기록 (이 기기에 저장)
// 하루에 하나씩: 오늘 하나를 마치면 다음 날은 내일 열린다. 마친 날은 언제든 다시 들을 수 있다.
import { createStore, saved } from "./store.js";
import { dayKey } from "./records.js";
import { COURSES } from "../data.js";

// prog = { beginner: { done: ["2026-12-30", ...] }, ... }  done[i] = i번째 날을 마친 날짜
export const course = createStore({
  prog: saved.get("course", {}),
  current: saved.get("courseCur", "beginner"), // 홈에 '이어서 하기'로 보여 줄 코스
});

const persist = () => { saved.set("course", course.get().prog); saved.set("courseCur", course.get().current); };

export function setCurrentCourse(id) { course.set({ current: id }); persist(); }

export function markCourseDay(id, day) {
  const prog = course.get().prog, done = [...(prog[id]?.done || [])];
  if (day !== done.length) return; // 이미 마친 날을 다시 들은 경우
  done.push(dayKey());
  course.set({ prog: { ...prog, [id]: { done } }, current: id });
  persist();
}

export function resetCourse(id) {
  const prog = { ...course.get().prog }; delete prog[id];
  course.set({ prog }); persist();
}

// 각 날의 상태: done(마침) · today(오늘 들을 차례) · tomorrow(오늘 이미 하나 마쳐서 내일 열림) · locked
export function courseState(id, prog = course.get().prog) {
  const c = COURSES.find((x) => x.id === id) || COURSES[0];
  const done = prog[c.id]?.done || [];
  const doneToday = done[done.length - 1] === dayKey();
  const days = c.days.map(([title, track], i) => ({
    i, title, track,
    state: i < done.length ? "done" : i === done.length ? (doneToday ? "tomorrow" : "today") : "locked",
  }));
  const next = days.find((d) => d.state === "today" || d.state === "tomorrow") || null;
  return { c, days, doneCount: done.length, total: c.days.length, finished: done.length >= c.days.length, next };
}
