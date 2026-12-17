import { EQUIPMENT_CATALOG } from "../equipment/catalog.js";
const PRICE_BY_ID = Object.freeze({
  "rod.simple":0,"rod.bamboo":250,"rod.composite":900,"rod.professional":2600,"rod.carp":6500,
  "rod.telescopic":12500,"rod.improved":24000,"rod.carbon":42000,"rod.graphite":68000,"rod.graphene":110000,"spinning.light":1800,"spinning.pro":9500,
  "trolling.basic":12000,"trolling.ocean":38000,"hook.025":20,"hook.04":30,"hook.07":45,
  "hook.12":65,"hook.35":90,"hook.8":180,"hook.25":450,"bait.worm":8,"bait.corn":12,
  "bait.boilie":35,"groundbait.basic":55,"groundbait.trophy":180,"net.basic":0,"net.pro":900,"net.heavy":3200
});
export const SHOP_CATALOG = Object.freeze(EQUIPMENT_CATALOG.map(item => Object.freeze({
  ...item, price: PRICE_BY_ID[item.id] ?? 100, currency:"silver", requiredLevel:item.requiredLevel || 1,
  stockType:item.slot === "bait" || item.slot === "groundbait" ? "consumable" : "equipment"
})));
export const getShopItem = id => SHOP_CATALOG.find(item => item.id === id) || null;
