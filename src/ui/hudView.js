import { CONFIG } from "../core/config.js";

export function renderHud(root, state) {
  if (!root.dataset.ready) {
    root.innerHTML = '<div class="status"></div><div class="meters"><span class="tension"></span><span class="progress"></span></div><p class="reason"></p><div class="action"></div>';
    root.dataset.ready = "1";
  }
  const labels = {
    WAITING: "Ожидание поклёвки", PRE_BITE: "Поплавок шевелится — жди!",
    BITE: "ПОКЛЁВКА! Подсекай!", REELING: "Вываживание",
    CAUGHT: "Рыба поймана", ESCAPED: "Рыба ушла"
  };
  const status = root.querySelector(".status");
  status.textContent = state.phase === "BITE"
    ? labels.BITE + " Осталось: " + Math.max(0, (CONFIG.biteWindowMs - state.phaseElapsed) / 1000).toFixed(1) + " с"
    : labels[state.phase] || state.phase;
  root.querySelector(".tension").textContent = "Натяжение: " + Math.round(state.line.tension) + "%";
  root.querySelector(".progress").textContent = "Подтягивание: " + Math.round(state.line.progress) + "%";
  root.querySelector(".reason").textContent = state.result?.reason || "";
  const action = root.querySelector(".action");
  const id = state.phase === "BITE" || state.phase === "PRE_BITE" ? "hook"
    : state.phase === "REELING" ? "pull"
    : state.phase === "CAUGHT" || state.phase === "ESCAPED" ? "again" : null;
  const html = {
    hook: '<button id="hook" type="button">' + (state.phase === "PRE_BITE" ? "Подсечь (рано)" : "Подсечь") + '</button>',
    pull: '<button id="pull" type="button">Удерживай, чтобы тянуть</button>',
    again: '<button id="again" type="button">Забросить снова</button>'
  };
  if (action.dataset.action !== String(id)) {
    action.dataset.action = String(id);
    action.innerHTML = html[id] || "";
  }
}
