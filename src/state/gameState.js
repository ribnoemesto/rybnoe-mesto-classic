import { PHASE } from "../core/config.js";

export function createGameState() {
  return {
    phase: PHASE.READY, elapsed: 0, nextBiteAt: 7000, phaseElapsed: 0,
    float: { x: 0.43, y: 0.68, baseY: 0.68, bob: 0, twitch: 0, submerge: 0, drift: 0 },
    line: { tension: 0, progress: 0 },
    rod: { bend: 0, targetBend: 0 },
    tackle: { rodVisualId: "rod-01", rodId: "rod-01", maxTension: 28, pullSpeed: 0.72, rodStrength: 0.68 },
    fish: { name: "Карп", assetKey: "fish.carp", weight: 2.4, pricePerKg: 35, xp: 29, pullStrength: 1.1 },
    reeling: { surgeIn: 2400, surgeLeft: 0, surgeActive: false },
    result: null, lastRipple: null,
    economy: { silver: 250, gold: 0 },
    inventory: {
      rods: [{ id: "rod-01", durability: 100 }],
      baits: [{ id: "bait-worm", quantity: 20 }],
      keepnet: [], activeRodId: "rod-01", activeBaitId: "bait-worm"
    },
    world: { activeLocationId: "loc-01", unlockedLocationIds: ["loc-01"] },
    profile: {
      name: "Рыбак", iconId: "angler-01", level: 1, xp: 0,
      stats: { caught: 0, sold: 0, totalWeight: 0, largestCatch: 0, locationsVisited: 1 }
    },
    ui: { activePanel: null, notice: null }
  };
}
