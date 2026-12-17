/**
 * @typedef {import("../data/locationCatalog.js").LocationDefinition} LocationDefinition
 * @typedef {{id:string,name:string,weight:number,status:string,pricePerKg?:number,xp?:number}} StoredFish
 * @typedef {{baits:Record<string,number>,sack:StoredFish[],durability:Record<string,number>}} InventoryState
 * @typedef {{activeId:string,unlockedIds:string[]}} LocationState
 * @typedef {{avatarId:string,silver:number,experience:number,level:number,energy:number,maxEnergy:number,energyUpdatedAt:number,catches:number,totalWeight:number,bestCatch:object|null}} ProfileState
 * @typedef {{profile:ProfileState,equipment:object,inventory:InventoryState,location:LocationState}} GameState
 */
export function normalizeGameState(state) {
  state.inventory ||= {};
  state.inventory.baits ||= {"bait.worm":10};\n  state.inventory.food ||= {};
  state.inventory.sack ||= [];
  state.inventory.durability ||= {};
  state.location ||= {};
  state.location.activeId ||= "quiet-pond";
  state.location.unlockedIds ||= ["quiet-pond"];
  state.profile ||= {};
  state.profile.avatarId ||= "angler-01";
  state.profile.silver = Math.max(0, Number(state.profile.silver) || 0);
  state.equipment ||= {owned:[],equipped:{}};
  state.equipment.owned ||= [];
  state.equipment.equipped ||= {};
  return state;
}
/** Mutable-root store: preserves object identity for the existing Canvas simulation loop. */
export function createGameStore(initialState) {
  const state = normalizeGameState(initialState);
  const listeners = new Set();
  let revision = 0;
  return Object.freeze({
    getState: () => state,
    getRevision: () => revision,
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
    transact(mutator) {
      const result = mutator(state);
      revision++;
      for (const listener of listeners) listener(state, revision);
      return result;
    },
    notify() {
      revision++;
      for (const listener of listeners) listener(state, revision);
    }
  });
}
