import { CONFIG, PHASE } from "../core/config.js";
import { FISH_STATUS } from "../data/fishStatusConfig.js";
import { getEffectiveFishingStats } from "../state/effectiveFishingStats.js";

export function updateReeling(state, dt, pulling, random = Math.random) {
  if (![PHASE.WAITING, PHASE.PRE_BITE, PHASE.BITE, PHASE.REELING].includes(state.phase)) return;
  const waitingWithoutFish = state.phase === PHASE.WAITING || state.phase === PHASE.PRE_BITE || state.phase === PHASE.BITE;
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

  const stats = getEffectiveFishingStats(state.player);
  const fishWeight = Number(fish.weight) || 0;
  const overloaded = fishWeight > stats.maxWeight;
  const overloadRatio = overloaded ? Math.min(4, fishWeight / Math.max(0.1, stats.maxWeight)) : 1;
  state.tackle.reelSpeed = 1 + stats.landingBonus;
  state.line.overloaded = overloaded;
  const resistance = Math.max(0.5, fish.pullStrength || 1) * (overloaded ? 1 + (overloadRatio - 1) * 0.8 : 1);
  if (waitingWithoutFish) {
    if (pulling) state.line.progress += CONFIG.reelBaseSpeed * tackle.reelSpeed * scale;
    else state.line.progress -= 0.045 * scale;
    state.line.progress = Math.max(0, Math.min(100, state.line.progress));
    state.float.x = 0.43 - state.line.progress * 0.0018;
    state.rod.bend = 0;
    return;
  }
  if (pulling) {
    const surgeFactor = reel.surgeActive ? CONFIG.surgePullFactor : 1;
    state.line.tension += CONFIG.tensionRise * resistance * surgeFactor * scale;
    if (overloaded) state.line.tension += CONFIG.tensionRise * (overloadRatio - 1) * 1.4 * scale;
    state.line.progress += CONFIG.reelBaseSpeed * tackle.reelSpeed
      * (reel.surgeActive ? 0.35 : 1) * scale;
  } else {
    state.line.tension -= CONFIG.tensionFall * (1 + stats.landingBonus) * scale;
    state.line.progress -= (reel.surgeActive ? CONFIG.fishPullback * resistance : 0.045) * scale;
    if (reel.surgeActive) {
      state.line.tension += CONFIG.surgeTension * resistance * scale;
      state.line.progress -= CONFIG.fishPullback * resistance * scale;
    }
  }

  const maxTension = Math.max(1, Number(tackle.maxTension) || 100);
  state.line.tension = Math.max(0, Math.min(maxTension, state.line.tension));
  state.line.progress = Math.max(0, Math.min(100, state.line.progress));
  state.rod.bend = Math.min(1, state.line.tension / maxTension);

  if (state.line.tension >= maxTension) {
    state.phase = PHASE.ESCAPED;
    state.result = { type: "broken", reason: "Леска не выдержала нагрузку — рыба сорвалась." };
  } else if (state.line.progress >= 100) {
    state.phase = PHASE.CAUGHT;
    const bonus = Math.min(.55, stats.rareBonus);
    const roll = Math.random();
    const status = fish.status || (roll < .002 + bonus * .12 ? "mythic" : roll < .02 + bonus * .22 ? "legendary" : roll < .10 + bonus * .28 ? "trophy" : roll < .30 + bonus * .35 ? "record" : "common");
    const rarity = FISH_STATUS[status] || FISH_STATUS.common;
    const weight = Number(fish.weight) || 0, pricePerKg = Number(fish.pricePerKg) || 35;
    const basePrice = Math.round(weight * pricePerKg), baseXp = Math.max(1, Math.round(Number(fish.xp) || weight * 12));
    const caughtFish = { ...fish, id: "fish-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8), weight, pricePerKg, basePrice, status, statusLabel: rarity.label, price: Math.round(basePrice * rarity.price), xp: Math.round(baseXp * rarity.xp), icon: fish.icon || "🐟" };
    state.player.xp = (state.player.xp || 0) + caughtFish.xp;
    state.result = { type: "catch", fish: caughtFish };
  }
}
