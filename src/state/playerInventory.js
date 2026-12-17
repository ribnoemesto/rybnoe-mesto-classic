import { ITEMS, createPlayerInventory } from "../data/itemCatalog.js";
export { createPlayerInventory };
export function owns(player,item){return (player.items[item.id]||0)>0;}
export function buyItem(player,item,currency){
 if(player.level<item.level)return {ok:false,message:"Недостаточный уровень"};
 if(item.unique&&owns(player,item))return {ok:false,message:"Уже куплено"};
 const cost=currency==="gold"?item.gold:item.silver;
 if(cost<=0)return {ok:false,message:"Этот способ оплаты недоступен"};
 if(currency==="gold"){if(player.gold<cost)return {ok:false,message:"Недостаточно жетонов"};player.gold-=cost;}
 else {if(player.silver<cost)return {ok:false,message:"Недостаточно монет"};player.silver-=cost;}
 player.items[item.id]=item.unique?1:(player.items[item.id]||0)+ (item.qty&&item.id==="set_starter"?1:1);
 return {ok:true,message:"Покупка успешна"};
}
export function equipItem(player,item){
 if(!item.slot||!owns(player,item))return {ok:false,message:"Предмет нельзя экипировать"};
 player.equipment[item.slot]=item.id;if(["rod","spinning","trolling"].includes(item.slot))player.activeTackle=item.slot;return {ok:true,message:"Экипировано"};
}
export function sellValue(item){return Math.max(1,Math.floor((item.silver||0)*.35));}
export function inventoryCount(player,item){return player.items[item.id]||0;}
