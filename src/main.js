import { createGameState } from "./state/gameState.js";
import { PHASE } from "./core/config.js";
import { updateFishingState, scheduleNextBite } from "./simulation/fishingStateMachine.js";
import { resolveHook } from "./simulation/biteCalculator.js";
import { updateReeling } from "./simulation/reelingPhysics.js";
import { renderCanvas } from "./render/canvasRenderer.js";
import { renderHud } from "./ui/hudView.js";
import { renderCatchModal } from "./ui/catchModalView.js";
import "./style.css";

const canvas = document.querySelector("#fishing-canvas");
const ctx = canvas.getContext("2d");
const hud = document.querySelector("#hud");
const modal = document.querySelector("#catch-modal");
const state = createGameState();
let pulling = false;
let last = performance.now();

function stopPulling() { pulling = false; }

function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.floor(innerWidth * dpr);
  canvas.height = Math.floor(innerHeight * dpr);
  canvas.style.width = innerWidth + "px";
  canvas.style.height = innerHeight + "px";
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function restartFishing() {
  stopPulling();
  state.elapsed = 0;
  state.line.tension = 0;
  state.line.progress = 0;
  state.rod.bend = 0;
  state.float.x = 0.43;
  state.float.y = 0.68;
  state.float.bob = 0;
  state.float.drift = 0;
  state.reeling.surgeIn = 2400;
  state.reeling.surgeLeft = 0;
  state.reeling.surgeActive = false;
  state.phase = PHASE.WAITING;
  state.result = null;
  scheduleNextBite(state);
}

function frame(now) {
  const dt = Math.min(50, now - last);
  last = now;
  updateFishingState(state, dt);
  updateReeling(state, dt, pulling);
  renderCanvas(ctx, innerWidth, innerHeight, state, now);
  renderHud(hud, state);
  renderCatchModal(modal, state);
  requestAnimationFrame(frame);
}

hud.addEventListener("pointerdown", event => {
  if (event.target.closest("#pull") && state.phase === PHASE.REELING) {
    pulling = true;
    event.target.setPointerCapture?.(event.pointerId);
  }
});
window.addEventListener("pointerup", stopPulling);
window.addEventListener("pointercancel", stopPulling);
hud.addEventListener("lostpointercapture", stopPulling);
window.addEventListener("blur", stopPulling);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopPulling();
});

hud.addEventListener("click", event => {
  if (event.target.closest("#hook") && (state.phase === PHASE.PRE_BITE || state.phase === PHASE.BITE)) {
    resolveHook(state);
  }
});
modal.addEventListener("click", event => {
  if (event.target.closest("#restart")) restartFishing();
});

resize();
addEventListener("resize", resize);
requestAnimationFrame(frame);
