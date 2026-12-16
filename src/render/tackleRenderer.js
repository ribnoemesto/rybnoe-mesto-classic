export function drawTackle(ctx,w,h,state) {
  const tipX=w*.78, tipY=h*.31, baseX=w*.98, baseY=h*.91;
  const bend=state.rod.bend, pull=state.phase==="REELING"?1:0;
  ctx.lineCap="round";
  ctx.strokeStyle="#30291f";ctx.lineWidth=7;
  ctx.beginPath();ctx.moveTo(baseX,baseY);ctx.quadraticCurveTo(w*(.86-bend*.12),h*(.6+bend*.08),tipX-bend*w*.08,tipY+bend*h*.2);ctx.stroke();
  ctx.strokeStyle="#a98752";ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(baseX,baseY);ctx.quadraticCurveTo(w*(.86-bend*.12),h*(.6+bend*.08),tipX-bend*w*.08,tipY+bend*h*.2);ctx.stroke();
  const fx=state.float.x*w+state.float.drift, fy=state.float.y*h+state.float.bob-state.float.submerge*h*.035;
  ctx.strokeStyle=state.line.tension>55?"rgba(245,220,175,.95)":"rgba(235,230,205,.62)";
  ctx.lineWidth=state.line.tension>55?1.5:1;
  ctx.beginPath();ctx.moveTo(tipX-bend*w*.08,tipY+bend*h*.2);
  const slack=state.phase==="WAITING"?h*.04:Math.max(0,h*.04-state.line.tension*h*.00035);
  ctx.quadraticCurveTo((tipX+fx)/2,(tipY+fy)/2+slack,fx,fy);ctx.stroke();
  ctx.save();ctx.translate(fx,fy);
  ctx.fillStyle="#e9e1c7";ctx.beginPath();ctx.ellipse(0,0,4,8,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#d94c3f";ctx.fillRect(-2,-12,4,9);
  ctx.fillStyle="#f0eee0";ctx.fillRect(-2,-5,4,7);
  ctx.restore();
}