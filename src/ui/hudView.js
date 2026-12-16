export function renderHud(root,state) {
  if (!root.dataset.ready) {
    root.innerHTML = '<div class="status"></div><div class="meters"><span class="tension"></span><span class="progress"></span></div><p class="reason"></p><div class="action"></div>';
    root.dataset.ready = "1";
  }
  const labels={WAITING:"Ожидание поклёвки",PRE_BITE:"Поплавок шевелится — жди!",BITE:"ПОКЛЁВКА! Подсекай!",REELING:"Вываживание",CAUGHT:"Рыба поймана",ESCAPED:"Рыба ушла"};
  root.querySelector(".status").textContent=labels[state.phase]||state.phase;
  root.querySelector(".tension").textContent="Натяжение: "+Math.round(state.line.tension)+"%";
  root.querySelector(".progress").textContent="Подтягивание: "+Math.round(state.line.progress)+"%";
  root.querySelector(".reason").textContent=state.result?.reason||"";
  const action=root.querySelector(".action");
  const id=state.phase==="WAITING"||state.phase==="PRE_BITE"||state.phase==="BITE"?"hook":state.phase==="REELING"?"pull":state.phase==="CAUGHT"||state.phase==="ESCAPED"?"again":null;
  const label={hook:"Подсечь",pull:"Удерживай, чтобы тянуть",again:"Забросить снова"}[id];
  if(action.dataset.action!==String(id)){
    action.dataset.action=String(id);
    action.innerHTML=id?'<button id="'+id+'">'+label+'</button>':"";
  }
}