export const CATEGORIES = {
  inventory: ["Снасти","Спиннинг","Троллинг","Сачки","Рыба","Еда","Пропуска"],
  shop: ["Снасти","Спиннинг","Троллинг","Сачки","Сети","Еда","Дома и машины"]
};
export const TABS = {
  inventory: { "Снасти":["Снасти","Наживка","Подкормка","Наборы"] },
  shop: { "Снасти":["Удочки","Крючки","Леска","Наживка","Подкормка"] }
};
export const ITEMS = [
 {id:"rod_basic",name:"Простая удочка",category:"Снасти",tab:"Удочки",icon:"🎣",level:1,silver:0,gold:0,unique:true,slot:"rod",maxWeight:2,castDistance:1,biteSpeed:0,rareBonus:0,description:"Начальная поплавочная удочка для спокойной рыбалки.",starter:true},
 {id:"rod_bamboo",name:"Бамбуковая удочка",category:"Снасти",tab:"Удочки",icon:"🎣",level:3,silver:1800,gold:0,unique:true,slot:"rod",maxWeight:5,castDistance:1.08,biteSpeed:0.03,rareBonus:0.01,description:"Лёгкое бамбуковое удилище с хорошим запасом прочности."},
 {id:"rod_composite",name:"Лёгкое составное",category:"Снасти",tab:"Удочки",icon:"🎣",level:6,silver:6500,gold:10,unique:true,slot:"rod",maxWeight:12,castDistance:1.16,biteSpeed:0.06,rareBonus:0.025,description:"Составное удилище для более уверенного вываживания."},
 {id:"rod_pro",name:"Профессиональная",category:"Снасти",tab:"Удочки",icon:"🎣",level:10,silver:18000,gold:25,unique:true,slot:"rod",maxWeight:35,castDistance:1.25,biteSpeed:0.1,rareBonus:0.05,description:"Профессиональная снасть для крупной рыбы."},
 {id:"rod_carp",name:"Карповая удочка",category:"Снасти",tab:"Удочки",icon:"🎣",level:14,silver:42000,gold:50,unique:true,slot:"rod",maxWeight:80,castDistance:1.35,biteSpeed:0.13,rareBonus:0.08,description:"Мощная удочка для целенаправленной ловли карпа."},
 {id:"rod_telescopic",name:"Телескопическая",category:"Снасти",tab:"Удочки",icon:"🎣",level:18,silver:76000,gold:80,unique:true,slot:"rod",maxWeight:150,castDistance:1.48,biteSpeed:0.16,rareBonus:0.12,description:"Компактное телескопическое удилище высокого класса."},
 {id:"rod_upgrade",name:"Улучшенная удочка",category:"Снасти",tab:"Удочки",icon:"🎣",level:24,silver:140000,gold:120,unique:true,slot:"rod",maxWeight:420,castDistance:1.65,biteSpeed:0.2,rareBonus:0.18,description:"Улучшенная снасть с повышенной нагрузкой."},
 ...[["hook_025","Крючок 0,25 кг",0.25,1,90],["hook_04","Крючок 0,4 кг",0.4,2,160],["hook_07","Крючок 0,7 кг",0.7,4,300],["hook_12","Крючок 1,2 кг",1.2,7,650],["hook_35","Крючок 3,5 кг",3.5,14,2400]].map(([id,name,load,level,silver])=>({id,name,category:"Снасти",tab:"Крючки",icon:"🪝",level,silver,gold:0,unique:false,slot:"hook",maxWeight:load,description:"Крючок с указанной допустимой нагрузкой.",starter:id==="hook_025",qty:id==="hook_025"?5:0})),
 {id:"line_basic",name:"Леска базовая",category:"Снасти",tab:"Леска",icon:"〰️",level:1,silver:250,gold:0,unique:false,slot:"line",maxWeight:2,description:"Универсальная леска для стартовой снасти.",starter:true,qty:1},
 {id:"bait_worm",name:"Червь",category:"Снасти",tab:"Наживка",icon:"🪱",level:1,silver:35,gold:0,unique:false,slot:"bait",biteBonus:0.04,rareBonus:0.005,description:"Популярная наживка для многих видов рыбы.",starter:true,qty:20},
 {id:"bait_corn",name:"Кукуруза",category:"Снасти",tab:"Наживка",icon:"🌽",level:3,silver:80,gold:0,unique:false,slot:"bait",biteBonus:0.08,rareBonus:0.015,description:"Сладкая наживка для мирной рыбы.",qty:0},
 {id:"feed_mix",name:"Универсальная прикормка",category:"Снасти",tab:"Подкормка",icon:"🥣",level:2,silver:120,gold:0,unique:false,slot:"feed",biteBonus:0.12,rareBonus:0.03,description:"Привлекает рыбу к месту ловли.",qty:0},
 {id:"set_starter",name:"Стартовый набор",category:"Снасти",tab:"Наборы",icon:"🎒",level:1,silver:900,gold:0,unique:false,description:"Набор полезных предметов начинающего рыбака.",qty:0},
 {id:"spin_basic",name:"Начальный спиннинг",category:"Спиннинг",tab:"Спиннинги",icon:"🎣",level:5,silver:7000,gold:15,unique:true,slot:"spinning",maxWeight:25,castDistance:1.25,biteSpeed:0.08,rareBonus:0.06,description:"Базовый спиннинг для ловли на искусственные приманки."},
 {id:"spin_reel",name:"Катушка спиннинговая",category:"Спиннинг",tab:"Катушки",icon:"🌀",level:5,silver:2400,gold:5,unique:true,slot:"spinReel",description:"Катушка для спиннинговой снасти."},
 {id:"spin_lure",name:"Блесна серебристая",category:"Спиннинг",tab:"Блёсны",icon:"✨",level:5,silver:350,gold:0,unique:false,slot:"lure",description:"Универсальная блесна для хищной рыбы.",qty:0},
 {id:"troll_basic",name:"Троллинговое удилище",category:"Троллинг",tab:"Троллинги",icon:"🎣",level:12,silver:26000,gold:30,unique:true,slot:"trolling",maxWeight:90,castDistance:1.55,biteSpeed:0.12,rareBonus:0.12,description:"Снасть для ловли на ходу с лодки."},
 {id:"net_small",name:"Сачок малый",category:"Сачки",tab:"Сачки",icon:"🥅",level:1,silver:650,gold:0,unique:true,slot:"net",maxWeight:5,landingBonus:0.12,description:"Помогает безопасно принять небольшую рыбу.",starter:true},
 {id:"net_50",name:"Сеть 50 кг",category:"Сети",tab:"Сети",icon:"🕸️",level:10,silver:12000,gold:20,unique:true,slot:"net",maxWeight:50,landingBonus:0.25,description:"Вместительная сеть для крупного улова."},
 {id:"food_soup",name:"Рыбацкая похлёбка",category:"Еда",tab:"Еда",icon:"🍲",level:1,silver:180,gold:0,unique:false,description:"Восстанавливает силы в долгой рыбалке.",qty:0},
 {id:"pass_daily",name:"Пропуск на день",category:"Пропуска",tab:"Пропуска",icon:"🎟️",level:1,silver:0,gold:15,unique:false,description:"Заготовка игрового пропуска.",qty:0},
 {id:"house_cabin",name:"Рыбацкий домик",category:"Дома и машины",tab:"Дома и машины",icon:"🏡",level:20,silver:90000,gold:100,unique:true,description:"Уютный домик для будущей системы жилья."}
];
export function createPlayerInventory() {
 const items={}; for(const item of ITEMS) if(item.starter) items[item.id]=item.unique?1:(item.qty||1);
 return {level:1,xp:0,silver:25000,gold:100,items,fish:[],activeTackle:"rod",equipment:{rod:"rod_basic",hook:"hook_025",line:"line_basic",bait:"bait_worm",feed:null,spinning:null,trolling:null,net:"net_small"}};
}
