// 소리 엔진: 목소리(CDN) + 배경음(자연 녹음)을 함께 재생한다.
// 화면(React)과 따로 두어, 화면을 고쳐도 재생 로직은 그대로 유지된다.
import { createStore, saved, fade } from "./store.js";
import { makeLoop } from "./loop.js";
import { markCourseDay } from "./course.js";
import { BG, CATS, CDN, catOf, NIGHT_TRACKS } from "../data.js";
import { toast, openScreen, armDim, clearDim, setDimSource } from "./ui.js";
import { addLog } from "./records.js";
import { stopScape } from "./scape.js";
import { settings } from "./settings.js";
import { liveFor, ttsUrl } from "./voice.js";

export const player = createStore({
  tracks: [], base: CDN, loaded: false,
  track: null, cat: CATS[0], bg: CATS[0].bg,
  after: saved.get("after", 0), vVol: saved.get("vVol", 1), bVol: saved.get("bVol", 0.35),
  playing: false, voiceDone: false, afterEnd: 0, cur: 0, dur: 0,
  ctx: null, // 코스에서 틀었을 때 {course, day}
  live: null, // 다른 성우·톤으로 실시간 생성 중이면 {id, pitch, rate}
  preparing: false, // 실시간 목소리를 준비하는 중
});
const st = () => player.get();
setDimSource(() => st().playing);

const voice = new Audio();
voice.preload = "metadata";
let bgA = null;
let lastTick = Date.now();
let wake = null;

/* ---------- 목록 불러오기 (CDN이 안 되면 앱 서버의 복사본) ---------- */
export async function loadTracks() {
  const tries = [
    [CDN, CDN + "manifest.json?t=" + Math.floor(Date.now() / 600000)],
    ["/audio/", "/audio/manifest.json"],
  ];
  for (const [base, url] of tries) {
    try {
      const r = await fetch(url, { cache: "no-cache" });
      if (!r.ok) continue;
      const j = await r.json();
      if (j.tracks?.length) { player.set({ tracks: j.tracks, base, loaded: true }); return; }
    } catch { /* 다음 주소로 */ }
  }
  player.set({ loaded: true });
}
const voiceUrl = (t) => st().base + t.file + "?v=" + t.hash;

/* ---------- 실시간 목소리: 조각(chunk)을 차례로 받아 같은 오디오로 이어 튼다 ---------- */
let lv = null; // {t, cfg, n, idx, durs:[], urls:{}, wait:{}}
function liveReset(t, cfg) {
  if (lv) Object.values(lv.urls).forEach((u) => URL.revokeObjectURL(u));
  lv = cfg ? { t, cfg, n: null, idx: 0, durs: [], urls: {}, wait: {} } : null;
}
function fetchChunk(i) {
  const L = lv;
  if (!L || (L.n != null && i >= L.n)) return Promise.resolve(null);
  if (L.urls[i]) return Promise.resolve(L.urls[i]);
  if (!L.wait[i]) {
    const url = ttsUrl({ id: L.t.id, c: i, v: L.cfg.id, p: L.cfg.pitch, r: L.cfg.rate, h: L.t.hash });
    L.wait[i] = fetch(url).then(async (r) => {
      if (!r.ok) throw new Error("tts " + r.status);
      const n = Number(r.headers.get("X-Chunks"));
      if (n) L.n = n;
      const u = URL.createObjectURL(await r.blob());
      L.urls[i] = u;
      return u;
    }).catch((e) => { delete L.wait[i]; throw e; });
  }
  return L.wait[i];
}
const liveOffset = () => (lv ? lv.durs.slice(0, lv.idx).reduce((a, b) => a + (b || 0), 0) : 0);
function liveDur() {
  const L = lv;
  if (!L || !L.n) return L?.t.duration || 0;
  const known = L.durs.filter(Boolean);
  if (!known.length) return L.t.duration;
  const avg = known.reduce((a, b) => a + b, 0) / known.length;
  return known.reduce((a, b) => a + b, 0) + avg * (L.n - known.length);
}
// i번째 조각을 at초부터 튼다 (재생 중이면 바로 이어서)
async function goChunk(i, at = 0) {
  const L = lv;
  if (!L) return;
  L.idx = i;
  player.set({ preparing: !L.urls[i] });
  let u;
  try { u = await fetchChunk(i); } catch {
    if (lv !== L) return;
    player.set({ preparing: false, playing: false });
    voice.pause(); stopBg(800); releaseAwake(); clearDim();
    toast("목소리를 만들지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요");
    return;
  }
  if (lv !== L || L.idx !== i) return; // 그 사이 다른 명상·조각으로 바뀜
  player.set({ preparing: false });
  if (!u) return;
  if (voice.getAttribute("src") !== u) { voice.src = u; voice.load(); }
  const start = () => { try { voice.currentTime = at; } catch { /* 무시 */ } };
  if (voice.readyState >= 1) start(); else voice.addEventListener("loadedmetadata", start, { once: true });
  if (st().playing && !st().voiceDone) {
    voice.volume = st().vVol;
    voice.play().catch(() => { player.set({ playing: false }); toast("목소리를 재생하지 못했어요. 다시 눌러 주세요"); });
  }
  fetchChunk(i + 1).catch(() => {}); // 다음 조각은 미리 만들어 둔다
}

