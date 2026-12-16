/** @typedef {{id:string,tier:number,name:string,material:string,price:number,requiredLevel:number,maxTension:number,rodStrength:number,pullSpeed:number,durability:number,visualId:string}} RodDefinition */
/** @typedef {{id:string,name:string,price:number,requiredLevel:number}} BaitDefinition */
/** @typedef {{id:string,name:string,region:string,requiredLevel:number,background:string,currentStrength:number,biteMultiplier:number,trophyMultiplier:number,waterTemperature:number,description:string}} LocationDefinition */

/** Ten reel-free pole tiers. A blank has no reel seat, spool, or reel component. */
/** @type {readonly RodDefinition[]} */
export const RODS = Object.freeze([
  {id:"rod-01",tier:1,name:"Бамбуковое удилище",material:"Бамбук",price:0,requiredLevel:1,maxTension:72,rodStrength:.68,pullSpeed:1.00,durability:100,visualId:"rod-01"},
  {id:"rod-02",tier:2,name:"Лёгкое стекловолокно",material:"Стекловолокно",price:450,requiredLevel:2,maxTension:80,rodStrength:.76,pullSpeed:1.04,durability:110,visualId:"rod-02"},
  {id:"rod-03",tier:3,name:"Усиленное стекловолокно",material:"Композит",price:1100,requiredLevel:4,maxTension:88,rodStrength:.84,pullSpeed:1.08,durability:120,visualId:"rod-03"},
  {id:"rod-04",tier:4,name:"Телескопический композит",material:"Композит",price:2400,requiredLevel:6,maxTension:96,rodStrength:.92,pullSpeed:1.12,durability:130,visualId:"rod-04"},
  {id:"rod-05",tier:5,name:"Углеволоконный бланк",material:"Карбон",price:4800,requiredLevel:9,maxTension:104,rodStrength:1,pullSpeed:1.16,durability:145,visualId:"rod-05"},
  {id:"rod-06",tier:6,name:"Высокомодульный карбон",material:"Высокомодульный карбон",price:8500,requiredLevel:13,maxTension:112,rodStrength:1.08,pullSpeed:1.20,durability:160,visualId:"rod-06"},
  {id:"rod-07",tier:7,name:"Профессиональный карбон",material:"Профессиональный карбон",price:14500,requiredLevel:18,maxTension:120,rodStrength:1.16,pullSpeed:1.24,durability:180,visualId:"rod-07"},
  {id:"rod-08",tier:8,name:"Нанокомпозит",material:"Нанокомпозит",price:23000,requiredLevel:24,maxTension:128,rodStrength:1.25,pullSpeed:1.28,durability:205,visualId:"rod-08"},
  {id:"rod-09",tier:9,name:"Карбон с графеновым усилением",material:"Карбон / графен",price:36000,requiredLevel:31,maxTension:138,rodStrength:1.35,pullSpeed:1.32,durability:230,visualId:"rod-09"},
  {id:"rod-10",tier:10,name:"Графеновый трофейный бланк",material:"Графеновый композит",price:55000,requiredLevel:40,maxTension:150,rodStrength:1.48,pullSpeed:1.36,durability:260,visualId:"rod-10"}
]);

export const BAITS = Object.freeze([
  {id:"bait-worm",name:"Червь",price:8,requiredLevel:1},
  {id:"bait-maggot",name:"Опарыш",price:12,requiredLevel:2},
  {id:"bait-corn",name:"Кукуруза",price:16,requiredLevel:3},
  {id:"bait-pearl-barley",name:"Перловка",price:18,requiredLevel:4},
  {id:"bait-dough",name:"Тесто",price:22,requiredLevel:5},
  {id:"bait-bloodworm",name:"Мотыль",price:28,requiredLevel:7},
  {id:"bait-boilie",name:"Бойл",price:45,requiredLevel:10},
  {id:"bait-minnow",name:"Живец",price:60,requiredLevel:14}
]);

const locationRows = [
  ["Камышовое озеро","Начальные воды","Тихий пруд и камышовые берега"],
  ["Старый затон","Начальные воды","Тихая заводь со слабым течением"],
  ["Лесная заводь","Начальные воды","Лесной водоём с коряжником"],
  ["Мельничный пруд","Начальные воды","Небольшой пруд у старой мельницы"],
  ["Речная излучина","Средние реки","Поворот реки с умеренным течением"],
  ["Берёзовый плёс","Средние реки","Открытый плёс и глубокие бровки"],
  ["Тростниковый залив","Средние реки","Заросший залив с осторожной рыбой"],
  ["Нижнее течение","Средние реки","Широкая река с сильной струёй"],
  ["Каменистый перекат","Средние реки","Быстрая вода и каменистое дно"],
  ["Глубокий карьер","Средние реки","Холодная глубокая вода"],
  ["Большая пойма","Большие реки","Разливы и протоки большой реки"],
  ["Сосновая протока","Большие реки","Тёмная вода под сосновым берегом"],
  ["Северная река","Большие реки","Холодное течение и крупная рыба"],
  ["Горная река","Большие реки","Быстрая прозрачная вода"],
  ["Озеро туманных холмов","Большие реки","Большой озёрный простор"],
  ["Дельта","Экзотические воды","Сеть широких речных рукавов"],
  ["Тропический залив","Экзотические воды","Тёплая вода и густая растительность"],
  ["Амазонская протока","Амазония","Мощное течение тропической реки"],
  ["Амазонская заводь","Амазония","Глубокая заводь с трофейной рыбой"],
  ["Большая Амазонка","Амазония","Широкая полноводная река"],
  ["Чёрная лагуна","Амазония","Тёмная вода и редкие виды"],
  ["Затопленный лес","Амазония","Корни и затопленные деревья"],
  ["Северный плёс","Северные воды","Холодный открытый берег"],
  ["Ледяная река","Северные воды","Сильное течение в морозном климате"],
  ["Полярное озеро","Северные воды","Глубокое озеро с ледяной водой"],
  ["Фьорд","Северные воды","Глубокий морской залив"],
  ["Северное побережье","Северные воды","Открытая холодная вода"],
  ["Океанский берег","Океан","Прибой и сильные волны"],
  ["Океанская банка","Океан","Глубокая морская отмель"],
  ["Большой океан","Океан","Самые сложные условия и трофейная рыба"]
];

/** @type {readonly LocationDefinition[]} */
export const LOCATIONS = Object.freeze(locationRows.map(([name,region,description], index) => {
  const n=index+1;
  return Object.freeze({
    id:`loc-${String(n).padStart(2,"0")}`, name, region, description,
    requiredLevel:n===1?1:Math.ceil(1+(n-1)*1.35),
    background:`/assets/images/locations/loc-${String(n).padStart(2,"0")}.webp`,
    currentStrength:Number((0.08+n*0.035).toFixed(2)),
    biteMultiplier:Number(Math.max(.58,1.12-n*.014).toFixed(2)),
    trophyMultiplier:Number((1+n*.055).toFixed(2)),
    waterTemperature:Math.round(20-n*.72)
  });
}));
export const PROFILE_ICONS = Object.freeze(["angler-01","angler-02","angler-03","angler-04","angler-05","angler-06"]);
export const getRod = id => RODS.find(item=>item.id===id) || RODS[0];
export const getBait = id => BAITS.find(item=>item.id===id) || BAITS[0];
export const getLocation = id => LOCATIONS.find(item=>item.id===id) || LOCATIONS[0];
