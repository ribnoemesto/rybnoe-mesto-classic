export function renderHud(root,state) {
  const labels={WAITING:"Ожидание поклёвки",PRE_BITE:"Поплавок шевелится — жди!",BITE:"ПОКЛЁВКА! Подсекай!",REELING:"Вываживание",CAUGHT:"Рыба поймана",ESCAPED:"Рыба ушла"};
  const reason=state.result?.reason?'<p class="reason">'+state.result.reason+'</p>':"";
  root.innerHTML='<div class="status">'+(labels[state.phase]||state.phase)+'</div><div class="meters"><span>Натяжение: '+Math.round(state.line.tension)+'%</span><span>Подтягивание: '+Math.round(state.line.progress)+'%</span></div>'+reason+
    (state.phase==="WAITING"||state.phase==="PRE_BITE"||state.phase==="BITE"?'<button id="hook">Подсечь</button>':state.phase==="REELING"?'<button id="pull">Удерживай, чтобы тянуть</button>':'<button id="again">Забросить снова</button>');
}