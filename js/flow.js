'use strict';
function startGame(){
 G.score=0;G.lives=3;G.act=0;G.p=null;G.em=[0,0,0,0,0,0,0];
 fadeTo(()=>{beginAct();state='card';stT=0;playMusic(null)});
}
function openSettings(){
 if(Duel.on)return;
 sfx('ok');
 if(state==='play'){state='pause';menuMode='pause';msel=0}
 else{retState=state;state='options';menuMode='options';msel=0}
}
function doItem(id){
 if(id==='resume'){state='play';sfx('ok')}
 else if(id==='music'){S.music=!S.music;save();sfx('sel')}
 else if(id==='sfx'){S.sfx=!S.sfx;save();sfx('sel')}
 else if(id==='touch'){const m=['auto','on','off'];S.touch=m[(m.indexOf(S.touch)+1)%3];updateTouchUI();save();sfx('sel')}
 else if(id==='lang'){S.lang=S.lang==='ko'?'en':'ko';save();sfx('sel')}
 else if(id==='fs'){toggleFS()}
 else if(id==='rot'){sfx('sel');DPRotate.toggle()}
 else if(id==='restart'){sfx('ok');fadeTo(()=>{beginAct();state='card';stT=0;playMusic(null)})}
 else if(id==='quit'){sfx('ok');fadeTo(()=>{state='title';tphase=1;msel=0;stT=0;menuT0=0;playMusic('title')})}
 else if(id==='back'){state=retState;sfx('ok')}
}
function pickChar(i,start){
 if(S.char===i&&start){sfx('ok');startGame();return}
 if(S.char!==i){S.char=i;save();sfx('sel')}
 selBounce=14;
}
function tap(x,y){
 initAudio();
 if(fadeDir!==0)return;
 if(state==='boot'){pressed.jump=1;return}
 if(state==='results'||state==='ending'||state==='over'){pressed.jump=1;return}
 if((state==='play'||state==='title'||state==='select')&&x>VW-44&&y<40){openSettings();return}
 if(state==='options'||state==='pause'){
  const pr=panelRect;
  if(pr&&(x<pr.x||x>pr.x+pr.w||y<pr.y||y>pr.y+pr.h)){if(state==='pause'){state='play';sfx('ok')}else{state=retState;sfx('ok')}return}
 }
 for(const r of menuRects){
  if(x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h){
   if(state==='title'){
    if(r.id==='start'){sfx('ok');fadeTo(()=>{state='select';stT=0;selT=0})}
    else if(r.id==='options')openSettings();
   }else if(state==='select'){
    if(r.id==='go'){sfx('ok');startGame()}
    else if(r.id==='back'){sfx('ok');fadeTo(()=>{state='title';tphase=1;msel=0;stT=40;menuT0=0})}
    else if(r.id[0]==='c')pickChar(+r.id[1],true);
   }else if(state==='options'||state==='pause')doItem(r.id);
   return;
  }
 }
}
cv.addEventListener('pointerdown',e=>{
 e.preventDefault();
 const r=cv.getBoundingClientRect();
 tap((e.clientX-r.left)*VW/r.width,(e.clientY-r.top)*VH/r.height);
});
function calcBonus(){
 const sec=floor(G.time/60);
 const tb=sec<30?50000:sec<45?10000:sec<60?5000:sec<90?4000:sec<120?3000:sec<180?2000:sec<240?1000:0;
 G.bonus={tb,rb:G.p.rings*100,done:false,wait:0};
}
function tallyStep(ok){
 const b=G.bonus;b.t++;
 if(!b.done){
  if(b.t>40){
   if(ok){G.score+=b.tb+b.rb;b.tb=0;b.rb=0}
   else{
    const d0=100;
    if(b.tb>0){const d=min(d0,b.tb);b.tb-=d;G.score+=d}
    else if(b.rb>0){const d=min(d0,b.rb);b.rb-=d;G.score+=d}
    if(F%4===0&&(b.tb>0||b.rb>0))sfx('tick');
   }
   if(b.tb===0&&b.rb===0){b.done=true;b.wait=0;sfx('ok')}
  }
 }else{b.wait++;if((ok&&b.wait>10)||b.wait>200)continueAct()}
}
function continueAct(){
 const p=G.p;
 G.fin=0;G.finT=0;G.bonus=null;G.cont=0;G.act=1;
 p.rings=0;p.sup=0;p.supT=0;p.hyper=0;
 G.time=0;G.cp={x:p.x,gy:gy(p.x),time:0};
 G.actT=170;
 playMusic('stage');
}
function nextAfterResults(){
 if(G.act<ACTS.length-1){G.act++;fadeTo(()=>{beginAct();state='card';stT=0})}
 else fadeTo(()=>{state='ending';stT=0;PT.length=0;if(G.score>S.best){S.best=G.score;save()}});
}
function updateFade(){
 if(fadeDir>0){fadeA+=0.05;if(fadeA>=1){fadeA=1;fadeDir=-1;if(fadeCb){const c=fadeCb;fadeCb=null;c()}}}
 else if(fadeDir<0){fadeA-=0.05;if(fadeA<=0){fadeA=0;fadeDir=0}}
}
function menuNav(n){
 if(pressed.up){msel=(msel+n-1)%n;sfx('sel')}
 if(pressed.down){msel=(msel+1)%n;sfx('sel')}
}
function update(){
 F++;stT++;
 updateFade();
 musicTick();
 document.body.classList.toggle('ingame',state==='play'||state==='card'||state==='special');
 if(fadeDir>0)return;
 if(shake>0)shake--;
 if(hudPop>0)hudPop--;
 const ok=pressed.jump||pressed.start||pressed.back;
 if(state==='boot'){
  if(ok||pressed.up||pressed.down||pressed.left||pressed.right){initAudio();state='title';stT=0;tphase=1;playMusic('title')}
 }else if(state==='title'){
  updatePT();
  if(Duel.menu)return;
  {
   menuNav(2);
   if(ok){
    if(msel===0){sfx('ok');fadeTo(()=>{state='select';stT=0;selT=0})}
    else openSettings();
   }
  }
 }else if(state==='select'){
  selT++;if(selBounce>0)selBounce--;
  updatePT();
  if(pressed.left){S.char=(S.char+2)%3;save();sfx('sel');selBounce=14}
  if(pressed.right){S.char=(S.char+1)%3;save();sfx('sel');selBounce=14}
  if(pressed.jump||pressed.start){sfx('ok');startGame()}
  else if(pressed.back)fadeTo(()=>{state='title';tphase=1;msel=0;stT=40;menuT0=0});
 }else if(state==='options'||state==='pause'){
  const items=panelItems(state==='pause'?'pause':'options');
  menuNav(items.length);
  if(pressed.back){if(state==='pause'){state='play';sfx('ok')}else{state=retState;sfx('ok')}}
  else if(pressed.jump||pressed.start)doItem(items[msel][0]);
  else if(pressed.left||pressed.right){const id=items[msel][0];if(id==='music'||id==='sfx'||id==='touch'||id==='lang')doItem(id)}
 }else if(state==='special'){
  ssUpdate();
 }else if(state==='card'){
  if(stT%3===0)updatePT();
  if(stT>140){state='play';stT=0;playMusic('stage')}
 }else if(state==='play'){
  if(Duel.on){
   if(!Duel.live){updatePT();return}
   stepDuel();
   if(!Duel.live)return;
  }else if(pressed.start||pressed.back){state='pause';menuMode='pause';msel=0;sfx('sel');return}
  const p=G.p;
  updateFC();
  if(G.gemT>0)G.gemT--;if(G.actT>0)G.actT--;if(G.warnT>0)G.warnT--;if(G.hintT>0)G.hintT--;if(G.msgT>0)G.msgT--;if(G.flash>0)G.flash--;
  if(hitstop>0){hitstop--;updatePT();return}
  if(!p.dead&&!G.fin)G.time++;
  updatePlayer(p);
  updateEnts();
  updatePT();
  updateCam(p);
  if(!Duel.on&&!p.dead&&G.time>=36000)die(p);
  if(p.dead&&p.deadT>90&&fadeDir===0){
   fadeTo(()=>{
    if(Duel.on){spawn();return}
    G.lives--;
    if(G.lives<=0){state='over';stT=0;playMusic(null);if(G.score>S.best){S.best=G.score;save()}}
    else spawn();
   });
  }
  if(G.fin){
   G.finT++;
   if(G.finT<110&&G.finT%2===0)pt(cam.x+rnd()*VW,cam.y-4,(rnd()-.5)*1.2,0.9+rnd()*0.6,110,'conf',['#ffd21f','#ff5a5a','#3aa0ff','#7be06f','#ffffff'][(rnd()*5)|0],1,0.01);
   if(G.cont){
    if(G.finT===110){calcBonus();G.bonus.live=1;G.bonus.t=0}
    if(G.bonus&&G.bonus.live)tallyStep(ok);
   }else if(G.finT>160&&fadeDir===0)fadeTo(()=>{calcBonus();state='results';stT=0});
  }
 }else if(state==='results'){
  const b=G.bonus;
  if(stT>60&&!b.done){
   if(ok){G.score+=b.tb+b.rb;b.tb=0;b.rb=0}
   else{
    const st=100;
    if(b.tb>0){const d=min(st,b.tb);b.tb-=d;G.score+=d}
    else if(b.rb>0){const d=min(st,b.rb);b.rb-=d;G.score+=d}
    if(F%4===0&&(b.tb>0||b.rb>0))sfx('tick');
   }
   if(b.tb===0&&b.rb===0){b.done=true;b.wait=0;sfx('ok')}
  }else if(b.done){
   b.wait++;
   if((ok&&b.wait>10)||b.wait>300){if(fadeDir===0)nextAfterResults()}
  }
 }else if(state==='ending'){
  updatePT();
  if(stT%3===0)pt(rnd()*VW,-4,(rnd()-.5)*1.2,0.9+rnd()*0.6,200,'conf',['#ffd21f','#ff5a5a','#3aa0ff','#7be06f','#ffffff'][(rnd()*5)|0],1,0.01);
  if(ok&&stT>30&&fadeDir===0)fadeTo(()=>{state='title';tphase=1;msel=0;stT=40;menuT0=0;PT.length=0;playMusic('title')});
 }else if(state==='over'){
  if(stT>200||(ok&&stT>40)){if(fadeDir===0)fadeTo(()=>{state='title';tphase=1;msel=0;stT=40;menuT0=0;playMusic('title')})}
 }
}
