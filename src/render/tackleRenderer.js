function ellipsePath(ctx, x, y, radiusX, radiusY, rotation, startAngle, endAngle) {
  if (typeof ctx.ellipse === "function") {
    ctx.ellipse(x, y, radiusX, radiusY, rotation, startAngle, endAngle);
    return;
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(radiusX, radiusY);
  ctx.arc(0, 0, 1, startAngle, endAngle);
  ctx.restore();
}
function quadraticPoint(t, p0, p1, p2) {
  const u = 1 - t;
  return { x: u*u*p0.x + 2*u*t*p1.x + t*t*p2.x, y: u*u*p0.y + 2*u*t*p1.y + t*t*p2.y };
}
function drawBentRodSprite(ctx, image, base, control, tip, h, geometry = {}) {
  const segments = 40;
  const buttY = Math.max(0, Math.min(1, geometry.buttY ?? 0.985));
  const tipY = Math.max(0, Math.min(1, geometry.tipY ?? 0.018));
  const sourceX = Math.max(0, Math.min(1, geometry.sourceX ?? 0.5));
  const sourceWidth = Math.max(0.05, Math.min(1, geometry.sourceWidth ?? 0.42));
  const sourceLeft = (sourceX - sourceWidth / 2) * image.width;
  const sourceWidthPx = sourceWidth * image.width;
  const sourceHeight = Math.abs(buttY - tipY) * image.height;
  const rodWidth = Math.max(14, Math.min(30, h * 0.042, Math.hypot(tip.x - base.x, tip.y - base.y) * sourceWidthPx / Math.max(1, sourceHeight)));
  for (let i = 0; i < segments; i++) {
    const a = quadraticPoint(i / segments, base, control, tip);
    const b = quadraticPoint((i + 1) / segments, base, control, tip);
    const dx = b.x - a.x, dy = b.y - a.y;
    const segmentLength = Math.hypot(dx, dy) + 1.2;
    const sourceY = buttY > tipY
      ? buttY * image.height - (i + 1) * sourceHeight / segments
      : buttY * image.height + i * sourceHeight / segments;
    const safeY = Math.max(0, Math.min(image.height - 1, sourceY));
    const sliceHeight = Math.min(image.height - safeY, sourceHeight / segments + 1);
    ctx.save(); ctx.translate((a.x + b.x) / 2, (a.y + b.y) / 2);
    ctx.rotate(Math.atan2(dy, dx) + Math.PI / 2);
    ctx.drawImage(image, sourceLeft, safeY, sourceWidthPx, sliceHeight, -rodWidth / 2, -segmentLength / 2, rodWidth, segmentLength);
    ctx.restore();
  }
}
function drawBobber(ctx, image, x, surfaceY, height, submerge) {
  const immersion = Math.max(0, Math.min(1, submerge || 0));
  const width = Math.max(13, height * 0.78);
  const fullHeight = width * (image ? image.height / image.width : 2.5);
  const visibleRatio = 1 - immersion * 0.82;
  const visibleHeight = fullHeight * visibleRatio;
  const top = surfaceY - visibleHeight;
  ctx.save(); ctx.beginPath(); ctx.rect(x - width, -2, width * 2, Math.max(0, surfaceY + 2)); ctx.clip();
  if (image) {
    ctx.drawImage(image, 0, 0, image.width, image.height * visibleRatio, x - width / 2, top, width, visibleHeight);
  } else {
    ctx.translate(x, top);
    ctx.fillStyle = "#e9dfc2"; ctx.beginPath(); ellipsePath(ctx, 0, visibleHeight * .55, width * .28, visibleHeight * .48, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#c74636"; ctx.fillRect(-width * .22, 0, width * .44, visibleHeight * .35);
    ctx.fillStyle = "#f5eee0"; ctx.fillRect(-width * .22, visibleHeight * .35, width * .44, visibleHeight * .65);
  }
  ctx.restore();
  ctx.save(); ctx.strokeStyle = "rgba(220,239,226," + (0.5 - immersion * 0.16) + ")"; ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ellipsePath(ctx, x, surfaceY + 2, 8 + i * 7 + immersion * 5, 2 + i * .7, 0, 0, Math.PI * 2); ctx.stroke(); }
  ctx.restore();
}
export function drawTackle(ctx, w, h, state, now = 0, assets) {
  const bend = Math.max(0, Math.min(1, state.rod.bend || 0));
  const compactViewport = w < 700 || h < 500;
  const base = { x: w * 0.985, y: h * (compactViewport ? 0.91 : 1.025) };
  const tip = { x: w * (0.70 - bend * 0.105), y: h * (0.32 + bend * 0.12) };
  const control = { x: w * (0.87 - bend * 0.075), y: h * (0.64 + bend * 0.10) };
  const equippedId = state.equipment?.equipped?.[state.equipment?.equipped?.activeMain || "rod"];
  const rodAsset = state.equipment?.equipped?.activeMain === "rod" && equippedId === "rod.simple" ? "rod.basic" : "rod.basic";
  const rodImage = assets?.get(rodAsset);
  ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.strokeStyle = "rgba(4,14,14,.42)"; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(base.x, base.y); ctx.quadraticCurveTo(control.x, control.y, tip.x, tip.y); ctx.stroke();
  if (rodImage) {
    drawBentRodSprite(ctx, rodImage, base, control, tip, h, assets?.geometry?.(rodAsset));
    ctx.strokeStyle = "rgba(223,203,159,.72)"; ctx.lineWidth = 1.15;
    ctx.beginPath(); ctx.moveTo(base.x, base.y); ctx.quadraticCurveTo(control.x, control.y, tip.x, tip.y); ctx.stroke();
  } else {
    const shaft = ctx.createLinearGradient(base.x, base.y, tip.x, tip.y);
    shaft.addColorStop(0, "#30251d"); shaft.addColorStop(.18, "#96734d"); shaft.addColorStop(.48, "#343b35"); shaft.addColorStop(1, "#b9a77d");
    ctx.strokeStyle = shaft; ctx.lineWidth = 8.5; ctx.beginPath(); ctx.moveTo(base.x, base.y); ctx.quadraticCurveTo(control.x, control.y, tip.x, tip.y); ctx.stroke();
    ctx.strokeStyle = "rgba(225,205,157,.75)"; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(base.x - 2, base.y); ctx.quadraticCurveTo(control.x - 2, control.y, tip.x, tip.y); ctx.stroke();
  }
  ctx.save(); ctx.translate(base.x - 10, base.y - 4); ctx.rotate(-0.48);
  const grip = ctx.createLinearGradient(-10, 0, 10, 0); grip.addColorStop(0, "#211d19"); grip.addColorStop(.5, "#98724d"); grip.addColorStop(1, "#30271f");
  ctx.fillStyle = grip; ctx.beginPath(); ctx.rect(-10, -102, 20, 102); ctx.fill();
  ctx.strokeStyle = "#d2b77c"; ctx.lineWidth = 2; for (let y = -78; y < -12; y += 13) { ctx.beginPath(); ctx.moveTo(-8, y); ctx.lineTo(8, y); ctx.stroke(); }
  ctx.fillStyle = "#202b2b"; ctx.beginPath(); ellipsePath(ctx, 0, -116, 23, 16, -.25, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#9c8052"; ctx.beginPath(); ellipsePath(ctx, -2, -117, 14, 10, -.25, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#d7c18e"; ctx.lineWidth = 2; ctx.beginPath(); ellipsePath(ctx, -2, -117, 8, 6, -.25, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "#252b28"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(14, -111); ctx.lineTo(30, -94); ctx.stroke();
  ctx.fillStyle = "#765638"; ctx.beginPath(); ctx.arc(31, -92, 5, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  for (let i = 1; i <= 6; i++) {
    const p = quadraticPoint(i / 7, base, control, tip); ctx.strokeStyle = "#d6c394"; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(2, h * .004), 0, Math.PI * 2); ctx.stroke();
  }
  if (state.phase !== "READY") {
    const active = state.phase === "PRE_BITE" || state.phase === "BITE";
    const wiggle = active ? Math.sin(now * .035) * (state.phase === "BITE" ? 3.5 : 1.8) * (state.float.twitch || 0) : 0;
    const fx = state.float.x * w + (state.float.drift || 0) + wiggle;
    const surfaceY = state.float.y * h + (state.float.bob || 0);
    const immersion = Math.max(0, Math.min(1, state.float.submerge || 0));
    const fy = surfaceY + immersion * h * .018;
    const slack = state.phase === "WAITING" || state.phase === "PRE_BITE" ? h * .04 : Math.max(0, h * .04 - state.line.tension * h * .00034);
    ctx.strokeStyle = state.line.tension > 55 ? "rgba(255,232,190,.98)" : "rgba(239,236,213,.88)";
    ctx.lineWidth = state.line.tension > 55 ? 1.7 : 1.1;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.quadraticCurveTo((tip.x + fx) / 2, (tip.y + surfaceY) / 2 + slack, fx, fy); ctx.stroke();
    drawBobber(ctx, assets?.get("bobber.classic"), fx, surfaceY, h * .026, immersion);
  }
  ctx.restore();
}
