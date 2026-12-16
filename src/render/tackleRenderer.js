function quadraticPoint(t, p0, p1, p2) {
  const u = 1 - t;
  return { x: u*u*p0.x + 2*u*t*p1.x + t*t*p2.x, y: u*u*p0.y + 2*u*t*p1.y + t*t*p2.y };
}

function drawBentRodSprite(ctx, image, base, control, tip, h) {
  // Slice a vertical rod sprite into short pieces and rotate each along the load curve.
  // This preserves the supplied artwork while allowing the blank to flex with fish tension.
  const segments = 32;
  const sourceHeight = image.height / segments;
  const rodWidth = Math.max(14, Math.min(30, h * .042, Math.hypot(tip.x - base.x, tip.y - base.y) * image.width / image.height));
  for (let i = 0; i < segments; i++) {
    const t0 = i / segments, t1 = (i + 1) / segments;
    const a = quadraticPoint(t0, base, control, tip);
    const b = quadraticPoint(t1, base, control, tip);
    const dx = b.x - a.x, dy = b.y - a.y;
    const length = Math.hypot(dx, dy) + 1.2;
    const midX = (a.x + b.x) / 2, midY = (a.y + b.y) / 2;
    const sourceY = image.height - (i + 1) * sourceHeight;
    ctx.save();
    ctx.translate(midX, midY);
    ctx.rotate(Math.atan2(dy, dx) + Math.PI / 2);
    ctx.drawImage(image, 0, sourceY, image.width, sourceHeight + 1, -rodWidth / 2, -length / 2, rodWidth, length);
    ctx.restore();
  }
}

export function drawTackle(ctx, w, h, state, now = 0, assets) {
  const bend = Math.max(0, Math.min(1, state.rod.bend || 0));
  const base = { x: w * 0.985, y: h * 1.025 };
  const tip = { x: w * (0.70 - bend * 0.105), y: h * (0.32 + bend * 0.12) };
  const control = { x: w * (0.87 - bend * 0.075), y: h * (0.64 + bend * 0.10) };
  const rodImage = assets?.get("rod.basic");
  const dx = tip.x - base.x, dy = tip.y - base.y;
  const length = Math.hypot(dx, dy);

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  // Soft cast shadow gives the first-person rod separation from the water.
  ctx.strokeStyle = "rgba(4,14,14,.42)";
  ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(base.x, base.y); ctx.quadraticCurveTo(control.x, control.y, tip.x, tip.y); ctx.stroke();

  if (rodImage) {
    drawBentRodSprite(ctx, rodImage, base, control, tip, h);
    ctx.strokeStyle = "rgba(223,203,159,.72)"; ctx.lineWidth = 1.15;
    ctx.beginPath(); ctx.moveTo(base.x, base.y);
    ctx.quadraticCurveTo(control.x, control.y, tip.x, tip.y); ctx.stroke();
  } else {
    const shaft = ctx.createLinearGradient(base.x, base.y, tip.x, tip.y);
    shaft.addColorStop(0, "#30251d"); shaft.addColorStop(.18, "#96734d");
    shaft.addColorStop(.48, "#343b35"); shaft.addColorStop(1, "#b9a77d");
    ctx.strokeStyle = shaft; ctx.lineWidth = 8.5;
    ctx.beginPath(); ctx.moveTo(base.x, base.y); ctx.quadraticCurveTo(control.x, control.y, tip.x, tip.y); ctx.stroke();
    ctx.strokeStyle = "rgba(225,205,157,.75)"; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(base.x - 2, base.y); ctx.quadraticCurveTo(control.x - 2, control.y, tip.x, tip.y); ctx.stroke();
  }

  // Handle, reel seat and reel silhouette stay anchored to the player's hand.
  ctx.save();
  ctx.translate(base.x - 10, base.y - 4);
  ctx.rotate(-0.48);
  const grip = ctx.createLinearGradient(-10, 0, 10, 0);
  grip.addColorStop(0, "#211d19"); grip.addColorStop(.5, "#98724d"); grip.addColorStop(1, "#30271f");
  ctx.fillStyle = grip; ctx.beginPath(); ctx.roundRect(-10, -102, 20, 102, 7); ctx.fill();
  ctx.strokeStyle = "#d2b77c"; ctx.lineWidth = 2;
  for (let y = -78; y < -12; y += 13) { ctx.beginPath(); ctx.moveTo(-8, y); ctx.lineTo(8, y); ctx.stroke(); }
  ctx.fillStyle = "#202b2b"; ctx.beginPath(); ctx.ellipse(0, -116, 23, 16, -.25, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#9c8052"; ctx.beginPath(); ctx.ellipse(-2, -117, 14, 10, -.25, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#d7c18e"; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(-2, -117, 8, 6, -.25, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "#252b28"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(14, -111); ctx.lineTo(30, -94); ctx.stroke();
  ctx.fillStyle = "#765638"; ctx.beginPath(); ctx.arc(31, -92, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Line guides are distributed along the same curved shaft.
  for (let i = 1; i <= 6; i++) {
    const p = quadraticPoint(i / 7, base, control, tip);
    ctx.strokeStyle = "#d6c394"; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(2, h * .004), 0, Math.PI * 2); ctx.stroke();
  }

  if (state.phase !== "READY") {
    const active = state.phase === "PRE_BITE" || state.phase === "BITE";
    const wiggle = active ? Math.sin(now * .035) * (state.phase === "BITE" ? 3.5 : 1.8) * (state.float.twitch || 0) : 0;
    const fx = state.float.x * w + (state.float.drift || 0) + wiggle;
    const fy = state.float.y * h + (state.float.bob || 0) - (state.float.submerge || 0) * h * .035;
    const slack = state.phase === "WAITING" || state.phase === "PRE_BITE" ? h * .04 : Math.max(0, h * .04 - state.line.tension * h * .00034);
    ctx.strokeStyle = state.line.tension > 55 ? "rgba(255,232,190,.98)" : "rgba(239,236,213,.88)";
    ctx.lineWidth = state.line.tension > 55 ? 1.7 : 1.1;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + fx) / 2, (tip.y + fy) / 2 + slack, fx, fy); ctx.stroke();

    ctx.strokeStyle = "rgba(226,240,224,.48)"; ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.ellipse(fx, fy + 5, 11 + i * 7 + Math.sin(now * .002 + i) * 2, 2.5 + i, 0, 0, Math.PI * 2); ctx.stroke();
    }
    const bobber = assets?.get("bobber.classic");
    if (bobber) {
      const bw = Math.max(13, h * .026), bh = bw * (bobber.height / bobber.width);
      ctx.drawImage(bobber, fx - bw / 2, fy - bh * .55, bw, bh);
    } else {
      ctx.save(); ctx.translate(fx, fy);
      ctx.fillStyle = "rgba(12,35,34,.32)"; ctx.beginPath(); ctx.ellipse(2, 10, 7, 2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#e9dfc2"; ctx.beginPath(); ctx.ellipse(0, 0, 4.5, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#c74636"; ctx.fillRect(-2.2, -13, 4.4, 9);
      ctx.fillStyle = "#f5eee0"; ctx.fillRect(-2.2, -5, 4.4, 8);
      ctx.fillStyle = "#a8322b"; ctx.fillRect(-1.2, 7, 2.4, 5);
      ctx.restore();
    }
  }
  ctx.restore();
}
