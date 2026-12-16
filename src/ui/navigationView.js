import { RODS, BAITS, LOCATIONS, PROFILE_ICONS, getRod, getBait, getLocation } from "../data/gameCatalog.js";
import { xpForNextLevel } from "../services/gameActions.js";

const esc=value=>String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
const fmt=value=>Number(value||0).toLocaleString("ru-RU");

function panelContent(state) {
  const inv=state.inventory, profile=state.profile, activeLocation=getLocation(state.world.activeLocationId);
  if(state.ui.activePanel==="backpack") {
    const rods=inv.rods.map(item=>{const def=getRod(item.id);const active=inv.activeRodId===item.id;const repair=item.durability<def.durability?`<button data-action="repair-rod" data-id="${def.id}">Ремонт</button>`:"";return `<article class="nav-item"><div><b>${esc(def.name)}</b><small>Тир ${def.tier} · ${esc(def.material)} · Прочность ${Math.round(item.durability??def.durability)}%</small></div><div class="nav-item-actions"><button data-action="select-rod" data-id="${def.id}" ${active?"disabled":""}>${active?"Выбрано":"Выбрать"}</button>${repair}</div></article>`;}).join("");
    const baits=inv.baits.map(item=>{const def=getBait(item.id);return `<article class="nav-item"><div><b>${esc(def.name)}</b><small>В наличии: ${item.quantity}</small></div><button data-action="select-bait" data-id="${def.id}" ${inv.activeBaitId===def.id?"disabled":""}>Выбрать</button></article>`;}).join("");
    const fish=inv.keepnet.map(item=>`<article class="nav-item"><div><b>${esc(item.name)} · ${item.weight.toFixed(2)} кг</b><small>${item.trophy?"Трофей · ":""}Цена: ${fmt(item.price)} серебра</small></div><button data-action="sell-fish" data-id="${esc(item.id)}">Продать</button></article>`).join("");
    return `<section><h3>Удилища</h3>${rods||"<p>Нет снастей</p>"}<h3>Наживки</h3>${baits||"<p>Наживок нет</p>"}<h3>Садок · ${inv.keepnet.length}</h3>${fish||"<p>Пока пусто</p>"}</section>`;
  }
  if(state.ui.activePanel==="shop") {
    const rods=RODS.map(def=>{const owned=inv.rods.some(item=>item.id===def.id);return `<article class="nav-item"><div><b>Тир ${def.tier} · ${esc(def.name)}</b><small>${esc(def.material)} · Нагрузка ${def.maxTension} · ${fmt(def.price)} серебра · Уровень ${def.requiredLevel}</small></div><button data-action="buy-rod" data-id="${def.id}" ${owned?"disabled":""}>${owned?"В рюкзаке":"Купить"}</button></article>`;}).join("");
    const baits=BAITS.map(def=>`<article class="nav-item"><div><b>${esc(def.name)}</b><small>${fmt(def.price)} серебра за штуку · уровень ${def.requiredLevel}</small></div><button data-action="buy-bait" data-id="${def.id}">Купить ×10</button></article>`).join("");
    return `<section><h3>Удилища</h3>${rods}<h3>Наживки</h3>${baits}</section>`;
  }
  if(state.ui.activePanel==="locations") {
    return `<section><p class="nav-current">Сейчас: <b>${esc(activeLocation.name)}</b></p>${LOCATIONS.map(loc=>{const unlocked=state.world.unlockedLocationIds.includes(loc.id);return `<article class="nav-item"><div><b>${String(LOCATIONS.indexOf(loc)+1).padStart(2,"0")} · ${esc(loc.name)}</b><small>${esc(loc.region)} · уровень ${loc.requiredLevel} · ${esc(loc.description)}</small></div><button data-action="change-location" data-id="${loc.id}" ${!unlocked||state.world.activeLocationId===loc.id?"disabled":""}>${state.world.activeLocationId===loc.id?"Здесь":unlocked?"Перейти":"Закрыта"}</button></article>`;}).join("")}</section>`;
  }
  const need=xpForNextLevel(profile.level), progress=Math.min(100,profile.xp/need*100), rod=getRod(inv.activeRodId);
  return `<section class="profile-summary"><div class="profile-emblem">${esc(profile.iconId.replace("angler-",""))}</div><div><h3>${esc(profile.name)}</h3><b>Уровень ${profile.level}</b><small>${fmt(profile.xp)} / ${fmt(need)} опыта</small><div class="xp-track"><i style="width:${progress}%"></i></div></div></div><div class="profile-stats"><span>Улов <b>${profile.stats.caught}</b></span><span>Продано <b>${profile.stats.sold}</b></span><span>Рекорд <b>${Number(profile.stats.largestCatch||0).toFixed(2)} кг</b></span><span>Локации <b>${state.world.unlockedLocationIds.length}/30</b></span><span>Удилище <b>Тир ${rod.tier}</b></span></div><h3>Значок профиля</h3><div class="profile-icons">${PROFILE_ICONS.map(id=>`<button data-action="profile-icon" data-id="${id}" class="${profile.iconId===id?"selected":""}" aria-label="Значок ${id}">${id.slice(-2)}</button>`).join("")}</div></section>`;
}

export function renderNavigation(root,state) {
  if(!root) return;
  const panel=state.ui?.activePanel||null;
  const signature=JSON.stringify({panel,silver:state.economy?.silver,level:state.profile?.level,xp:state.profile?.xp,icon:state.profile?.iconId,rod:state.inventory?.activeRodId,bait:state.inventory?.activeBaitId,rods:state.inventory?.rods,baits:state.inventory?.baits,fish:state.inventory?.keepnet,loc:state.world?.activeLocationId,unlocked:state.world?.unlockedLocationIds,stats:state.profile?.stats,notice:state.ui?.notice});
  if(root.dataset.signature===signature) return;
  root.dataset.signature=signature;
  const labels=[["backpack","Рюкзак"],["shop","Магазин"],["locations","Локации"],["profile","Профиль"]];
  root.innerHTML=`<div class="game-nav">${labels.map(([id,label])=>`<button data-panel="${id}" class="${panel===id?"active":""}">${label}</button>`).join("")}<span class="nav-currency">${fmt(state.economy?.silver)} серебра</span></div>${state.ui?.notice?`<div class="nav-notice">${esc(state.ui.notice)}</div>`:""}${panel?`<div class="game-panel"><header><b>${labels.find(([id])=>id===panel)?.[1]}</b><button data-action="close-panel" aria-label="Закрыть">×</button></header><div class="game-panel-content">${panelContent(state)}</div></div>`:""}`;
}

export function handleNavigationClick(event,state,actions) {
  const panelButton=event.target.closest("[data-panel]");
  if(panelButton){state.ui.activePanel=panelButton.dataset.panel;return {handled:true};}
  const button=event.target.closest("[data-action]");
  if(!button)return {handled:false};
  const id=button.dataset.id, action=button.dataset.action;
  if(action==="close-panel"){state.ui.activePanel=null;return {handled:true};}
  const fn=actions[action];
  if(!fn)return {handled:false};
  const result=fn(id);
  return {handled:true,result};
}