export function todayPick(tracks = st().tracks) {
  if (!tracks.length) return null;
  const h = new Date().getHours(), d = new Date().getDate();
  const night = tracks.filter((t) => NIGHT_TRACKS.includes(t.id));
  const main = tracks.filter((t) => ["breath", "stress", "words"].includes(t.category));
  const pool = (h >= 21 || h < 5) && night.length ? night : main.length ? main : tracks;
  return pool[d % pool.length];
}

/* ---------- 고르기 ---------- */
function setTrack(t, ctx = null) {
  const cat = catOf(t);
  // 배경음은 매번 '꺼짐'으로 시작한다 (듣고 싶으면 직접 켠다)
  player.set({ track: t, cat, bg: "none", voiceDone: false, cur: 0, dur: t.duration, ctx });
  setVoiceSource(t);
}
function setVoiceSource(t) {
  const cfg = liveFor(t);
  liveReset(t, cfg);
  player.set({ live: cfg, preparing: false, cur: 0, dur: t.duration });
  if (cfg) { voice.removeAttribute("src"); voice.load(); fetchChunk(0).catch(() => {}); }
  else voice.src = voiceUrl(t);
}
// 목소리 설정을 바꾼 뒤: 지금 명상을 새 목소리로 처음부터
export function applyVoice(autoplay) {
  const t = st().track;
  if (!t) return;
  const wasPlaying = st().playing;
  voice.pause();
  player.set({ voiceDone: false });
  setVoiceSource(t);
  if (autoplay || wasPlaying) { player.set({ playing: false }); play(); }
}
export function prepareDefault() { // 앱을 열면 오늘의 추천을 미리 골라 둔다(재생은 안 함)
  if (!st().track) { const t = todayPick(); if (t) setTrack(t); }
}
export function pickTrack(id, autoplay, ctx = null) {
  const t = st().tracks.find((x) => x.id === id);
  if (!t) { toast("음성을 준비하고 있어요. 잠시 뒤 다시 열어 주세요"); return; }
  if (st().track?.id === t.id) player.set({ ctx });
  else {
    const keepBg = st().playing;
    stopAll(false, keepBg);
    const bg = st().bg;
    setTrack(t, ctx);
    if (keepBg) player.set({ bg }); // 재생 중에 바꾸면 듣던 배경음은 그대로
    voice.load();
  }
  openScreen("player");
  if (autoplay) play();
}

