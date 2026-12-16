// Nine distinct visual rigs. These are presentation-only: gameplay stats remain untouched.
export const ROD_VISUAL_PROFILES = Object.freeze([
  { id: "rod-01", tipX: 0.735, tipY: 0.305, bendX: 0.112, bendY: 0.132, width: 1.12, tipScale: 0.16, bendPower: 0.88, guides: 6, colors: ["#493321", "#a47b4d", "#d4bd8a"], grip: "#5a402b" },
  { id: "rod-02", tipX: 0.722, tipY: 0.298, bendX: 0.119, bendY: 0.138, width: 1.02, tipScale: 0.145, bendPower: 0.94, guides: 7, colors: ["#292d2a", "#68735e", "#c2c7a0"], grip: "#343b35" },
  { id: "rod-03", tipX: 0.710, tipY: 0.292, bendX: 0.126, bendY: 0.145, width: 0.94, tipScale: 0.13, bendPower: 1.00, guides: 7, colors: ["#282d36", "#526779", "#c5d0d2"], grip: "#303b48" },
  { id: "rod-04", tipX: 0.700, tipY: 0.286, bendX: 0.132, bendY: 0.151, width: 0.88, tipScale: 0.12, bendPower: 1.05, guides: 8, colors: ["#252b28", "#45634e", "#b6c99c"], grip: "#263c30" },
  { id: "rod-05", tipX: 0.690, tipY: 0.280, bendX: 0.138, bendY: 0.158, width: 0.82, tipScale: 0.11, bendPower: 1.10, guides: 8, colors: ["#29272c", "#6c526e", "#d1b9d0"], grip: "#3e3043" },
  { id: "rod-06", tipX: 0.680, tipY: 0.274, bendX: 0.144, bendY: 0.164, width: 0.78, tipScale: 0.10, bendPower: 1.15, guides: 9, colors: ["#252b30", "#477487", "#c2d6d8"], grip: "#263e49" },
  { id: "rod-07", tipX: 0.670, tipY: 0.268, bendX: 0.151, bendY: 0.171, width: 0.74, tipScale: 0.095, bendPower: 1.20, guides: 9, colors: ["#292c27", "#8b7847", "#d9c68e"], grip: "#4c422b" },
  { id: "rod-08", tipX: 0.660, tipY: 0.262, bendX: 0.158, bendY: 0.178, width: 0.70, tipScale: 0.09, bendPower: 1.25, guides: 10, colors: ["#242a2b", "#9b6842", "#e0c49a"], grip: "#533b2b" },
  { id: "rod-09", tipX: 0.650, tipY: 0.256, bendX: 0.166, bendY: 0.185, width: 0.66, tipScale: 0.085, bendPower: 1.30, guides: 10, colors: ["#20272b", "#b18a4e", "#e4d3a7"], grip: "#3c3428" },
]);

function getRodVisualProfile(tackle = {}) {
  const raw = tackle.rodVisualId || tackle.rodId || tackle.rodIndex || 1;
  const index = typeof raw === "number" ? raw - 1 : ROD_VISUAL_PROFILES.findIndex(p => p.id === raw);
  return ROD_VISUAL_PROFILES[Math.max(0, Math.min(8, index < 0 ? 0 : index))];
}

function quadraticPoint(t, p0, p1, p2) {
  const u = 1 - t;
  return {
    x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
    y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y
  };
}

