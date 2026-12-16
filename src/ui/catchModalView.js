export function renderCatchModal(root,state) {
  if(state.phase!=="CAUGHT"&&state.phase!=="ESCAPED"){root.classList.add("hidden");return;}
  root.classList.remove("hidden");
  const title=state.phase==="CAUGHT"?"Улов!":"Рыба ушла";
  root.innerHTML='<div class="modal-card"><h2>'+title+'</h2><p>'+(state.result?.reason||((state.result?.fish?.name||"Рыба")+" — "+(state.result?.fish?.weight||"")+" кг"))+'</p><button id="restart">Продолжить</button></div>';
}