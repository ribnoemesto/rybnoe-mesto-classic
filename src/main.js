import { createGameState } from "./state/gameState.js";
import { loadGameState, saveGameState } from "./state/persistence.js";
import { AssetLoader } from "./assets/assetLoader.js";
import { PHASE } from "./core/config.js";
import { updateFishingState, scheduleNextBite } from "./simulation/fishingStateMachine.js";
import { resolveHook } from "./simulation/biteCalculator.js";
import { updateReeling } from "./simulation/reelingPhysics.js";
import { renderCanvas } from "./render/canvasRenderer.js";
import { renderHud } from "./ui/hudView.js";
import { renderCatchModal } from "./ui/catchModalView.js";
import { renderInventoryShop } from "./ui/inventoryShopView.js";
import { buyItem, equipItem } from "./state/playerInventory.js";
import { ITEMS, CATEGORIES, TABS } from "./data/itemCatalog.js";
import { FISH_STATUS } from "./data/fishStatusConfig.js";
import { getEffectiveFishingStats, hasPrimaryTackle } from "./state/effectiveFishingStats.js";
import "./style.css";

const canvas = document.querySelector("#fishing-canvas");
const ctx = canvas.getContext("2d");
const hud = document.querySelector("#hud");
const modal = document.querySelector("#catch-modal");
const state = loadGameState(createGameState);
const assets = new AssetLoader();
assets.loadAll();
let pulling = false, last = performance.now(), saveClock = 0;
const inventoryModal = document.querySelector("#inventory-shop-modal");
const inventoryUi = { kind:null, category:null, tab:null, selected:null, message:"" };
function openInventory(kind){ stopPulling(); inventoryUi.kind=kind; inventoryUi.category=CATEGORIES[kind][0]; inventoryUi.tab=(TABS[kind]||{})[inventoryUi.category]?.[0]||"Все"; inventoryUi.selected=null; inventoryUi.message=""; renderInventoryShop(inventoryModal,state.player,inventoryUi); }
function closeInventory(){ inventoryUi.kind=null; renderInventoryShop(inventoryModal,state.player,inventoryUi); saveGameState(state); }
function refreshInventory(){ renderInventoryShop(inventoryModal,state.player,inventoryUi); saveGameState(state); }

function stopPulling() { pulling = false; }
function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.floor(innerWidth * dpr);
  canvas.height = Math.floor(innerHeight * dpr);
  canvas.style.width = innerWidth + "px";
  canvas.style.height = innerHeight + "px";
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
function castLine() {
  if(!hasPrimaryTackle(state.player)){state.uiMessage="Сначала выберите снасть в рюкзаке";return;}
  state.uiMessage="";
  stopPulling();
  state.line.tension = 0; state.line.progress = 0; state.line.overloaded=false; state.rod.bend = 0;
  state.float.x = Math.max(0.2,0.43-(getEffectiveFishingStats(state.player).castDistance-1)*0.16); state.float.y = 0.68; state.float.baseY = 0.68;
  state.float.bob = 0; state.float.twitch = 0; state.float.submerge = 0; state.float.drift = 0;
  state.reeling.surgeIn = 2400; state.reeling.surgeLeft = 0; state.reeling.surgeActive = false;
  state.result = null;
  state.lastRipple = { x: state.float.x, y: state.float.y, strength: 0.85, age: 0 };
  scheduleNextBite(state);
  saveGameState(state);
}
function restartFishing() {
  stopPulling();
  state.elapsed = 0; state.phase = PHASE.READY; state.phaseElapsed = 0; state.result = null; state.uiMessage="";
  state.line.tension = 0; state.line.progress = 0; state.rod.bend = 0;
  state.float.x = 0.43; state.float.y = 0.68; state.float.baseY = 0.68;
  state.float.bob = 0; state.float.twitch = 0; state.float.submerge = 0; state.float.drift = 0;
  state.lastRipple = null;
  state.reeling.surgeIn = 2400; state.reeling.surgeLeft = 0; state.reeling.surgeActive = false;
  saveGameState(state);
}
function frame(now) {
  const dt = Math.min(50, now - last); last = now;
  updateFishingState(state, dt);
  updateReeling(state, dt, pulling);
  if (![PHASE.WAITING, PHASE.PRE_BITE, PHASE.BITE, PHASE.REELING].includes(state.phase)) stopPulling();
  renderCanvas(ctx, innerWidth, innerHeight, state, now, assets);
  renderHud(hud, state);
  renderCatchModal(modal, state, assets);
  saveClock += dt;
  if (saveClock >= 750) { saveGameState(state); saveClock = 0; }
  requestAnimationFrame(frame);
}

