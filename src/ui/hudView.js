import { CONFIG } from "../core/config.js";
import { getEffectiveFishingStats } from "../equipment/effectiveStats.js";
import { xpRequiredTotalForLevel } from "../state/profile.js";
import { EQUIPMENT_SLOTS, getCatalogItem } from "../equipment/catalog.js";

const ASSET_BASE = import.meta.env.BASE_URL || "/";

export function renderHud(root, state) {
  if (!root.dataset.ready) {
    root.innerHTML = '<div class="progression-hud"><div class="progress-row"><b class="level-badge">1</b><span class="xp-label"><span>Опыт</span><b class="xp-value">0 / 100</b></span></div><div class="progress-track"><i class="xp-fill"></i></div><div class="progress-row energy-row"><span>Энергия</span><b class="energy-value">1000 / 1000</b></div><div class="progress-track"><i class="energy-fill"></i></div></div><div class="topline"><button type="button" class="location location-quick" data-open-panel="locations"><span class="pin">●</span><span><b>Камышовое озеро</b><small>Тихая заводь · Утро</small></span><span class="location-chevron">⌄</span></button><div class="top-right"><div class="resource-strip"><span class="resource silver">◈ <b class="silver-value">0</b></span><span class="resource catches">♧ <b class="catch-count">0</b></span><span class="weather">☀ <span>18°</span></span></div></div></div><div class="quick-equipment"></div><div class="fishing-panel"><div class="status"></div><div class="meters"><div class="meter combined-meter"><div class="meter-label"><span>Натяжение</span><b class="tension-value">0%</b><span>Вываживание</span><b class="progress-value">0%</b></div><div class="meter-track"><i class="tension"></i><b class="progress-marker"></b></div></div></div><div class="action"></div></div>';
    root.dataset.ready = "1";
  }
  const profile = state.profile;
  const activeLocation = state.location?.current;
  const locationTitle = root.querySelector(".location b");
  const locationSubtitle = root.querySelector(".location small");
  if (locationTitle) locationTitle.textContent = activeLocation?.name || "Камышовое озеро";
  if (locationSubtitle) locationSubtitle.textContent = activeLocation?.water || "Тихая заводь · Утро";
  const silverValue = root.querySelector(".silver-value");
  const catchCount = root.querySelector(".catch-count");
  if (silverValue) silverValue.textContent = Math.max(0, Number(profile.silver) || 0).toLocaleString("ru-RU");
  if (catchCount) catchCount.textContent = Math.max(0, Number(profile.catches) || 0).toLocaleString("ru-RU");
  const level = Math.max(1, Number(profile.level) || 1);
  const levelStart = xpRequiredTotalForLevel(level);
  const levelEnd = xpRequiredTotalForLevel(level + 1);
  const levelXp = Math.max(1, levelEnd - levelStart);
  const currentXp = Math.max(0, profile.experience - levelStart);
  root.querySelector(".level-badge").textContent = level;
  root.querySelector(".xp-value").textContent = Math.round(currentXp).toLocaleString("ru-RU") + " / " + levelXp.toLocaleString("ru-RU");
  root.querySelector(".xp-fill").style.width = Math.min(100, currentXp / levelXp * 100) + "%";
  root.querySelector(".energy-value").textContent = Math.round(profile.energy).toLocaleString("ru-RU") + " / " + Math.round(profile.maxEnergy).toLocaleString("ru-RU");
  root.querySelector(".energy-fill").style.width = Math.min(100, profile.energy / Math.max(1, profile.maxEnergy) * 100) + "%";
  const labels = {
    READY: "Снасть готова к забросу", WAITING: "Ожидание поклёвки",
    PRE_BITE: "Поплавок шевелится — не торопись", BITE: "Поклёвка! Подсекай",
    REELING: "Контролируй натяжение лески", CAUGHT: "Рыба поймана", ESCAPED: "Рыба ушла"
  };
  const status = root.querySelector(".status");
  const stats = getEffectiveFishingStats(state);
  const main = stats.mainItem;
  const overload = state.phase === "REELING" && state.fish.weight > stats.maxWeight;
  root.querySelector(".quick-equipment").innerHTML = EQUIPMENT_SLOTS.filter(slot => ["rod","spinning","trolling","net","hook","bait"].includes(slot.id)).map(slot => {
    const item = getCatalogItem(state.equipment?.equipped?.[slot.id]);
    const selected = slot.id === state.equipment?.equipped?.activeMain;
    return '<button type="button" class="quick-slot '+(selected?"active":"") +'" data-backpack-tab="'+slot.id+'"><small>'+slot.label+'</small><b>'+(item?.name || "—")+'</b></button>';
  }).join("");
  root.querySelector(".quick-equipment").dataset.activeRod = main?.name || "Нет основной снасти";
  status.textContent = state.uiMessage && Date.now() < (state.uiMessageUntil || 0) ? state.uiMessage : overload ? "Слишком тяжёлая рыба! Снасть на пределе" : !stats.hasMainTackle ? "Сначала выберите снасть в рюкзаке" : state.phase === "BITE"
    ? labels.BITE + " · " + Math.max(0, (CONFIG.biteWindowMs - state.phaseElapsed) / 1000).toFixed(1) + " с"
    : labels[state.phase] || state.phase;
  const tension = Math.round(state.line.tension), progress = Math.round(state.line.progress);
  root.querySelector(".tension-value").textContent = tension + "%";
  root.querySelector(".progress-value").textContent = progress + "%";
  root.querySelector(".tension").style.width = tension + "%";
  root.querySelector(".progress-marker").style.left = progress + "%";
  root.querySelector(".combined-meter").classList.toggle("danger", tension >= 70 || overload);
  root.querySelector(".meters").classList.toggle("visible", state.phase === "REELING");
  const action = root.querySelector(".action");
  const id = state.phase === "READY" ? "cast" : state.phase === "WAITING" ? "recast"
    : state.phase === "PRE_BITE" || state.phase === "BITE" ? "hook"
    : state.phase === "REELING" ? "pull" : null;
  const html = {
    cast: '<button id="cast" type="button"><img src="' + ASSET_BASE + 'assets/images/ui/cast.webp" alt="">Забросить</button>',
    recast: '<button id="recast" class="secondary" type="button">Вытянуть снасть</button>',
    hook: '<button id="hook" type="button"><img src="' + ASSET_BASE + 'assets/images/ui/hook.webp" alt="">Подсечь</button>',
    pull: '<button id="pull" type="button"><img src="' + ASSET_BASE + 'assets/images/ui/reel.webp" alt="">Удерживай, чтобы тянуть</button>'
  };
  if (action.dataset.action !== String(id)) { action.dataset.action = String(id); action.innerHTML = html[id] || ""; }
}
