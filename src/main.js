import { createGameState } from "./state/gameState.js";
import { applyCatchReward, PROGRESSION_CONFIG, spendEnergy, updateEnergy } from "./state/profile.js";
import { loadGameState, saveGameState } from "./state/persistence.js";
import { AssetLoader } from "./assets/assetLoader.js";
import { PHASE } from "./core/config.js";
import { updateFishingState, scheduleNextBite } from "./simulation/fishingStateMachine.js";
import { resolveHook } from "./simulation/biteCalculator.js";
import { updateReeling } from "./simulation/reelingPhysics.js";
import { renderCanvas } from "./render/canvasRenderer.js";
import { renderHud } from "./ui/hudView.js";
import { renderCatchModal } from "./ui/catchModalView.js";
import { renderBackpack } from "./ui/backpackView.js";
import { getEffectiveFishingStats } from "./equipment/effectiveStats.js";
import { EQUIPMENT_SLOTS, getCatalogItem } from "./equipment/catalog.js";\nimport { createGameStore } from "./state/gameStore.js";\nimport { createGameServices } from "./services/gameServices.js";\nimport { mountNavigation } from "./ui/navigationView.js";\nimport "./ui/navigation.css";
import "./style.css";

const canvas = document.querySelector("#fishing-canvas");
const ctx = canvas.getContext("2d");
const hud = document.querySelector("#hud");
const modal = document.querySelector("#catch-modal");
const backpack = document.querySelector("#backpack");\nconst gameNav = document.querySelector("#game-nav");\nconst gamePanel = document.querySelector("#game-panel");
let backpackTab = "rod";
const state = loadGameState(createGameState);\nconst store = createGameStore(state);\nconst gameServices = createGameServices(store);\nmountNavigation(gameNav, gamePanel, store, gameServices);\ngameServices.unlockAvailableLocations();
const assets = new AssetLoader();
assets.loadAll();
let pulling = false, last = performance.now(), saveClock = 0;

function stopPulling() { pulling = false; }
function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.floor(innerWidth * dpr);
  canvas.height = Math.floor(innerHeight * dpr);
  canvas.style.width = innerWidth + "px";
  canvas.style.height = innerHeight + "px";
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
function castLine() {
  stopPulling();
  const stats = getEffectiveFishingStats(state);
  if (!stats.hasMainTackle) { state.uiMessage = "Сначала выберите снасть в рюкзаке"; state.uiMessageUntil = Date.now() + 3000; return; }
  const energy = spendEnergy(state.profile, PROGRESSION_CONFIG.castEnergyCost);
  state.profile = energy.profile;
  if (!energy.success) { state.uiMessage = "Недостаточно энергии"; state.uiMessageUntil = Date.now() + 3000; return; }
  state.line.tension = 0; state.line.progress = 0; state.rod.bend = 0;
  state.float.x = Math.min(.62, .43 + (stats.castDistance - 1) * .18); state.float.y = 0.68; state.float.baseY = 0.68;
  state.float.bob = 0; state.float.twitch = 0; state.float.submerge = 0; state.float.drift = 0;
  state.reeling.surgeIn = 2400; state.reeling.surgeLeft = 0; state.reeling.surgeActive = false;
  state.result = null;
  state.lastRipple = { x: state.float.x, y: state.float.y, strength: 0.85, age: 0 };
  scheduleNextBite(state);
  saveGameState(state);
}
function restartFishing() {
  stopPulling();
  state.elapsed = 0; state.phase = PHASE.READY; state.phaseElapsed = 0; state.result = null;
  state.line.tension = 0; state.line.progress = 0; state.rod.bend = 0;
  state.float.x = 0.43; state.float.y = 0.68; state.float.baseY = 0.68;
  state.float.bob = 0; state.float.twitch = 0; state.float.submerge = 0; state.float.drift = 0;
  state.lastRipple = null;
  state.reeling.surgeIn = 2400; state.reeling.surgeLeft = 0; state.reeling.surgeActive = false;
  saveGameState(state);
}
function frame(now) {
  const dt = Math.min(50, now - last); last = now;
  updateFishingState(state, dt);
  state.profile = updateEnergy(state.profile);
  updateReeling(state, dt, pulling);
  if (state.phase !== PHASE.REELING) stopPulling();
  renderCanvas(ctx, innerWidth, innerHeight, state, now, assets);
  renderHud(hud, state);
  renderCatchModal(modal, state, assets);
  saveClock += dt;
  if (saveClock >= 750) { saveGameState(state); saveClock = 0; }
  requestAnimationFrame(frame);
}

hud.addEventListener("pointerdown", event => {
  const button = event.target.closest("#pull");
  if (button && state.phase === PHASE.REELING) {
    pulling = true;
    try { button.setPointerCapture(event.pointerId); } catch {}
  }
});
window.addEventListener("pointerup", stopPulling);
window.addEventListener("pointercancel", stopPulling);
hud.addEventListener("lostpointercapture", stopPulling);
window.addEventListener("blur", stopPulling);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) { stopPulling(); saveGameState(state); }
});
window.addEventListener("pagehide", () => saveGameState(state));

hud.addEventListener("click", event => {
  if (event.target.closest("[data-backpack-tab]")) { backpackTab = event.target.closest("[data-backpack-tab]").dataset.backpackTab; backpack.classList.remove("hidden"); renderBackpack(backpack, state, backpackTab); return; }
  if (event.target.closest("#cast") && state.phase === PHASE.READY) castLine();
  else if (event.target.closest("#recast") && state.phase === PHASE.WAITING) castLine();
  else if (event.target.closest("#hook") && (state.phase === PHASE.PRE_BITE || state.phase === PHASE.BITE)) {
    resolveHook(state); saveGameState(state);
  }
});
backpack.addEventListener("click", event => {
  if (event.target.closest("#backpack-close")) { backpack.classList.add("hidden"); return; }
  const tab = event.target.closest("[data-tab]");
  if (tab) { backpackTab = tab.dataset.tab; renderBackpack(backpack, state, backpackTab); return; }
  const equip = event.target.closest("[data-equip]");
  if (equip) {
    const item = getCatalogItem(equip.dataset.equip);
    if (item && state.equipment.owned.includes(item.id)) {
      state.equipment.equipped[item.slot] = item.id;
      if (["rod","spinning","trolling"].includes(item.slot)) state.equipment.equipped.activeMain = item.slot;
      saveGameState(state); renderBackpack(backpack, state, backpackTab);
    }
  }
});
modal.addEventListener("click", event => {
  if (event.target.closest("#sell-catch") && state.phase === PHASE.CAUGHT && state.result && !state.result.sold) {
    const reward = applyCatchReward(state.profile, state.result.fish || state.fish);
    state.profile = reward.profile;
    state.result.sold = true;
    state.result.receipt = reward.receipt;
    if (reward.receipt.leveledUp) { state.uiMessage = "Новый уровень: " + reward.receipt.level + "!"; state.uiMessageUntil = Date.now() + 3500; }
    saveGameState(state);
  } else if (event.target.closest("#keep-catch") && state.phase === PHASE.CAUGHT && state.result && !state.result.sold && !state.result.kept) {\n    const stored = gameServices.keepCatch(state.result.fish || state.fish);\n    if (stored.ok) { state.result.kept = true; state.result.fishId = stored.fish.id; }\n    store.notify(); saveGameState(state);\n  } else if (event.target.closest("#restart")) restartFishing();
});

resize();
addEventListener("resize", resize);
requestAnimationFrame(frame);
