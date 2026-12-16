import test from "node:test";
import assert from "node:assert/strict";
import { createGameState } from "../src/state/gameState.js";
import { updateReeling } from "../src/simulation/reelingPhysics.js";

test("pulling increases tension and progress", () => {
  const s = createGameState(); s.phase = "REELING";
  updateReeling(s, 100, true, () => 0.5);
  assert.ok(s.line.tension > 0); assert.ok(s.line.progress > 0);
});

test("strong surge can break weak line with clear reason", () => {
  const s = createGameState(); s.phase = "REELING";
  s.tackle.maxTension = 1; s.reeling.surgeIn = 0;
  updateReeling(s, 100, true, () => 0.5);
  assert.equal(s.phase, "ESCAPED");
  assert.match(s.result.reason, /Леска не выдержала/);
});

test("releasing lowers tension outside a fish surge", () => {
  const s = createGameState(); s.phase = "REELING";
  s.line.tension = 30; s.reeling.surgeIn = 10000;
  updateReeling(s, 100, false, () => 0.5);
  assert.ok(s.line.tension < 30);
});

test("fish surge adds tension and pulls progress back when released", () => {
  const s = createGameState(); s.phase = "REELING";
  s.line.tension = 20; s.line.progress = 35;
  s.reeling.surgeIn = 0; s.reeling.surgeLeft = 700;
  updateReeling(s, 100, false, () => 0.5);
  assert.ok(s.line.tension > 20);
  assert.ok(s.line.progress < 35);
  assert.ok(s.rod.bend > 0);
});
