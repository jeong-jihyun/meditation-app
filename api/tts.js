// 청취자용 실시간 음성 (관리자 로그인 필요 없음)
//   /api/tts?id=명상id&c=조각번호&v=성우&p=높낮이&r=속도  → 그 조각의 MP3
//   /api/tts?sample=1&v=성우&p=높낮이&r=속도                → 성우 샘플 MP3
// 저장소 안의 대본만 읽으므로 아무 글이나 읽어 주는 통로가 되지 않는다.
// 같은 주소는 Vercel CDN이 저장해 두어 Microsoft 음성 호출을 줄인다.
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import { assemble } from "./admin/preview.js";
import { getScript, toChunks, voiceSettings, voices } from "./_tts.js";

export const config = { maxDuration: 30 };

const num = (v, d, lo, hi) => { const n = Number(v); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : d; };
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

async function synth(tts, text, pitch, rate) {
  const waits = [500, 1500, 4000];
  for (let i = 0; ; i++) {
    try {
      const { audioStream } = tts.toStream(esc(text), { pitch, rate });
      const chunks = [];
      for await (const c of audioStream) chunks.push(c);
      const b = Buffer.concat(chunks);
      if (b.length < 200) throw new Error("빈 소리");
      return b;
    } catch (e) {
      if (i >= waits.length) throw e;
      await new Promise((r) => setTimeout(r, waits[i]));
    }
  }
}

function bad(res, code, msg) {
  res.statusCode = code;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify({ error: msg }));
}

export default async function handler(req, res) {
  if (req.method !== "GET") return bad(res, 405, "지원하지 않는 요청이에요.");
  const q = new URL(req.url, "http://x").searchParams;
  const pitch = num(q.get("p"), 0, -20, 20), rate = num(q.get("r"), 0, -30, 20);
  let parts, vs, chunks = 1;
  if (q.get("sample")) {
    vs = voiceSettings(q.get("v"), null, pitch, rate);
    parts = [{ say: voices().sample }];
  } else {
    const s = getScript(q.get("id") || "");
    if (!s) return bad(res, 404, "명상을 찾지 못했어요.");
    const all = toChunks(s.body, num(s.meta.gap, 0.9, 0.2, 5));
    chunks = all.length;
    const c = Math.floor(num(q.get("c"), 0, 0, chunks - 1));
    parts = all[c];
    vs = voiceSettings(q.get("v") || s.meta.voice, s.meta, pitch, rate);
    if (c === 0) parts = [{ rest: 1.2 }, ...parts]; // gen.py의 앞쪽 쉼
    if (c === chunks - 1) parts = [...parts, { rest: 1.5 }];
  }
  const tts = new MsEdgeTTS();
  try {
    await tts.setMetadata(vs.engine, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
    const mp3 = await assemble(parts, (t) => synth(tts, t, vs.pitch, vs.rate));
    res.statusCode = 200;
    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("X-Chunks", String(chunks));
    res.setHeader("Access-Control-Expose-Headers", "X-Chunks");
    res.setHeader("Cache-Control", "public, max-age=86400, s-maxage=31536000, immutable");
    res.end(mp3);
  } catch (e) {
    bad(res, 502, "목소리를 만들지 못했어요. 잠시 뒤 다시 시도해 주세요.");
  } finally {
    try { tts.close(); } catch { /* 무시 */ }
  }
}
