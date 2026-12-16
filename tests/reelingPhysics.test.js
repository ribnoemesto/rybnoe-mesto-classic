import test from "node:test";
import assert from "node:assert/strict";
import { createGameState } from "../src/state/gameState.js";
import { updateReeling } from "../src/simulation/reelingPhysics.js";

test("pulling increases tension and progress", () => {
 const s=createGameState();s.phase="REELING";updateReeling(s,100,true);
 assert.ok(s.line.tension>0);assert.ok(s.line.progress>0);
});
test("strong surge can break weak line with clear reason", () => {
 const s=createGameState();s.phase="REELING";s.tackle.maxTension=1;s.reeling.surgeIn=0;
 updateReeling(s,100,true);
 assert.equal(s.phase,"ESCAPED");assert.match(s.result.reason,/Леска не выдержала/);
});
test("releasing lowers tension", () => {
 const s=createGameState();s.phase="REELING";s.line.tension=30;
 updateReeling(s,100,false);assert.ok(s.line.tension<30);
});