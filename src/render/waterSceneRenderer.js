export function drawWaterScene(ctx, w, h, state, now) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.62);
  sky.addColorStop(0, "#8bb8c0"); sky.addColorStop(1, "#d6c7a1");
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#31564d"; ctx.beginPath(); ctx.moveTo(0,h*.48); ctx.quadraticCurveTo(w*.22,h*.27,w*.46,h*.47); ctx.quadraticCurveTo(w*.7,h*.3,w,h*.46); ctx.lineTo(w,h); ctx.lineTo(0,h); ctx.fill();
  const water = ctx.createLinearGradient(0,h*.48,0,h);
  water.addColorStop(0,"#527f80"); water.addColorStop(1,"#183e49");
  ctx.fillStyle=water; ctx.fillRect(0,h*.48,w,h*.52);
  ctx.strokeStyle="rgba(220,235,218,.16)"; ctx.lineWidth=1;
  for(let i=0;i<12;i++){const y=h*.53+i*h*.035, x=((now*.012+i*91)%(w+140))-70;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+45+(i%4)*18,y);ctx.stroke();}
  if(state.lastRipple) {
    const p=state.lastRipple, age=p.age/1300, radius=8+age*62;
    ctx.strokeStyle="rgba(225,240,225,"+(1-age)*.65*p.strength+")";ctx.lineWidth=1.5;
    for(let n=0;n<3;n++){ctx.beginPath();ctx.ellipse(p.x*w,p.y*h,radius+n*9,(radius+n*9)*.28,0,0,Math.PI*2);ctx.stroke();}
  }
}