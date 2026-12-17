export const EQUIPMENT_CATALOG = Object.freeze([
  { id:"rod.simple", name:"Простая удочка", slot:"rod", tier:1, maxWeight:2, castDistance:1, biteSpeed:0, rareBonus:0, assetKey:"rod.basic" },
  { id:"rod.bamboo", name:"Бамбуковая удочка", slot:"rod", tier:2, requiredLevel:2, maxWeight:5, castDistance:1.08, biteSpeed:.03, rareBonus:.005 },
  { id:"rod.composite", name:"Лёгкое составное удилище", slot:"rod", tier:3, requiredLevel:3, maxWeight:12, castDistance:1.16, biteSpeed:.05, rareBonus:.012 },
  { id:"rod.professional", name:"Профессиональная удочка", slot:"rod", tier:4, requiredLevel:5, maxWeight:35, castDistance:1.25, biteSpeed:.08, rareBonus:.025 },
  { id:"rod.carp", name:"Карповое удилище", slot:"rod", tier:5, requiredLevel:7, maxWeight:80, castDistance:1.3, biteSpeed:.04, rareBonus:.04 },
  { id:"rod.telescopic", name:"Телескопическая удочка", slot:"rod", tier:6, requiredLevel:9, maxWeight:150, castDistance:1.38, biteSpeed:.06, rareBonus:.05 },
  { id:"rod.improved", name:"Улучшенное удилище", slot:"rod", tier:7, requiredLevel:12, maxWeight:450, castDistance:1.5, biteSpeed:.1, rareBonus:.08 },
  { id:"rod.carbon", name:"Карбоновое удилище", slot:"rod", tier:8, requiredLevel:16, maxWeight:650, castDistance:1.62, biteSpeed:.12, rareBonus:.1 },\n  { id:"rod.graphite", name:"Графитовое удилище", slot:"rod", tier:9, requiredLevel:22, maxWeight:850, castDistance:1.72, biteSpeed:.14, rareBonus:.13 },\n  { id:"rod.graphene", name:"Графеновое удилище", slot:"rod", tier:10, requiredLevel:30, maxWeight:1200, castDistance:1.85, biteSpeed:.16, rareBonus:.16 },\n  { id:"spinning.light", name:"Лёгкий спиннинг", slot:"spinning", maxWeight:8, castDistance:1.2, biteSpeed:.08, rareBonus:.02 },
  { id:"spinning.pro", name:"Профессиональный спиннинг", slot:"spinning", maxWeight:60, castDistance:1.42, biteSpeed:.12, rareBonus:.06 },
  { id:"trolling.basic", name:"Речной троллинг", slot:"trolling", maxWeight:120, castDistance:1.35, biteSpeed:.14, rareBonus:.05 },
  { id:"trolling.ocean", name:"Океанический троллинг", slot:"trolling", maxWeight:500, castDistance:1.65, biteSpeed:.18, rareBonus:.1 },
  { id:"hook.025", name:"Крючок 0,25 кг", slot:"hook", maxWeight:.25 },
  { id:"hook.04", name:"Крючок 0,4 кг", slot:"hook", maxWeight:.4 },
  { id:"hook.07", name:"Крючок 0,7 кг", slot:"hook", maxWeight:.7 },
  { id:"hook.12", name:"Крючок 1,2 кг", slot:"hook", maxWeight:1.2 },
  { id:"hook.35", name:"Крючок 3,5 кг", slot:"hook", maxWeight:3.5 },
  { id:"hook.8", name:"Усиленный крючок 8 кг", slot:"hook", maxWeight:8 },
  { id:"hook.25", name:"Карповый крючок 25 кг", slot:"hook", maxWeight:25 },
  { id:"bait.worm", name:"Червь", slot:"bait", biteBonus:.08, rareBonus:0, weightBonus:0 },
  { id:"bait.corn", name:"Кукуруза", slot:"bait", biteBonus:.04, rareBonus:.015, weightBonus:.04 },
  { id:"bait.boilie", name:"Бойлы", slot:"bait", biteBonus:.02, rareBonus:.05, weightBonus:.1 },
  { id:"groundbait.basic", name:"Универсальная прикормка", slot:"groundbait", biteBonus:.06, rareBonus:.01, weightBonus:.02 },
  { id:"groundbait.trophy", name:"Трофейная прикормка", slot:"groundbait", biteBonus:.02, rareBonus:.08, weightBonus:.12 },
  { id:"net.basic", name:"Подсачек", slot:"net", landingBonus:.12 },
  { id:"net.pro", name:"Профессиональный сачок", slot:"net", landingBonus:.28 },
  { id:"net.heavy", name:"Усиленный сачок", slot:"net", landingBonus:.42 }
]);

export const EQUIPMENT_SLOTS = Object.freeze([
  { id:"rod", label:"Удочка" }, { id:"spinning", label:"Спиннинг" },
  { id:"trolling", label:"Троллинг" }, { id:"net", label:"Сачок" },
  { id:"hook", label:"Крючок" }, { id:"bait", label:"Наживка" },
  { id:"groundbait", label:"Прикормка" }
]);

export function getCatalogItem(id) {
  return EQUIPMENT_CATALOG.find(item => item.id === id) || null;
}

export function createEquipment() {
  return {
    owned: ["rod.simple", "hook.35", "bait.worm", "net.basic"],
    equipped: {
      activeMain: "rod",
      rod: "rod.simple", spinning: null, trolling: null,
      hook: "hook.35", bait: "bait.worm", groundbait: null, net: "net.basic"
    }
  };
}
