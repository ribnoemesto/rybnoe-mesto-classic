import { PHASE, CONFIG } from "../core/config.js";
import { updateFloatIdle, startPreBite, activateBite } from "./biteCalculator.js";
import { getEffectiveFishingStats } from "../state/effectiveFishingStats.js";

export function updateFishingState(state, dt, random = Math.random) {
  state.elapsed += dt;
  state.phaseElapsed += dt;

  if (state.lastRipple) {
    state.lastRipple.age += dt;
    if (state.lastRipple.age > 1300) state.lastRipple = null;
  }

  if (state.phase === PHASE.WAITING) {
    updateFloatIdle(state.float, dt, state.elapsed, random);
    if (state.elapsed >= state.nextBiteAt) startPreBite(state);
  } else if (state.phase === PHASE.PRE_BITE && state.phaseElapsed >= CONFIG.preBiteMs) {
    activateBite(state);
  } else if (state.phase === PHASE.BITE) {
    state.phase = PHASE.REELING;
    state.phaseElapsed = 0;
    state.line.progress = 0;
    state.line.tension = 0;
    state.rod.bend = 0;
  }
}

export function scheduleNextBite(state, random = Math.random) {
  state.phase = PHASE.WAITING;
  state.phaseElapsed = 0;
  state.result = null;
  state.float.submerge = 0;
  state.float.twitch = 0;
  const bonus=getEffectiveFishingStats(state.player).biteSpeed;\n  const interval=(CONFIG.biteMinMs+random()*(CONFIG.biteMaxMs-CONFIG.biteMinMs))/(1+Math.max(0,bonus));\n  state.nextBiteAt = state.elapsed + interval;
}
