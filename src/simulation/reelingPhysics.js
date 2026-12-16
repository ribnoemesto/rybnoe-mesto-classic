import { CONFIG, PHASE } from "../core/config.js";

export function updateReeling(state, dt, pulling, random = Math.random) {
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

  // Rod flex follows line tension with a damped response instead of snapping instantly.
  const tensionRatio = Math.max(0, Math.min(1, state.line.tension / Math.max(1, tackle.maxTension)));
  // The blank starts flexing early under load, reacts faster to a fish surge,
  // and recovers more slowly when tension is released.
  state.rod.targetBend = Math.pow(tensionRatio, 0.92);
  const responseTime = state.rod.targetBend > state.rod.bend ? 125 : 245;
  const bendResponse = 1 - Math.exp(-Math.max(0, dt) / responseTime);
  state.rod.bend += (state.rod.targetBend - state.rod.bend) * bendResponse;
  state.rod.bend = Math.max(0, Math.min(1, state.rod.bend));

  if (state.line.tension >= tackle.maxTension) {
    state.phase = PHASE.ESCAPED;
    state.result = { type: "broken", reason: "Леска не выдержала рывка рыбы." };
  } else if (state.line.progress >= 100) {
    state.phase = PHASE.CAUGHT;
    state.result = { type: "catch", fish: { ...fish } };
  }
}
