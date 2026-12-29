'use strict';
const held={left:0,right:0,up:0,down:0,jump:0,start:0,back:0};
const pressed={left:0,right:0,up:0,down:0,jump:0,start:0,back:0};
const NONE={left:0,right:0,up:0,down:0,jump:0,start:0,back:0};
const FIN={left:0,right:1,up:0,down:0,jump:0,start:0,back:0};
function setKey(k,v){if(v&&!held[k])pressed[k]=1;held[k]=v?1:0}
function clearPressed(){for(const k in pressed)pressed[k]=0}
const keyMap={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',Space:'jump',KeyZ:'jump',KeyX:'jump',KeyC:'jump',KeyK:'jump',Enter:'start',KeyP:'back',Escape:'back'};
addEventListener('keydown',e=>{const k=keyMap[e.code];if(k){e.preventDefault();initAudio();if(!e.repeat)setKey(k,1)}});
addEventListener('keyup',e=>{const k=keyMap[e.code];if(k){e.preventDefault();setKey(k,0)}});
addEventListener('blur',()=>{for(const k in held)held[k]=0;if(state==='play'&&!Duel.on)pauseGame()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play'&&!Duel.on)pauseGame()});
addEventListener('contextmenu',e=>e.preventDefault());
let touchSeen=false;
try{touchSeen=matchMedia('(pointer:coarse)').matches}catch(e){}
function updateTouchUI(){document.body.classList.toggle('touch',S.touch==='on'||(S.touch==='auto'&&touchSeen))}
const padEl=document.getElementById('pad'),knob=document.getElementById('knob'),btnJ=document.getElementById('btnJ');
let padId=null;
function padMove(e){
 const r=padEl.getBoundingClientRect(),ax=(e.clientX-(r.left+r.width/2))/(r.width/2),ay=(e.clientY-(r.top+r.height/2))/(r.height/2);
 setKey('left',ax<-0.3);setKey('right',ax>0.3);setKey('up',ay<-0.45);setKey('down',ay>0.45);
 const m=Math.max(1,Math.hypot(ax,ay));
 knob.style.transform='translate('+(ax/m*38)+'%,'+(ay/m*38)+'%)';
}
function padEnd(){padId=null;setKey('left',0);setKey('right',0);setKey('up',0);setKey('down',0);knob.style.transform='none'}
padEl.addEventListener('pointerdown',e=>{e.preventDefault();initAudio();padId=e.pointerId;try{padEl.setPointerCapture(e.pointerId)}catch(x){}padMove(e)});
padEl.addEventListener('pointermove',e=>{if(e.pointerId===padId)padMove(e)});
padEl.addEventListener('pointerup',e=>{if(e.pointerId===padId)padEnd()});
padEl.addEventListener('pointercancel',e=>{if(e.pointerId===padId)padEnd()});
btnJ.addEventListener('pointerdown',e=>{e.preventDefault();initAudio();setKey('jump',1);btnJ.classList.add('on');try{btnJ.setPointerCapture(e.pointerId)}catch(x){}});
const jEnd=()=>{setKey('jump',0);btnJ.classList.remove('on')};
btnJ.addEventListener('pointerup',jEnd);btnJ.addEventListener('pointercancel',jEnd);
document.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!touchSeen){touchSeen=true;updateTouchUI()}},true);
function layout(){
 const vw=innerWidth,vh=innerHeight,por=vh>vw,dpr=window.devicePixelRatio||1;
 if(vw<=0||vh<=0)return;
 const pw=Math.floor(vw*dpr),ph=Math.floor(vh*dpr);
 let k,nw,nh;
 if(por){k=Math.max(1,Math.round(pw/300));nw=Math.floor(pw/k);nh=Math.floor(min(ph*0.6,pw*1.35)/k)}
 else{
  const si=Math.round(ph/340);
  if(si>=2&&Math.floor(ph/si)>=320){k=si;nh=Math.floor(ph/si)}else{k=ph/340;nh=340}
  nw=min(Math.floor(pw/k),780);
 }
 nw=Math.max(nw,120);nh=Math.max(nh,120);
 const q=Math.max(1,Math.min(4,Math.round(k*DPQuality.ratio/dpr)));
 if(nw!==VW||nh!==VH||q!==QS){VW=nw;VH=nh;QS=q;setCanvas()}
 const cw=VW*k/dpr,ch=VH*k/dpr,root=document.documentElement.style;
 cv.style.width=cw+'px';cv.style.height=ch+'px';cv.style.left=((vw-cw)/2)+'px';
 if(por)cv.style.top='env(safe-area-inset-top,0px)';else cv.style.top=((vh-ch)/2)+'px';
 if(ovOn){const tw2=Math.max(1,Math.round(VW*k)),th2=Math.max(1,Math.round(VH*k));if(tv.width!==tw2||tv.height!==th2){tv.width=tw2;tv.height=th2}tv.style.width=cw+'px';tv.style.height=ch+'px';tv.style.left=cv.style.left;tv.style.top=(por?'env(safe-area-inset-top,0px)':((vh-ch)/2)+'px')}
 root.setProperty('--ps',S.ps);root.setProperty('--po',S.po);document.body.classList.toggle('lefty',S.lefty);
 root.setProperty('--u',(Math.min(vw,vh)/100)+'px');
 document.body.classList.toggle('portrait',por);
}
addEventListener('resize',layout);
DPQuality.onChange(layout);
addEventListener('orientationchange',()=>setTimeout(layout,200));
try{if(screen.orientation&&screen.orientation.unlock)screen.orientation.unlock()}catch(e){}
function toggleFS(){
 const d=document,el=d.documentElement;
 try{
  if(!d.fullscreenElement){if(el.requestFullscreen)el.requestFullscreen().catch(()=>{})}
  else if(d.exitFullscreen)d.exitFullscreen();
 }catch(e){}
}
