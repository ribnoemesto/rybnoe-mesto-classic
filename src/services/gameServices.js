import { EQUIPMENT_CATALOG } from "../equipment/catalog.js";
import { getShopItem } from "../data/shopCatalog.js";
import { getLocation, LOCATION_CATALOG } from "../data/locationCatalog.js";
import { applyCatchReward, levelForExperience, PROGRESSION_CONFIG, restoreEnergy } from "../state/profile.js";
import { getEffectiveFishingStats } from "../equipment/effectiveStats.js";

const fail = reason => ({ok:false,reason});
const success = data => ({ok:true,...data});
export function createGameServices(store) {
  const state = store.getState();
  function buy(itemId, quantity = 1) {
    const item = getShopItem(itemId);
    if (!item) return fail("Товар не найден");
    if (state.profile.level < item.requiredLevel) return fail("Требуется " + item.requiredLevel + " уровень");
    const count = Math.max(1, Math.floor(Number(quantity) || 1));
    const price = item.price * count;
    if (state.profile.silver < price) return fail("Недостаточно серебра");
    if (item.stockType === "equipment" && state.equipment.owned.includes(item.id)) return fail("Предмет уже куплен");
    store.transact(s => {
      s.profile.silver -= price;
      if (item.stockType === "food") {
        s.inventory.food[item.id] = (Number(s.inventory.food[item.id]) || 0) + count;
      } else if (item.stockType === "consumable") {
        s.inventory.baits[item.id] = (Number(s.inventory.baits[item.id]) || 0) + count;
        if (!s.equipment.owned.includes(item.id)) s.equipment.owned.push(item.id);
      } else {
        s.equipment.owned.push(item.id);
        if (item.slot === "rod" && !s.equipment.equipped.rod) s.equipment.equipped.rod = item.id;
      }
    });
    return success({price,item,count});
  }
  function equip(itemId) {
    const item = EQUIPMENT_CATALOG.find(entry => entry.id === itemId);
    if (!item || !state.equipment.owned.includes(itemId)) return fail("Предмет отсутствует в рюкзаке");
    if (state.profile.level < (item.requiredLevel || 1)) return fail("Требуется " + item.requiredLevel + " уровень");
    if ((state.inventory.durability[itemId] ?? 100) <= 0) return fail("Снасть требует ремонта");
    store.transact(s => {
      s.equipment.equipped[item.slot] = item.id;
      if (["rod","spinning","trolling"].includes(item.slot)) s.equipment.equipped.activeMain = item.slot;
    });
    return success({item});
  }
  function repairEquipment(itemId) {
    const item = EQUIPMENT_CATALOG.find(entry => entry.id === itemId);
    if (!item || !state.equipment.owned.includes(itemId)) return fail("Предмет отсутствует в рюкзаке");
    const current = Math.max(0, Math.min(100, Number(state.inventory.durability[itemId] ?? 100)));
    if (current >= 100) return fail("Снасть не требует восстановления");
    const cost = Math.ceil((100 - current) * Math.max(1, Number(item.tier) || 1) * 2);
    if (state.profile.silver < cost) return fail("Для восстановления нужно " + cost + " серебра");
    store.transact(s => {
      s.profile.silver -= cost;
      s.inventory.durability[itemId] = 100;
    });
    return success({item,cost,durability:100});
  }
  function selectBait(itemId) {
    const item = EQUIPMENT_CATALOG.find(entry => entry.id === itemId && entry.slot === "bait");
    if (!item || !(state.inventory.baits[itemId] > 0)) return fail("Эта наживка закончилась");
    store.transact(s => { s.equipment.equipped.bait = itemId; });
    return success({item});
  }
  function consumeActiveBait() {
    const id = state.equipment.equipped.bait;
    if (!id) return fail("Не выбрана наживка");
    if (!(state.inventory.baits[id] > 0)) return fail("Наживка закончилась");
    store.transact(s => { s.inventory.baits[id]--; });
    return success({itemId:id});
  }
  function keepCatch(fish) {
    if (!fish || !Number.isFinite(Number(fish.weight))) return fail("Некорректные данные улова");
    const stored = {...fish,id:fish.id || "fish-" + Date.now(),weight:Number(fish.weight),status:fish.status || "common",caughtAt:Date.now(),sold:false};
    store.transact(s => { s.inventory.sack.push(stored); });
    return success({fish:stored});
  }
  function sellCatch(fishId) {
    const fish = state.inventory.sack.find(entry => entry.id === fishId && !entry.sold);
    if (!fish) return fail("Рыба не найдена в садке");
    let receipt;
    store.transact(s => {
      const reward = applyCatchReward(s.profile, fish);
      Object.assign(s.profile, reward.profile);
      receipt = reward.receipt;
      const stored = s.inventory.sack.find(entry => entry.id === fishId);
      stored.sold = true;
      s.inventory.sack = s.inventory.sack.filter(entry => !entry.sold);
    });
    unlockAvailableLocations();
    return success({receipt});
  }
  function sellAll() {
    const fish = [...state.inventory.sack];
    let total = 0, xp = 0;
    for (const entry of fish) {
      const result = sellCatch(entry.id);
      if (result.ok) { total += result.receipt.price; xp += result.receipt.experience; }
    }
    return success({count:fish.length,total,xp});
  }
  function selectLocation(locationId) {
    const location = getLocation(locationId);
    if (!location) return fail("Локация не найдена");
    if (!state.location.unlockedIds.includes(locationId)) return fail("Локация закрыта");
    const stats = getEffectiveFishingStats(state);
    const rodTier = Number(stats.mainItem?.tier) || 1;
    if (state.profile.level < location.requiredLevel) return fail("Требуется " + location.requiredLevel + " уровень");
    if (!["READY","CAUGHT","ESCAPED"].includes(state.phase)) return fail("Завершите текущую рыбалку перед сменой локации");
    if (rodTier < location.requiredRodTier) return fail("Требуется удилище " + location.requiredRodTier + " тира");
    store.transact(s => { s.location.activeId = locationId; s.location.current = {...location}; s.phase = "READY"; s.result = null; });
    return success({location});
  }
  function unlockAvailableLocations() {
    const unlocked = [];
    for (const location of (awaitlessLocations())) {
      if (state.profile.level >= location.requiredLevel && !state.location.unlockedIds.includes(location.id)) {
        store.transact(s => { s.location.unlockedIds.push(location.id); });
        unlocked.push(location.id);
      }
    }
    return success({unlocked});
  }
  function addExperience(amount) {
    const xp = Math.max(0, Math.floor(Number(amount) || 0));
    if (!xp) return fail("Количество опыта должно быть больше нуля");
    store.transact(s => {
      const oldLevel = s.profile.level;
      s.profile.experience += xp;
      s.profile.level = levelForExperience(s.profile.experience);
      if (s.profile.level > oldLevel) {
        s.profile.maxEnergy += (s.profile.level-oldLevel)*PROGRESSION_CONFIG.energyPerLevel;
        s.profile.energy = s.profile.maxEnergy;
        s.profile.energyUpdatedAt = Date.now();
      }
    });
    unlockAvailableLocations();
    return success({xp,level:state.profile.level});
  }
  function setAvatar(avatarId) {
    if (!/^[a-z0-9-]{2,32}$/i.test(String(avatarId))) return fail("Недопустимый идентификатор значка");
    store.transact(s => { s.profile.avatarId = avatarId; });
    return success({avatarId});
  }
  function useFood(itemId) {
    const item = getShopItem(itemId);
    if (!item || item.stockType !== "food" || !(state.inventory.food[itemId] > 0)) return fail("Такой еды нет в рюкзаке");
    store.transact(s => {
      s.inventory.food[itemId]--;
      Object.assign(s.profile, restoreEnergy(s.profile, item.energy));
    });
    return success({energy:item.energy,currentEnergy:state.profile.energy});
  }
  return Object.freeze({buy,equip,repairEquipment,selectBait,consumeActiveBait,keepCatch,sellCatch,sellAll,selectLocation,unlockAvailableLocations,addExperience,setAvatar,useFood});
}
function awaitlessLocations() { return LOCATION_CATALOG; }
