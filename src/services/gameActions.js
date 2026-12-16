import { RODS, BAITS, LOCATIONS, PROFILE_ICONS, getRod, getBait, getLocation } from "../data/gameCatalog.js";
import { PHASE } from "../core/config.js";

export function ensureProgressionState(state) {
  state.economy ||= {silver:250,gold:0};
  state.economy.silver = Math.max(0,Number(state.economy.silver)||0);
  state.economy.gold = Math.max(0,Number(state.economy.gold)||0);
  state.inventory ||= {};
  state.inventory.rods ||= [{id:"rod-01",durability:100}];
  state.inventory.baits ||= [{id:"bait-worm",quantity:20}];
  state.inventory.keepnet ||= [];
  state.inventory.activeRodId ||= "rod-01";
  state.inventory.activeBaitId ||= "bait-worm";
  state.world ||= {activeLocationId:"loc-01",unlockedLocationIds:["loc-01"]};
  state.world.unlockedLocationIds ||= ["loc-01"];
  state.world.activeLocationId ||= "loc-01";
  state.profile ||= {};
  state.profile.name ||= "Рыбак";
  state.profile.iconId ||= PROFILE_ICONS[0];
  state.profile.level = Math.max(1,Number(state.profile.level)||1);
  state.profile.xp = Math.max(0,Number(state.profile.xp)||0);
  state.profile.stats ||= {caught:0,sold:0,totalWeight:0,largestCatch:0,locationsVisited:1};
  state.ui ||= {activePanel:null};
  applyActiveRod(state);
  return state;
}

export function xpForNextLevel(level) { return 100 + Math.max(0,level-1)*75; }
export function awardExperience(state, amount) {
  ensureProgressionState(state);
  let gained=Math.max(0,Math.floor(Number(amount)||0));
  state.profile.xp += gained;
  while(state.profile.xp>=xpForNextLevel(state.profile.level)) {
    state.profile.xp-=xpForNextLevel(state.profile.level);
    state.profile.level+=1;
    for(const location of LOCATIONS) {
      if(location.requiredLevel<=state.profile.level && !state.world.unlockedLocationIds.includes(location.id)) state.world.unlockedLocationIds.push(location.id);
    }
  }
  return {gained,level:state.profile.level};
}

