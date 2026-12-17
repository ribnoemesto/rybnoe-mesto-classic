export const PROGRESSION_CONFIG = Object.freeze({
  baseXpToNextLevel: 100, xpStepPerLevel: 50, energyPerLevel: 100,
  startingMaxEnergy: 1000, castEnergyCost: 25, energyRegenAmount: 5,
  energyRegenIntervalMs: 60000,
  statusXpMultiplier: Object.freeze({ common: 1, record: 1.25, trophy: 1.5, legendary: 2, mythic: 3 })
});
export function xpRequiredForLevel(level) {
  return PROGRESSION_CONFIG.baseXpToNextLevel + Math.max(0, level - 1) * PROGRESSION_CONFIG.xpStepPerLevel;
}
export function xpRequiredTotalForLevel(level) {
  const n = Math.max(0, Math.floor(Number(level) || 1) - 1);
  return n * PROGRESSION_CONFIG.baseXpToNextLevel + PROGRESSION_CONFIG.xpStepPerLevel * n * (n - 1) / 2;
}
export function levelForExperience(experience) {
  let level = 1, total = Math.max(0, Number(experience) || 0);
  while (level < 999 && total >= xpRequiredTotalForLevel(level + 1)) level++;
  return level;
}
export function createProfile() {
  return { silver: 0, experience: 0, level: 1, energy: 1000, maxEnergy: 1000,
    energyUpdatedAt: Date.now(), catches: 0, totalWeight: 0, bestCatch: null };
}
export function updateEnergy(profile, now = Date.now()) {
  const updatedAt = Number(profile.energyUpdatedAt) || now;
  const intervals = Math.floor(Math.max(0, now - updatedAt) / PROGRESSION_CONFIG.energyRegenIntervalMs);
  if (!intervals) return profile;
  return { ...profile, energy: Math.min(profile.maxEnergy, profile.energy + intervals * PROGRESSION_CONFIG.energyRegenAmount),
    energyUpdatedAt: updatedAt + intervals * PROGRESSION_CONFIG.energyRegenIntervalMs };
}
export function spendEnergy(profile, amount = PROGRESSION_CONFIG.castEnergyCost, now = Date.now()) {
  const current = updateEnergy(profile, now), cost = Math.max(0, Number(amount) || 0);
  if (current.energy < cost) return { profile: current, success: false };
  return { profile: { ...current, energy: current.energy - cost, energyUpdatedAt: now }, success: true };
}
export function restoreEnergy(profile, amount, now = Date.now()) {
  const current = updateEnergy(profile, now);
  return { ...current, energy: Math.min(current.maxEnergy, current.energy + Math.max(0, Number(amount) || 0)), energyUpdatedAt: now };
}
export function applyCatchReward(profile, fish) {
  const weight = Math.max(0, Number(fish?.weight) || 0);
  const pricePerKg = Math.max(0, Number(fish?.pricePerKg ?? fish?.price_per_kg) || 0);
  const explicitPrice = Number(fish?.price ?? fish?.totalPrice);
  const price = Math.max(0, Number.isFinite(explicitPrice) ? explicitPrice : weight * pricePerKg);
  const status = String(fish?.status || "common").toLowerCase();
  const multiplier = PROGRESSION_CONFIG.statusXpMultiplier[status] || 1;
  const baseXp = Math.max(0, Math.round(Number(fish?.xp ?? fish?.experience) || weight * 12));
  const experience = Math.round(baseXp * multiplier);
  const previousBest = profile.bestCatch, isRecord = !previousBest || weight > Number(previousBest.weight || 0);
  const nextExperience = profile.experience + experience;
  const level = levelForExperience(nextExperience);
  const maxEnergy = 1000 + (level - 1) * PROGRESSION_CONFIG.energyPerLevel;
  const leveledUp = level > (Number(profile.level) || 1), updated = updateEnergy(profile);
  return { profile: { ...updated, silver: updated.silver + Math.round(price), experience: nextExperience, level, maxEnergy,
    energy: leveledUp ? maxEnergy : Math.min(maxEnergy, updated.energy), energyUpdatedAt: Date.now(),
    catches: updated.catches + 1, totalWeight: Number((updated.totalWeight + weight).toFixed(2)),
    bestCatch: isRecord ? { name: fish?.name || fish?.species || "Рыба", weight } : previousBest },
    receipt: { price: Math.round(price), experience, isRecord, status, multiplier, leveledUp, level } };
}
