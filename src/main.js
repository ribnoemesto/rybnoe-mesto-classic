import { createGameState } from "./state/gameState.js";
import { PROGRESSION_CONFIG, spendEnergy, updateEnergy } from "./state/profile.js";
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
import { EQUIPMENT_SLOTS, getCatalogItem } from "./equipment/catalog.js";
import { createGameStore } from "./state/gameStore.js";
import { createGameServices } from "./services/gameServices.js";
import { mountNavigation } from "./ui/navigationView.js";
import "./ui/navigation.css";
import "./style.css";

const canvas = document.querySelector("#fishing-canvas");
const ctx = canvas.getContext("2d");
const hud = document.querySelector("#hud");
const modal = document.querySelector("#catch-modal");
const backpack = document.querySelector("#backpack");
const gameNav = document.querySelector("#game-nav");
const gamePanel = document.querySelector("#game-panel");
let backpackTab = "rod";
const state = loadGameState(createGameState);
const store = createGameStore(state);
const gameServices = createGameServices(store);
mountNavigation(gameNav, gamePanel, store, gameServices);
gameServices.unlockAvailableLocations();
const assets = new AssetLoader();
assets.loadAll();
let pulling = false, last = performance.now(), saveClock = 0;

function stopPulling() { pulling = false; }
function resize() {
  const viewport = window.visualViewport;
  const width = Math.max(1, Math.round(viewport?.width || document.documentElement.clientWidth || innerWidth));
  const height = Math.max(1, Math.round(viewport?.height || document.documentElement.clientHeight || innerHeight));
  const dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  canvas.style.width = width + "px";
  canvas.style.height = height + "px";
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
function castLine() {
  stopPulling();
  const stats = getEffectiveFishingStats(state);
  if (!stats.hasMainTackle) { state.uiMessage = "Сначала выберите снасть в рюкзаке"; state.uiMessageUntil = Date.now() + 3000; return; }
  state.profile = updateEnergy(state.profile);
  if (state.profile.energy < PROGRESSION_CONFIG.castEnergyCost) { state.uiMessage = "Недостаточно энергии"; state.uiMessageUntil = Date.now() + 3000; return; }
  const bait = gameServices.consumeActiveBait();
  if (!bait.ok) { state.uiMessage = bait.reason; state.uiMessageUntil = Date.now() + 3000; return; }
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
  renderCanvas(ctx, canvas.clientWidth || innerWidth, canvas.clientHeight || innerHeight, state, now, assets);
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
  if (event.target.closest("[data-open-panel]")) { gameNav.querySelector('[data-panel="locations"]')?.click(); return; }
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
    if (item) {
      const result = gameServices.equip(item.id);
      if (!result.ok) { state.uiMessage = result.reason; state.uiMessageUntil = Date.now() + 3000; }
      saveGameState(state); renderBackpack(backpack, state, backpackTab);
    }
  }
});
modal.addEventListener("click", event => {
  if (event.target.closest("#sell-catch") && state.phase === PHASE.CAUGHT && state.result && !state.result.sold && !state.result.kept) {
    const stored = gameServices.keepCatch(state.result.fish || state.fish);
    if (stored.ok) {
      const sale = gameServices.sellCatch(stored.fish.id);
      if (sale.ok) {
        state.result.sold = true;
        state.result.receipt = sale.receipt;
        if (sale.receipt.leveledUp) { state.uiMessage = "Новый уровень: " + sale.receipt.level + "!"; state.uiMessageUntil = Date.now() + 3500; }
      }
    }
    store.notify(); saveGameState(state);
  } else if (event.target.closest("#keep-catch") && state.phase === PHASE.CAUGHT && state.result && !state.result.sold && !state.result.kept) {
    const stored = gameServices.keepCatch(state.result.fish || state.fish);
    if (stored.ok) { state.result.kept = true; state.result.fishId = stored.fish.id; }
    store.notify(); saveGameState(state);
  } else if (event.target.closest("#restart")) restartFishing();
});

resize();
addEventListener("resize", resize);
window.visualViewport?.addEventListener("resize", resize);
window.visualViewport?.addEventListener("scroll", resize);
requestAnimationFrame(frame);
