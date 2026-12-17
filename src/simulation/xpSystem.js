const STATUS_XP_MULTIPLIERS = Object.freeze({
  common: 1,
  record: 1.5,
  trophy: 2,
  legendary: 3,
  mythic: 4
});

export function xpRequiredForLevel(level) {
  const safeLevel = Math.max(1, Math.floor(Number(level) || 1));
  return Math.round(500 + safeLevel * 250);
}

export function calculateFishXp(fish = {}) {
  const baseXp = Math.max(0, Number(fish.xp) || 0);
  const weight = Math.max(0.5, Number(fish.weight) || 0.5);
  const status = String(fish.status || fish.rank || "common").toLowerCase();
  const multiplier = STATUS_XP_MULTIPLIERS[status] || STATUS_XP_MULTIPLIERS.common;
  return Math.max(1, Math.round(baseXp * weight * multiplier));
}

export function awardExperience(progress, amount) {
  let level = Math.max(1, Math.floor(Number(progress.level) || 1));
  let xp = Math.max(0, Number(progress.xp) || 0) + Math.max(0, Math.floor(Number(amount) || 0));
  let levelsGained = 0;
  let threshold = xpRequiredForLevel(level);

  while (xp >= threshold) {
    xp -= threshold;
    level += 1;
    levelsGained += 1;
    threshold = xpRequiredForLevel(level);
  }

  return { level, xp, levelsGained, xpRequired: threshold };
}
