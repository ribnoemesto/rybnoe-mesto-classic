export function renderCatchModal(root, state) {
  if (state.phase !== "CAUGHT" && state.phase !== "ESCAPED") {
    root.classList.add("hidden");
    root.dataset.phase = "";
    return;
  }

  root.classList.remove("hidden");
  if (root.dataset.phase === state.phase) return;

  root.dataset.phase = state.phase;
  const title = state.phase === "CAUGHT" ? "Улов!" : "Рыба ушла";
  const details = state.result?.reason
    || ((state.result?.fish?.name || "Рыба") + " — " + (state.result?.fish?.weight || "") + " кг");
  root.innerHTML = '<div class="modal-card"><h2>' + title + '</h2><p>' + details
    + '</p><button id="restart" type="button">Продолжить</button></div>';
}
