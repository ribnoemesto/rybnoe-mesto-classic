export function createProfile() {
  return {
    silver: 0,
    experience: 0,
    level: 1,
    catches: 0,
    totalWeight: 0,
    bestCatch: null
  };
}

export function applyCatchReward(profile, fish) {
  const weight = Math.max(0, Number(fish?.weight) || 0);
  const pricePerKg = Math.max(0, Number(fish?.pricePerKg ?? fish?.price_per_kg) || 0);
  const explicitPrice = Number(fish?.price ?? fish?.totalPrice);
  const price = Math.max(0, Number.isFinite(explicitPrice) ? explicitPrice : weight * pricePerKg);
  const experience = Math.max(0, Math.round(Number(fish?.xp ?? fish?.experience) || weight * 12));
  const previousBest = profile.bestCatch;
  const isRecord = !previousBest || weight > Number(previousBest.weight || 0);
  const nextExperience = profile.experience + experience;
  const level = Math.floor(nextExperience / 100) + 1;

  return {
    profile: {
      ...profile,
      silver: profile.silver + Math.round(price),
      experience: nextExperience,
      level,
      catches: profile.catches + 1,
      totalWeight: Number((profile.totalWeight + weight).toFixed(2)),
      bestCatch: isRecord ? { name: fish?.name || fish?.species || "Рыба", weight } : previousBest
    },
    receipt: { price: Math.round(price), experience, isRecord }
  };
}
