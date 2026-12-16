const ASSET_PATHS = Object.freeze({
  "location.reedsLake": "/assets/images/locations/reeds-lake.webp",
  "rod.basic": "/assets/images/rods/float-rod-basic.webp",
  "bobber.classic": "/assets/images/bobbers/classic-red-white.webp",
  "fish.carp": "/assets/images/fish/carp.webp",
  "ui.cast": "/assets/images/ui/cast.webp",
  "ui.reel": "/assets/images/ui/reel.webp",
  "ui.hook": "/assets/images/ui/hook.webp",
  "item.default": "/assets/images/items/default.webp"
});

export class AssetLoader {
  constructor(paths = ASSET_PATHS) {
    this.paths = paths;
    this.images = new Map();
    this.failed = new Set();
  }
  loadAll() {
    return Promise.all(Object.entries(this.paths).map(([key, src]) => this.load(key, src)));
  }
  load(key, src = this.paths[key]) {
    if (!src) return Promise.resolve(null);
    if (this.images.has(key)) return Promise.resolve(this.images.get(key));
    return new Promise(resolve => {
      const image = new Image();
      image.decoding = "async";
      image.onload = () => { this.images.set(key, image); resolve(image); };
      image.onerror = () => { this.failed.add(key); resolve(null); };
      image.src = src;
    });
  }
  get(key) { return this.images.get(key) || null; }
  path(key) { return this.paths[key] || null; }
}
export const DEFAULT_ASSET_PATHS = ASSET_PATHS;
