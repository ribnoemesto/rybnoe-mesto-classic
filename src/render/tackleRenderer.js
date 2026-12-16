export function drawTackle(ctx, w, h, state, now = 0) {
  const tipX = w * 0.78, tipY = h * 0.31, baseX = w * 0.98, baseY = h * 0.91;
  const bend = Math.max(0, Math.min(1, state.rod.bend || 0));
  const bentTipX = tipX - bend * w * 0.075;
  const bentTipY = tipY + bend * h * 0.16;
  const controlX = w * (0.86 - bend * 0.09);
  const controlY = h * (0.60 + bend * 0.07);

  ctx.lineCap = "round";
  ctx.strokeStyle = "#30291f"; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(baseX, baseY);
  ctx.quadraticCurveTo(controlX, controlY, bentTipX, bentTipY); ctx.stroke();
  ctx.strokeStyle = "#a98752"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(baseX, baseY);
  ctx.quadraticCurveTo(controlX, controlY, bentTipX, bentTipY); ctx.stroke();

  const activeWiggle = state.phase === "PRE_BITE" || state.phase === "BITE";
  const wiggle = activeWiggle ? Math.sin(now * 0.035) * (state.phase === "BITE" ? 3.2 : 1.8) * (state.float.twitch || 0) : 0;
  const fx = state.float.x * w + (state.float.drift || 0) + wiggle;
  const fy = state.float.y * h + (state.float.bob || 0) - (state.float.submerge || 0) * h * 0.035;

  // Леска начинается строго у кончика удилища и заканчивается в реальной точке поплавка.
  ctx.strokeStyle = state.line.tension > 55 ? "rgba(245,220,175,.95)" : "rgba(235,230,205,.72)";
  ctx.lineWidth = state.line.tension > 55 ? 1.5 : 1;
  ctx.beginPath(); ctx.moveTo(bentTipX, bentTipY);
  const slack = state.phase === "WAITING" || state.phase === "PRE_BITE"
    ? h * 0.035 : Math.max(0, h * 0.035 - state.line.tension * h * 0.00032);
  ctx.quadraticCurveTo((bentTipX + fx) / 2, (bentTipY + fy) / 2 + slack, fx, fy);
  ctx.stroke();

  if (state.lastRipple) {
    const age = state.lastRipple.age || 0;
    const radius = 8 + Math.min(1, age / 900) * 20;
    const alpha = Math.max(0, 0.42 * (1 - age / 1300)) * (state.lastRipple.strength || 1);
    ctx.strokeStyle = "rgba(220,238,224," + alpha + ")";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(state.lastRipple.x * w, state.lastRipple.y * h + 5, radius, radius * 0.24, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.strokeStyle = "rgba(220,238,224,.34)"; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.ellipse(fx, fy + 5, 11 + Math.sin(now * 0.002) * 2, 3, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.save(); ctx.translate(fx, fy);
  ctx.fillStyle = "#e9e1c7"; ctx.beginPath(); ctx.ellipse(0, 0, 4, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#d94c3f"; ctx.fillRect(-2, -12, 4, 9);
  ctx.fillStyle = "#f0eee0"; ctx.fillRect(-2, -5, 4, 7);
  ctx.restore();
}
