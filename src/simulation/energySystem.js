import { CONFIG } from "../core/config.js";

export function normalizeEnergy(player = {}) {
  const maxEnergy = Math.max(0, Math.floor(Number(player.maxEnergy) || CONFIG.energyMaxInitial));
  const energy = Math.min(maxEnergy, Math.max(0, Number.isFinite(Number(player.energy)) ? Number(player.energy) : maxEnergy));
  return { ...player, energy, maxEnergy, energyUpdatedAt: Math.max(0, Number(player.energyUpdatedAt) || Date.now()) };
}

export function restoreEnergy(player, now = Date.now()) {
  const normalized = normalizeEnergy(player);
  const last = Math.min(now, normalized.energyUpdatedAt || now);
  const elapsed = Math.max(0, now - last);
  const intervals = Math.floor(elapsed / CONFIG.energyRestoreIntervalMs);
  const energy = Math.min(normalized.maxEnergy, normalized.energy + intervals * CONFIG.energyRestoreAmount);
  const energyUpdatedAt = intervals > 0 ? last + intervals * CONFIG.energyRestoreIntervalMs : last;
  return { ...normalized, energy, energyUpdatedAt };
}

export function spendEnergy(player, amount = CONFIG.energyCastCost) {
  const current = restoreEnergy(player);
  const cost = Math.max(0, Number(amount) || 0);
  if (current.energy < cost) return { ...current, success: false, message: "Недостаточно энергии" };
  return { ...current, energy: current.energy - cost, success: true, message: "" };
}

export function refillEnergy(player, amount) {
  const current = restoreEnergy(player);
  return { ...current, energy: Math.min(current.maxEnergy, current.energy + Math.max(0, Number(amount) || 0)), energyUpdatedAt: Date.now() };
}

export function energyForLevelUp(player, levelsGained = 1) {
  const levels = Math.max(0, Math.floor(Number(levelsGained) || 0));
  const maxEnergy = Math.max(0, Number(player.maxEnergy) || CONFIG.energyMaxInitial) + levels * CONFIG.energyPerLevel;
  return { ...player, maxEnergy, energy: maxEnergy, energyUpdatedAt: Date.now() };
}
