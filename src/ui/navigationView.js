import { SHOP_CATALOG } from "../data/shopCatalog.js";
import { LOCATION_CATALOG } from "../data/locationCatalog.js";
import { EQUIPMENT_CATALOG, getCatalogItem } from "../equipment/catalog.js";

const NAV = [["backpack","Рюкзак","▣"],["shop","Магазин","♜"],["locations","Локации","⌖"],["profile","Профиль","◉"]];
const el = (tag, className, text) => { const node=document.createElement(tag); if(className)node.className=className; if(text!==undefined)node.textContent=text; return node; };
export function mountNavigation(navRoot, panelRoot, store, services) {
  let active = null;
  function close(){active=null;render();}
  function render(){
    const state=store.getState();
    navRoot.replaceChildren();
    for(const [id,label,glyph] of NAV){const button=el("button","game-nav-button");button.type="button";button.dataset.panel=id;button.setAttribute("aria-label",label);button.title=label;button.append(el("span","nav-glyph",glyph),el("span","nav-label",label));navRoot.append(button);}
    panelRoot.classList.toggle("hidden",!active);
    if(!active){panelRoot.replaceChildren();return;}
    const card=el("section","game-panel-card");
    const header=el("header","game-panel-header");header.append(el("h2","",NAV.find(([id])=>id===active)?.[1]||""));const closeButton=el("button","game-panel-close","×");closeButton.type="button";closeButton.dataset.close="1";header.append(closeButton);card.append(header);
    const content=el("div","game-panel-content");
    content.append(el("p","game-panel-message",""));
    if(active==="profile") renderProfile(content,state,services);
    if(active==="locations") renderLocations(content,state,services);
    if(active==="shop") renderShop(content,state,services);
    if(active==="backpack") renderBackpack(content,state,services);
    card.append(content);panelRoot.replaceChildren(card);
  }
  navRoot.addEventListener("click",event=>{const button=event.target.closest("[data-panel]");if(button){active=button.dataset.panel;render();}});
  panelRoot.addEventListener("click",event=>{
    if(event.target.closest("[data-close]")||event.target===panelRoot){close();return;}
    const action=event.target.closest("[data-action]");if(!action)return;
    const {action:kind,id}=action.dataset;let result;
    if(kind==="buy")result=services.buy(id,Number(action.dataset.quantity)||1);
    if(kind==="equip")result=services.equip(id);
    if(kind==="repair")result=services.repairEquipment(id);
    if(kind==="bait")result=services.selectBait(id);
    if(kind==="location")result=services.selectLocation(id);
    if(kind==="avatar")result=services.setAvatar(id);
    if(kind==="sell-all")result=services.sellAll();
    if(kind==="sell-fish")result=services.sellCatch(id);
    if(kind==="food")result=services.useFood(id);
    if(result&&!result.ok)panelRoot.querySelector(".game-panel-message").textContent=result.reason;
    else render();
  });
  const unsubscribe=store.subscribe(render);
  render();
  return ()=>{unsubscribe();navRoot.replaceChildren();panelRoot.replaceChildren();};
}
function renderProfile(root,state,services){
  const p=state.profile;
  root.append(el("p","profile-level","Уровень "+p.level+" · "+p.experience+" XP"));
  root.append(el("p","", "Энергия: "+p.energy+" / "+p.maxEnergy));
  root.append(el("p","","Серебро: "+p.silver));
  root.append(el("p","","Уловов: "+p.catches+" · Общий вес: "+Number(p.totalWeight||0).toFixed(1)+" кг"));
  root.append(el("p","","Рекорд: "+(p.bestCatch?.name||"—")+" "+(p.bestCatch?.weight||"")+" кг"));
  root.append(el("p","","Открыто локаций: "+state.location.unlockedIds.length+" / "+LOCATION_CATALOG.length));
  const activeSlot=state.equipment.equipped.activeMain;
  const activeRod=getCatalogItem(state.equipment.equipped[activeSlot]);
  root.append(el("p","","Активная снасть: "+(activeRod?activeRod.name+(activeRod.tier?" · тир "+activeRod.tier:""):"—")));
  const avatars=el("div","avatar-choices");
  for(const id of ["angler-01","angler-02","angler-03","angler-04"]){const b=el("button","",id.replace("angler-","Значок "));b.dataset.action="avatar";b.dataset.id=id;b.type="button";avatars.append(b);}
  root.append(avatars);
}
function renderLocations(root,state){
  for(const location of LOCATION_CATALOG){
    const unlocked=state.location.unlockedIds.includes(location.id);
    const row=el("div","game-list-row");row.append(el("span","",location.name+" · ур. "+location.requiredLevel));
    const button=el("button","",unlocked?"Выбрать":"Закрыта");button.type="button";button.disabled=!unlocked;button.dataset.action="location";button.dataset.id=location.id;row.append(button);root.append(row);
  }
}
function renderShop(root,state){
  for(const item of SHOP_CATALOG){
    const owned=state.equipment.owned.includes(item.id);
    const row=el("div","game-list-row");row.append(el("span","",item.name+" · "+item.price+" серебра · уровень "+item.requiredLevel));
    const button=el("button","",owned&&item.stockType==="equipment"?"Куплено":"Купить");button.type="button";button.dataset.action="buy";button.dataset.id=item.id;button.disabled=(owned&&item.stockType==="equipment")||state.profile.level<item.requiredLevel||state.profile.silver<item.price;row.append(button);root.append(row);
  }
}
function renderBackpack(root,state,services){
  for(const item of EQUIPMENT_CATALOG.filter(item=>state.equipment.owned.includes(item.id))){
    const row=el("div","game-list-row");
    const durability=Math.round(Number(state.inventory.durability[item.id]??100));
    const wearLabel=["rod","spinning","trolling"].includes(item.slot)?" · износ "+durability+"%":"";
    row.append(el("span","",item.name+(item.slot==="bait"?" · запас: "+(state.inventory.baits[item.id]||0):wearLabel)));
    const button=el("button","",item.slot==="bait"?"Выбрать":"Надеть");button.type="button";button.dataset.action=item.slot==="bait"?"bait":"equip";button.dataset.id=item.id;row.append(button);
    if(["rod","spinning","trolling"].includes(item.slot)&&durability<100){
      const repair=el("button","","Восстановить");repair.type="button";repair.dataset.action="repair";repair.dataset.id=item.id;row.append(repair);
    }
    root.append(row);
  }
  root.append(el("h3","","Еда"));
  for(const item of SHOP_CATALOG.filter(item=>item.stockType==="food" && (state.inventory.food[item.id]||0)>0)){
    const row=el("div","game-list-row");row.append(el("span","",item.name+" · "+state.inventory.food[item.id]+" шт. · +"+item.energy+" энергии"));
    const use=el("button","","Использовать");use.type="button";use.dataset.action="food";use.dataset.id=item.id;row.append(use);root.append(row);
  }
  root.append(el("h3","","Садок · "+state.inventory.sack.length+" рыб"));
  const statusNames={common:"Обычная",record:"Рекордная",trophy:"Трофейная",legendary:"Легендарная",mythic:"Мифическая"};
  for(const fish of state.inventory.sack){
    const row=el("div","game-list-row fish-row");
    const weight=Number(fish.weight)||0;
    const price=Math.round(weight*(Number(fish.pricePerKg)||35));
    row.append(el("span","",fish.name+" · "+weight.toFixed(2).replace(".",",")+" кг · "+(statusNames[fish.status]||"Обычная")+" · "+price+" серебра"));
    const sellOne=el("button","","Продать");sellOne.type="button";sellOne.dataset.action="sell-fish";sellOne.dataset.id=fish.id;row.append(sellOne);root.append(row);
  }
  const sell=el("button","","Продать весь улов");sell.type="button";sell.dataset.action="sell-all";root.append(sell);

}