function drawRodSprite(ctx, image, base, control, tip, h, geometry = {}) {
  const segments = 48;
  const buttY = Math.max(0, Math.min(1, geometry.buttY ?? 0.985));
  const tipY = Math.max(0, Math.min(1, geometry.tipY ?? 0.018));
  const sourceX = Math.max(0, Math.min(1, geometry.sourceX ?? 0.5));
  const sourceWidth = Math.max(0.05, Math.min(1, geometry.sourceWidth ?? 0.42));
  const sx = (sourceX - sourceWidth / 2) * image.width;
  const sw = sourceWidth * image.width;
  const sh = Math.abs(buttY - tipY) * image.height;
  const length = Math.hypot(tip.x - base.x, tip.y - base.y);
  const rodWidth = Math.max(5, Math.min(19, h * 0.025, length * sw / Math.max(1, sh))) * (geometry.widthScale || 1);

  for (let i = 0; i < segments; i++) {
    const a = quadraticPoint(i / segments, base, control, tip);
    const b = quadraticPoint((i + 1) / segments, base, control, tip);
    const dx = b.x - a.x, dy = b.y - a.y;
    const segmentLength = Math.hypot(dx, dy) + 1;
    const rawY = buttY > tipY
      ? buttY * image.height - (i + 1) * sh / segments
      : buttY * image.height + i * sh / segments;
    const sy = Math.max(0, Math.min(image.height - 1, rawY));
    const sliceH = Math.max(1, Math.min(image.height - sy, sh / segments + 1));
    ctx.save();
    ctx.translate((a.x + b.x) / 2, (a.y + b.y) / 2);
    ctx.rotate(Math.atan2(dy, dx) + Math.PI / 2);
    ctx.drawImage(image, sx, sy, sw, sliceH, -rodWidth / 2, -segmentLength / 2, rodWidth, segmentLength);
    ctx.restore();
  }
}

