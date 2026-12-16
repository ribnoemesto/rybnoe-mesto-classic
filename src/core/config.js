export const PHASE = Object.freeze({
  WAITING: "WAITING", PRE_BITE: "PRE_BITE", BITE: "BITE",
  REELING: "REELING", CAUGHT: "CAUGHT", ESCAPED: "ESCAPED"
});

export const CONFIG = Object.freeze({
  biteMinMs: 5000, biteMaxMs: 11000, preBiteMs: 1300, biteWindowMs: 1800,
  idleBobAmplitude: 2.2, idleBobSpeed: 1.4, falseTwitchChance: 0.0018,
  reelBaseSpeed: 0.105,
  // Натяжение за кадр: спокойная тяга и более сильный, но контролируемый рывок.
  tensionRise: 0.18, tensionFall: 0.48,
  surgeMinMs: 1800, surgeMaxMs: 3300, surgeDurationMs: 720,
  surgeTension: 0.12, surgePullFactor: 2.7,
  fishPullback: 0.035, breakAt: 100
});
