import test from "node:test";
import assert from "node:assert/strict";
import { createGameState } from "../src/state/gameState.js";
import { getEffectiveFishingStats, rollFishStatus } from "../src/equipment/effectiveStats.js";
import { EQUIPMENT_CATALOG } from "../src/equipment/catalog.js";

test("active rod and hook combine by the lower weight limit", () => {
  const state = createGameState();
  let stats = getEffectiveFishingStats(state);
  assert.equal(stats.maxWeight, 2);
  state.equipment.owned.push("rod.professional", "hook.12");
  state.equipment.equipped.rod = "rod.professional";
  state.equipment.equipped.hook = "hook.12";
  stats = getEffectiveFishingStats(state);
  assert.equal(stats.maxWeight, 12);
});

test("bait, groundbait and landing net contribute their bonuses", () => {
  const state = createGameState();
  state.equipment.owned.push("groundbait.trophy", "bait.boilie", "net.pro");
  state.equipment.equipped.bait = "bait.boilie";
  state.equipment.equipped.groundbait = "groundbait.trophy";
  state.equipment.equipped.net = "net.pro";
  const stats = getEffectiveFishingStats(state);
  assert.ok(stats.biteSpeed > 0);
  assert.ok(stats.rareBonus > 0);
  assert.equal(stats.landingBonus, .28);
});

test("all catalog items define their required slot and identity", () => {
  assert.ok(EQUIPMENT_CATALOG.length >= 20);
  for (const item of EQUIPMENT_CATALOG) {
    assert.ok(item.id && item.name && item.slot);
  }
});

test("rarity roll uses all five supported statuses", () => {
  const values = [0, .002, .01, .04, .5];
  const statuses = values.map(value => rollFishStatus({ rareBonus: 0 }, () => value));
  assert.deepEqual(statuses, ["mythic", "legendary", "trophy", "record", "common"]);
});
