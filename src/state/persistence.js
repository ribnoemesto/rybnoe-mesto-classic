import { getLocation } from "../data/locationCatalog.js";
const STORAGE_KEY = "rybnoe-mesto-classic:save:v1";
const SAVE_VERSION = 1;
const finite = (value, fallback) => Number.isFinite(value) ? value : fallback;
function getStorage() {
  try { return globalThis.localStorage; } catch { return null; }
}

export function saveGameState(state, storage = getStorage()) {
  if (!storage) return false;
  try {
    const payload = {
      version: SAVE_VERSION,
      savedAt: Date.now(),
      state: {
        phase: state.phase, elapsed: state.elapsed, nextBiteAt: state.nextBiteAt,
        phaseElapsed: state.phaseElapsed,
        float: { ...state.float }, line: { ...state.line }, rod: { ...state.rod },
        tackle: { ...state.tackle }, fish: { ...state.fish }, reeling: { ...state.reeling },
        profile: state.profile ? { ...state.profile, bestCatch: state.profile.bestCatch ? { ...state.profile.bestCatch } : null } : null,
        equipment: state.equipment ? JSON.parse(JSON.stringify(state.equipment)) : null,
        inventory: state.inventory ? JSON.parse(JSON.stringify(state.inventory)) : null,
        location: state.location ? JSON.parse(JSON.stringify(state.location)) : null,
        result: state.result ? JSON.parse(JSON.stringify(state.result)) : null,
        lastRipple: state.lastRipple ? { ...state.lastRipple } : null
      }
    };
    storage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch { return false; }
}

export function loadGameState(createGameState, storage = getStorage()) {
  const fresh = createGameState();
  if (!storage) return fresh;
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return fresh;
    const saved = JSON.parse(raw);
    if (saved?.version !== SAVE_VERSION || !saved.state) return fresh;
    const s = saved.state;
    const allowed = new Set(["READY","WAITING","PRE_BITE","BITE","REELING","CAUGHT","ESCAPED"]);
    if (!allowed.has(s.phase)) return fresh;
    return {
      ...fresh, ...s,
      elapsed: Math.max(0, finite(s.elapsed, 0)),
      nextBiteAt: Math.max(0, finite(s.nextBiteAt, fresh.nextBiteAt)),
      phaseElapsed: Math.max(0, finite(s.phaseElapsed, 0)),
      float: { ...fresh.float, ...(s.float || {}) },
      line: { ...fresh.line, ...(s.line || {}) },
      rod: { ...fresh.rod, ...(s.rod || {}) },
      tackle: { ...fresh.tackle, ...(s.tackle || {}) },
      fish: { ...fresh.fish, ...(s.fish || {}) },
      reeling: { ...fresh.reeling, ...(s.reeling || {}) },
      profile: { ...fresh.profile, ...(s.profile || {}), energy: Math.max(0, Math.min(Number(s.profile?.maxEnergy) || fresh.profile.maxEnergy, Number(s.profile?.energy ?? fresh.profile.energy))), maxEnergy: Math.max(1, Number(s.profile?.maxEnergy) || fresh.profile.maxEnergy), energyUpdatedAt: Math.max(0, Number(s.profile?.energyUpdatedAt) || Date.now()), bestCatch: s.profile?.bestCatch || fresh.profile.bestCatch },
      equipment: s.equipment ? { ...fresh.equipment, ...s.equipment, equipped: { ...fresh.equipment.equipped, ...(s.equipment.equipped || {}) }, owned: Array.isArray(s.equipment.owned) ? s.equipment.owned : fresh.equipment.owned } : fresh.equipment,
      inventory: s.inventory ? { ...fresh.inventory, ...s.inventory, baits: { ...fresh.inventory.baits, ...(s.inventory.baits || {}) }, food: { ...fresh.inventory.food, ...(s.inventory.food || {}) }, sack: Array.isArray(s.inventory.sack) ? s.inventory.sack : [], durability: { ...fresh.inventory.durability, ...(s.inventory.durability || {}) } } : fresh.inventory,
      location: s.location ? { ...fresh.location, ...s.location, unlockedIds: Array.isArray(s.location.unlockedIds) ? s.location.unlockedIds : fresh.location.unlockedIds, current: getLocation(s.location.activeId) || s.location.current || fresh.location.current } : fresh.location,
      result: s.result || null,
      lastRipple: s.lastRipple || null
    };
  } catch { return fresh; }
}

export function clearSavedGame(storage = getStorage()) {
  try { storage?.removeItem(STORAGE_KEY); } catch {}
}
