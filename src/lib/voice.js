// 청취자가 고른 성우·높낮이·속도. 성우를 고르지 않으면(id=null) 명상마다 정해진 성우로 듣는다.
import { createStore, saved } from "./store.js";
import { CDN } from "../data.js";
import { toast } from "./ui.js";

export const VOICES = [
  { id: "seoyeon", name: "서연", g: "f", short: "여 · 차분", desc: "여성 · 차분하고 또렷하게", feel: "차분하게", when: "쉬는 시간", tint: "#e8e2f0", ink: "#5b4f72" },
  { id: "haneul", name: "하늘", g: "f", short: "여 · 밝음", desc: "여성 · 밝고 맑게", feel: "밝게", when: "아침", tint: "#e3eef3", ink: "#3f5f6d" },
  { id: "daon", name: "다온", g: "f", short: "여 · 낮고 느림", desc: "여성 · 낮고 느리게", feel: "차분하게", when: "잠들 때", tint: "#dce7d9", ink: "#435c45", about: "잠들기 전에 듣기 좋은, 낮고 천천히 말하는 목소리예요." },
  { id: "minjun", name: "민준", g: "m", short: "남 · 부드러움", desc: "남성 · 부드럽고 다정하게", feel: "따뜻하게", when: "쉬는 시간", tint: "#e6ecdf", ink: "#4a5a3c" },
  { id: "jihu", name: "지후", g: "m", short: "남 · 또렷함", desc: "남성 · 자연스럽고 또렷하게", feel: "밝게", when: "아침", tint: "#e1e6ef", ink: "#435069" },
  { id: "dohyun", name: "도현", g: "m", short: "남 · 낮고 깊음", desc: "남성 · 낮고 깊게", feel: "차분하게", when: "잠들 때", tint: "#f3e6d8", ink: "#7a5a3a", about: "낮고 깊은 목소리로, 잠들기 전이나 긴장을 풀 때 잘 맞아요." },
];
// 따뜻함은 서연·민준 둘 다 어울림
VOICES[0].feel2 = "따뜻하게";
VOICES[1].feel2 = null;
export const voiceById = (id) => VOICES.find((v) => v.id === id);

export const voicePref = createStore(saved.get("voicePref", { id: null, pitch: 0, rate: 0 }));
export function setVoicePref(patch) {
  voicePref.set(patch);
  const { id, pitch, rate } = voicePref.get();
  saved.set("voicePref", { id, pitch, rate });
}

// 질문 답 → 점수순 성우 목록 (첫째가 추천)
export function recommend(gender, feel, when) {
  const g = gender === "여성" ? "f" : gender === "남성" ? "m" : null;
  const score = (v) => (g && v.g === g ? 4 : 0) + (v.feel === feel || v.feel2 === feel ? 2 : 0) + (v.when === when ? 1 : 0);
  return [...VOICES].map((v, i) => ({ v, s: score(v), i })).sort((a, b) => b.s - a.s || a.i - b.i).map((x) => x.v);
}

// 이 명상을 실시간으로 만들어 들어야 하나? (고른 성우가 명상 기본 성우와 다르거나 톤을 바꿨을 때)
export function liveFor(track, pref = voicePref.get()) {
  if (!track) return null;
  const id = pref.id || track.voiceId;
  if (id === track.voiceId && !pref.pitch && !pref.rate) return null;
  return { id, pitch: pref.pitch || 0, rate: pref.rate || 0 };
}
// 화면 표시용 숫자: 높낮이는 2Hz를 한 칸으로 보여 준다
export const PITCH_STEP = 2;
export const pitchLabel = (p) => (!p ? "기본" : (p > 0 ? "+" : "−") + Math.abs(p / PITCH_STEP));
export const rateLabel = (r) => (!r ? "기본" : (r > 0 ? "+" : "−") + Math.abs(r) + "%");

export const ttsUrl = (q) => "/api/tts?" + new URLSearchParams(q).toString();

/* ---------- 성우 샘플 듣기 (화면 어디서나 하나만) ---------- */
export const sample = createStore({ key: null, loading: false });
const sa = new Audio();
sa.addEventListener("ended", () => sample.set({ key: null }));
sa.addEventListener("playing", () => sample.set({ loading: false }));
export function playSample(id, pitch = 0, rate = 0, onStart) {
  const key = `${id}:${pitch}:${rate}`;
  if (sample.get().key === key) { stopSample(); return; }
  onStart?.();
  const api = ttsUrl({ sample: 1, v: id, p: pitch, r: rate });
  const file = CDN + "samples/" + id + ".mp3";
  sa.onerror = () => { if (sa.src.includes("/samples/")) { sa.src = api; sa.play().catch(fail); } else fail(); };
  sa.src = !pitch && !rate ? file : api;
  sample.set({ key, loading: true });
  sa.play().catch(() => {});
}
function fail() { sample.set({ key: null, loading: false }); toast("샘플을 불러오지 못했어요. 잠시 뒤 다시 눌러 주세요"); }
export function stopSample() { sa.pause(); sample.set({ key: null, loading: false }); }
