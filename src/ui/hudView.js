import { CONFIG } from "../core/config.js";
import { ITEMS } from "../data/itemCatalog.js";
import { getEffectiveFishingStats, hasPrimaryTackle } from "../state/effectiveFishingStats.js";

export function renderHud(root, state) {
  if (!root.dataset.ready) {
    root.innerHTML = '<div class="quick-access"><button id="open-backpack" type="button" aria-label="Рюкзак">🎒<small>Рюкзак</small></button><button id="open-shop" type="button" aria-label="Магазин">🛒<small>Магазин</small></button></div><div class="player-progress"><div class="level-badge">УР. <b class="player-level">1</b></div><div class="xp-progress"><label>ОПЫТ <span class="xp-value">0 / 1000</span></label><i class="xp-fill"></i></div><div class="energy-progress"><label>ЭНЕРГИЯ <span class="energy-value">100 / 100</span></label><i class="energy-fill"></i></div></div><div class="gear-slots"><button data-gear-slot="rod" title="rod"><span class="gear-icon"></span><small class="gear-name"></small></button><button data-gear-slot="spinning" title="spinning"><span class="gear-icon"></span><small class="gear-name"></small></button><button data-gear-slot="trolling" title="trolling"><span class="gear-icon"></span><small class="gear-name"></small></button><button data-gear-slot="hook" title="hook"><span class="gear-icon"></span><small class="gear-name"></small></button><button data-gear-slot="bait" title="bait"><span class="gear-icon"></span><small class="gear-name"></small></button><button data-gear-slot="net" title="net"><span class="gear-icon"></span><small class="gear-name"></small></button></div><div class="topline"><div class="location"><span class="pin">●</span><span><b>Камышовое озеро</b><small>Тихая заводь · Утро</small></span></div><div class="weather">☀ <span>18°</span></div></div><div class="fishing-panel"><div class="status"></div><div class="meters"><div class="meter combined-meter"><div class="meter-label"><span class="fish-gauge-icon" aria-label="Рыба"><svg viewBox="0 0 32 20" role="img"><path d="M3 10C7 3 17 2 23 7L29 3 28 10 29 17 23 13C17 18 7 17 3 10Z" fill="currentColor"/><circle cx="10" cy="8" r="1.5" fill="#263b32"/></svg></span><b class="combined-value">0%</b></div><div class="meter-track"><i class="combined-fill"></i><b class="fish-marker" aria-label="Положение рыбы"><svg viewBox="0 0 32 20"><path d="M3 10C7 3 17 2 23 7L29 3 28 10 29 17 23 13C17 18 7 17 3 10Z" fill="currentColor"/><circle cx="10" cy="8" r="1.5" fill="#263b32"/></svg></b></div></div></div><div class="action"></div></div>';
    root.dataset.ready = "1";
  }
  const labels = {
    READY: "Снасть готова к забросу", WAITING: "Ожидание поклёвки",
    PRE_BITE: "Поплавок шевелится — не торопись", BITE: "Поклёвка! Тяни рыбу",
    REELING: "Контролируй натяжение лески", CAUGHT: "Рыба поймана", ESCAPED: "Рыба ушла"
  };
  const status = root.querySelector(".status");
  const stats=getEffectiveFishingStats(state.player);
  const level=Number(state.player.level)||1,xp=Number(state.player.xp)||0,maxXp=level*1000,energy=Number(state.player.energy??100),maxEnergy=Number(state.player.maxEnergy??100);root.querySelector(".player-level").textContent=level;root.querySelector(".xp-value").textContent=xp+" / "+maxXp;root.querySelector(".xp-fill").style.width=Math.min(100,xp/maxXp*100)+"%";root.querySelector(".energy-value").textContent=energy+" / "+maxEnergy;root.querySelector(".energy-fill").style.width=Math.max(0,Math.min(100,energy/maxEnergy*100))+"%";\n  const slots=root.querySelectorAll("[data-gear-slot]");
  slots.forEach(button=>{const slot=button.dataset.gearSlot,item=ITEMS.find(it=>it.id===state.player.equipment[slot]);button.querySelector(".gear-icon").textContent=item?.icon||"＋";button.querySelector(".gear-name").textContent=item?.name||"Не выбрано";button.classList.toggle("empty-slot",!item);button.classList.toggle("active-slot",["rod","spinning","trolling"].includes(slot)&&slot===state.player.activeTackle);});
  status.textContent = state.uiMessage || (state.line.overloaded?"Слишком тяжёлая рыба! Снасть на пределе":!hasPrimaryTackle(state.player)?"Сначала выберите снасть в рюкзаке":state.phase === "BITE"
    ? labels.BITE + " · " + Math.max(0, (CONFIG.biteWindowMs - state.phaseElapsed) / 1000).toFixed(1) + " с"
    : labels[state.phase] || state.phase);
  const tension = Math.round(state.line.tension), progress = Math.round(state.line.progress);
  const combined = Math.max(0, Math.min(100, tension));
  root.querySelector(".combined-value").textContent = combined + "%";
  root.querySelector(".combined-fill").style.width = combined + "%";
  root.querySelector(".fish-marker").style.left = progress + "%";
  root.querySelector(".combined-meter").classList.toggle("danger", combined >= 70);
  root.querySelector(".meters").classList.toggle("visible", state.phase === "REELING");
  const action = root.querySelector(".action");
  const id = state.phase === "READY" ? "cast" : state.phase === "WAITING" ? "waiting"
    : state.phase === "PRE_BITE" || state.phase === "BITE" || state.phase === "REELING" ? "pull" : null;
  const html = {
    cast: '<button id="cast" type="button">Забросить</button>',
    waiting: '<button id="pull" type="button">Тянуть</button><button id="recast" class="secondary" type="button">Вытащить</button>',
    pull: '<button id="pull" type="button"><img src="/assets/images/ui/reel.webp" alt="">Тянуть</button><button id="recast" class="secondary" type="button">Вытащить</button>'
  };
  if (action.dataset.action !== String(id)) { action.dataset.action = String(id); action.innerHTML = html[id] || ""; }
}
