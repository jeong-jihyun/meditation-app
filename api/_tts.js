// 앱 청취자용 실시간 음성: 대본을 읽어 고른 성우·톤·속도로 "조각(chunk)" 단위 MP3를 만든다.
// 규칙은 audio/gen.py 와 같다 (앞 1.5초 쉼, 문장 뒤 gap초, ~N 쉼, "문장 / 하나 / 둘" = 1초씩 세기).
import fs from "node:fs";
import path from "node:path";

const ROOT = path.join(process.cwd(), "audio");
export const BASE_RATE = -12; // gen.py 와 같은 값
const FIRST_CALLS = 2;        // 첫 조각은 짧게 → 빨리 소리가 나오도록
const CALLS = 6;              // 나머지 조각은 말하기 6번씩

let voicesCache = null;
export function voices() {
  if (!voicesCache) voicesCache = JSON.parse(fs.readFileSync(path.join(ROOT, "voices.json"), "utf8"));
  return voicesCache;
}

const num = (v, d, lo, hi) => { const n = Number(v); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : d; };

// 대본 파일 읽기 (id → {meta, items})
let scripts = null;
function loadScripts() {
  if (scripts) return scripts;
  scripts = new Map();
  const dir = path.join(ROOT, "scripts");
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith(".txt")) continue;
    const raw = fs.readFileSync(path.join(dir, f), "utf8").replace(/\r\n/g, "\n");
    const i = raw.indexOf("---\n");
    if (i < 0) continue;
    const meta = {};
    for (const line of raw.slice(0, i).split("\n")) {
      const k = line.indexOf(":");
      if (k > 0) meta[line.slice(0, k).trim()] = line.slice(k + 1).trim();
    }
    if (meta.id) scripts.set(meta.id, { meta, body: raw.slice(i + 4) });
  }
  return scripts;
}
export const getScript = (id) => loadScripts().get(id);

// 본문 → 조각 목록. 각 조각 = [{rest}|{say}|{count}] , 말하기 횟수로 나눈다.
export function toChunks(body, gap) {
  const items = [];
  for (const raw of body.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    const m = line.match(/^~(\d+(?:\.\d+)?)$/);
    if (m) { items.push([{ rest: Math.min(60, +m[1]) }]); continue; }
    if (line.includes(" / ")) {
      const [first, ...counts] = line.split(" / ").map((p) => p.trim()).filter(Boolean);
      items.push([{ say: first }, { rest: 0.4 }, ...counts.map((c) => ({ count: c })), { rest: gap }]);
    } else items.push([{ say: line }, { rest: gap }]);
  }
  const chunks = [];
  let cur = [], calls = 0;
  for (const it of items) {
    const n = it.filter((p) => p.rest === undefined).length;
    const limit = chunks.length === 0 ? FIRST_CALLS : CALLS;
    if (calls > 0 && calls + n > limit) { chunks.push(cur); cur = []; calls = 0; }
    cur.push(...it); calls += n;
  }
  if (cur.length) chunks.push(cur);
  return chunks;
}

// 성우 + 대본 + 청취자 조절값 → Microsoft 음성 설정
export function voiceSettings(voiceId, meta, userPitch, userRate) {
  const vj = voices();
  const p = vj.voices.find((v) => v.id === voiceId) || vj.voices.find((v) => v.id === meta?.voice) || vj.voices[0];
  const pitch = Math.round(p.pitch + num(meta?.pitch, 0, -20, 20) + num(userPitch, 0, -20, 20));
  const rate = Math.round(BASE_RATE + p.rate + num(meta?.rate, 0, -40, 30) + num(userRate, 0, -30, 20));
  return { engine: p.engine, id: p.id, pitch: `${pitch >= 0 ? "+" : ""}${pitch}Hz`, rate: `${rate >= 0 ? "+" : ""}${rate}%` };
}
