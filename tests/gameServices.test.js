import test from "node:test";
import assert from "node:assert/strict";
import { createGameState } from "../src/state/gameState.js";
import { createGameStore } from "../src/state/gameStore.js";
import { createGameServices } from "../src/services/gameServices.js";

test("store normalizes new game domains without replacing the root object",()=>{
 const state=createGameState(),store=createGameStore(state);
 assert.equal(store.getState(),state);
 assert.equal(state.inventory.baits["bait.worm"],10);
 assert.deepEqual(state.location.unlockedIds,["quiet-pond"]);
});
test("shop rejects unavailable funds and buys bait into counted inventory",()=>{
 const state=createGameState(),store=createGameStore(state),svc=createGameServices(store);
 assert.equal(svc.buy("bait.worm",5).ok,false);
 state.profile.silver=100;
 assert.equal(svc.buy("bait.worm",5).ok,true);
 assert.equal(state.inventory.baits["bait.worm"],15);
});
test("equipment purchase and equip use the same catalog and ownership contract",()=>{
 const state=createGameState(),store=createGameStore(state),svc=createGameServices(store);
 state.profile.silver=5000;state.profile.level=5;
 assert.equal(svc.buy("rod.composite").ok,true);
 assert.equal(svc.equip("rod.composite").ok,true);
 assert.equal(state.equipment.equipped.rod,"rod.composite");
});
test("fish can be stored then sold through the same profile reward calculation",()=>{
 const state=createGameState(),store=createGameStore(state),svc=createGameServices(store);
 const fish={name:"Карп",weight:2,pricePerKg:30,xp:20,status:"common"};
 assert.equal(svc.keepCatch(fish).ok,true);
 const id=state.inventory.sack[0].id;
 assert.equal(svc.sellCatch(id).ok,true);
 assert.equal(state.profile.silver,60);
 assert.equal(state.profile.experience,20);
 assert.equal(state.inventory.sack.length,0);
});
test("profile avatar and location selection are state-backed",()=>{
 const state=createGameState(),store=createGameStore(state),svc=createGameServices(store);
 assert.equal(svc.setAvatar("angler-02").ok,true);
 assert.equal(state.profile.avatarId,"angler-02");
 assert.equal(svc.selectLocation("quiet-pond").ok,true);
 assert.equal(state.location.activeId,"quiet-pond");
});

test("food is purchased into inventory and consumed for energy",()=>{
 const state=createGameState(),store=createGameStore(state),svc=createGameServices(store);
 state.profile.silver=200;
 assert.equal(svc.buy("food.bread",2).ok,true);
 assert.equal(state.inventory.food["food.bread"],2);
 state.profile.energy=500;
 assert.equal(svc.useFood("food.bread").ok,true);
 assert.equal(state.profile.energy,580);
 assert.equal(state.inventory.food["food.bread"],1);
});
test("level progression unlocks matching locations",()=>{
 const state=createGameState(),store=createGameStore(state),svc=createGameServices(store);
 svc.addExperience(100);
 assert.equal(state.profile.level,2);
 assert.ok(state.location.unlockedIds.includes("old-backwater"));
});

test("worn rod can be repaired through the backpack service",()=>{
 const state=createGameState(),store=createGameStore(state),svc=createGameServices(store);
 state.profile.silver=1000;
 state.inventory.durability["rod.simple"]=75;
 const result=svc.repairEquipment("rod.simple");
 assert.equal(result.ok,true);
 assert.equal(state.inventory.durability["rod.simple"],100);
 assert.equal(state.profile.silver,950);
});
