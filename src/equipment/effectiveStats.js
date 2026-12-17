import { getCatalogItem } from "./catalog.js";

const numberOr = (value, fallback = 0) => Number.isFinite(Number(value)) ? Number(value) : fallback;

export function getEffectiveFishingStats(state) {
  const equipment = state.equipment || {};
  const equipped = equipment.equipped || {};
  const mainSlot = ["rod", "spinning", "trolling"].includes(equipped.activeMain) ? equipped.activeMain : null;
  const mainItem = mainSlot ? getCatalogItem(equipped[mainSlot]) : null;
  const hook = getCatalogItem(equipped.hook);
  const bait = getCatalogItem(equipped.bait);
  const groundbait = getCatalogItem(equipped.groundbait);
  const net = getCatalogItem(equipped.net);
  const durability = mainItem ? Math.max(0, Math.min(100, numberOr(state.inventory?.durability?.[mainItem.id], 100))) : 0;
  const rodTier = Math.max(1, numberOr(mainItem?.tier, 1));
  const maxTension = Math.max(1, numberOr(state.tackle?.maxTension, 72) + (rodTier - 1) * 8.5);
  const rodStiffness = Math.min(.9, .35 + (rodTier - 1) * .055);
  const maxWeight = mainItem
    ? Math.min(numberOr(mainItem.maxWeight, Infinity), hook ? numberOr(hook.maxWeight, Infinity) : Infinity)
    : 0;
  const biteSpeed = Math.max(0, numberOr(mainItem?.biteSpeed) + numberOr(bait?.biteBonus) + numberOr(groundbait?.biteBonus));
  const rareBonus = Math.max(0, Math.min(.8, numberOr(mainItem?.rareBonus) + numberOr(bait?.rareBonus) + numberOr(groundbait?.rareBonus)));
  const weightBonus = Math.max(0, Math.min(.5, numberOr(bait?.weightBonus) + numberOr(groundbait?.weightBonus)));
  return {
    hasMainTackle: Boolean(mainItem) && durability > 0, activeMain: mainSlot, mainItem, hook, bait, groundbait, net, durability, maxTension, rodStiffness,
    maxWeight: Number.isFinite(maxWeight) ? maxWeight : 0,
    castDistance: Math.max(.5, numberOr(mainItem?.castDistance, 1)),
    biteSpeed, rareBonus, weightBonus,
    landingBonus: Math.max(0, Math.min(.75, numberOr(net?.landingBonus)))
  };
}

export function rollFishStatus(stats, random = Math.random) {
  const rare = Math.max(0, Math.min(.8, stats?.rareBonus || 0));
  const roll = random();
  const mythic = .001 + rare * .012;
  const legendary = .004 + rare * .035;
  const trophy = .015 + rare * .09;
  const record = .06 + rare * .18;
  if (roll < mythic) return "mythic";
  if (roll < mythic + legendary) return "legendary";
  if (roll < mythic + legendary + trophy) return "trophy";
  if (roll < mythic + legendary + trophy + record) return "record";
  return "common";
}
