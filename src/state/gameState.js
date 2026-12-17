import { PHASE } from "../core/config.js";
import { createProfile } from "./profile.js";
import { createEquipment } from "../equipment/catalog.js";
import { getLocation } from "../data/locationCatalog.js";

export function createGameState() {
  return { phase: PHASE.READY, elapsed: 0, nextBiteAt: 7000, phaseElapsed: 0,
    float: { x: 0.43, y: 0.68, baseY: 0.68, bob: 0, twitch: 0, submerge: 0, drift: 0 },
    line: { tension: 0, progress: 0 }, rod: { bend: 0 },
    tackle: { maxTension: 72, reelSpeed: 1, rodStrength: 1 },
    fish: { name: "Карп", assetKey: "fish.carp", weight: 2.4, pricePerKg: 35, xp: 29, pullStrength: 1.1 },
    reeling: { surgeIn: 2400, surgeLeft: 0, surgeActive: false },
    profile: createProfile(), equipment: createEquipment(),
    inventory: { baits: { "bait.worm": 10 }, food: {}, sack: [], durability: {} },
    location: { activeId: "quiet-pond", unlockedIds: ["quiet-pond"], current: getLocation("quiet-pond") },
    result: null, lastRipple: null };
}
