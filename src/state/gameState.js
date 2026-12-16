import { PHASE } from "../core/config.js";

export function createGameState() {
  return {
    phase: PHASE.WAITING,
    elapsed: 0,
    nextBiteAt: 7000,
    phaseElapsed: 0,
    // Координаты нормализованы относительно холста. Заброс — в глубину и левее удилища.
    float: { x: 0.43, y: 0.68, baseY: 0.68, bob: 0, twitch: 0, submerge: 0, drift: 0 },
    line: { tension: 0, progress: 0 },
    rod: { bend: 0 },
    tackle: { maxTension: 72, reelSpeed: 1, rodStrength: 1 },
    fish: { name: "Карп", weight: 2.4, pullStrength: 1.1 },
    reeling: { surgeIn: 2400, surgeLeft: 0, surgeActive: false },
    result: null,
    lastRipple: null
  };
}