export function applyActiveRod(state) {
  const rod=getRod(state.inventory?.activeRodId);
  state.tackle ||= {};
  state.tackle.rodVisualId=rod.visualId;
  state.tackle.maxTension=rod.maxTension;
  state.tackle.rodStrength=rod.rodStrength;
  state.tackle.pullSpeed=rod.pullSpeed;
  state.tackle.rodId=rod.id;
  return rod;
}
export function selectRod(state, rodId) {
  ensureProgressionState(state);
  if(state.phase===PHASE.REELING) return {ok:false,reason:"Нельзя менять удилище во время вываживания."};
  const owned=state.inventory.rods.find(item=>item.id===rodId);
  if(!owned) return {ok:false,reason:"Этого удилища нет в рюкзаке."};
  state.inventory.activeRodId=rodId; applyActiveRod(state);
  return {ok:true};
}
export function selectBait(state,baitId) {
  ensureProgressionState(state);
  if(state.phase===PHASE.REELING) return {ok:false,reason:"Нельзя менять наживку во время вываживания."};
  const stack=state.inventory.baits.find(item=>item.id===baitId);
  if(!stack || stack.quantity<1) return {ok:false,reason:"Эта наживка закончилась."};
  state.inventory.activeBaitId=baitId;
  return {ok:true};
}
export function buyRod(state,rodId) {
  ensureProgressionState(state);
  if(state.phase===PHASE.REELING) return {ok:false,reason:"Покупку снастей отложим до окончания вываживания."};
  const rod=RODS.find(item=>item.id===rodId);
  if(!rod) return {ok:false,reason:"Удилище не найдено."};
  if(state.inventory.rods.some(item=>item.id===rodId)) return {ok:false,reason:"Это удилище уже есть в рюкзаке."};
  if(state.profile.level<rod.requiredLevel) return {ok:false,reason:`Нужен ${rod.requiredLevel}-й уровень.`};
  if(state.economy.silver<rod.price) return {ok:false,reason:"Недостаточно серебра."};
  state.economy.silver-=rod.price;
  state.inventory.rods.push({id:rod.id,durability:rod.durability});
  return {ok:true};
}
export function buyBait(state,baitId,quantity=10) {
  ensureProgressionState(state);
  const bait=BAITS.find(item=>item.id===baitId);
  const count=Math.max(1,Math.floor(Number(quantity)||1));
  if(!bait) return {ok:false,reason:"Наживка не найдена."};
  if(state.profile.level<bait.requiredLevel) return {ok:false,reason:`Нужен ${bait.requiredLevel}-й уровень.`};
  const total=bait.price*count;
  if(state.economy.silver<total) return {ok:false,reason:"Недостаточно серебра."};
  state.economy.silver-=total;
  const stack=state.inventory.baits.find(item=>item.id===baitId);
  if(stack) stack.quantity+=count; else state.inventory.baits.push({id:baitId,quantity:count});
  return {ok:true};
}
export function changeLocation(state,locationId) {
  ensureProgressionState(state);
  if(state.phase===PHASE.REELING || state.phase===PHASE.BITE || state.phase===PHASE.PRE_BITE) return {ok:false,reason:"Сначала заверши текущую поклёвку."};
  const location=LOCATIONS.find(item=>item.id===locationId);
  if(!location) return {ok:false,reason:"Локация не найдена."};
  if(!state.world.unlockedLocationIds.includes(locationId)) return {ok:false,reason:`Локация откроется на ${location.requiredLevel}-м уровне.`};
  if(state.world.activeLocationId!==locationId) {
    state.world.activeLocationId=locationId;
    state.profile.stats.locationsVisited=Math.max(state.profile.stats.locationsVisited||0,state.world.unlockedLocationIds.length);
  }
  return {ok:true,location};
}
export function setProfileIcon(state,iconId) {
  ensureProgressionState(state);
  if(!PROFILE_ICONS.includes(iconId)) return {ok:false,reason:"Значок профиля недоступен."};
  state.profile.iconId=iconId;
  return {ok:true};
}
export function registerCatch(state) {
  ensureProgressionState(state);
  const result=state.result;
  if(state.phase!==PHASE.CAUGHT || !result?.fish || result.registered) return null;
  const fish=result.fish, weight=Math.max(0,Number(fish.weight)||0);
  const entry={id:`catch-${Date.now()}-${state.profile.stats.caught+1}`,name:fish.name||"Рыба",assetKey:fish.assetKey||null,weight,pricePerKg:Number(fish.pricePerKg)||35,price:Math.round(weight*(Number(fish.pricePerKg)||35)),xp:Math.max(1,Math.floor(Number(fish.xp)||weight*12)),locationId:state.world.activeLocationId,caughtAt:Date.now(),trophy:weight>=5};
  state.inventory.keepnet.push(entry);
  state.profile.stats.caught+=1;
  state.profile.stats.totalWeight+=weight;
  state.profile.stats.largestCatch=Math.max(state.profile.stats.largestCatch,weight);
  const xp=awardExperience(state,entry.xp);
  result.registered=true; result.keepnetId=entry.id;
  return {entry,xp};
}
export function sellCatch(state,catchId) {
  ensureProgressionState(state);
  const index=state.inventory.keepnet.findIndex(item=>item.id===catchId);
  if(index<0) return {ok:false,reason:"Эта рыба уже продана или отсутствует."};
  const [fish]=state.inventory.keepnet.splice(index,1);
  const value=Math.max(0,Math.round(Number(fish.price)||fish.weight*(fish.pricePerKg||35)));
  state.economy.silver+=value;
  state.profile.stats.sold+=1;
  return {ok:true,value,fish};
}
export function getActiveLocation(state) { return getLocation(state.world?.activeLocationId); }
export function getActiveBait(state) { return getBait(state.inventory?.activeBaitId); }
