export const PHASE = Object.freeze({
  READY: "READY", WAITING: "WAITING", PRE_BITE: "PRE_BITE", BITE: "BITE",
  REELING: "REELING", CAUGHT: "CAUGHT", ESCAPED: "ESCAPED"
});

export const CONFIG = Object.freeze({
  biteMinMs: 5000, biteMaxMs: 11000, preBiteMs: 1300, biteWindowMs: 1800,\n  energyMaxInitial: 1000, energyPerLevel: 100, energyCastCost: 25, energyRestoreAmount: 10, energyRestoreIntervalMs: 60000,
  idleBobAmplitude: 2.2, idleBobSpeed: 1.4, falseTwitchChance: 0.0018,
  reelBaseSpeed: 0.105, tensionRise: 0.18, tensionFall: 0.48,
  surgeMinMs: 1800, surgeMaxMs: 3300, surgeDurationMs: 720,
  surgeTension: 0.12, surgePullFactor: 2.7,
  fishPullback: 0.035, breakAt: 100
});
