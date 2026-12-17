import { EQUIPMENT_CATALOG, EQUIPMENT_SLOTS, getCatalogItem } from "../equipment/catalog.js";

export function renderBackpack(root, state, activeTab = "rod") {
  const equipment = state.equipment;
  if (!equipment) { root.classList.add("hidden"); return; }
  root.classList.remove("hidden");
  const tab = EQUIPMENT_SLOTS.some(slot => slot.id === activeTab) ? activeTab : "rod";
  root.innerHTML = '<div class="backpack-card"><header><h2>Рюкзак</h2><button type="button" id="backpack-close" aria-label="Закрыть">×</button></header><nav class="backpack-tabs"></nav><div class="backpack-active"></div><div class="backpack-items"></div></div>';
  const tabs = root.querySelector(".backpack-tabs");
  for (const slot of EQUIPMENT_SLOTS) {
    const button = document.createElement("button"); button.type = "button"; button.dataset.tab = slot.id;
    button.textContent = slot.label; button.classList.toggle("selected", slot.id === tab); tabs.appendChild(button);
  }
  const equippedId = equipment.equipped[tab];
  const active = getCatalogItem(equippedId);
  root.querySelector(".backpack-active").textContent = active ? "Надето: " + active.name : "Ничего не экипировано";
  const list = root.querySelector(".backpack-items");
  const owned = new Set(equipment.owned || []);
  for (const item of EQUIPMENT_CATALOG.filter(entry => entry.slot === tab && owned.has(entry.id))) {
    const row = document.createElement("div"); row.className = "backpack-item";
    const info = document.createElement("span"); info.textContent = item.name + (item.maxWeight ? " · " + item.maxWeight + " кг" : "") + (item.requiredLevel ? " · уровень " + item.requiredLevel : "");
    const button = document.createElement("button"); button.type = "button"; button.dataset.equip = item.id;
    button.textContent = equippedId === item.id ? "Надето" : item.requiredLevel && state.profile.level < item.requiredLevel ? "Требуется уровень " + item.requiredLevel : "Надеть"; button.disabled = equippedId === item.id || (item.requiredLevel && state.profile.level < item.requiredLevel);
    row.append(info, button); list.appendChild(row);
  }
  if (!list.children.length) list.textContent = "В этом разделе пока нет предметов.";
}
