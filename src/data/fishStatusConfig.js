export const FISH_STATUS = Object.freeze({
 common:{label:"ОБЫЧНАЯ",price:1,xp:1,color:"#8998a4"},
 record:{label:"РЕКОРДНАЯ",price:1.25,xp:1.25,color:"#45c9d5"},
 trophy:{label:"ТРОФЕЙНАЯ",price:1.5,xp:1.5,color:"#e8bd56"},
 legendary:{label:"ЛЕГЕНДАРНАЯ",price:2,xp:2,color:"#bb75f2"},
 mythic:{label:"МИФИЧЕСКАЯ",price:3,xp:3,color:"#ff624b"}
});
export const FISH_STATUS_ROLLS=[
 {status:"mythic",chance:0.002},{status:"legendary",chance:0.018},
 {status:"trophy",chance:0.08},{status:"record",chance:0.20},{status:"common",chance:0.70}
];
export function rollFishStatus(random=Math.random){
 const roll=random();let edge=0;
 for(const item of FISH_STATUS_ROLLS){edge+=item.chance;if(roll<edge)return item.status;}
 return "common";
}
