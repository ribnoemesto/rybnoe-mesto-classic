import { ITEMS } from "../data/itemCatalog.js";
const byId=id=>ITEMS.find(item=>item.id===id);
export function getEffectiveFishingStats(player){
 const eq=player?.equipment||{};
 const active=player?.activeTackle||"rod";\n const primary=byId(eq[active])||byId(eq.rod)||byId(eq.spinning)||byId(eq.trolling)||null;
 const hook=byId(eq.hook),bait=byId(eq.bait),feed=byId(eq.feed),net=byId(eq.net);
 const primaryMax=Number(primary?.maxWeight)||Infinity,hookMax=Number(hook?.maxWeight)||Infinity;
 return {
  primary,hook,bait,feed,net,
  maxWeight:Math.min(primaryMax,hookMax),
  castDistance:(Number(primary?.castDistance)||1)*(Number(eq.line?byId(eq.line)?.castDistance:1)||1),
  biteSpeed:(Number(primary?.biteSpeed)||0)+(Number(bait?.biteBonus)||0)+(Number(feed?.biteBonus)||0),
  rareBonus:(Number(primary?.rareBonus)||0)+(Number(bait?.rareBonus)||0)+(Number(feed?.rareBonus)||0),
  landingBonus:Number(net?.landingBonus)||0,
  reelSpeed:1+(Number(net?.landingBonus)||0),
  tensionMultiplier:1
 };
}
export function hasPrimaryTackle(player){const eq=player?.equipment||{};return Boolean(byId(eq.rod)||byId(eq.spinning)||byId(eq.trolling));}
