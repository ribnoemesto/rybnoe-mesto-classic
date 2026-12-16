import { drawWaterScene } from "./waterSceneRenderer.js";
import { drawTackle } from "./tackleRenderer.js";

export function renderCanvas(ctx, w, h, state, now, assets) {
  drawWaterScene(ctx, w, h, state, now, assets);
  drawTackle(ctx, w, h, state, now, assets);
}
