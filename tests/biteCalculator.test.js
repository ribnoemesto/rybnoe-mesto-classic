import test from "node:test";
import assert from "node:assert/strict";
import { createGameState } from "../src/state/gameState.js";
import { startPreBite, activateBite, resolveHook, expireBite } from "../src/simulation/biteCalculator.js";

test("early hook has a clear miss reason", () => {
  const s=createGameState(); startPreBite(s);
  const result=resolveHook(s);
  assert.equal(s.phase,"ESCAPED");
  assert.match(result.reason,/Рано подсёк/);
});
test("hook during active bite starts reeling", () => {
  const s=createGameState(); activateBite(s);
  assert.equal(resolveHook(s).type,"hooked");
  assert.equal(s.phase,"REELING");
});
test("expired bite reports escaped fish", () => {
  const s=createGameState(); expireBite(s);
  assert.match(s.result.reason,/окно подсечки/);
});

test("new game waits for an explicit cast before bite simulation", async () => {
  const { updateFishingState, scheduleNextBite } = await import("../src/simulation/fishingStateMachine.js");
  const s=createGameState();
  assert.equal(s.phase,"READY");
  updateFishingState(s,20000,()=>0.5);
  assert.equal(s.phase,"READY");
  scheduleNextBite(s,()=>0.5);
  assert.equal(s.phase,"WAITING");
  assert.ok(s.nextBiteAt>s.elapsed);
});
