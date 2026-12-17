const STORAGE_KEY = "rybnoe-mesto-classic:save:v1";
const SAVE_VERSION = 1;
const finite = (value, fallback) => Number.isFinite(value) ? value : fallback;
function getStorage() { try { return globalThis.localStorage; } catch { return null; } }
export function saveGameState(state, storage = getStorage()) {
  if (!storage) return false;
  try {
    const payload = { version: SAVE_VERSION, savedAt: Date.now(), state: {
      phase: state.phase, elapsed: state.elapsed, nextBiteAt: state.nextBiteAt, phaseElapsed: state.phaseElapsed,
      player: { level: state.player?.level ?? 1, xp: state.player?.xp ?? 0, energy: state.player?.energy ?? 1000, maxEnergy: state.player?.maxEnergy ?? 1000, energyUpdatedAt: state.player?.energyUpdatedAt ?? Date.now() },
      float: { ...state.float }, line: { ...state.line }, rod: { ...state.rod },
      tackle: { ...state.tackle }, fish: { ...state.fish }, reeling: { ...state.reeling },
      result: state.result ? JSON.parse(JSON.stringify(state.result)) : null,
      lastRipple: state.lastRipple ? { ...state.lastRipple } : null
    }};
    storage.setItem(STORAGE_KEY, JSON.stringify(payload)); return true;
  } catch { return false; }
}
export function loadGameState(createGameState, storage = getStorage()) {
  const fresh = createGameState(); if (!storage) return fresh;
  try {
    const raw = storage.getItem(STORAGE_KEY); if (!raw) return fresh;
    const saved = JSON.parse(raw); if (saved?.version !== SAVE_VERSION || !saved.state) return fresh;
    const s = saved.state, allowed = new Set(["READY","WAITING","PRE_BITE","BITE","REELING","CAUGHT","ESCAPED"]);
    if (!allowed.has(s.phase)) return fresh;
    return { ...fresh, ...s, elapsed: Math.max(0, finite(s.elapsed, 0)),
      nextBiteAt: Math.max(0, finite(s.nextBiteAt, fresh.nextBiteAt)), phaseElapsed: Math.max(0, finite(s.phaseElapsed, 0)),
      player: { level: Math.max(1, Math.floor(finite(s.player?.level, 1))), xp: Math.max(0, finite(s.player?.xp, 0)), energy: Math.max(0, finite(s.player?.energy, 1000)), maxEnergy: Math.max(0, finite(s.player?.maxEnergy, 1000)), energyUpdatedAt: Math.max(0, finite(s.player?.energyUpdatedAt, Date.now())) },
      float: { ...fresh.float, ...(s.float || {}) }, line: { ...fresh.line, ...(s.line || {}) },
      rod: { ...fresh.rod, ...(s.rod || {}) }, tackle: { ...fresh.tackle, ...(s.tackle || {}) },
      fish: { ...fresh.fish, ...(s.fish || {}) }, reeling: { ...fresh.reeling, ...(s.reeling || {}) },
      result: s.result || null, lastRipple: s.lastRipple || null };
  } catch { return fresh; }
}
export function clearSavedGame(storage = getStorage()) { try { storage?.removeItem(STORAGE_KEY); } catch {} }
