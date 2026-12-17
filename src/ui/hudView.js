import { CONFIG } from "../core/config.js";

export function renderHud(root, state) {
  if (!root.dataset.ready) {
    root.innerHTML = '<div class="topline"><div class="location"><span class="pin">●</span><span><b>Камышовое озеро</b><small>Тихая заводь · Утро</small></span></div><div class="weather">☀ <span>18°</span></div></div><div class="fishing-panel"><div class="status"></div><div class="meters"><div class="meter combined-meter"><div class="meter-label"><span>Нагрузка при вываживании</span><b class="combined-value">0%</b></div><div class="meter-track"><i class="combined-fill"></i></div></div></div><div class="action"></div></div>';
    root.dataset.ready = "1";
  }
  const labels = {
    READY: "Снасть готова к забросу", WAITING: "Ожидание поклёвки",
    PRE_BITE: "Поплавок шевелится — не торопись", BITE: "Поклёвка! Подсекай",
    REELING: "Контролируй натяжение лески", CAUGHT: "Рыба поймана", ESCAPED: "Рыба ушла"
  };
  const status = root.querySelector(".status");
  status.textContent = state.phase === "BITE"
    ? labels.BITE + " · " + Math.max(0, (CONFIG.biteWindowMs - state.phaseElapsed) / 1000).toFixed(1) + " с"
    : labels[state.phase] || state.phase;
  const tension = Math.round(state.line.tension), progress = Math.round(state.line.progress);
  const combined = Math.max(0, Math.min(100, Math.round(tension * 0.65 + progress * 0.35)));
  root.querySelector(".combined-value").textContent = combined + "%";
  root.querySelector(".combined-fill").style.width = combined + "%";
  root.querySelector(".combined-meter").classList.toggle("danger", tension >= 70);
  root.querySelector(".meters").classList.toggle("visible", state.phase === "REELING");
  const action = root.querySelector(".action");
  const id = state.phase === "READY" ? "cast" : state.phase === "WAITING" ? "recast"
    : state.phase === "PRE_BITE" || state.phase === "BITE" ? "hook"
    : state.phase === "REELING" ? "pull" : null;
  const html = {
    cast: '<button id="cast" type="button"><img src="/assets/images/ui/cast.webp" alt="">Забросить</button>',
    recast: '<button id="recast" class="secondary" type="button">Вытянуть снасть</button>',
    hook: '<button id="hook" type="button"><img src="/assets/images/ui/hook.webp" alt="">Подсечь</button>',
    pull: '<button id="pull" type="button"><img src="/assets/images/ui/reel.webp" alt="">Удерживай, чтобы тянуть</button>'
  };
  if (action.dataset.action !== String(id)) { action.dataset.action = String(id); action.innerHTML = html[id] || ""; }
}
