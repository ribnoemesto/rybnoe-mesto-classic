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

test("releasing lowers tension smoothly outside a fish surge", () => {
  const s = createGameState(); s.phase = "REELING";
  s.line.tension = 30; s.reeling.surgeIn = 10000;
  updateReeling(s, 100, false, () => 0.5);
  assert.ok(s.line.tension < 30);
  assert.ok(s.line.tension > 25);
});

test("releasing during a surge still reduces tension and fish pulls progress back", () => {
  const s = createGameState(); s.phase = "REELING";
  s.line.tension = 20; s.line.progress = 35;
  s.reeling.surgeIn = 0;
  updateReeling(s, 100, false, () => 0.5);
  assert.ok(s.line.tension < 20);
  assert.ok(s.line.progress < 35);
  assert.ok(s.rod.bend > 0);
});

test("a strong fish surge gives roughly a one-second reaction window", () => {
  const s = createGameState(); s.phase = "REELING";
  s.line.tension = 45;
  s.reeling.surgeIn = 0;
  let elapsed = 0;
  while (s.phase === "REELING" && elapsed < 1500) {
    updateReeling(s, 50, true, () => 0.5);
    elapsed += 50;
  }
  assert.equal(s.phase, "ESCAPED");
  assert.ok(elapsed >= 600 && elapsed <= 1200, `reaction window was ${elapsed}ms`);
});


test("reeling reaches a catch result when progress completes", () => {
  const s = createGameState(); s.phase = "REELING";
  s.line.progress = 99;
  updateReeling(s, 200, true, () => 0.5);
  assert.equal(s.phase, "CAUGHT");
  assert.equal(s.result.type, "catch");
  assert.equal(s.result.fish.name, "Карп");
});

test("rod flex eases toward line tension instead of snapping", () => {
  const s = createGameState(); s.phase = "REELING";
  s.line.tension = 36; s.reeling.surgeIn = 10000;
  updateReeling(s, 40, false, () => 0.5);
  const firstBend = s.rod.bend;
  assert.ok(firstBend > 0);
  assert.ok(firstBend < s.rod.targetBend);
  updateReeling(s, 500, false, () => 0.5);
  assert.ok(s.rod.bend > firstBend);
  assert.ok(s.rod.bend <= s.rod.targetBend);
});

test("rod flex recovers after the fish fight ends", () => {
  const s = createGameState(); s.phase = "REELING";
  s.line.tension = 48; s.reeling.surgeIn = 10000;
  updateReeling(s, 500, false, () => 0.5);
  const loadedBend = s.rod.bend;
  assert.ok(loadedBend > 0);
  s.phase = "CAUGHT";
  updateReeling(s, 300, false, () => 0.5);
  assert.ok(s.rod.bend < loadedBend);
  updateReeling(s, 900, false, () => 0.5);
  assert.ok(s.rod.bend < 0.03);
});
