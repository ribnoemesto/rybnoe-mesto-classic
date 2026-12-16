import test from "node:test";
import assert from "node:assert/strict";
import { createGameState } from "../src/state/gameState.js";
import { createGameStore } from "../src/state/gameStore.js";

test("game store exposes one state and notifies subscribers after successful actions",()=>{
  const state=createGameState();
  state.profile.level=2;
  state.economy.silver=1000;
  let notifications=0;
  const store=createGameStore(state);
  const unsubscribe=store.subscribe(()=>notifications++);
  assert.equal(store.dispatch("BUY_ROD",{id:"rod-02"}).ok,true);
  assert.equal(store.dispatch("SELECT_ROD",{id:"rod-02"}).ok,true);
  assert.equal(store.getState().inventory.activeRodId,"rod-02");
  assert.equal(notifications,2);
  unsubscribe();
  assert.equal(store.dispatch("UNKNOWN").ok,false);
});
