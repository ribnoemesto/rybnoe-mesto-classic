import { createGameState } from "./state/gameState.js";
import { loadGameState, saveGameState } from "./state/persistence.js";
import { AssetLoader } from "./assets/assetLoader.js";
import { PHASE } from "./core/config.js";
import { updateFishingState, scheduleNextBite } from "./simulation/fishingStateMachine.js";
import { resolveHook } from "./simulation/biteCalculator.js";
import { updateReeling } from "./simulation/reelingPhysics.js";
import { renderCanvas } from "./render/canvasRenderer.js";
import { renderHud } from "./ui/hudView.js";
import { renderCatchModal } from "./ui/catchModalView.js";
import { renderNavigation, handleNavigationClick } from "./ui/navigationView.js";
import { getLocation } from "./data/gameCatalog.js";
import { createGameStore } from "./state/gameStore.js";
import "./style.css";

const canvas = document.querySelector("#fishing-canvas");
const ctx = canvas.getContext("2d");
const hud = document.querySelector("#hud");
const navRoot = document.querySelector("#game-navigation");
const modal = document.querySelector("#catch-modal");
const state = loadGameState(createGameState);
const store = createGameStore(state, { onChange: () => saveGameState(state) });
const assets = new AssetLoader();
assets.loadAll();
const activeLocation = getLocation(state.world.activeLocationId);
assets.load("location." + activeLocation.id, activeLocation.background);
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
  const baitResult = store.dispatch("CONSUME_BAIT");
  if (!baitResult.ok) { state.ui.notice = baitResult.reason; return false; }
  state.ui.notice = "Наживка использована · осталось: " + baitResult.remaining;
  stopPulling();
  state.line.tension = 0; state.line.progress = 0; state.rod.bend = 0; state.rod.targetBend = 0;
  state.float.x = 0.43; state.float.y = 0.68; state.float.baseY = 0.68;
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
  state.line.tension = 0; state.line.progress = 0; state.rod.bend = 0; state.rod.targetBend = 0;
  state.float.x = 0.43; state.float.y = 0.68; state.float.baseY = 0.68;
  state.float.bob = 0; state.float.twitch = 0; state.float.submerge = 0; state.float.drift = 0;
  state.lastRipple = null;
  state.reeling.surgeIn = 2400; state.reeling.surgeLeft = 0; state.reeling.surgeActive = false;
  saveGameState(state);
}
function refreshLocation(location) {
  assets.load("location." + location.id, location.background);
  restartFishing();
}
function frame(now) {
  const dt = Math.min(50, now - last); last = now;
  updateFishingState(state, dt);
  updateReeling(state, dt, pulling);
  if (state.phase === PHASE.CAUGHT && state.result && !state.result.registered) {
    const registered = store.dispatch("REGISTER_CATCH");
    if (registered) state.ui.notice = "Улов помещён в садок · +" + registered.xp.gained + " XP";
  }
  if (state.phase !== PHASE.REELING) stopPulling();
  renderCanvas(ctx, innerWidth, innerHeight, state, now, assets);
  renderHud(hud, state);
  renderNavigation(navRoot, state);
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
  if (event.target.closest("#cast") && state.phase === PHASE.READY) castLine();
  else if (event.target.closest("#recast") && state.phase === PHASE.WAITING) castLine();
  else if (event.target.closest("#hook") && (state.phase === PHASE.PRE_BITE || state.phase === PHASE.BITE)) {
    resolveHook(state); saveGameState(state);
  }
});
navRoot.addEventListener("click", event => {
  const result = handleNavigationClick(event, state, {
    "buy-rod": id => store.dispatch("BUY_ROD",{id}),
    "buy-bait": id => store.dispatch("BUY_BAIT",{id,quantity:10}),
    "select-rod": id => store.dispatch("SELECT_ROD",{id}),
    "select-bait": id => store.dispatch("SELECT_BAIT",{id}),
    "repair-rod": id => store.dispatch("REPAIR_ROD",{id}),
    "repair-rod": id => repairRod(state,id),
    "change-location": id => {
      const changed=store.dispatch("CHANGE_LOCATION",{id});
      if(changed.ok) refreshLocation(changed.location);
      return changed;
    },
    "profile-icon": id => store.dispatch("SET_PROFILE_ICON",{id}),
    "sell-fish": id => store.dispatch("SELL_CATCH",{id})
  });
  if (!result.handled) return;
  if (result.result && !result.result.ok) state.ui.notice = result.result.reason;
  else if (result.result?.ok) state.ui.notice = result.result.value
    ? "Продано за " + result.result.value + " серебра"
    : "Изменения сохранены";
  saveGameState(state);
});
modal.addEventListener("click", event => {
  if (event.target.closest("#restart")) restartFishing();
});

resize();
addEventListener("resize", resize);
requestAnimationFrame(frame);
