'use strict';
const DUEL_TIME=10800;
const foe={x:0,y:0,tx:0,ty:0,ch:0,pose:'idle',fr:0,f:1,a:0,spd:0,wait:0,jt:0,loop:null,ph:0,on:false};
let duelF=0,duelSent=0,duelRand=null;
function duelTrack(){
 L.goalX=L.bosses[1].x0-180;
 for(const q of L.bosses){q.lock.gone=true;if(q.type===0)q.exit.gone=true}
 L.bosses.length=0;
}
function foePct(x){return clamp(floor((x-L.startX)/(L.goalX-L.startX)*100),0,100)}
function duelBar(){
 const left=max(0,Math.ceil((DUEL_TIME-duelF)/60));
 Duel.set('나 '+foePct(G.p.x)+'%',(Duel.ai?'AI ':'상대 ')+foePct(foe.x)+'%',floor(left/60)+':'+String(left%60).padStart(2,'0'));
}
function stepAi(){
 if(foe.wait>0){foe.wait--;foe.pose='hurt';foe.fr=0;return}
 const lv=Duel.m.level,top=[3.6,4.7,5.7][lv];
 if(foe.loop){
  const o=foe.loop;
  foe.ph+=max(foe.spd,4)/(o.R-19);
  if(foe.ph>=TAU){foe.x=o.cx+4;foe.loop=null;foe.a=0;foe.y=gy(foe.x)-19}
  else{foe.x=o.cx+sin(foe.ph)*(o.R-19);foe.y=o.cy+cos(foe.ph)*(o.R-19);foe.a=norm(-foe.ph)}
  foe.pose='run';foe.fr=(F>>1)&3;
  return;
 }
 const sl=gy(foe.x+8)-gy(foe.x-8);
 foe.spd=clamp(foe.spd+0.05+(sl>4?0.06:sl<-4?-0.1:0),0.5,top*(sl>4?1.3:sl<-4?0.75:1));
 const px=foe.x;
 foe.x+=foe.spd;
 for(const o of L.loops)if(px<o.cx&&foe.x>=o.cx){foe.loop=o;foe.ph=0;foe.x=o.cx;return}
 if(foe.jt>0)foe.jt--;
 else if(duelRand()<0.008)foe.jt=44;
 const h=foe.jt>0?sin(foe.jt/44*PI)*66:0,g0=gy(foe.x);
 if(g0<BIG)foe.y=g0-19-h;
 foe.a=h>0?0:quant(Math.atan2(sl,16));
 if(abs(foe.a)<0.45)foe.a=0;
 if(h>0){foe.pose='ball';foe.fr=(F>>1)&7}
 else if(foe.spd>=4.5){foe.pose='run';foe.fr=(F>>1)&3}
 else{foe.pose='walk';foe.fr=(F>>2)&7}
 if(duelRand()<[0.0022,0.0012,0.0004][lv]){foe.wait=70;foe.spd=0.5;foe.jt=0}
 if(foe.x>=L.goalX)Duel.decide(false);
}
function stepDuel(){
 duelF++;
 const p=G.p;
 if(Duel.ai)stepAi();
 else{
  foe.x+=(foe.tx-foe.x)*0.3;foe.y+=(foe.ty-foe.y)*0.3;
  if(duelF-duelSent>=4){
   duelSent=duelF;playerSprite(p);
   Duel.send({x:Math.round(p.x),y:Math.round(p.y),p:poseNow,r:poseFr,f:p.facing,a:Math.round(quantRot(p)*100)/100});
  }
 }
 if(duelF%20===0)duelBar();
 if(duelF>=DUEL_TIME&&Duel.m.host){const a=foePct(p.x),b=foePct(foe.x);Duel.decide(a===b?null:a>b)}
}
const POSES=['idle','hurt','glide','climb','fly','ball','crouch','skid','push','run','walk','look','fall'];
function drawFoe(){
 if(!foe.on||foe.x<cam.x-40||foe.x>cam.x+VW+40)return;
 const s=charSprite(foe.ch,foe.pose,foe.fr,0),x=Math.round(foe.x),y=Math.round(foe.y);
 g.save();g.globalAlpha=0.6;g.translate(x,y);
 if(foe.a)g.rotate(foe.a);
 if(foe.f<0)g.scale(-1,1);
 g.drawImage(s,-(s.width>>1),-(s.height>>1));
 g.restore();
 text(Duel.ai?'AI':'상대',x,y-34,'#ffb3b3',1,'center');
}
Duel.setup({
 game:'Mini_SpeedRunner',title:'마지막 한 자리',desc:'탑승구에 먼저 도착하면 이깁니다. 넘어지면 가까운 안내판에서 다시 뜁니다.',top:6,topTall:66,
 theme:{accent:'#ffd21f',accentInk:'#10163a',bg:'#eef4ff',ink:'#10163a',line:'#10163a'},
 launcher:{text:'대전하기',css:'left:calc(env(safe-area-inset-left,0px) + 12px);top:calc(env(safe-area-inset-top,0px) + 12px)',when:()=>!DPSettings.isOpen&&state==='title'&&fadeDir===0},
 prepare(m){
  fadeDir=0;fadeA=0;fadeCb=null;hitstop=0;shake=0;
  G.score=0;G.lives=3;G.act=0;G.p=null;G.em=[1,1,1,1,1,1,1];
  G.cont=0;G.bonus=null;
  beginAct();duelTrack();
  G.actT=0;duelF=0;duelSent=0;
  foe.on=true;foe.x=foe.tx=L.startX;foe.y=foe.ty=gy(L.startX)-19;foe.pose='idle';foe.fr=0;foe.f=1;foe.a=0;foe.spd=0;foe.wait=0;foe.jt=0;foe.loop=null;
  foe.ch=(S.char+1)%3;
  duelRand=DPMulti.makeRand(m.seed^0x3c91);
  state='play';stT=0;playMusic(null);
  m.send({c:S.char});
  duelBar();
 },
 start(m){m.send({c:S.char});playMusic('stage');sfx('ok')},
 data(d){
  if(d.c===0||d.c===1||d.c===2){foe.ch=d.c;return}
  if(!Number.isFinite(d.x)||!Number.isFinite(d.y)||!POSES.includes(d.p))return;
  if(abs(d.x-foe.tx)>220){foe.x=d.x;foe.y=d.y}
  foe.tx=d.x;foe.ty=d.y;foe.pose=d.p;foe.fr=(d.r|0)&7;foe.f=d.f<0?-1:1;foe.a=Number.isFinite(d.a)?d.a:0;
 },
 end(){playMusic(null)},
 exit(){
  foe.on=false;G.em=[0,0,0,0,0,0,0];PT.length=0;
  state='title';tphase=1;msel=0;stT=40;menuT0=0;playMusic('title');
 }
});
DPRotate.button({css:'left:122px;top:15px',when:()=>!DPSettings.isOpen&&state==='title'&&fadeDir===0&&!Duel.on&&!Duel.menu});
