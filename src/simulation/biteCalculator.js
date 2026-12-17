import { CONFIG } from "../core/config.js";
import { getEffectiveFishingStats, rollFishStatus } from "../equipment/effectiveStats.js";
export function updateFloatIdle(float, dt, now, random = Math.random) {
  const t = now / 1000;
  float.bob = Math.sin(t * CONFIG.idleBobSpeed) * CONFIG.idleBobAmplitude;
  float.drift = Math.sin(t * 0.31) * 1.4;
  float.twitch = Math.max(0, float.twitch - dt * 0.004);
  float.submerge = Math.max(0, float.submerge - dt * 0.001);
  if (random() < CONFIG.falseTwitchChance * dt) {
    float.twitch = 1;
    float.submerge = 0.12;
  }
}
export function startPreBite(state) {
  state.phase = "PRE_BITE"; state.phaseElapsed = 0;
  state.float.twitch = 1; state.float.submerge = 0.18;
  state.lastRipple = { x: state.float.x, y: state.float.y, strength: 0.35, age: 0 };
}
export function activateBite(state) {
  state.phase = "BITE"; state.phaseElapsed = 0;
  state.float.twitch = 1; state.float.submerge = 1;
  state.lastRipple = { x: state.float.x, y: state.float.y, strength: 1, age: 0 };
}
export function resolveHook(state) {
  if (state.phase === "PRE_BITE" || state.phase === "WAITING") {
    state.phase = "ESCAPED"; state.result = { type: "miss", reason: "Рано подсёк — рыба ещё не взяла наживку." };
    return state.result;
  }
  if (state.phase === "BITE") {
    state.phase = "REELING"; state.phaseElapsed = 0; state.float.submerge = 1;
    const stats = getEffectiveFishingStats(state);
    const baseWeight = Number(state.fish.baseWeight ?? state.fish.weight) || 0;
    state.fish.baseWeight = baseWeight;
    state.fish.weight = Number((baseWeight * (1 + stats.weightBonus)).toFixed(2));
    state.fish.status = rollFishStatus(stats);
    return { type: "hooked" };
  }
  return null;
}
export function expireBite(state) {
  state.phase = "ESCAPED"; state.result = { type: "miss", reason: "Рыба сорвалась — окно подсечки закончилось." };
  return state.result;
}