/* ---------- 재생 ---------- */
function startBg() {
  const old = bgA; bgA = null;
  if (old) fade(old, 0, 1000, () => old.dispose());
  const b = BG[st().bg];
  if (!b.src) return;
  const a = makeLoop(b.src, () => toast("배경음을 불러오지 못했어요")); a.volume = 0; bgA = a;
  a.play().then(() => fade(a, st().bVol, 2000)).catch(() => toast("배경음을 불러오지 못했어요"));
}
function stopBg(ms) { const a = bgA; bgA = null; if (a) fade(a, 0, ms || 800, () => a.dispose()); }

export function play() {
  const s = st();
  if (!s.track) { toast("먼저 명상을 골라 주세요"); openScreen("explore"); return; }
  stopScape(); // 소리 탭에서 틀던 자연 소리는 멈춘다
  player.set({ playing: true }); lastTick = Date.now();
  if (s.voiceDone && (!bgA || s.after === 0)) { // 안내가 끝난 뒤 다시 누르면 처음부터
    player.set({ voiceDone: false });
    if (lv) { lv.idx = 0; voice.removeAttribute("src"); } else voice.currentTime = 0;
  }
  if (!st().voiceDone && lv && !voice.getAttribute("src")) goChunk(lv.idx, 0);
  else if (!st().voiceDone) {
    voice.volume = s.vVol;
    voice.play().catch(() => { player.set({ playing: false }); toast("목소리를 불러오지 못했어요. 인터넷 연결을 확인해 주세요"); });
  }
  if (!bgA) startBg(); else bgA.play().catch(() => {});
  keepAwake(); armDim(); setMedia();
}
export function pause() {
  if (!st().playing) return;
  logNow();
  player.set({ playing: false }); voice.pause();
  if (bgA) { const a = bgA; fade(a, 0, 600, () => { a.pause(); a.volume = st().bVol; }); }
  releaseAwake(); clearDim();
}
export const togglePlay = () => (st().playing ? pause() : play());

export function stopAll(showToast, keepBg) {
  if (st().playing) logNow();
  voice.pause();
  if (!keepBg) { stopBg(1500); player.set({ playing: false }); releaseAwake(); clearDim(); }
  player.set({ voiceDone: false, afterEnd: 0 });
  if (showToast) {
    if (lv) { lv.idx = 0; voice.removeAttribute("src"); }
    else try { voice.currentTime = 0; } catch { /* 무시 */ }
    player.set({ cur: 0 });
    toast("명상을 마쳤어요. 잘하셨어요");
  }
}

export function seekBy(sec) {
  const s = st();
  if (!s.track) { toast("먼저 명상을 골라 주세요"); return; }
  if (lv) {
    const t = (voice.currentTime || 0) + sec, d = voice.duration || 0;
    if (t < 0 && lv.idx > 0) { const i = lv.idx - 1; goChunk(i, Math.max(0, (lv.durs[i] || 0) + t)); return; }
    if (d && t > d - 0.3) { if (lv.n == null || lv.idx < lv.n - 1) goChunk(lv.idx + 1, 0); return; }
    voice.currentTime = Math.max(0, t);
    player.set({ cur: liveOffset() + voice.currentTime });
    return;
  }
  const d = voice.duration || s.track.duration;
  voice.currentTime = Math.min(Math.max(0, (voice.currentTime || 0) + sec), Math.max(0, d - 0.5));
  if (s.voiceDone && sec < 0) { player.set({ voiceDone: false }); if (s.playing) voice.play().catch(() => {}); }
  player.set({ cur: voice.currentTime });
}
export function seekTo(k) {
  if (lv && st().track) {
    if (!lv.n) return;
    player.set({ voiceDone: false });
    goChunk(Math.min(lv.n - 1, Math.floor(k * lv.n)), 0);
    return;
  }
  if (!st().track || !voice.duration) return;
  voice.currentTime = k * voice.duration;
  player.set({ voiceDone: false, cur: voice.currentTime });
}

