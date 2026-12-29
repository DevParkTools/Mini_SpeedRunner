'use strict';
function updateFC(){
 const p=G.p;
 for(let i=G.fc.length-1;i>=0;i--){
  const c=G.fc[i];c.t++;
  if(c.t>=36){G.fc.splice(i,1);addRing(p,c.i%3!==0)}
 }
}
function drawBlocks(cx,cy){
 for(const b of L.blocks){
  if(b.gone||b.x+b.w<cx||b.x>cx+VW||b.y+b.h<cy||b.y>cy+VH)continue;
  const y0=max(b.y,cy-2),y1=min(b.y+b.h,cy+VH+2);
  if(b.k==='r'){
   g.fillStyle=getRockPat();g.fillRect(b.x,y0,b.w,y1-y0);
   g.fillStyle='#4a4f5c';g.fillRect(b.x,y0,2,y1-y0);g.fillRect(b.x+b.w-2,y0,2,y1-y0);
   if(b.y>=y0)g.fillRect(b.x,b.y,b.w,2);
   if(b.y+b.h<=y1)g.fillRect(b.x,b.y+b.h-2,b.w,2);
   if(b.lbl){text(tr('dig1'),b.x+b.w/2,b.y+b.h/2-10,'#ffd21f',1,'center');text(tr('dig2'),b.x+b.w/2,b.y+b.h/2+2,'#ffd21f',1,'center')}
  }else{
   g.fillStyle=getDirtPat();g.fillRect(b.x,y0,b.w,y1-y0);
   g.fillStyle='#5a6882';g.fillRect(b.x,y0,1,y1-y0);g.fillRect(b.x+b.w-1,y0,1,y1-y0);
   if(b.y+b.h<=y1){g.fillStyle='#5a6882';g.fillRect(b.x,b.y+b.h-2,b.w,2)}
   const grass=HD.grass;
   if(b.y>=y0-1&&grass){
    for(let i=0;i<b.w;i+=32){const sw=min(32,b.w-i);g.drawImage(grass,0,0,sw,12,b.x+i,b.y-1,sw,12)}
   }else if(b.y>=y0-1){
    g.fillStyle='#2a9b3c';g.fillRect(b.x,b.y+4,b.w,3);
    g.fillStyle='#4fd24a';g.fillRect(b.x,b.y+1,b.w,3);
    g.fillStyle='#a6f06a';g.fillRect(b.x,b.y,b.w,1);
   }
  }
 }
}
function drawSigns(cx){
 for(const q of L.signs){
  if(q.x<cx-100||q.x>cx+VW+100)continue;
  const t=tr(q.k),w=tw(t,1)+12,x=Math.round(q.x-w/2),y=Math.round(q.y)-54;
  g.fillStyle='#8a8f9c';g.fillRect(Math.round(q.x)-1,y+18,3,36);
  g.fillStyle='#10163a';g.fillRect(x,y,w,18);
  g.fillStyle='#ffd21f';g.fillRect(x,y,w,1);g.fillRect(x,y+17,w,1);g.fillRect(x,y,1,18);g.fillRect(x+w-1,y,1,18);
  text(t,q.x,y+5,'#ffffff',1,'center');
 }
}
let rockPat=null;
function getRockPat(){
 if(!rockPat&&HD.rock)rockPat=hdPat(HD.rock);
 if(!rockPat){
  const c=mkc(24,24),x=c.getContext('2d');
  x.fillStyle='#8a8f9c';x.fillRect(0,0,24,24);
  x.fillStyle='#5a5f6c';x.fillRect(0,0,24,1);x.fillRect(0,12,24,1);x.fillRect(0,0,1,12);x.fillRect(12,12,1,12);
  x.fillStyle='#aab0c0';x.fillRect(1,1,10,1);x.fillRect(13,13,10,1);
  x.fillStyle='#6f7482';x.fillRect(5,5,2,2);x.fillRect(18,17,2,2);
  rockPat=g.createPattern(c,'repeat');
 }
 return rockPat;
}
function updateCam(p){
 const bb=L.bosses.find(q=>q.active&&!q.dead);
 if(bb){cam.x+=clamp(bb.cx-VW/2-cam.x,-8,8)}
 else{
  const tl=abs(p.xsp)>6?sign(p.xsp)*56:0;
  cam.lead+=(tl-cam.lead)*0.04;
  const dx=p.x+cam.lead-(cam.x+VW/2);
  if(dx>16)cam.x+=min(dx-16,16);else if(dx<-16)cam.x+=max(dx+16,-16);
 }
 const ty=p.y+cam.look,dy=ty-(cam.y+VH/2+10);
 if(p.onGround){
  const lim=abs(p.ysp)<6?6:16;
  cam.y+=clamp(dy,-lim,lim);
 }else{
  if(dy>32)cam.y+=min(dy-32,16);else if(dy<-32)cam.y+=max(dy+32,-16);
 }
 let lt=0;
 if(p.lookT>60)lt=held.up?-80:held.down?80:0;
 cam.look+=clamp(lt-cam.look,-2,2);
 cam.x=clamp(cam.x,0,max(0,L.W-VW));cam.y=clamp(cam.y,0,L.H-VH);
}
let poseNow='idle',poseFr=0;
function playerSprite(p){
 let pose='idle',fr=0;
 if(p.dead||p.hurt)pose='hurt';
 else if(p.act==='glide'||p.act==='slide')pose='glide';
 else if(p.act==='climb'){pose='climb';fr=((floor(p.y/5)%2)+2)%2}
 else if(p.act==='fly'){pose='fly';fr=floor(F/(p.flapT>0?2:4))&3}
 else if(p.onGround){
  if(p.sd||p.rolling){pose='ball';fr=floor(p.spin)&7}
  else if(p.crouch)pose='crouch';
  else if(p.skid)pose='skid';
  else if(p.push&&abs(p.gsp)<0.5){pose='push';fr=floor(p.ph*2)&7}
  else if(abs(p.gsp)>=5.8){pose='run';fr=(F>>1)&3}
  else if(abs(p.gsp)>=0.3){pose='walk';fr=floor((((p.ph%TAU)+TAU)%TAU)/TAU*8)&7}
  else if(p.lookT>0&&held.up&&state==='play')pose='look';
  else{pose='idle';if(p.idleT>240)fr=2+((F>>4)&1);else if(F%200<7)fr=1}
 }else{
  if(p.jumped||p.rolling){pose='ball';fr=floor(p.spin)&7}else pose='fall';
 }
 poseNow=pose;poseFr=fr;
 return charSprite(p.ch,pose,fr,p.sup);
}
function drawPlayer(p){
 for(let i=0;i<p.trail.length;i++){
  const t=p.trail[i];
  g.globalAlpha=0.12+0.08*i;
  g.save();g.translate(Math.round(t.x),Math.round(t.y));if(t.a)g.rotate(t.a);if(t.f<0)g.scale(-1,1);g.drawImage(t.s,-(t.s.width>>1),-(t.s.height>>1));g.restore();
 }
 g.globalAlpha=1;
 if(p.inv>0&&!p.dead&&!p.hurt&&(F>>1&1))return;
 const s=playerSprite(p);
 if(p.sup){g.globalAlpha=0.3+0.15*sin(F*0.4);pxCircle(p.x,p.y,24+(F%6),'#ffe27a',1);pxCircle(p.x,p.y,20+(F%4),'#fff6b0',1);g.globalAlpha=1}
 let ang=quantRot(p);
 if(p.dead)ang=Math.round(F*0.3/(PI/8))*(PI/8);
 g.save();g.translate(Math.round(p.x),Math.round(p.y));
 if(ang)g.rotate(ang);
 if(p.facing<0)g.scale(-1,1);
 g.drawImage(s,-(s.width>>1),-(s.height>>1));
 g.restore();
 if(p.act==='burst'&&p.burstT>0){
  const r=12+(14-p.burstT)*1.6;
  for(let k=0;k<12;k++){const a=k*TAU/12+p.burstT*0.2;g.fillStyle='#ffffff';g.fillRect(Math.round(p.x+cos(a)*r),Math.round(p.y+sin(a)*r),2,2)}
 }
 if(p.shield&&!p.dead){
  g.globalAlpha=0.35+0.2*sin(F*0.3);
  pxCircle(p.x,p.y,22,SHC[p.shield][0],1);pxCircle(p.x,p.y,21,SHC[p.shield][1],1);
  g.globalAlpha=1;
 }
}
function drawEnts(cx,cy){
 const vis=(x,m)=>x>cx-m&&x<cx+VW+m;
 for(const k of L.posts){
  if(!vis(k.x,20))continue;
  put(postSpr(k.on?1:0,k.on?(k.t>>3)&3:0),k.x,k.y-12);
 }
 {
  const gx=L.goalX;
  if(vis(gx,30)){
   const gyy=gy(gx);
   put(poleSpr(),gx,gyy-26);
   const t=G.fin?G.finT:F;
   let kind='F',w=Math.round(Math.abs(cos(t*0.16))*28);
   if(G.fin&&G.finT>90){kind=String(G.p.ch);w=28}else if(cos(t*0.16)<0)kind='B';
   const b=boardSpr(kind);
   if(w>1)g.drawImage(b,Math.round(gx-w/2),Math.round(gyy-62),w,b.height);
  }
 }
 for(const w of L.gusts){
  if(!vis(w.x,30))continue;
  const bx=Math.round(w.x),by=Math.round(w.y);
  for(let q=0;q<7;q++){const t=((F*1.6+q*23)%150)/150,yy=by-Math.round(t*w.h),xx=bx+Math.round(Math.sin(F*0.12+q*2.1)*(6+t*6));g.fillStyle=t>0.8?'rgba(216,246,255,0.45)':'rgba(255,255,255,0.8)';g.fillRect(xx-1,yy,2,5)}
  g.fillStyle='#1f7a2a';g.fillRect(bx-1,by-9,3,9);
  g.fillStyle='#ff9ec8';g.fillRect(bx-6,by-13,5,4);g.fillRect(bx+2,by-13,5,4);g.fillRect(bx-3,by-17,7,4);
  g.fillStyle='#ffe14a';g.fillRect(bx-2,by-13,5,4);
  g.fillStyle='#0b1440';g.fillRect(bx-7,by-9,1,1);
 }
 for(const s of L.springs){
  if(!vis(s.x,20))continue;
  put(springSpr(s.type,s.anim>0?1:0),s.x,s.y-9);
 }
 for(const d of L.pads){
  if(!vis(d.x,20))continue;
  put(padSpr((F>>2)%3),d.x,d.y-4,d.dir<0);
 }
 for(const s of L.spikes){
  if(!vis(s.x,20))continue;
  put(spikeSpr(),s.x,s.y-7);
 }
 for(const m of L.monitors){
  if(!m.alive||!vis(m.x,20))continue;
  put(monSpr(m.type,(F>>3)&1),m.x,m.y);
 }
 for(const e of L.enemies){
  if(!e.alive||!vis(e.x,24))continue;
  if(e.t==='c')put(crabSpr((e.tt>>3)&1),e.x,e.y-2,e.dir>0);
  else put(buzzSpr((F>>1)&1),e.x,e.y,e.dir<0);
 }
 for(const r of L.rings){
  if(r.got||!vis(r.x,10))continue;
  put(ringSpr((F>>2)+((r.x*0.07)|0)&7),r.x,r.y);
 }
 for(const r of L.scatter){
  if(r.life<64&&(F>>1&1))continue;
  put(ringSpr((F>>1)&7),r.x,r.y);
 }
 for(const q of L.giants){if(q.got||q.x<cx-30||q.x>cx+VW+30)continue;put(giantSpr((F>>2)&7),q.x,q.y+Math.round(sin(F*0.08)*2));if(F%12===0)fxSpark(q.x+(rnd()-.5)*30,q.y+(rnd()-.5)*30,1,'#fff6a0',0.2)}
 drawBosses();drawShots();
 for(const q of POPS){
  text(String(q.s),q.x,q.y-q.t*0.7,'#ffffff',1,'center');
 }
}
function drawWorld(){
 const p=G.p;
 const sh=shake>0?(shake>>1)+1:0;
 const cx=floor(cam.x)+(sh?floor((rnd()-.5)*sh*2):0),cy=floor(cam.y)+(sh?floor((rnd()-.5)*sh*2):0);
 drawBg(cam.x,cam.y,L.baseY);
 g.save();g.translate(-cx,-cy);
 for(const d of L.deco){
  if(d.t!=='p'||d.x<cx-50||d.x>cx+VW+50)continue;
  put(palmSpr(((F>>4)+d.o)&3),d.x,d.y-34);
 }
 drawEarth(cx,cx+VW,x=>L.h[clamp(x,0,L.W-1)],cy+VH+2);
 for(const o of L.loops){
  if(o.cx+o.R+o.T<cx||o.cx-o.R-o.T>cx+VW)continue;
  const s=loopSprite(o),h=s.width>>1,lx=Math.round(o.cx-h),ly=Math.round(o.cy-h);
  g.drawImage(s,0,0,s.width,h,lx,ly,s.width,h);
  if(o.layer===0)g.drawImage(s,h,h,h,h,lx+h,ly+h,h,h);
  else g.drawImage(s,0,h,h,h,lx,ly+h,h,h);
 }
 drawBlocks(cx,cy);drawSigns(cx);
 for(const d of L.deco){
  if(d.t!=='f'||d.x<cx-20||d.x>cx+VW+20)continue;
  put(flowerSpr(d.v,((F>>4)+d.o)&3),d.x,d.y-9);
 }
 drawEnts(cx,cy);
 drawPT(0);
 if(Duel.on)drawFoe();
 drawPlayer(p);
 drawPT(1);
 g.restore();
}
function drawGear(){
 const x=VW-30,y=6;
 g.fillStyle='rgba(0,0,0,.45)';g.fillRect(x,y,24,24);
 g.fillStyle='#ffffff';g.fillRect(x,y,24,1);g.fillRect(x,y+23,24,1);g.fillRect(x,y,1,24);g.fillRect(x+23,y,1,24);
 put(gearSprite(),x+12,y+12);
}
function fmtTime(f){const s=floor(f/60);return floor(s/60)+"'"+String(s%60).padStart(2,'0')+'"'+String(floor((f%60)*100/60)).padStart(2,'0')}
function drawHUD(){
 const p=G.p,lx=3,nx=lx+(S.lang==='ko'?52:68);
 text(tr('score'),lx,4,'#ffd21f',2);text(G.score,nx,4,'#ffffff',2);
 text(tr('time'),lx,22,G.time>32400&&(F>>3&1)?'#ff5a5a':'#ffd21f',2);text(fmtTime(G.time),nx,22,'#ffffff',2);
 text(tr('rings'),lx,40,(p.rings===0&&(F>>3&1))?'#ff5a5a':p.rings>=50?'#ffe27a':'#ffd21f',2);
 text(p.rings,nx,40-(hudPop>4?2:0),hudPop>0?'#ffff80':p.sup?'#ffe27a':'#ffffff',2);
 if(p.sup&&(F>>2&1))text(tr(p.hyper?'hyper':'super'),nx+44,40,'#ffe27a',2);
 if(!Duel.on)gemRow(Math.round(VW/2-48),VH-14);
 if((G.combo|0)>=3){
  const cw=40,ct=G.comboT/150;
  text((S.lang==='ko'?'콤보 ':'COMBO ')+G.combo,lx,60,G.rushT>0&&(F>>2&1)?'#ffffff':'#7fe8ff',1);
  g.fillStyle='#0b1440';g.fillRect(lx,72,cw+2,5);g.fillStyle=ct<0.3?'#ff5a5a':'#7fe8ff';g.fillRect(lx+1,73,Math.round(cw*ct),3);
 }
 if(G.gemT>0)textO(tr('gem'),VW/2,Math.round(VH*0.4),(F>>2&1)?'#ffffff':'#7fd6ff','#102a6b',3,'center');
 g.drawImage(headSprite(p.ch),6,VH-30);
 text(CH[p.ch].name,28,VH-30,'#ffffff',1);if(!Duel.on)text('X '+max(0,G.lives),28,VH-20,'#ffd21f',2);
 const bb=L.bosses.find(q=>q.active&&!q.dead);
 if(bb){
  const w=bb.maxhp*14,bx=(VW-w)>>1,by=VW<420?60:8;
  text(tr('boss'+bb.type),VW/2,by,'#ffffff',1,'center');
  for(let q=0;q<bb.maxhp;q++){
   g.fillStyle='#000000';g.fillRect(bx+q*14,by+10,13,8);
   g.fillStyle=q<bb.hp?(bb.inv>0&&(F>>1&1)?'#ffffff':'#e8481f'):'#3a1010';g.fillRect(bx+q*14+1,by+11,11,6);
  }
 }
 for(const c of G.fc){
  if(c.t<0)continue;
  const u=c.t/36,e=u*u*(3-2*u),x=c.sx+(30-c.sx)*e,y=c.sy+(47-c.sy)*e-sin(PI*u)*40;
  put(ringSpr((F>>1)&7),x,y);
 }
 if(G.hintT>0&&(G.hintT>60||(F>>2&1)))textO(tr('hint50'),VW/2,VW<420?84:60,'#ffffff','#102a6b',1,'center');
 if(G.msgT>0)textO(tr(G.p.hyper?'hyperMsg':'superMsg'),VW/2,Math.round(VH*0.25),(F>>2&1)?'#ffe27a':'#ffffff','#7a4a00',3,'center');
 if(G.warnT>0){
  const t=G.warnT,al=min(1,(130-t)/10,t/12),y=Math.round(VH*0.3);
  g.globalAlpha=al*0.6;g.fillStyle='#b00000';g.fillRect(0,y-8,VW,40);g.globalAlpha=al;
  g.fillStyle='#ffd21f';for(let q=-1;q<VW/16+1;q++)g.fillRect(q*16+((F*2)%16),y-8,8,3),g.fillRect(q*16-((F*2)%16)+8,y+29,8,3);
  textO(tr('warn'),VW/2,y+2,(F>>2&1)?'#ffffff':'#ffd21f','#7a0000',3,'center');
  g.globalAlpha=1;
 }
 if(G.actT>0){const t=G.actT,al=min(1,(170-t)/12,t/16),y=Math.round(VH*0.22);g.globalAlpha=al;textO(tr('zoneAct')+(G.act+1),VW/2,y,'#ffffff','#102a6b',2,'center');g.globalAlpha=1}
 if(G.flash>0){g.globalAlpha=G.flash/16*0.8;g.fillStyle='#ffffff';g.fillRect(0,0,VW,VH);g.globalAlpha=1}
 if(state==='play'&&!Duel.on)drawGear();
}
function panelItems(mode){
 const a=[];
 if(mode==='pause')a.push(['resume',tr('resume')]);
 a.push(['lang',tr('lang'),tr('langv'),'#7fd6ff']);
 a.push(['music',tr('music'),S.music?tr('on'):tr('off'),S.music?'#7be06f':'#ff7a7a']);
 a.push(['sfx',tr('sound'),S.sfx?tr('on'):tr('off'),S.sfx?'#7be06f':'#ff7a7a']);
 a.push(['touch',tr('touch'),tr(S.touch),'#7fd6ff']);
 if(document.fullscreenEnabled){const f=!!document.fullscreenElement;a.push(['fs',tr('fs'),f?tr('on'):tr('off'),f?'#7be06f':'#ff7a7a'])}
 if(DPRotate.can)a.push(['rot',tr('rot'),DPRotate.on?tr('on'):tr('off'),DPRotate.on?'#7be06f':'#ff7a7a']);
 if(mode==='pause'){a.push(['restart',tr('restart')]);a.push(['quit',tr('quit')])}
 else a.push(['back',tr('back')]);
 return a;
}
function drawPanel(title,items,sel){
 const n=items.length,rh=min(26,floor((VH-56)/n)),pw=min(VW-16,300),ph=36+n*rh+10,px=(VW-pw)>>1,py=Math.max(4,(VH-ph)>>1);
 g.fillStyle='rgba(0,0,0,.6)';g.fillRect(0,0,VW,VH);
 g.fillStyle='#10163a';g.fillRect(px,py,pw,ph);
 g.fillStyle='#ffd21f';g.fillRect(px,py,pw,2);g.fillRect(px,py+ph-2,pw,2);g.fillRect(px,py,2,ph);g.fillRect(px+pw-2,py,2,ph);
 g.fillStyle='#3b4a9a';g.fillRect(px+3,py+3,pw-6,1);g.fillRect(px+3,py+ph-4,pw-6,1);
 text(title,VW/2,py+12,'#ffd21f',2,'center');
 items.forEach((it,i)=>{
  const y=py+36+i*rh,on=i===sel;
  if(on){g.fillStyle='#2a3a8a';g.fillRect(px+6,y,pw-12,rh-2)}
  const ty=y+floor((rh-2-14)/2);
  text(it[1],px+14,ty,on?'#ffd21f':'#ffffff',2);
  if(it[2])text(it[2],px+pw-14,ty,it[3]||'#ffffff',2,'right');
  menuRects.push({x:px+6,y,w:pw-12,h:rh-2,id:it[0]});
 });
 panelRect={x:px,y:py,w:pw,h:ph};
}
