import test from "node:test";
import assert from "node:assert/strict";
import { createProfile, applyCatchReward } from "../src/state/profile.js";

test("profile starts with empty progress", () => {
  const profile = createProfile();
  assert.equal(profile.silver, 0);
  assert.equal(profile.experience, 0);
  assert.equal(profile.level, 1);
  assert.equal(profile.energy, 1000);
  assert.equal(profile.maxEnergy, 1000);
  assert.ok(profile.energyUpdatedAt > 0);
  assert.equal(profile.catches, 0);
});

test("selling a catch adds silver, experience and updates the record", () => {
  const { profile, receipt } = applyCatchReward(createProfile(), {
    name: "Карп", weight: 2.5, pricePerKg: 40, xp: 30
  });
  assert.equal(profile.silver, 100);
  assert.equal(profile.experience, 30);
  assert.equal(profile.catches, 1);
  assert.equal(profile.totalWeight, 2.5);
  assert.deepEqual(profile.bestCatch, { name: "Карп", weight: 2.5 });
  assert.equal(receipt.price, 100);
  assert.equal(receipt.experience, 30);
  assert.equal(receipt.isRecord, true);
});

test("a smaller fish does not replace the trophy record", () => {
  const initial = { ...createProfile(), bestCatch: { name: "Щука", weight: 4 } };
  const { profile, receipt } = applyCatchReward(initial, { name: "Окунь", weight: 1, pricePerKg: 20 });
  assert.deepEqual(profile.bestCatch, initial.bestCatch);
  assert.equal(receipt.isRecord, false);
  assert.equal(profile.silver, 20);
  assert.equal(profile.experience, 12);
});

test("experience advances the player level at each 100 XP", () => {
  const initial = { ...createProfile(), experience: 95 };
  const { profile } = applyCatchReward(initial, { weight: 1, xp: 10 });
  assert.equal(profile.level, 2);
});
