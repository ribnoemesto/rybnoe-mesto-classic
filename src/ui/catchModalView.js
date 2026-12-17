import { PROGRESSION_CONFIG } from "../state/profile.js";
const FISH_ASSET_BY_NAME = Object.freeze({ "Карп": "fish.carp", carp: "fish.carp", "Окунь": "fish.perch", perch: "fish.perch", "Щука": "fish.pike", pike: "fish.pike" });
function fmt(value, digits = 1) { return Number.isFinite(Number(value)) ? Number(value).toFixed(digits).replace(".", ",") : "—"; }
function number(value) { return Math.round(Number(value) || 0).toLocaleString("ru-RU"); }

export function renderCatchModal(root, state, assets) {
  if (state.phase !== "CAUGHT" && state.phase !== "ESCAPED") { root.classList.add("hidden"); root.dataset.phase = ""; return; }
  root.classList.remove("hidden");
  const caught = state.phase === "CAUGHT", fish = state.result?.fish || state.fish || {}, name = fish.name || fish.species || "Рыба";
  const weight = Number(fish.weight), pricePerKg = Number(fish.pricePerKg ?? fish.price_per_kg ?? 35);
  const price = Number(fish.price ?? fish.totalPrice ?? (Number.isFinite(weight) ? weight * pricePerKg : NaN));
  const baseXp = Number(fish.xp ?? fish.experience ?? (Number.isFinite(weight) ? Math.round(weight * 12) : NaN));
  const xp = Number.isFinite(baseXp) ? Math.round(baseXp * (PROGRESSION_CONFIG.statusXpMultiplier[String(fish.status || "common").toLowerCase()] || 1)) : NaN;
  const key = fish.assetKey || FISH_ASSET_BY_NAME[name] || FISH_ASSET_BY_NAME[fish.species];
  const image = caught ? (assets?.get(key) || assets?.get("fish.carp")) : null;
  const sold = Boolean(state.result?.sold), kept = Boolean(state.result?.kept);
  const renderKey = [state.phase, image?.src || "no-image", sold, kept, state.result?.receipt?.isRecord, fish.status].join("|");
  if (root.dataset.phase === renderKey) return;
  root.dataset.phase = renderKey;
  root.innerHTML = '<div class="modal-card"><h2></h2><div class="catch-content"></div><div class="catch-actions"></div></div>';
  const card = root.querySelector(".modal-card"), content = card.querySelector(".catch-content"), actions = card.querySelector(".catch-actions");
  card.querySelector("h2").textContent = caught ? "Улов!" : "Рыба ушла";
  if (image) { const img = document.createElement("img"); img.className = "catch-fish"; img.src = image.src; img.alt = "Изображение рыбы: " + name; content.appendChild(img); }
  if (caught) {
    const heading = document.createElement("h3"); heading.className = "catch-name"; heading.textContent = name; content.appendChild(heading);
    const stats = document.createElement("p"); stats.className = "catch-stats";
    stats.textContent = "Вес: " + fmt(weight) + " кг · Цена: " + (Number.isFinite(price) ? number(price) + " серебра" : "—") + " · Опыт: " + (Number.isFinite(xp) ? number(xp) : "—") + " XP";
    content.appendChild(stats);
    if (sold) {
      if (state.result.receipt?.isRecord) {
        const record = document.createElement("p"); record.className = "catch-record"; record.textContent = "Новый рекорд веса!"; content.appendChild(record);
      }
      const balance = document.createElement("p"); balance.className = "catch-balance";
      balance.textContent = "Получено: +" + number(state.result.receipt?.price) + " серебра · +" + number(state.result.receipt?.experience) + " XP";
      content.appendChild(balance);
      const totals = document.createElement("p"); totals.className = "catch-totals";
      totals.textContent = "Баланс: " + number(state.profile.silver) + " серебра · Уровень " + state.profile.level + " · Уловов: " + state.profile.catches;
      content.appendChild(totals);
    } else if (kept) {
      const saved = document.createElement("p"); saved.className = "catch-balance"; saved.textContent = "Рыба сохранена в садке."; content.appendChild(saved);
    } else {
      const keep = document.createElement("button"); keep.id = "keep-catch"; keep.type = "button"; keep.textContent = "Оставить в садке"; actions.appendChild(keep);
      const sell = document.createElement("button"); sell.id = "sell-catch"; sell.type = "button"; sell.textContent = "Продать улов"; actions.appendChild(sell);
    }
  } else {
    const reason = document.createElement("p"); reason.textContent = state.result?.reason || "Рыба сорвалась."; content.appendChild(reason);
  }
  const restart = document.createElement("button"); restart.id = "restart"; restart.type = "button"; restart.textContent = "Продолжить"; actions.appendChild(restart);
}