/* ---------- 설정 ---------- */
export function setBg(k) {
  if (k === st().bg) return;
  player.set({ bg: k }); saved.set("bg_" + st().cat.id, k);
  if (st().playing) startBg();
}
export function setAfter(m) {
  player.set({ after: m }); saved.set("after", m);
  if (st().voiceDone && st().playing) armAfter();
  if (m !== 0 && st().bg === "none") toast("배경음을 고르면 안내가 끝난 뒤에도 들을 수 있어요");
  else toast(m === 0 ? "목소리가 끝나면 함께 꺼져요" : m < 0 ? "직접 멈출 때까지 배경음이 계속돼요" : `안내가 끝나고 ${m}분 뒤 꺼져요`);
}
export function setVVol(v) { player.set({ vVol: v }); saved.set("vVol", v); voice.volume = v; }
export function setBVol(v) { player.set({ bVol: v }); saved.set("bVol", v); if (bgA) bgA.volume = v; }
const armAfter = () => player.set({ afterEnd: st().after > 0 ? Date.now() + st().after * 60000 : 0 });

/* ---------- 목소리 이벤트 ---------- */
voice.addEventListener("timeupdate", () => player.set({ cur: liveOffset() + voice.currentTime }));
voice.addEventListener("loadedmetadata", () => {
  if (lv) { lv.durs[lv.idx] = voice.duration; player.set({ dur: liveDur() }); }
  else player.set({ dur: voice.duration });
});
voice.addEventListener("ended", () => {
  if (lv && (lv.n == null || lv.idx < lv.n - 1)) { goChunk(lv.idx + 1, 0); return; } // 다음 조각으로
  player.set({ voiceDone: true });
  if (st().ctx) markCourseDay(st().ctx.course, st().ctx.day);
  if (st().after === 0 || !bgA) { stopAll(true); return; }
  armAfter();
  toast(st().after < 0 ? "안내가 끝났어요. 배경음은 계속 흘러요" : `안내가 끝났어요. 배경음은 ${st().after}분 뒤 꺼져요`);
});
voice.addEventListener("error", () => {
  if (st().track && voice.getAttribute("src") && !lv) { player.set({ playing: false }); toast("목소리 파일을 아직 불러올 수 없어요"); }
});

/* ---------- 기록 · 배경음 타이머 ---------- */
function logNow() { // 지난 시간만 기록에 더한다 (멈춤 판단은 하지 않음)
  const now = Date.now(), dt = Math.min(300, (now - lastTick) / 1000);
  lastTick = now;
  if (st().playing && dt > 0) addLog(dt);
}
export function tick() {
  logNow();
  const s = st();
  if (s.playing && s.voiceDone && s.afterEnd && Date.now() >= s.afterEnd) { stopAll(true); return; }
  if (s.voiceDone) player.set({ now: Date.now() }); // 남은 시간 표시 갱신
}
setInterval(tick, 1000);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") { tick(); if (st().playing) keepAwake(); }
});

/* ---------- 화면 켜둠 · 잠금화면 조작 ---------- */
export async function keepAwake() {
  if (!settings.get().awake) return;
  try { if ("wakeLock" in navigator && document.visibilityState === "visible") wake = await navigator.wakeLock.request("screen"); } catch { /* 지원 안 함 */ }
}
export function releaseAwake() { try { wake && wake.release(); } catch { /* 무시 */ } wake = null; }

function setMedia() {
  const s = st();
  if (!("mediaSession" in navigator) || !s.track) return;
  navigator.mediaSession.metadata = new MediaMetadata({
    title: s.track.title, artist: "MOMENT · " + s.cat.name,
    artwork: [{ src: new URL(s.cat.img, location.href).href, sizes: "620x620", type: "image/jpeg" }],
  });
  const h = (a, f) => { try { navigator.mediaSession.setActionHandler(a, f); } catch { /* 지원 안 함 */ } };
  h("play", play); h("pause", pause);
  h("seekbackward", () => seekBy(-15)); h("seekforward", () => seekBy(15));
}
