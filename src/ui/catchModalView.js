const FISH_ASSET_BY_NAME = Object.freeze({
  "Карп": "fish.carp", "carp": "fish.carp",
  "Окунь": "fish.perch", "perch": "fish.perch",
  "Щука": "fish.pike", "pike": "fish.pike"
});
export function renderCatchModal(root, state, assets) {
  if (state.phase !== "CAUGHT" && state.phase !== "ESCAPED") {
    root.classList.add("hidden"); root.dataset.phase = ""; return;
  }
  root.classList.remove("hidden");
  if (root.dataset.phase === state.phase) return;
  root.dataset.phase = state.phase;
  const caught = state.phase === "CAUGHT";
  const fish = state.result?.fish;
  const title = caught ? "Улов!" : "Рыба ушла";
  const details = state.result?.reason || ((fish?.name || "Рыба") + " — " + (fish?.weight ?? "") + " кг");
  const fishKey = fish?.assetKey || FISH_ASSET_BY_NAME[fish?.name] || FISH_ASSET_BY_NAME[fish?.species];
  const image = caught ? (assets?.get(fishKey) || assets?.get("fish.carp")) : null;
  root.innerHTML = '<div class="modal-card"><h2></h2><p></p><button id="restart" type="button">Продолжить</button></div>';
  const card = root.querySelector(".modal-card");
  card.querySelector("h2").textContent = title;
  card.querySelector("p").textContent = details;
  if (image) {
    const img = document.createElement("img");
    img.className = "catch-fish"; img.src = image.src;
    img.alt = fish?.name ? "Пойманная рыба: " + fish.name : "Пойманная рыба";
    card.insertBefore(img, card.querySelector("h2"));
  }
}
