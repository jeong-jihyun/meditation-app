// 소리 탭: 자연 소리만 틀어 두기 (타이머가 끝나면 천천히 작아지며 꺼짐)
import { createStore, saved, fade } from "./store.js";
import { makeLoop } from "./loop.js";
import { BG } from "../data.js";
import { toast } from "./ui.js";

export const scape = createStore({
  key: null, playing: false,
  timer: saved.get("scapeTimer", 30), // 분, -1 = 계속
  endAt: 0, now: Date.now(),
});
const st = () => scape.get();
let loop = null;

const VOL = 0.8;
const armTimer = () => scape.set({ endAt: st().timer > 0 ? Date.now() + st().timer * 60000 : 0 });

export function startScape(key) {
  const b = BG[key];
  if (!b?.src) return;
  if (st().key === key && loop) { // 같은 소리 → 이어서 / 멈춤
    if (st().playing) { pauseScape(); return; }
    loop.play().catch(() => {}); fade(loop, VOL, 1200);
    scape.set({ playing: true }); armTimer(); return;
  }
  const old = loop;
  if (old) fade(old, 0, 1200, () => old.dispose());
  loop = makeLoop(b.src, () => { toast("소리를 불러오지 못했어요. 인터넷 연결을 확인해 주세요"); scape.set({ playing: false }); });
  loop.volume = 0;
  const me = loop;
  me.play().then(() => fade(me, VOL, 2000)).catch(() => { toast("소리를 불러오지 못했어요"); scape.set({ playing: false }); });
  scape.set({ key, playing: true });
  armTimer();
}

export function pauseScape() {
  if (!loop || !st().playing) return;
  const me = loop;
  fade(me, 0, 800, () => me.pause());
  scape.set({ playing: false, endAt: 0 });
}

export function stopScape() {
  if (!loop) return;
  const me = loop; loop = null;
  fade(me, 0, 800, () => me.dispose());
  scape.set({ key: null, playing: false, endAt: 0 });
}

export function setScapeTimer(m) {
  scape.set({ timer: m }); saved.set("scapeTimer", m);
  if (st().playing) armTimer();
}

setInterval(() => {
  const s = st();
  if (!s.playing) return;
  if (s.endAt && Date.now() >= s.endAt) { // 끝: 10초 동안 천천히 작아짐
    const me = loop;
    scape.set({ playing: false, endAt: 0 });
    if (me) fade(me, 0, 10000, () => me.pause());
    return;
  }
  scape.set({ now: Date.now() });
}, 1000);
