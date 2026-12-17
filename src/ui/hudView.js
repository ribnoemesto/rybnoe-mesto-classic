import { CONFIG } from "../core/config.js";
import { xpRequiredForLevel } from "../simulation/xpSystem.js";\nimport { restoreEnergy } from "../simulation/energySystem.js";
export function renderHud(root, state) {
  if (!root.dataset.ready) {
    root.innerHTML = '<div class="topline"><div class="location"><span class="pin">●</span><span><b>Камышовое озеро</b><small>Тихая заводь · Утро</small></span></div><div class="weather">☀ <span>18°</span></div><div class="player-xp"><span class="level-badge">1</span><div class="xp-info"><div class="xp-numbers"><b class="xp-current">0 / 750 XP</b><small>Опыт</small></div><div class="xp-track"><i class="xp-fill"></i></div><div class="energy-numbers"><span>Энергия</span><b class="energy-current">1000 / 1000</b></div><div class="energy-track"><i class="energy-fill"></i></div></div></div></div><div class="fishing-panel"><div class="status"></div><div class="meters"><div class="meter combined-meter"><div class="meter-label"><span>Натяжение</span><b class="tension-value">0%</b><span>Вываживание</span><b class="progress-value">0%</b></div><div class="meter-track"><i class="tension"></i><b class="progress-marker"></b></div></div></div><div class="action"></div></div>';
    root.dataset.ready = "1";
  }
  const player = state.player || { level: 1, xp: 0 };
  const level = Math.max(1, Math.floor(Number(player.level) || 1)), xp = Math.max(0, Number(player.xp) || 0);
  const required = xpRequiredForLevel(level);\n  const energyPlayer = restoreEnergy(player);\n  const energy = Math.floor(energyPlayer.energy), maxEnergy = Math.floor(energyPlayer.maxEnergy);
  root.querySelector(".level-badge").textContent = level;
  root.querySelector(".xp-current").textContent = Math.floor(xp).toLocaleString("ru-RU") + " / " + required.toLocaleString("ru-RU") + " XP";
  root.querySelector(".xp-fill").style.width = Math.min(100, xp / required * 100) + "%";\n  root.querySelector(".energy-current").textContent = energy.toLocaleString("ru-RU") + " / " + maxEnergy.toLocaleString("ru-RU");\n  root.querySelector(".energy-fill").style.width = (maxEnergy > 0 ? Math.min(100, energy / maxEnergy * 100) : 0) + "%";
  const labels = { READY: "Снасть готова к забросу", WAITING: "Ожидание поклёвки", PRE_BITE: "Поплавок шевелится — не торопись", BITE: "Поклёвка! Подсекай", REELING: "Контролируй натяжение лески", CAUGHT: "Рыба поймана", ESCAPED: "Рыба ушла" };
  const status = root.querySelector(".status");
  status.textContent = state.phase === "BITE" ? labels.BITE + " · " + Math.max(0, (CONFIG.biteWindowMs - state.phaseElapsed) / 1000).toFixed(1) + " с" : labels[state.phase] || state.phase;
  const tension = Math.round(state.line.tension), progress = Math.round(state.line.progress);
  root.querySelector(".tension-value").textContent = tension + "%"; root.querySelector(".progress-value").textContent = progress + "%";
  root.querySelector(".tension").style.width = tension + "%"; root.querySelector(".progress-marker").style.left = progress + "%";
  root.querySelector(".combined-meter").classList.toggle("danger", tension >= 70);
  root.querySelector(".meters").classList.toggle("visible", state.phase === "REELING");
  const action = root.querySelector(".action"), id = state.phase === "READY" ? "cast" : state.phase === "WAITING" ? "recast" : state.phase === "PRE_BITE" || state.phase === "BITE" ? "hook" : state.phase === "REELING" ? "pull" : null;
  const html = { cast: '<button id="cast" type="button"><img src="/assets/images/ui/cast.webp" alt="">Забросить</button>', recast: '<button id="recast" class="secondary" type="button">Вытянуть снасть</button>', hook: '<button id="hook" type="button"><img src="/assets/images/ui/hook.webp" alt="">Подсечь</button>', pull: '<button id="pull" type="button"><img src="/assets/images/ui/reel.webp" alt="">Удерживай, чтобы тянуть</button>' };
  if (action.dataset.action !== String(id)) { action.dataset.action = String(id); action.innerHTML = html[id] || ""; }
}