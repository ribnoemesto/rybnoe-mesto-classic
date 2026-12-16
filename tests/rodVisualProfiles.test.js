import test from "node:test";
import assert from "node:assert/strict";
import { ROD_VISUAL_PROFILES } from "../src/render/tackleRenderer.js";

test("ten individual rod profiles are registered with unique ids", () => {
  assert.equal(ROD_VISUAL_PROFILES.length, 10);
  assert.equal(new Set(ROD_VISUAL_PROFILES.map(profile => profile.id)).size, 10);
});

test("each rod profile has valid geometry and guide count", () => {
  for (const profile of ROD_VISUAL_PROFILES) {
    assert.ok(profile.tipX > 0.5 && profile.tipX < 0.9);
    assert.ok(profile.tipY > 0 && profile.tipY < 0.5);
    assert.ok(profile.bendX > 0 && profile.bendY > 0);
    assert.ok(profile.guides >= 6 && profile.guides <= 11);
    assert.ok(profile.width > 0 && profile.width <= 1.2);
    assert.ok(profile.tipScale > 0 && profile.tipScale < 0.3);
    assert.ok(profile.bendPower >= 0.8 && profile.bendPower <= 1.4);
  }
});

test("rod profiles have distinct resting geometry", () => {
  const restingTips = new Set(ROD_VISUAL_PROFILES.map(profile => profile.tipX));
  assert.equal(restingTips.size, 10);
});

test("all ten rods have distinct flex actions", () => {
  const actions = new Set(ROD_VISUAL_PROFILES.map(profile => profile.bendPower));
  assert.equal(actions.size, 10);
});