hud.addEventListener("pointerdown", event => {
  const button = event.target.closest("#pull");
  if (button && [PHASE.WAITING, PHASE.PRE_BITE, PHASE.BITE, PHASE.REELING].includes(state.phase)) {
    pulling = true;
    try { button.setPointerCapture(event.pointerId); } catch {}
  }
});
window.addEventListener("pointerup", stopPulling);
window.addEventListener("pointercancel", stopPulling);
hud.addEventListener("lostpointercapture", stopPulling);
window.addEventListener("blur", stopPulling);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) { stopPulling(); saveGameState(state); }
});
window.addEventListener("pagehide", () => saveGameState(state));

hud.addEventListener("click", event => {
  if(event.target.closest("[data-gear-slot]")){const slot=event.target.closest("[data-gear-slot]").dataset.gearSlot;openInventory("inventory");inventoryUi.category=slot==="net"?"Сачки":slot==="spinning"?"Спиннинг":slot==="trolling"?"Троллинг":"Снасти";inventoryUi.tab=slot==="hook"?"Крючки":slot==="bait"?"Наживка":slot==="feed"?"Подкормка":"Удочки";refreshInventory();}
  else if(event.target.closest("#open-backpack")) openInventory("inventory");
  else if(event.target.closest("#open-shop")) openInventory("shop");
  else if (event.target.closest("#cast") && state.phase === PHASE.READY) castLine();
  else if (event.target.closest("#recast") && [PHASE.WAITING, PHASE.REELING].includes(state.phase)) restartFishing();
});
inventoryModal.addEventListener("click",event=>{
 const button=event.target.closest("[data-action]");if(!button)return;const action=button.dataset.action;
 if(action==="close"){closeInventory();return;}
 if(action==="category"){inventoryUi.category=button.dataset.category;inventoryUi.tab=(TABS[inventoryUi.kind]||{})[inventoryUi.category]?.[0]||"Все";inventoryUi.selected=null;inventoryUi.message="";refreshInventory();return;}
 if(action==="tab"){inventoryUi.tab=button.dataset.tab;inventoryUi.selected=null;refreshInventory();return;}
 if(action==="select"){inventoryUi.selected=button.dataset.id;refreshInventory();return;}
 if(action==="sell-fish"){const index=state.player.fish.findIndex(f=>f.id===button.dataset.id);if(index>=0){const [fish]=state.player.fish.splice(index,1);state.player.silver+=Number(fish.price)||0;inventoryUi.message="+"+(Number(fish.price)||0).toLocaleString("ru-RU")+" монет";inventoryUi.selected=null;}refreshInventory();return;}
 if(action==="sell-all-fish"){const total=state.player.fish.reduce((sum,f)=>sum+(Number(f.price)||0),0);state.player.silver+=total;state.player.fish=[];inventoryUi.selected=null;inventoryUi.message="+"+total.toLocaleString("ru-RU")+" монет";refreshInventory();return;}
 const item=ITEMS.find(it=>it.id===button.dataset.id);if(!item)return;
 if(action==="buy"){const result=buyItem(state.player,item,button.dataset.currency);inventoryUi.message=result.message;refreshInventory();return;}
 if(action==="equip"){if(state.player.equipment[item.slot]===item.id)state.player.equipment[item.slot]=null;else {const result=equipItem(state.player,item);inventoryUi.message=result.message;}refreshInventory();}
});
modal.addEventListener("click",event=>{
 const action=event.target.closest("[data-catch]")?.dataset.catch;if(!action)return;const fish=state.result?.fish;
 if(action==="store"){if(fish&&!state.player.fish.some(f=>f.id===fish.id))state.player.fish.push({...fish});saveGameState(state);restartFishing();return;}
 if(action==="sell"){if(fish)state.player.silver+=Number(fish.price)||0;saveGameState(state);restartFishing();return;}
 if(action==="restart")restartFishing();
});
resize();
addEventListener("resize", resize);
requestAnimationFrame(frame);
