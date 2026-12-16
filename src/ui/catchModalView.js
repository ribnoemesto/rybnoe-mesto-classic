export function renderCatchModal(root, state, assets) {
  if (state.phase !== "CAUGHT" && state.phase !== "ESCAPED") {
    root.classList.add("hidden"); root.dataset.phase = ""; return;
  }
  root.classList.remove("hidden");
  if (root.dataset.phase === state.phase) return;
  root.dataset.phase = state.phase;
  const caught = state.phase === "CAUGHT";
  const title = caught ? "Улов!" : "Рыба ушла";
  const fish = state.result?.fish;
  const details = state.result?.reason || ((fish?.name || "Рыба") + " — " + (fish?.weight || "") + " кг");
  const image = caught ? assets?.get("fish.carp") : null;
  const art = image ? '<img class="catch-fish" src="' + image.src + '" alt="' + (fish?.name || "Пойманная рыба") + '">' : "";
  root.innerHTML = '<div class="modal-card">' + art + '<h2>' + title + '</h2><p>' + details
    + '</p><button id="restart" type="button">Продолжить</button></div>';
}
