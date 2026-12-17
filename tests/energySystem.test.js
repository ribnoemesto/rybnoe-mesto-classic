import test from "node:test";
import assert from "node:assert/strict";
import { restoreEnergy, spendEnergy, refillEnergy, energyForLevelUp } from "../src/simulation/energySystem.js";

test("energy restores from elapsed timestamp and caps at max", () => {
  const result = restoreEnergy({ energy: 10, maxEnergy: 100, energyUpdatedAt: 1000 }, 1000 + 3 * 60000);
  assert.equal(result.energy, 40);
});
test("spending refuses when energy is insufficient", () => {
  const result = spendEnergy({ energy: 2, maxEnergy: 100, energyUpdatedAt: Date.now() }, 5);
  assert.equal(result.success, false);
  assert.equal(result.message, "Недостаточно энергии");
});
test("refill is capped and level-up raises max and restores", () => {
  assert.equal(refillEnergy({ energy: 90, maxEnergy: 100, energyUpdatedAt: Date.now() }, 50).energy, 100);
  const leveled = energyForLevelUp({ energy: 20, maxEnergy: 100 }, 2);
  assert.equal(leveled.maxEnergy, 300);
  assert.equal(leveled.energy, 300);
});
