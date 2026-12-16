const STORAGE_KEY = "rybnoe-mesto-classic:save:v2";
const LEGACY_STORAGE_KEY = "rybnoe-mesto-classic:save:v1";
const SAVE_VERSION = 2;
const finite = (value, fallback) => Number.isFinite(value) ? value : fallback;
function getStorage() {
  try { return globalThis.localStorage; } catch { return null; }
}

export function saveGameState(state, storage = getStorage()) {
  if (!storage) return false;
  try {
    const snapshot = JSON.parse(JSON.stringify(state));
    snapshot.ui = { activePanel: null, notice: null };
    storage.setItem(STORAGE_KEY, JSON.stringify({ version: SAVE_VERSION, savedAt: Date.now(), state: snapshot }));
    return true;
  } catch { return false; }
}

export function loadGameState(createGameState, storage = getStorage()) {
  const fresh = createGameState();
  if (!storage) return fresh;
  try {
    const raw = storage.getItem(STORAGE_KEY) || storage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return fresh;
    const saved = JSON.parse(raw);
    if (![1, SAVE_VERSION].includes(saved?.version) || !saved.state) return fresh;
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
      economy: { ...fresh.economy, ...(s.economy || {}) },
      inventory: { ...fresh.inventory, ...(s.inventory || {}) },
      world: { ...fresh.world, ...(s.world || {}) },
      profile: { ...fresh.profile, ...(s.profile || {}), stats: { ...fresh.profile.stats, ...(s.profile?.stats || {}) } },
      ui: { activePanel: null, notice: null },
      result: s.result || null,
      lastRipple: s.lastRipple || null
    };
  } catch { return fresh; }
}

export function clearSavedGame(storage = getStorage()) {
  try { storage?.removeItem(STORAGE_KEY); storage?.removeItem(LEGACY_STORAGE_KEY); } catch {}
}
