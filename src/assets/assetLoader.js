const ASSET_PATHS = Object.freeze({
  "location.quietPond": "/assets/images/locations/quiet-pond.webp",
  "rod.basic": "/assets/images/rods/float-rod-basic.webp",
  "rod.rod-01": "/assets/images/rods/rod-01.webp",
  "rod.rod-02": "/assets/images/rods/rod-02.webp",
  "rod.rod-03": "/assets/images/rods/rod-03.webp",
  "rod.rod-04": "/assets/images/rods/rod-04.webp",
  "rod.rod-05": "/assets/images/rods/rod-05.webp",
  "rod.rod-06": "/assets/images/rods/rod-06.webp",
  "rod.rod-07": "/assets/images/rods/rod-07.webp",
  "rod.rod-08": "/assets/images/rods/rod-08.webp",
  "rod.rod-09": "/assets/images/rods/rod-09.webp",\n  "rod.rod-10": "/assets/images/rods/rod-10.webp",
  "bobber.classic": "/assets/images/bobbers/classic-red-white.webp",
  "fish.carp": "/assets/images/fish/carp.webp",
  "fish.perch": "/assets/images/fish/perch.webp",
  "fish.pike": "/assets/images/fish/pike.webp",
  "ui.cast": "/assets/images/ui/cast.webp",
  "ui.reel": "/assets/images/ui/reel.webp",
  "ui.hook": "/assets/images/ui/hook.webp",
  "item.default": "/assets/images/items/default.webp"
});
const ASSET_GEOMETRY = Object.freeze({
  "rod.basic": Object.freeze({ sourceX: 0.5, sourceWidth: 0.42, buttY: 0.985, tipY: 0.018 }),
  "rod.rod-01": Object.freeze({ sourceX: 0.5, sourceWidth: 0.42, buttY: 0.985, tipY: 0.018 }),
  "rod.rod-02": Object.freeze({ sourceX: 0.5, sourceWidth: 0.40, buttY: 0.985, tipY: 0.018 }),
  "rod.rod-03": Object.freeze({ sourceX: 0.5, sourceWidth: 0.38, buttY: 0.985, tipY: 0.018 }),
  "rod.rod-04": Object.freeze({ sourceX: 0.5, sourceWidth: 0.36, buttY: 0.985, tipY: 0.018 }),
  "rod.rod-05": Object.freeze({ sourceX: 0.5, sourceWidth: 0.34, buttY: 0.985, tipY: 0.018 }),
  "rod.rod-06": Object.freeze({ sourceX: 0.5, sourceWidth: 0.32, buttY: 0.985, tipY: 0.018 }),
  "rod.rod-07": Object.freeze({ sourceX: 0.5, sourceWidth: 0.30, buttY: 0.985, tipY: 0.018 }),
  "rod.rod-08": Object.freeze({ sourceX: 0.5, sourceWidth: 0.28, buttY: 0.985, tipY: 0.018 }),
  "rod.rod-09": Object.freeze({ sourceX: 0.5, sourceWidth: 0.26, buttY: 0.985, tipY: 0.018 }),\n  "rod.rod-10": Object.freeze({ sourceX: 0.5, sourceWidth: 0.24, buttY: 0.985, tipY: 0.018 })
});
function fishSilhouette(fill, accent) {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 150"><path d="M36 76 C76 22 195 22 250 76 C195 128 76 128 36 76Z" fill="' + fill + '" stroke="#263b32" stroke-width="5"/><path d="M242 76 L300 34 L294 76 L300 118Z" fill="' + accent + '" stroke="#263b32" stroke-width="5"/><path d="M120 39 L157 10 L190 43 M125 111 L161 139 L192 108" fill="' + accent + '" stroke="#263b32" stroke-width="4"/><circle cx="75" cy="66" r="7" fill="#17251f"/></svg>';
  const image = new Image(); image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); return image;
}
const FISH_FALLBACKS = Object.freeze({
  "fish.carp": () => fishSilhouette("#b78a52", "#d5b66d"),
  "fish.perch": () => fishSilhouette("#87975c", "#d6a84c"),
  "fish.pike": () => fishSilhouette("#718b70", "#b8c6a0")
});
export class AssetLoader {
  constructor(paths = ASSET_PATHS) { this.paths = paths; this.images = new Map(); this.failed = new Set(); }
  loadAll() { return Promise.all(Object.entries(this.paths).map(([key, src]) => this.load(key, src))); }
  load(key, src = this.paths[key]) {
    if (!src) return Promise.resolve(null);
    if (this.images.has(key)) return Promise.resolve(this.images.get(key));
    const candidates = key === "location.quietPond" ? [src, src.replace(/\.webp$/i, ".jpg")] : [src];
    return new Promise(resolve => {
      const tryCandidate = index => {
        if (index >= candidates.length) { this.failed.add(key); const fallback = FISH_FALLBACKS[key]?.() || null; if (!fallback) { resolve(null); return; } fallback.onload = () => { this.images.set(key, fallback); resolve(fallback); }; fallback.onerror = () => resolve(null); if (fallback.complete && fallback.naturalWidth > 0) { this.images.set(key, fallback); resolve(fallback); } return; }
        const image = new Image(); image.decoding = "async";
        image.onload = () => { this.images.set(key, image); resolve(image); };
        image.onerror = () => tryCandidate(index + 1); image.src = candidates[index];
      };
      tryCandidate(0);
    });
  }
  get(key) { return this.images.get(key) || null; }
  path(key) { return this.paths[key] || null; }
  geometry(key) { return ASSET_GEOMETRY[key] || null; }
}
export const DEFAULT_ASSET_PATHS = ASSET_PATHS;
export const DEFAULT_ASSET_GEOMETRY = ASSET_GEOMETRY