function drawReel(ctx, base, angle, h) {
  ctx.save();
  ctx.translate(base.x - 9, base.y - 7);
  ctx.rotate(angle + Math.PI / 2);
  const reelScale = Math.max(0.72, Math.min(1, h / 720));
  ctx.scale(reelScale, reelScale);
  const body = ctx.createLinearGradient(-18, 0, 18, 0);
  body.addColorStop(0, "#252b2a");
  body.addColorStop(0.5, "#a28a61");
  body.addColorStop(1, "#303633");
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.roundRect(-13, -45, 26, 39, 7);
  ctx.fill();
  ctx.strokeStyle = "#d3bd8c";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, -47, 17, 8, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#252c2a";
  ctx.beginPath();
  ctx.arc(0, -47, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#bca477";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(11, -24);
  ctx.lineTo(28, -14);
  ctx.lineTo(31, -8);
  ctx.stroke();
  ctx.fillStyle = "#72563b";
  ctx.beginPath();
  ctx.arc(32, -7, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBobber(ctx, image, x, surfaceY, height, submerge) {
  const immersion = Math.max(0, Math.min(1, submerge || 0));
  const width = Math.max(13, height * 0.78);
  const fullHeight = width * (image ? image.height / image.width : 2.5);
  const visibleRatio = 1 - immersion * 0.82;
  const visibleHeight = fullHeight * visibleRatio;
  const top = surfaceY - visibleHeight;

  ctx.save();
  ctx.beginPath();
  ctx.rect(x - width, -2, width * 2, Math.max(0, surfaceY + 2));
  ctx.clip();
  if (image && image.complete && image.naturalWidth > 0) {
    ctx.drawImage(image, 0, 0, image.width, image.height * visibleRatio,
      x - width / 2, top, width, visibleHeight);
  } else {
    ctx.translate(x, top);
    ctx.fillStyle = "#e9dfc2";
    ctx.beginPath();
    ctx.ellipse(0, visibleHeight * 0.55, width * 0.28, visibleHeight * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#c74636";
    ctx.fillRect(-width * 0.22, 0, width * 0.44, visibleHeight * 0.35);
    ctx.fillStyle = "#f5eee0";
    ctx.fillRect(-width * 0.22, visibleHeight * 0.35, width * 0.44, visibleHeight * 0.65);
  }
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = "rgba(220,239,226," + (0.5 - immersion * 0.16) + ")";
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(x, surfaceY + 2, 8 + i * 7 + immersion * 5, 2 + i * 0.7, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawTackle(ctx, w, h, state, now = 0, assets) {
  const profile = getRodVisualProfile(state.tackle);
  const rawBend = Math.max(0, Math.min(1, state.rod.bend || 0));
  const bend = Math.pow(rawBend, profile.bendPower || 1);
  // Keep the butt fixed at the lower-right; profile changes affect only the blank.
  const base = { x: w * 0.985, y: h * 1.025 };
  const tip = {
    x: w * (profile.tipX - bend * profile.bendX),
    y: h * (profile.tipY + bend * profile.bendY)
  };
  const control = {
    x: w * ((0.985 + profile.tipX) / 2 - bend * profile.bendX * 0.82),
    y: h * ((1.025 + profile.tipY) / 2 + bend * profile.bendY * 0.82)
  };
  const rodAssetKey = `rod.${profile.id}`;
  // Never stretch one generic rod sprite across all models: an exact sprite is
  // used only for its matching model; otherwise use its own tapered vector rig.
  const rodImage = assets?.get(rodAssetKey);
  const buttAngle = Math.atan2(control.y - base.y, control.x - base.x);

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Subtle shadow gives the blank separation from the background.
  ctx.strokeStyle = "rgba(4,14,14,0.38)";
  ctx.lineWidth = 12 * profile.width;
  ctx.beginPath();
  ctx.moveTo(base.x, base.y);
  ctx.quadraticCurveTo(control.x, control.y, tip.x, tip.y);
  ctx.stroke();

  if (rodImage && rodImage.complete && rodImage.naturalWidth > 0) {
    drawRodSprite(ctx, rodImage, base, control, tip, h, { ...(assets?.geometry?.(rodAssetKey) || {}), widthScale: profile.width });
    ctx.strokeStyle = "rgba(223,203,159,0.68)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(base.x, base.y);
    ctx.quadraticCurveTo(control.x, control.y, tip.x, tip.y);
    ctx.stroke();
  } else {
    // Tapered multi-segment blank: the butt stays substantial and the tip
    // becomes progressively finer, rather than drawing one uniform thick stick.
      const buttWidth = Math.max(5.2, h * 0.0105) * profile.width;
    const tipWidth = Math.max(1.15, buttWidth * profile.tipScale);
    for (let i = 0; i < 52; i++) {
      const t0 = i / 52, t1 = (i + 1) / 52;
      const a = quadraticPoint(t0, base, control, tip);
      const b = quadraticPoint(t1, base, control, tip);
      const mid = (t0 + t1) / 2;
      const taper = Math.pow(1 - mid, 0.78);
      const width = tipWidth + (buttWidth - tipWidth) * taper;
      const shaft = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
      shaft.addColorStop(0, profile.colors[0]);
      shaft.addColorStop(0.32, profile.colors[1]);
      shaft.addColorStop(0.72, profile.colors[1]);
      shaft.addColorStop(1, profile.colors[2]);
      ctx.strokeStyle = shaft;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();

      // Narrow reflected highlight along the upper edge of the lacquered blank.
      ctx.strokeStyle = "rgba(238,222,183,0.42)";
      ctx.lineWidth = Math.max(0.65, width * 0.16);
      ctx.beginPath();
      ctx.moveTo(a.x - width * 0.13, a.y - width * 0.13);
      ctx.lineTo(b.x - width * 0.13, b.y - width * 0.13);
      ctx.stroke();
    }
    // Reinforced butt cap and ferrule detail.
    const ferrule = quadraticPoint(0.22, base, control, tip);
    const ferruleNext = quadraticPoint(0.245, base, control, tip);
    ctx.strokeStyle = "rgba(205,183,133,0.9)";
    ctx.lineWidth = Math.max(1.4, buttWidth * 0.22);
    ctx.beginPath();
    ctx.moveTo(ferrule.x, ferrule.y);
    ctx.lineTo(ferruleNext.x, ferruleNext.y);
    ctx.stroke();
    ctx.fillStyle = profile.colors[0];
    ctx.beginPath();
    ctx.arc(base.x, base.y, Math.max(2, buttWidth * 0.48), 0, Math.PI * 2);
    ctx.fill();
  }

  // Handle and reel remain attached to the butt and do not stretch with the flex.
  ctx.save();
  ctx.translate(base.x - 8, base.y - 2);
  ctx.rotate(buttAngle + Math.PI / 2);
  const grip = ctx.createLinearGradient(-9, 0, 9, 0);
  grip.addColorStop(0, "#211d19");
  grip.addColorStop(0.5, profile.grip);
  grip.addColorStop(1, "#30271f");
  ctx.fillStyle = grip;
  ctx.beginPath();
  ctx.roundRect(-8, -91, 16, 91, 5);
  ctx.fill();
  ctx.strokeStyle = "#d2b77c";
  ctx.lineWidth = 1.6;
  for (let y = -73; y < -12; y += 12) {
    ctx.beginPath();
    ctx.moveTo(-7, y);
    ctx.lineTo(7, y);
    ctx.stroke();
  }
  ctx.restore();
  drawReel(ctx, base, buttAngle, h);

  // Each guide follows the local tangent of the flexed blank.
  // This keeps the rings aligned with the rod instead of floating at one angle.
  for (let i = 1; i <= profile.guides; i++) {
    const t = i / (profile.guides + 1);
    const p = quadraticPoint(t, base, control, tip);
    const tangent = {
      x: 2 * (1 - t) * (control.x - base.x) + 2 * t * (tip.x - control.x),
      y: 2 * (1 - t) * (control.y - base.y) + 2 * t * (tip.y - control.y)
    };
    const localAngle = Math.atan2(tangent.y, tangent.x) + Math.PI / 2;
    const radius = Math.max(1.7, h * (0.0022 - i * 0.00012));
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(localAngle);
    // Short guide foot and a narrow, polished ring, both attached to the blank.
    ctx.strokeStyle = "rgba(38,34,27,0.9)";
    ctx.lineWidth = Math.max(1.1, radius * 0.52);
    ctx.beginPath();
    ctx.moveTo(0, radius * 0.25);
    ctx.lineTo(0, radius * 1.7);
    ctx.stroke();
    ctx.strokeStyle = "#d6c394";
    ctx.lineWidth = Math.max(1, radius * 0.55);
    ctx.beginPath();
    ctx.ellipse(0, 0, radius * 0.82, radius * 1.18, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(248,231,190,0.72)";
    ctx.lineWidth = Math.max(0.6, radius * 0.2);
    ctx.beginPath();
    ctx.ellipse(-radius * 0.12, -radius * 0.08, radius * 0.62, radius * 0.98, 0, Math.PI * 1.05, Math.PI * 1.9);
    ctx.stroke();
    ctx.restore();
  }

  if (state.phase !== "READY") {
    const active = state.phase === "PRE_BITE" || state.phase === "BITE";
    const wiggle = active
      ? Math.sin(now * 0.035) * (state.phase === "BITE" ? 3.5 : 1.8) * (state.float.twitch || 0)
      : 0;
    const fx = state.float.x * w + (state.float.drift || 0) + wiggle;
    const surfaceY = state.float.y * h + (state.float.bob || 0);
    const immersion = Math.max(0, Math.min(1, state.float.submerge || 0));
    const fy = surfaceY + immersion * h * 0.018;
    const slack = state.phase === "WAITING" || state.phase === "PRE_BITE"
      ? h * 0.04
      : Math.max(0, h * 0.04 - state.line.tension * h * 0.00034);

    ctx.strokeStyle = state.line.tension > 55 ? "rgba(255,232,190,0.98)" : "rgba(239,236,213,0.88)";
    ctx.lineWidth = state.line.tension > 55 ? 1.7 : 1.1;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + fx) / 2, (tip.y + surfaceY) / 2 + slack, fx, fy);
    ctx.stroke();
    drawBobber(ctx, assets?.get("bobber.classic"), fx, surfaceY, h * 0.026, immersion);
  }

  ctx.restore();
}
