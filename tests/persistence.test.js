import test from "node:test";
import assert from "node:assert/strict";
import { createGameState } from "../src/state/gameState.js";
import { loadGameState, saveGameState, clearSavedGame } from "../src/state/persistence.js";

function memoryStorage() {
  const values = new Map();
  return {
    getItem: key => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key)
  };
}

test("game phase and fishing values survive save and restore", () => {
  const storage = memoryStorage();
  const state = createGameState();
  state.phase = "REELING";
  state.elapsed = 12345;
  state.line.progress = 42;
  state.line.tension = 31;
  state.rod.bend = 0.4;
  state.equipment.equipped.hook = "hook.12";
  state.inventory.food["food.tea"] = 2;
  state.inventory.sack.push({id:"fish-1",name:"Карп",weight:3,status:"trophy"});
  state.location.unlockedIds.push("old-backwater");
  state.location.activeId = "old-backwater";
  assert.equal(saveGameState(state, storage), true);
  const restored = loadGameState(createGameState, storage);
  assert.equal(restored.phase, "REELING");
  assert.equal(restored.elapsed, 12345);
  assert.equal(restored.line.progress, 42);
  assert.equal(restored.line.tension, 31);
  assert.equal(restored.rod.bend, 0.4);
  assert.equal(restored.equipment.equipped.hook, "hook.12");
  assert.equal(restored.inventory.food["food.tea"], 2);
  assert.equal(restored.inventory.sack[0].id, "fish-1");
  assert.equal(restored.location.activeId, "old-backwater");
  assert.equal(restored.location.current.id, "old-backwater");
});

test("invalid or missing save safely starts a new game", () => {
  const storage = memoryStorage();
  storage.setItem("rybnoe-mesto-classic:save:v1", "{broken");
  assert.equal(loadGameState(createGameState, storage).phase, "READY");
});

test("saved game can be cleared", () => {
  const storage = memoryStorage();
  saveGameState(createGameState(), storage);
  clearSavedGame(storage);
  assert.equal(loadGameState(createGameState, storage).phase, "READY");
});
