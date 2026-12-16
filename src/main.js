import { createGameState } from "./state/gameState.js";
import { PHASE } from "./core/config.js";
import { updateFishingState, scheduleNextBite } from "./simulation/fishingStateMachine.js";
import { resolveHook } from "./simulation/biteCalculator.js";
import { updateReeling } from "./simulation/reelingPhysics.js";
import { renderCanvas } from "./render/canvasRenderer.js";
import { renderHud } from "./ui/hudView.js";
import { renderCatchModal } from "./ui/catchModalView.js";
import "./style.css";
const canvas=document.querySelector("#fishing-canvas"),ctx=canvas.getContext("2d");
const hud=document.querySelector("#hud"),modal=document.querySelector("#catch-modal");
const state=createGameState();let pulling=false,last=performance.now();
function resize(){const dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.floor(innerWidth*dpr);canvas.height=Math.floor(innerHeight*dpr);canvas.style.width=innerWidth+"px";canvas.style.height=innerHeight+"px";ctx.setTransform(dpr,0,0,dpr,0,0);}
function frame(now){const dt=Math.min(50,now-last);last=now;updateFishingState(state,dt);updateReeling(state,dt,pulling);renderCanvas(ctx,innerWidth,innerHeight,state,now);renderHud(hud,state);renderCatchModal(modal,state);requestAnimationFrame(frame);}
hud.addEventListener("pointerdown",e=>{if(e.target.id==="pull"){pulling=true;e.target.setPointerCapture?.(e.pointerId);}});
hud.addEventListener("pointerup",()=>pulling=false);hud.addEventListener("pointercancel",()=>pulling=false);window.addEventListener("blur",()=>pulling=false);
hud.addEventListener("click",e=>{if(e.target.id==="hook")resolveHook(state);if(e.target.id==="again"||e.target.id==="restart"){pulling=false;state.elapsed=0;state.nextBiteAt=6000;state.line.tension=0;state.line.progress=0;state.rod.bend=0;state.phase=PHASE.WAITING;state.result=null;scheduleNextBite(state);}});
resize();addEventListener("resize",resize);requestAnimationFrame(frame);