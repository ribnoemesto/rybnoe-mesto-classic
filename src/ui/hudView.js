import { CONFIG } from "../core/config.js";
import { getLocation, getBait } from "../data/gameCatalog.js";

export function renderHud(root, state) {
  if (!root.dataset.ready) {
    root.innerHTML = '<div class="topline"><div class="location"><span class="pin">●</span><span><b class="location-name"></b><small class="bait-name"></small></span></div></div><div class="fishing-panel"><div class="status"></div><div class="meters"><div class="meter tension-meter"><div class="meter-label"><span>Натяжение</span><b class="tension-value">0%</b></div><div class="meter-track"><i class="tension"></i></div></div><div class="meter progress-meter"><div class="meter-label"><span>Вываживание</span><b class="progress-value">0%</b></div><div class="meter-track"><i class="progress"></i></div></div></div><div class="action"></div></div>';
    root.dataset.ready = "1";
  }
  const labels = {
    READY: "Снасть готова к забросу", WAITING: "Ожидание поклёвки",
    PRE_BITE: "Поплавок шевелится — не торопись", BITE: "Поклёвка! Подсекай",
    REELING: "Контролируй натяжение лески", CAUGHT: "Рыба поймана", ESCAPED: "Рыба ушла"
  };
  root.querySelector(".location-name").textContent = getLocation(state.world?.activeLocationId).name;
  root.querySelector(".bait-name").textContent = "Наживка: " + getBait(state.inventory?.activeBaitId).name;
  const status = root.querySelector(".status");
  status.textContent = state.phase === "BITE"
    ? labels.BITE + " · " + Math.max(0, (CONFIG.biteWindowMs - state.phaseElapsed) / 1000).toFixed(1) + " с"
    : labels[state.phase] || state.phase;
  const tension = Math.round(state.line.tension), progress = Math.round(state.line.progress);
  root.querySelector(".tension-value").textContent = tension + "%";
  root.querySelector(".progress-value").textContent = progress + "%";
  root.querySelector(".tension").style.width = tension + "%";
  root.querySelector(".progress").style.width = progress + "%";
  root.querySelector(".tension-meter").classList.toggle("danger", tension >= 70);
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
