const FISH_ASSET_BY_NAME = Object.freeze({ "Карп": "fish.carp", carp: "fish.carp", "Окунь": "fish.perch", perch: "fish.perch", "Щука": "fish.pike", pike: "fish.pike" });
function fmt(value, digits = 1) { return Number.isFinite(Number(value)) ? Number(value).toFixed(digits).replace(".", ",") : "—"; }
export function renderCatchModal(root, state, assets) {
  if (state.phase !== "CAUGHT" && state.phase !== "ESCAPED") { root.classList.add("hidden"); root.dataset.phase = ""; return; }
  root.classList.remove("hidden");
  const caught = state.phase === "CAUGHT", fish = state.result?.fish || state.fish || {}, name = fish.name || fish.species || "Рыба";
  const weight = Number(fish.weight), pricePerKg = Number(fish.pricePerKg ?? fish.price_per_kg ?? 35);
  const price = Number(fish.price ?? fish.totalPrice ?? (Number.isFinite(weight) ? weight * pricePerKg : NaN));
  const xp = Number(fish.xp ?? fish.experience ?? (Number.isFinite(weight) ? Math.round(weight * 12) : NaN));
  const key = fish.assetKey || FISH_ASSET_BY_NAME[name] || FISH_ASSET_BY_NAME[fish.species];
  const image = caught ? (assets?.get(key) || assets?.get("fish.carp")) : null;
  const renderKey = state.phase + "|" + (image?.src || "no-image");
  if (root.dataset.phase === renderKey) return;
  root.dataset.phase = renderKey;
  root.innerHTML = '<div class="modal-card"><h2></h2><div class="catch-content"></div><button id="restart" type="button">Продолжить</button></div>';
  const card = root.querySelector(".modal-card"), content = card.querySelector(".catch-content");
  card.querySelector("h2").textContent = caught ? "Улов!" : "Рыба ушла";
  if (image) { const img = document.createElement("img"); img.className = "catch-fish"; img.src = image.src; img.alt = "Изображение рыбы: " + name; content.appendChild(img); }
  if (caught) {
    const heading = document.createElement("h3"); heading.className = "catch-name"; heading.textContent = name; content.appendChild(heading);
    const stats = document.createElement("p"); stats.className = "catch-stats";
    stats.textContent = "Вес: " + fmt(weight) + " кг · Цена: " + (Number.isFinite(price) ? Math.round(price).toLocaleString("ru-RU") + " серебра" : "—") + " · Опыт: " + (Number.isFinite(xp) ? Math.round(xp) : "—") + " XP";
    content.appendChild(stats);
  } else { const reason = document.createElement("p"); reason.textContent = state.result?.reason || "Рыба сорвалась."; content.appendChild(reason); }
}