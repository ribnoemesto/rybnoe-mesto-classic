import {
  ensureProgressionState, buyRod, buyBait, selectRod, selectBait,
  consumeActiveBait, repairRod, changeLocation, setProfileIcon,
  registerCatch, sellCatch, awardExperience
} from "../services/gameActions.js";

/**
 * @typedef {Object} GameStore
 * @property {() => Object} getState
 * @property {(type:string,payload?:Object) => any} dispatch
 * @property {(listener:(state:Object,action:string,result:any)=>void) => (()=>void)} subscribe
 */

/** Create the single in-memory store shared by simulation, UI and services. */
export function createGameStore(initialState, options = {}) {
  const state = ensureProgressionState(initialState);
  const listeners = new Set();
  const onChange = typeof options.onChange === "function" ? options.onChange : () => {};
  const actions = {
    BUY_ROD: payload => buyRod(state,payload.id),
    BUY_BAIT: payload => buyBait(state,payload.id,payload.quantity ?? 10),
    SELECT_ROD: payload => selectRod(state,payload.id),
    SELECT_BAIT: payload => selectBait(state,payload.id),
    CONSUME_BAIT: () => consumeActiveBait(state),
    REPAIR_ROD: payload => repairRod(state,payload.id),
    CHANGE_LOCATION: payload => changeLocation(state,payload.id),
    SET_PROFILE_ICON: payload => setProfileIcon(state,payload.id),
    REGISTER_CATCH: () => registerCatch(state),
    SELL_CATCH: payload => sellCatch(state,payload.id),
    AWARD_XP: payload => awardExperience(state,payload.amount)
  };

  function dispatch(type,payload = {}) {
    const action = actions[type];
    if (!action) return {ok:false,reason:"Неизвестное игровое действие: "+type};
    const result = action(payload);
    const succeeded = result !== null && (typeof result?.ok === "boolean" ? result.ok : true);
    if (succeeded) {
      onChange(state,type,result);
      for (const listener of listeners) listener(state,type,result);
    }
    return result;
  }

  return {
    getState: () => state,
    dispatch,
    subscribe(listener) {
      if (typeof listener !== "function") throw new TypeError("Listener must be a function");
      listeners.add(listener);
      return () => listeners.delete(listener);
    }
  };
}
