import test from "node:test";
import assert from "node:assert/strict";
import { createGameState } from "../src/state/gameState.js";
import { ensureProgressionState, buyRod, buyBait, selectRod, selectBait, consumeActiveBait, repairRod, changeLocation, awardExperience, registerCatch, sellCatch, setProfileIcon } from "../src/services/gameActions.js";
import { RODS, LOCATIONS } from "../src/data/gameCatalog.js";

function state(){return ensureProgressionState(createGameState());}
test("catalog contains ten reel-free pole tiers and thirty locations",()=>{
  assert.equal(RODS.length,10);assert.equal(LOCATIONS.length,30);
  assert.equal(RODS[0].material,"Бамбук");assert.match(RODS[9].material,/графен/i);
  assert.ok(RODS.every(rod=>!Object.hasOwn(rod,"reel")&&!Object.hasOwn(rod,"reelSpeed")));
});
test("buying and selecting a rod updates the shared tackle contract",()=>{
  const s=state();s.economy.silver=100000;s.profile.level=50;
  assert.equal(buyRod(s,"rod-10").ok,true);
  assert.equal(selectRod(s,"rod-10").ok,true);
  assert.equal(s.tackle.maxTension,RODS[9].maxTension);
  assert.equal(s.tackle.pullSpeed,RODS[9].pullSpeed);
});
test("bait purchases, selection and stock are consistent",()=>{
  const s=state();s.profile.level=3;s.economy.silver=1000;
  assert.equal(buyBait(s,"bait-corn",10).ok,true);
  assert.equal(selectBait(s,"bait-corn").ok,true);
  assert.equal(s.inventory.baits.find(x=>x.id==="bait-corn").quantity,10);
});
test("location access follows unlock progression",()=>{
  const s=state();
  assert.equal(changeLocation(s,"loc-02").ok,false);
  awardExperience(s,100000);
  assert.equal(changeLocation(s,"loc-30").ok,true);
});
test("catch is recorded once and sale updates wallet and keepnet",()=>{
  const s=state();s.phase="CAUGHT";s.result={fish:{name:"Карп",weight:2.5,pricePerKg:40,xp:30}};
  const first=registerCatch(s),second=registerCatch(s);
  assert.ok(first);assert.equal(second,null);assert.equal(s.inventory.keepnet.length,1);
  const balance=s.economy.silver;
  assert.equal(sellCatch(s,first.entry.id).ok,true);
  assert.equal(s.economy.silver,balance+Math.round(first.entry.weight*40));assert.equal(s.inventory.keepnet.length,0);
});
test("profile icon can only be selected from the catalogue",()=>{
  const s=state();assert.equal(setProfileIcon(s,"angler-03").ok,true);
  assert.equal(setProfileIcon(s,"not-an-icon").ok,false);
});

test("casting consumes one active bait and fails when stock is empty",()=>{
  const s=state();
  assert.equal(consumeActiveBait(s).remaining,19);
  s.inventory.baits.find(x=>x.id==="bait-worm").quantity=0;
  assert.equal(consumeActiveBait(s).ok,false);
});
test("rod wear reduces its working load and can be repaired",()=>{
  const s=state();s.inventory.rods[0].durability=50;
  ensureProgressionState(s);
  assert.ok(s.tackle.maxTension<RODS[0].maxTension);
  s.economy.silver=1000;
  assert.equal(repairRod(s,"rod-01").ok,true);
  assert.equal(s.inventory.rods[0].durability,RODS[0].durability);
  assert.equal(s.tackle.maxTension,RODS[0].maxTension);
});
