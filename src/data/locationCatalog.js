/** @typedef {{id:string,name:string,region:string,requiredLevel:number,requiredRodTier:number,difficulty:number,water:string,current:number,biteRate:number,trophyMultiplier:number,backgroundKey:string|null}} LocationDefinition */
export const LOCATION_CATALOG = Object.freeze([
  ["quiet-pond","Тихий пруд","Центральные земли",1,1,1,"Пруд",0.1,1,1,"location.quietPond"],
  ["old-backwater","Старый затон","Центральные земли",2,1,1,"Затон",0.15,.98,1.05,null],
  ["willow-bank","Ивовый берег","Центральные земли",3,1,2,"Река",0.25,.95,1.08,null],
  ["forest-lake","Лесное озеро","Северный край",4,2,2,"Озеро",0.2,.92,1.12,null],
  ["reed-marsh","Камышовые плёсы","Северный край",5,2,2,"Пойма",0.3,.9,1.15,null],
  ["mill-river","Мельничная река","Северный край",6,2,3,"Река",.45,.88,1.2,null],
  ["deep-lake","Глубокое озеро","Северный край",8,3,3,"Озеро",.25,.85,1.25,null],
  ["rocky-river","Каменистая река","Горный край",10,3,4,"Горная река",.7,.82,1.3,null],
  ["mountain-reservoir","Горное водохранилище","Горный край",12,4,4,"Водохранилище",.35,.8,1.35,null],
  ["pine-river","Сосновая протока","Горный край",14,4,4,"Протока",.55,.78,1.4,null],
  ["great-river","Большая река","Восточные земли",16,5,5,"Река",.8,.76,1.5,null],
  ["floodplain","Весенняя пойма","Восточные земли",18,5,5,"Пойма",.65,.74,1.55,null],
  ["delta","Речная дельта","Восточные земли",20,5,5,"Дельта",.6,.72,1.6,null],
  ["canyon-river","Река в каньоне","Горный край",22,6,6,"Быстрая река",1,.7,1.7,null],
  ["black-lake","Чёрное озеро","Западные земли",24,6,6,"Глубокое озеро",.4,.68,1.8,null],
  ["coastal-lagoon","Прибрежная лагуна","Южное побережье",26,6,6,"Лагуна",.35,.66,1.9,null],
  ["mangrove-coast","Мангровый берег","Южное побережье",28,7,7,"Прибрежные воды",.5,.64,2,null],
  ["tropical-river","Тропическая река","Южное побережье",30,7,7,"Тропическая река",.8,.62,2.1,null],
  ["amazon-tributary","Приток Амазонки","Амазония",32,7,7,"Приток",.9,.6,2.2,null],
  ["amazon-jungle","Амазонская заводь","Амазония",35,8,8,"Заводь",.45,.58,2.35,null],
  ["amazon-main","Большая Амазонка","Амазония",38,8,8,"Полноводная река",1.2,.56,2.5,null],
  ["amazon-rapids","Амазонские пороги","Амазония",41,8,9,"Пороги",1.6,.53,2.7,null],
  ["ocean-bay","Океанская бухта","Океан",44,9,9,"Морская бухта",.7,.5,2.9,null],
  ["open-sea","Открытое море","Океан",47,9,9,"Море",1,.48,3.1,null],
  ["northern-fjord","Северный фьорд","Северный океан",50,9,9,"Холодное море",1.1,.46,3.3,null],
  ["ice-coast","Ледяной берег","Северный океан",53,10,10,"Ледяная вода",.8,.44,3.5,null],
  ["polar-river","Полярная река","Северный океан",56,10,10,"Холодная река",1.3,.42,3.7,null],
  ["stormy-sea","Штормовое море","Северный океан",60,10,10,"Штормовое море",1.8,.4,4,null],
  ["deep-ocean","Глубокий океан","Северный океан",65,10,10,"Глубокий океан",1.5,.38,4.4,null],
  ["legendary-trench","Легендарная впадина","Северный океан",70,10,10,"Океанская впадина",2,.35,5,null]
].map(([id,name,region,requiredLevel,requiredRodTier,difficulty,water,current,biteRate,trophyMultiplier,backgroundKey]) => Object.freeze({
  id,name,region,requiredLevel,requiredRodTier,difficulty,water,current,biteRate,trophyMultiplier,backgroundKey
})));
export const getLocation = id => LOCATION_CATALOG.find(location => location.id === id) || null;
