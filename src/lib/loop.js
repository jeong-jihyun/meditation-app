// 자연 소리 반복 재생: 녹음 끝에서 처음으로 넘어갈 때 '툭' 끊기지 않도록
// 끝나기 몇 초 전에 같은 녹음을 처음부터 하나 더 틀고, 두 소리를 겹쳐 자연스럽게 넘긴다.
// 녹음 자체(음높이·속도·음색)는 전혀 바꾸지 않는다.
import { fade, dispose } from "./store.js";

const XF = 4; // 겹치는 시간(초)

export function makeLoop(src, onError) {
  let vol = 0, alive = true, swapping = false, cur = make();

  function make() {
    const a = new Audio(src);
    a.preload = "auto";
    a.addEventListener("timeupdate", check);
    a.addEventListener("error", () => { if (alive && a === cur) onError && onError(); });
    return a;
  }
  function check(e) {
    const a = e.target;
    if (!alive || a !== cur || swapping) return;
    const d = a.duration;
    if (!isFinite(d)) return;
    if (d < XF * 3) { a.loop = true; return; } // 아주 짧은 녹음은 기본 반복
    if (d - a.currentTime > XF) return;
    swapping = true;
    const next = make();
    next.volume = 0;
    next.play().then(() => {
      cur = next;
      fade(next, vol, XF * 1000);
      fade(a, 0, XF * 1000, () => dispose(a));
      setTimeout(() => { swapping = false; }, XF * 1000);
    }).catch(() => { swapping = false; dispose(next); });
  }

  return {
    get volume() { return vol; },
    set volume(v) { vol = v; try { cur.volume = v; } catch { /* 아이폰은 무시 */ } },
    play() { return cur.play(); },
    pause() { cur.pause(); },
    dispose() { alive = false; dispose(cur); },
  };
}
