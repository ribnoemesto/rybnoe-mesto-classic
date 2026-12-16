import { CONFIG, PHASE } from "../core/config.js";
import { getLocation } from "../data/gameCatalog.js";

export function updateRodFlex(state, dt) {
  const rod = state.rod || (state.rod = { bend: 0, targetBend: 0 });
  const line = state.line || { tension: 0 };
  const tackle = state.tackle || { maxTension: 100, rodStrength: 1 };
  const lineLimit = Math.max(1, tackle.maxTension || 100);
  const strength = Math.max(0.65, Math.min(1.8, tackle.rodStrength || 1));
  const load = Math.max(0, Math.min(1.25, (line.tension || 0) / lineLimit));
  const normalizedLoad = Math.min(1, load / strength);
  rod.targetBend = state.phase === PHASE.REELING
    ? Math.max(0, Math.min(1, Math.pow(normalizedLoad, 1.22))) : 0;
  const current = Math.max(0, Math.min(1, rod.bend || 0));
  const responseMs = rod.targetBend > current ? 105 : 285;
  const alpha = 1 - Math.exp(-Math.max(0, dt) / responseMs);
  rod.bend = current + (rod.targetBend - current) * alpha;
  if (Math.abs(rod.targetBend - rod.bend) < 0.001) rod.bend = rod.targetBend;
}

export function updateReeling(state, dt, pulling, random = Math.random) {
  updateRodFlex(state, dt);
  if (state.phase !== PHASE.REELING) return;
  const fish = state.fish, tackle = state.tackle, reel = state.reeling;
  const scale = dt / 16.667;
  reel.surgeIn -= dt;
  if (reel.surgeIn <= 0 && reel.surgeLeft <= 0) {
    reel.surgeActive = true;
    reel.surgeLeft = CONFIG.surgeDurationMs;
    reel.surgeIn = CONFIG.surgeMinMs + random() * (CONFIG.surgeMaxMs - CONFIG.surgeMinMs);
    state.lastRipple = { x: state.float.x, y: state.float.y, strength: 0.8, age: 0 };
  }
  if (reel.surgeLeft > 0) {
    reel.surgeLeft = Math.max(0, reel.surgeLeft - dt);
    reel.surgeActive = reel.surgeLeft > 0;
  } else reel.surgeActive = false;

  const location = getLocation(state.world?.activeLocationId);
  const resistance = Math.max(0.5, fish.pullStrength || 1) * (1 + location.currentStrength * 0.35);
  if (pulling) {
    const surgeFactor = reel.surgeActive ? CONFIG.surgePullFactor : 1;
    state.line.tension += CONFIG.tensionRise * resistance * surgeFactor * scale;
    state.line.progress += CONFIG.reelBaseSpeed * (tackle.pullSpeed || tackle.reelSpeed || 1)
      * (reel.surgeActive ? 0.35 : 1) * scale;
  } else {
    state.line.tension -= CONFIG.tensionFall * scale;
    if (reel.surgeActive) {
      state.line.tension += CONFIG.surgeTension * resistance * scale;
      state.line.progress -= CONFIG.fishPullback * resistance * scale;
    }
  }
  state.line.tension = Math.max(0, Math.min(100, state.line.tension));
  state.line.progress = Math.max(0, Math.min(100, state.line.progress));
  updateRodFlex(state, dt);
  if (state.line.tension >= tackle.maxTension) {
    state.phase = PHASE.ESCAPED;
    state.result = { type: "broken", reason: "Леска не выдержала рывка рыбы." };
  } else if (state.line.progress >= 100) {
    state.phase = PHASE.CAUGHT;
    state.result = { type: "catch", fish: { ...fish } };
  }
}
