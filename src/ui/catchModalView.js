const fmt=(v,d=3)=>Number(v||0).toFixed(d).replace(".",",");
const money=v=>Math.round(Number(v)||0).toLocaleString("ru-RU");
export function renderCatchModal(root,state,assets){
 if(state.phase!=="CAUGHT"&&state.phase!=="ESCAPED"){root.classList.add("hidden");root.dataset.phase="";return;}
 root.classList.remove("hidden");
 const caught=state.phase==="CAUGHT",fish=state.result?.fish||state.fish||{},name=fish.name||fish.species||"Рыба";
 const key=fish.assetKey||({"Карп":"fish.carp","Окунь":"fish.perch","Щука":"fish.pike"}[name])||"fish.carp";
 const image=caught?(assets?.get(key)||assets?.get("fish.carp")):null;
 const stamp=state.phase+"|"+fish.id+"|"+(image?.src||"");
 if(root.dataset.phase===stamp)return;root.dataset.phase=stamp;
 if(!caught){root.innerHTML='<section class="catch-window"><header class="catch-header"><b>🐟 РЫБА УШЛА</b><button data-catch="restart">×</button></header><p class="catch-escaped">'+(state.result?.reason||"Рыба сорвалась.")+'</p><button class="catch-primary" data-catch="restart">Продолжить рыбалку</button></section>';return;}
 const status=fish.status||"common",label=fish.statusLabel||"ОБЫЧНАЯ",weight=Number(fish.weight)||0,price=Number(fish.price)||Math.round(weight*(Number(fish.pricePerKg)||35)),xp=Number(fish.xp)||0;
 root.innerHTML='<section class="catch-window"><header class="catch-header"><b>🐟 УЛОВ</b><button class="catch-close" data-catch="store">×</button></header><div class="catch-columns"><div class="catch-fish-column"><div class="catch-image-frame rarity-'+status+'"></div><h2>'+name+'</h2></div><div class="catch-stats-column"><div class="catch-rarity rarity-'+status+'">'+label+'</div><div class="catch-stat"><span>⚖️ Вес</span><b>'+fmt(weight)+' кг.</b></div><div class="catch-stat"><span>🪙 Цена</span><b>'+money(price)+'</b></div><div class="catch-stat"><span>⭐ Опыт</span><b>'+money(xp)+' XP</b></div><small class="catch-price-kg">'+money(fish.pricePerKg||35)+' за кг</small></div></div><footer class="catch-actions"><button class="catch-store" data-catch="store">🎒 В рюкзак</button><button class="catch-sell" data-catch="sell">Продать</button></footer></section>';
 const frame=root.querySelector(".catch-image-frame");if(image){const img=document.createElement("img");img.src=image.src;img.alt=name;frame.appendChild(img);}else frame.textContent=fish.icon||"🐟";
}
