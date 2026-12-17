import { CONFIG, PHASE } from "../core/config.js";
import { getEffectiveFishingStats } from "../equipment/effectiveStats.js";

export function updateReeling(state, dt, pulling, random = Math.random) {
  if (state.phase !== PHASE.REELING) return;
  const fish = state.fish, tackle = state.tackle, reel = state.reeling;
  const stats = getEffectiveFishingStats(state);
  const overloadRatio = stats.maxWeight > 0 ? Math.max(0, (fish.weight - stats.maxWeight) / stats.maxWeight) : 1;
  const overloaded = !stats.hasMainTackle || fish.weight > stats.maxWeight;
  const overloadFactor = overloaded ? 1 + Math.min(4, overloadRatio) * .85 : 1;
  const landingFactor = 1 - stats.landingBonus * .55;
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

  const waterCurrent = Math.max(0, Math.min(2.5, Number(state.location?.current?.current) || 0));
  const resistance = Math.max(0.5, fish.pullStrength || 1) * (1 + waterCurrent * .12);
  if (pulling) {
    const surgeFactor = reel.surgeActive ? CONFIG.surgePullFactor : 1;
    state.line.tension += CONFIG.tensionRise * resistance * surgeFactor * overloadFactor * landingFactor * scale;
    state.line.progress += CONFIG.reelBaseSpeed * tackle.reelSpeed
      * (reel.surgeActive ? 0.35 : 1) * (1 + stats.landingBonus * .45) * scale;
  } else {
    // Отпускание всегда снижает натяжение; рывок лишь немного замедляет спад.
    state.line.tension -= CONFIG.tensionFall * scale;
    if (reel.surgeActive) {
      state.line.tension += CONFIG.surgeTension * resistance * overloadFactor * landingFactor * scale;
      state.line.progress -= CONFIG.fishPullback * resistance * scale;
    }
  }

  state.line.tension = Math.max(0, Math.min(100, state.line.tension));
  state.line.progress = Math.max(0, Math.min(100, state.line.progress));
  state.rod.bend = Math.min(1, state.line.tension / Math.max(1, tackle.maxTension));

  const effectiveBreakAt = overloaded ? tackle.maxTension / Math.max(1, overloadFactor) : tackle.maxTension;
  if (state.line.tension >= effectiveBreakAt) {
    state.phase = PHASE.ESCAPED;
    state.result = { type: "broken", reason: overloaded ? "Обрыв! Леска не выдержала вес слишком тяжёлой рыбы." : "Леска не выдержала рывка рыбы.", overloaded };
  } else if (state.line.progress >= 100) {
    state.phase = PHASE.CAUGHT;
    state.result = { type: "catch", fish: { ...fish, status: fish.status || "common" } };
  }
}
