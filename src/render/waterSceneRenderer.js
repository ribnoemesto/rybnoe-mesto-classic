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
function path(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function cloud(ctx, x, y, s, alpha) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = "#f7f1dc";
  ctx.beginPath(); ellipsePath(ctx, x, y, s * .72, s * .19, 0, 0, Math.PI * 2);
  ellipsePath(ctx, x - s * .28, y - s * .08, s * .27, s * .2, 0, 0, Math.PI * 2);
  ellipsePath(ctx, x + s * .02, y - s * .16, s * .34, s * .27, 0, 0, Math.PI * 2);
  ellipsePath(ctx, x + s * .34, y - s * .04, s * .3, s * .18, 0, 0, Math.PI * 2);
  ctx.fill(); ctx.restore();
}
function tree(ctx, x, ground, scale, color) {
  ctx.save(); ctx.translate(x, ground); ctx.scale(scale, scale);
  ctx.fillStyle = "#514b37"; ctx.beginPath(); ctx.moveTo(-4,0); ctx.lineTo(-2,-54); ctx.lineTo(4,-54); ctx.lineTo(7,0); ctx.fill();
  ctx.fillStyle = color;
  [[0,-67,24],[-17,-52,20],[17,-51,21],[-3,-39,22],[5,-82,15]].forEach(([a,b,r])=>{
    ctx.beginPath(); ctx.arc(a,b,r,0,Math.PI*2); ctx.fill();
  });
  ctx.restore();
}
function drawImageCover(ctx, image, w, h) {
  const scale = Math.max(w / image.width, h / image.height);
  const dw = image.width * scale, dh = image.height * scale;
  ctx.drawImage(image, (w - dw) / 2, (h - dh) / 2, dw, dh);
}

function drawImageSceneEffects(ctx, w, h, state, now) {
  // Subtle atmospheric water shading and moving surface glints sit above the supplied location art.
  const waterTint = ctx.createLinearGradient(0, h * .46, 0, h);
  waterTint.addColorStop(0, "rgba(31,76,70,.04)");
  waterTint.addColorStop(1, "rgba(8,35,39,.23)");
  ctx.fillStyle = waterTint; ctx.fillRect(0, h * .43, w, h * .57);
  for (let i = 0; i < 22; i++) {
    const y = h * (.52 + (i % 11) * .041);
    const x = ((i * 173 + now * (.004 + (i % 3) * .001)) % (w + 90)) - 45;
    const len = 10 + (i % 5) * 7;
    ctx.strokeStyle = i % 4 === 0 ? "rgba(238,229,190,.18)" : "rgba(206,228,214,.10)";
    ctx.lineWidth = i % 3 === 0 ? 1.5 : 1;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + len * .5, y - 1.2, x + len, y); ctx.stroke();
  }
  if (state.lastRipple) {
    const p = state.lastRipple, age = Math.min(1, p.age / 1300), radius = 8 + age * 64;
    ctx.strokeStyle = "rgba(232,241,220," + (1 - age) * .58 * p.strength + ")";
    ctx.lineWidth = 1.4;
    for (let n = 0; n < 3; n++) {
      ctx.beginPath(); ellipsePath(ctx, p.x * w, p.y * h, radius + n * 10, (radius + n * 10) * .25, 0, 0, Math.PI * 2); ctx.stroke();
    }
  }
  const vignette = ctx.createRadialGradient(w * .5, h * .5, h * .18, w * .5, h * .5, w * .78);
  vignette.addColorStop(.55, "rgba(7,22,23,0)"); vignette.addColorStop(1, "rgba(7,22,23,.24)");
  ctx.fillStyle = vignette; ctx.fillRect(0, 0, w, h);
}

