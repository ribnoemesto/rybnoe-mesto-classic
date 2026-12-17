import test from "node:test";
import assert from "node:assert/strict";
import { awardExperience, calculateFishXp, xpRequiredForLevel } from "../src/simulation/xpSystem.js";
test("level XP requirement grows smoothly", () => { assert.equal(xpRequiredForLevel(1), 750); assert.ok(xpRequiredForLevel(10) > xpRequiredForLevel(9)); });
test("XP carries over and can grant multiple levels", () => { const result = awardExperience({ level: 1, xp: 700 }, 900); assert.equal(result.level, 2); assert.equal(result.xp, 150); assert.equal(result.levelsGained, 1); });
test("fish XP scales with weight and fish status", () => { assert.equal(calculateFishXp({ xp: 10, weight: 2, status: "common" }), 20); assert.equal(calculateFishXp({ xp: 10, weight: 2, status: "trophy" }), 40); });