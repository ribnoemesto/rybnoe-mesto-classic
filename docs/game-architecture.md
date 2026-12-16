# Единая архитектура «Рыбного места»

## Технологическая основа

Проект остаётся на JavaScript ES Modules + Vite + Canvas. TypeScript-компилятор не добавляется: контракты описываются JSDoc typedef и проверяются тестами Node.js. Игровой цикл и отрисовка остаются независимыми от окон интерфейса.

## Единое состояние

~~~js
{
  phase, elapsed, nextBiteAt, phaseElapsed,
  float, line, rod, reeling, fish, result, lastRipple,
  tackle: { rodId, rodVisualId, maxTension, rodStrength, pullSpeed },
  economy: { silver, gold },
  inventory: {
    rods: [{ id, durability }],
    baits: [{ id, quantity }],
    keepnet: [{ id, name, weight, price, xp, locationId, trophy }],
    activeRodId, activeBaitId
  },
  world: {
    activeLocationId,
    unlockedLocationIds,
    visitedLocationIds
  },
  profile: {
    name, iconId, level, xp,
    stats: { caught, sold, totalWeight, largestCatch, locationsVisited }
  },
  ui: { activePanel, notice }
}
~~~

Фазы, поплавок, леска, изгиб, рыба и вываживание принадлежат симуляции рыбалки. Системы меню не меняют их при открытии или закрытии окон. Активный ID удилища и наживки — единственные источники выбранных предметов; tackle содержит рассчитанный рабочий снимок активного удилища для физики и рендера.

## Контракты модулей

- src/data/gameCatalog.js — неизменяемые определения десяти удилищ, наживок, тридцати локаций и значков профиля. В каталоге удилищ нет катушек и параметров катушки.
- src/services/gameActions.js — игровые команды: покупка, выбор, расход наживки, ремонт, переход, начисление опыта, запись улова и продажа. Команды возвращают результат с ok/reason и меняют общее состояние только после проверки условий.
- src/state/gameState.js — фабрика нового состояния и начальные предметы.\n- src/state/gameStore.js — единый dispatch и подписки на изменения для UI и сервисов.
- src/state/persistence.js — версия сохранения v2, миграция сохранения v1 и восстановление вложенных значений по умолчанию.
- src/simulation — поклёвка, состояние рыбалки и вываживание. Параметры активной локации влияют на интервал клёва и сопротивление рыбы; параметры удилища — на предел нагрузки, жёсткость и скорость подтягивания.
- src/render — только визуализация Canvas. tackleRenderer.js использует отдельный визуальный профиль для каждого из десяти ID и не рисует катушку.
- src/ui/navigationView.js — компактная навигация и панели. Открытие панелей не меняет фазу рыбалки.
- src/main.js — композиционный корень: создаёт состояние, соединяет симуляцию, сервисы, сохранение и интерфейс.

## Потоки данных

1. Заброс проверяет и списывает одну единицу активной наживки.
2. Поклёвка переводит фазу в BITE; подсечка переводит её в REELING.
3. При CAUGHT улов ровно один раз помещается в садок, начисляется опыт и изнашивается активное удилище.
4. Продажа удаляет конкретную запись из садка и начисляет серебро.
5. Покупка удилища или наживки проверяет уровень и баланс, после чего добавляет предмет в инвентарь.
6. Выбор удилища обновляет характеристики снасти из каталога и учитывает износ; выбор снасти и наживки запрещён, пока леска находится в воде.
7. Переход доступен только в открытую локацию и после завершения активной поклёвки. Рендер получает новый activeLocationId, а симуляция — параметры воды.
8. Начисление опыта повышает уровень и открывает локации по requiredLevel.
9. Профильные изменения и все экономические операции сохраняются тем же persistence-модулем.

## Предлагаемая структура

~~~text
src/
  core/config.js
  data/gameCatalog.js
  state/gameState.js
  state/persistence.js
  services/gameActions.js
  simulation/biteCalculator.js
  simulation/fishingStateMachine.js
  simulation/reelingPhysics.js
  render/canvasRenderer.js
  render/tackleRenderer.js
  render/waterSceneRenderer.js
  ui/hudView.js
  ui/navigationView.js
  ui/catchModalView.js
  assets/assetLoader.js
  main.js
assets/images/
  locations/loc-01.webp ... loc-30.webp
  rods/rod-01.webp ... rod-10.webp
  bobbers/
  fish/
  items/
  ui/
tests/
  gameActions.test.js
  rodVisualProfiles.test.js
  reelingPhysics.test.js
  persistence.test.js
~~~

## Визуальные ассеты, которые ещё нужны

Каталог задаёт пути к тридцати фонам assets/images/locations/loc-01.webp … loc-30.webp и десяти изображениям удилищ assets/images/rods/rod-01.webp … rod-10.webp. Отсутствующие изображения не подменяются чужими фотографиями: Canvas-отрисовка удилища остаётся резервным вариантом. Для каждой локации нужен отдельный чистый пейзаж без текста, панелей, значков и персонажей; для удилищ — отдельный бланк на прозрачном фоне, без катушки.

## Ограничения текущего этапа

Это связанное клиентское ядро для одиночной игры и локального сохранения. Серверная синхронизация аккаунтов, облачный инвентарь, рыночная торговля между игроками, полный каталог видов рыб и фактические фоновые изображения локаций требуют отдельных данных и ассетов и не считаются готовыми только из-за наличия записей каталога.
