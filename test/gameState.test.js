import test from "node:test";
import assert from "node:assert/strict";
import { createGameState } from "../src/state/gameState.js";
import { PHASE } from "../src/core/config.js";

test("base game state starts ready for fishing", () => {
  const state = createGameState();
  assert.equal(state.phase, PHASE.READY);
  assert.equal(state.line.tension, 0);
  assert.equal(state.line.progress, 0);
  assert.ok(state.float);
  assert.ok(state.fish);
});
