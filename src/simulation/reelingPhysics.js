import { CONFIG, PHASE } from "../core/config.js";

/**
 * Convert line load into a smooth blank deflection.
 * A rod begins to flex before the line reaches its limit; stronger rods
 * flex less under the same load. The damped spring keeps the tip from snapping.
 */
export function updateRodFlex(state, dt) {
  const rod = state.rod || (state.rod = { bend: 0, targetBend: 0 });
  const line = state.line || { tension: 0 };
  const tackle = state.tackle || { maxTension: 100, rodStrength: 1 };

  const lineLimit = Math.max(1, tackle.maxTension || 100);
  const strength = Math.max(0.65, Math.min(1.8, tackle.rodStrength || 1));
  const load = Math.max(0, Math.min(1.25, (line.tension || 0) / lineLimit));

  // The blank starts loading gently, then gains curvature progressively.
  const normalizedLoad = Math.min(1, load / strength);
  rod.targetBend = state.phase === PHASE.REELING\n    ? Math.max(0, Math.min(1, Math.pow(normalizedLoad, 1.22)))\n    : 0;

  // A damped spring gives a quick response to a fish run and a softer recovery.
  const current = Math.max(0, Math.min(1, rod.bend || 0));
  const rising = rod.targetBend > current;
  const responseMs = rising ? 105 : 285;
  const alpha = 1 - Math.exp(-Math.max(0, dt) / responseMs);
  rod.bend = current + (rod.targetBend - current) * alpha;

  // Never leave a stale bend after a catch, escape, or return to waiting.
  if (Math.abs(rod.targetBend - rod.bend) < 0.001) rod.bend = rod.targetBend;
}

export function updateReeling(state, dt, pulling, random = Math.random) {
  // Flex is updated on every simulation tick, including the transition out of
  // REELING, so the rod can visibly unload after a catch or line break.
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
  } else {
    reel.surgeActive = false;
  }

  const resistance = Math.max(0.5, fish.pullStrength || 1);
  if (pulling) {
    const surgeFactor = reel.surgeActive ? CONFIG.surgePullFactor : 1;
    state.line.tension += CONFIG.tensionRise * resistance * surgeFactor * scale;
    state.line.progress += CONFIG.reelBaseSpeed * tackle.reelSpeed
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

  // Recalculate immediately after load changes so the visual bend follows
  // the same frame as the tension gauge.
  updateRodFlex(state, dt);

  if (state.line.tension >= tackle.maxTension) {
    state.phase = PHASE.ESCAPED;
    state.result = { type: "broken", reason: "Леска не выдержала рывка рыбы." };
  } else if (state.line.progress >= 100) {
    state.phase = PHASE.CAUGHT;
    state.result = { type: "catch", fish: { ...fish } };
  }
}
