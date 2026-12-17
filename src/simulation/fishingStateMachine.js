import { PHASE, CONFIG } from "../core/config.js";
import { updateFloatIdle, startPreBite, activateBite, expireBite } from "./biteCalculator.js";
import { getEffectiveFishingStats } from "../equipment/effectiveStats.js";
export function updateFishingState(state, dt, random = Math.random) {
  state.elapsed += dt; state.phaseElapsed += dt;
  if (state.lastRipple) { state.lastRipple.age += dt; if (state.lastRipple.age > 1300) state.lastRipple = null; }
  if (state.phase === PHASE.WAITING) {
    updateFloatIdle(state.float, dt, state.elapsed, random);
    if (state.elapsed >= state.nextBiteAt) startPreBite(state);
  } else if (state.phase === PHASE.PRE_BITE && state.phaseElapsed >= CONFIG.preBiteMs) {
    activateBite(state);
  } else if (state.phase === PHASE.BITE && state.phaseElapsed >= CONFIG.biteWindowMs) {
    expireBite(state);
  }
}
export function scheduleNextBite(state, random = Math.random) {
  state.phase = PHASE.WAITING; state.phaseElapsed = 0; state.result = null;
  state.float.submerge = 0; state.float.twitch = 0;
  const stats = getEffectiveFishingStats(state);
  const wait = CONFIG.biteMinMs + random() * (CONFIG.biteMaxMs - CONFIG.biteMinMs);
  const location = state.location?.current;
  const biteRate = Math.max(.2, Math.min(1.5, Number(location?.biteRate) || 1));
  const currentPenalty = 1 + Math.max(0, Number(location?.current) || 0) * .025;
  state.nextBiteAt = state.elapsed + wait * currentPenalty / (biteRate * (1 + stats.biteSpeed));
}