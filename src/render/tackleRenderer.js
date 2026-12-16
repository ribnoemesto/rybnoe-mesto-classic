export function drawTackle(ctx, w, h, state, now = 0) {
  const bend=Math.max(0,Math.min(1,state.rod.bend||0));
  const baseX=w*.975,baseY=h*.96,tipX=w*.77-bend*w*.12,tipY=h*.29+bend*h*.17;
  const controlX=w*(.86-bend*.09),controlY=h*(.61+bend*.08);
  ctx.save();ctx.lineCap="round";ctx.lineJoin="round";
  // Rod shadow and carbon blank.
  ctx.strokeStyle="rgba(7,17,17,.35)";ctx.lineWidth=12;
  ctx.beginPath();ctx.moveTo(baseX,baseY);ctx.quadraticCurveTo(controlX,controlY,tipX,tipY);ctx.stroke();
  ctx.strokeStyle="#282b25";ctx.lineWidth=8;
  ctx.beginPath();ctx.moveTo(baseX,baseY);ctx.quadraticCurveTo(controlX,controlY,tipX,tipY);ctx.stroke();
  ctx.strokeStyle="#9a8051";ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(baseX-2,baseY);ctx.quadraticCurveTo(controlX-2,controlY,tipX,tipY);ctx.stroke();
  // Grip and reel seat.
  ctx.save();ctx.translate(baseX-5,baseY-4);ctx.rotate(-1.04);
  const grip=ctx.createLinearGradient(-9,0,9,0);grip.addColorStop(0,"#352a20");grip.addColorStop(.5,"#806044");grip.addColorStop(1,"#241e19");
  ctx.fillStyle=grip;ctx.beginPath();ctx.roundRect(-9,-78,18,76,7);ctx.fill();
  ctx.strokeStyle="#b89b68";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-8,-18);ctx.lineTo(8,-18);ctx.stroke();
  // Spinning reel body and spool.
  ctx.fillStyle="#242b2a";ctx.beginPath();ctx.ellipse(0,-94,22,15,-.25,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#a98a54";ctx.beginPath();ctx.ellipse(-2,-95,13,10,-.25,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle="#d7c08b";ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(-2,-95,8,6,-.25,0,Math.PI*2);ctx.stroke();
  ctx.strokeStyle="#252b28";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(14,-91);ctx.lineTo(29,-75);ctx.stroke();
  ctx.fillStyle="#6c5137";ctx.beginPath();ctx.arc(30,-73,5,0,Math.PI*2);ctx.fill();
  ctx.restore();

  const active=state.phase==="PRE_BITE"||state.phase==="BITE";
  const wiggle=active?Math.sin(now*.035)*(state.phase==="BITE"?3.5:1.8)*(state.float.twitch||0):0;
  const fx=state.float.x*w+(state.float.drift||0)+wiggle;
  const fy=state.float.y*h+(state.float.bob||0)-(state.float.submerge||0)*h*.035;
  const slack=state.phase==="WAITING"||state.phase==="READY"||state.phase==="PRE_BITE"?h*.04:Math.max(0,h*.04-state.line.tension*h*.00034);
  ctx.strokeStyle=state.line.tension>55?"rgba(255,232,190,.95)":"rgba(239,236,213,.82)";
  ctx.lineWidth=state.line.tension>55?1.6:1;
  ctx.beginPath();ctx.moveTo(tipX,tipY);ctx.quadraticCurveTo((tipX+fx)/2,(tipY+fy)/2+slack,fx,fy);ctx.stroke();
  // Guides along the blank.
  for(let i=1;i<=5;i++){
    const t=i/6,x=(1-t)*(1-t)*baseX+2*(1-t)*t*controlX+t*t*tipX;
    const y=(1-t)*(1-t)*baseY+2*(1-t)*t*controlY+t*t*tipY;
    ctx.strokeStyle="#c5aa73";ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y,3.2,0,Math.PI*2);ctx.stroke();
  }
  // Water rings and a detailed float.
  ctx.strokeStyle="rgba(226,240,224,.42)";ctx.lineWidth=1;
  for(let i=0;i<2;i++){ctx.beginPath();ctx.ellipse(fx,fy+5,12+i*7+Math.sin(now*.002+i)*2,3+i,0,0,Math.PI*2);ctx.stroke();}
  ctx.save();ctx.translate(fx,fy);
  ctx.fillStyle="rgba(12,35,34,.28)";ctx.beginPath();ctx.ellipse(2,10,7,2,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#e9dfc2";ctx.beginPath();ctx.ellipse(0,0,4.5,9,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#c74636";ctx.fillRect(-2.2,-13,4.4,9);
  ctx.fillStyle="#f5eee0";ctx.fillRect(-2.2,-5,4.4,8);
  ctx.fillStyle="#a8322b";ctx.fillRect(-1.2,7,2.4,5);
  ctx.restore();
  ctx.restore();
}