export function drawWaterScene(ctx, w, h, state, now, assets) {
  const backgroundKey = state.location?.current?.backgroundKey;\n  const background = backgroundKey ? assets?.get(backgroundKey) : state.location?.activeId === "quiet-pond" ? assets?.get("location.quietPond") : null;
  if (background) {
    drawImageCover(ctx, background, w, h);
    drawImageSceneEffects(ctx, w, h, state, now);
    return;
  }
  const horizon = h * .47;
  const sky = ctx.createLinearGradient(0,0,0,horizon);
  sky.addColorStop(0,"#719ca5"); sky.addColorStop(.58,"#b8c7b6"); sky.addColorStop(1,"#e8c99a");
  ctx.fillStyle=sky; ctx.fillRect(0,0,w,h);
  const sunX=w*.73, sunY=h*.19;
  const glow=ctx.createRadialGradient(sunX,sunY,2,sunX,sunY,w*.23);
  glow.addColorStop(0,"rgba(255,239,190,.5)"); glow.addColorStop(1,"rgba(255,239,190,0)");
  ctx.fillStyle=glow;ctx.fillRect(0,0,w,horizon);
  cloud(ctx,w*.18+Math.sin(now*.000025)*w*.025,h*.18,w*.17,.35);
  cloud(ctx,w*.48+Math.sin(now*.000018+2)*w*.018,h*.11,w*.12,.25);
  cloud(ctx,w*.83+Math.sin(now*.00002+1)*w*.02,h*.27,w*.2,.28);

  path(ctx,[[0,h*.48],[0,h*.39],[w*.12,h*.35],[w*.24,h*.4],[w*.37,h*.32],[w*.51,h*.39],[w*.68,h*.34],[w*.82,h*.4],[w,h*.35],[w,h*.51]],"#647b62");
  path(ctx,[[0,h*.48],[w*.1,h*.43],[w*.22,h*.45],[w*.35,h*.4],[w*.48,h*.45],[w*.64,h*.4],[w*.8,h*.45],[w,h*.41],[w,h*.52]],"#405e4c");
  for(let i=0;i<17;i++){
    const x=(i/16)*w+Math.sin(i*12.7)*w*.018;
    tree(ctx,x,h*.47,Math.min(w,h)/500*(.72+(i%4)*.12),i%3===0?"#344f3f":i%3===1?"#466449":"#536d4d");
  }
  // Distant bank and reed beds.
  path(ctx,[[0,h*.49],[w*.13,h*.455],[w*.25,h*.47],[w*.4,h*.445],[w*.56,h*.47],[w*.72,h*.45],[w*.87,h*.47],[w,h*.445],[w,h*.53],[0,h*.53]],"#536a50");
  const water=ctx.createLinearGradient(0,horizon,0,h);
  water.addColorStop(0,"#668b83");water.addColorStop(.25,"#477873");water.addColorStop(.68,"#285b5b");water.addColorStop(1,"#183d42");
  ctx.fillStyle=water;ctx.fillRect(0,horizon,w,h-horizon);
  // Sun path on the water.
  for(let i=0;i<13;i++){
    const y=h*(.51+i*.035), width=w*(.05+(i%4)*.025), x=sunX-width/2+Math.sin(now*.0007+i)*w*.012;
    ctx.strokeStyle="rgba(246,220,165,"+(0.17-i*.008)+")";ctx.lineWidth=1+(i%3);
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+width,y);ctx.stroke();
  }
  // Layered wind ripples.
  for(let i=0;i<42;i++){
    const y=h*(.505+(i%14)*.034), x=((i*137+now*(.008+(i%3)*.002))%(w+100))-50;
    const len=12+(i%7)*8;
    ctx.strokeStyle=i%4===0?"rgba(219,231,205,.22)":"rgba(190,218,204,.12)";
    ctx.lineWidth=i%5===0?1.5:1;
    ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+len*.5,y-1.8,x+len,y);ctx.stroke();
  }
  // Near-shore reeds frame the scene without covering the float.
  for(let side=0;side<2;side++) for(let i=0;i<18;i++){
    const x=side===0?i*w*.012:w-i*w*.012, base=h*(.76+(i%4)*.035);
    const lean=(side===0?1:-1)*(5+(i%5)*3)+Math.sin(now*.001+i)*2;
    ctx.strokeStyle=i%3===0?"#8b8950":"#536d43";ctx.lineWidth=1.5+(i%3);
    ctx.beginPath();ctx.moveTo(x,base);ctx.quadraticCurveTo(x+lean*.4,base-h*.13,x+lean,base-h*(.23+(i%4)*.018));ctx.stroke();
    if(i%3===0){ctx.fillStyle="#756e42";ctx.fillRect(x+lean-2,base-h*(.24+(i%4)*.018),4,13);}
  }
  // Foreground bank at the bottom edge.
  const bank=ctx.createLinearGradient(0,h*.91,0,h);bank.addColorStop(0,"#514b35");bank.addColorStop(1,"#292f27");
  path(ctx,[[0,h*.96],[w*.12,h*.93],[w*.27,h*.97],[w*.42,h*.945],[w*.6,h*.98],[w*.78,h*.94],[w,h*.96],[w,h],[0,h]],bank);
  if(state.lastRipple){
    const p=state.lastRipple, age=Math.min(1,p.age/1300), radius=8+age*64;
    ctx.strokeStyle="rgba(232,241,220,"+(1-age)*.58*p.strength+")";ctx.lineWidth=1.4;
    for(let n=0;n<3;n++){ctx.beginPath();ellipsePath(ctx, p.x*w,p.y*h,radius+n*10,(radius+n*10)*.25,0,0,Math.PI*2);ctx.stroke();}
  }
  const vignette=ctx.createRadialGradient(w*.5,h*.52,h*.18,w*.5,h*.52,h*.78);
  vignette.addColorStop(.55,"rgba(7,22,23,0)");vignette.addColorStop(1,"rgba(7,22,23,.28)");
  ctx.fillStyle=vignette;ctx.fillRect(0,0,w,h);
}
