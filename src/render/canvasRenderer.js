import { drawWaterScene } from "./waterSceneRenderer.js";
import { drawTackle } from "./tackleRenderer.js";

export function renderCanvas(ctx, w, h, state, now) {
  drawWaterScene(ctx, w, h, state, now);
  drawTackle(ctx, w, h, state, now);
}
