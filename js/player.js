'use strict';
function newPlayer(ch){
 return {fdT:0,hyper:0,ch,x:0,y:0,xsp:0,ysp:0,gsp:0,angle:0,da:0,onGround:true,rolling:false,jumped:false,facing:1,lock:0,sd:false,sdCharge:0,sdKick:0,crouch:false,lookT:0,push:0,skid:false,hurt:false,dead:false,deadT:0,inv:0,act:'',wr:9,hr:19,shield:0,rings:0,ph:0,spin:0,chain:0,gdir:1,gT:0,gSpd:0,flyT:0,flapT:0,burstT:0,used:false,wallDir:0,cdir:1,spring:false,idleT:0,sup:0,supT:0,trail:[]};
}
const ACC=0.046875,DEC=0.5,FRC=0.046875,TOP=6,SLP=0.125,SLPRU=0.078125,SLPRD=0.3125,JMP=6.5,GRV=0.21875,AIR=0.09375,RFRC=0.0234375,RDEC=0.125;
const topOf=p=>p.sup?(p.hyper?11:9):TOP,accOf=p=>p.sup?0.14:ACC;
function setRad(p,wr,hr){
 if(p.onGround&&p.hr!==hr){const s=p.hr-hr;p.x+=-sin(p.angle)*s;p.y+=cos(p.angle)*s}
 p.wr=wr;p.hr=hr;
}
function spawn(){
 const p=G.p,c=G.cp||{x:L.startX,gy:gy(L.startX),time:0};
 const ch=p.ch;
 Object.assign(p,newPlayer(ch));
 p.x=c.x;p.y=c.gy-19;
 G.time=c.time;G.fin=0;G.finT=0;
 for(const o of L.loops)o.layer=0;
 cam.x=clamp(p.x-VW/2,0,max(0,L.W-VW));cam.y=clamp(p.y-VH/2-10,0,L.H-VH);cam.look=0;cam.lead=0;
 PT.length=0;
 L.bosses.forEach(resetBoss);L.shots.length=0;G.fc.length=0;G.warnT=0;G.msgT=0;G.hintT=0;G.flash=0;G.combo=0;G.comboT=0;
 if(state==='play')playMusic('stage');
}
function beginAct(){
 build(G.act);
 G.p=newPlayer(G.p?G.p.ch:S.char);G.cp=null;G.time=0;
 spawn();
}
function groundSense(p){
 const a=p.angle,tx=cos(a),ty=sin(a),dx=-ty,dy=tx,wr=p.wr,hr=p.hr;
 const ext=min(abs(p.gsp)+4,14),st=max(hr-14,0),mx=hr+ext;
 const ax=p.x-tx*wr,ay=p.y-ty*wr,bx=p.x+tx*wr,by=p.y+ty*wr;
 const d1=castDir(ax,ay,dx,dy,st,mx),d2=castDir(bx,by,dx,dy,st,mx);
 if(d1===null&&d2===null)return false;
 let dm,ang=a;
 if(d1===null)dm=d2;else if(d2===null)dm=d1;
 else{
  dm=min(d1,d2);
  if(abs(d1-d2)<=18)ang=quant(Math.atan2((by+dy*d2)-(ay+dy*d1),(bx+dx*d2)-(ax+dx*d1)));
 }
 p.angle=ang;
 p.x+=dx*(dm-hr);p.y+=dy*(dm-hr);
 return true;
}
function wallGround(p,dir){
 if(dir===0)return;
 const a=p.angle,tx=cos(a),ty=sin(a),off=abs(a)<0.1?8:0;
 const ox=p.x-ty*off,oy=p.y+tx*off;
 for(let i=1;i<=p.wr+1;i++){
  if(solid(ox+tx*dir*i,oy+ty*dir*i)){
   if(i<=p.wr){const s=p.wr-i+1;p.x-=tx*dir*s;p.y-=ty*dir*s;if(p.gsp*dir>0)p.gsp=0}
   p.push=dir;return;
  }
 }
}
function moveGround(p){
 const sp=p.gsp,n=max(1,Math.ceil(abs(sp)/3.5)),st=sp/n,dir=sign(sp);
 for(let i=0;i<n;i++){
  p.x+=cos(p.angle)*st;p.y+=sin(p.angle)*st;
  wallGround(p,dir);
  if(!groundSense(p))return false;
 }
 if(n===1&&sp===0&&!groundSense(p))return false;
 return true;
}
function leaveGround(p){
 p.onGround=false;
 p.xsp=p.gsp*cos(p.angle);p.ysp=p.gsp*sin(p.angle);
 p.angle=0;p.crouch=false;p.sd=false;
}
function doJump(p){
 const a=p.angle;
 fxDust(p.x,p.y+p.hr,3,0);
 const jm=p.sup?7.4:JMP;
 p.xsp=p.gsp*cos(a)+jm*sin(a);
 p.ysp=p.gsp*sin(a)-jm*cos(a);
 p.onGround=false;p.angle=0;p.jumped=true;p.rolling=false;p.crouch=false;p.used=false;
 setRad(p,7,14);
 sfx('jump');
}
function slideStep(p,I){
 const sa=sin(p.angle);
 p.gsp-=sign(p.gsp)*0.12;
 if(abs(p.angle)>0.04)p.gsp+=SLP*sa;
 if(F%3===0)fxDust(p.x-sign(p.gsp)*8,p.y+p.hr,1,sign(p.gsp));
 if(abs(p.gsp)<0.5||!I.jump){p.act='';p.gsp=0;setRad(p,9,19);p.xsp=p.ysp=0;if(!groundSense(p))leaveGround(p);return}
 p.xsp=p.gsp*cos(p.angle);p.ysp=p.gsp*sin(p.angle);
 if(!moveGround(p))leaveGround(p);
}
function groundLogic(p,I,PR){
 p.chain=0;
 if(p.act==='slide'){slideStep(p,I);return}
 if(p.sd){
  p.sdCharge*=0.96875;
  if(PR.jump){p.sdCharge=min(p.sdCharge+2,8);sfx('charge');p.sdKick=6;fxSpark(p.x,p.y+4,3,'#ffffff',1.2)}
  if(p.sdKick>0)p.sdKick--;
  if(I.down){p.gsp=0;p.xsp=p.ysp=0;if(!groundSense(p))leaveGround(p);return}
  p.gsp=(8+floor(p.sdCharge)/2)*p.facing;p.sd=false;p.rolling=true;sfx('release');
  fxShock(p.x-p.facing*8,p.y+p.hr-6,14+p.sdCharge*2,'#ffffff');fxDust(p.x-p.facing*8,p.y+p.hr,6,p.facing);
 }
 if(!p.rolling){
  if(I.down&&abs(p.gsp)<0.5&&p.lock<=0){
   p.crouch=true;
   if(PR.jump){p.sd=true;p.crouch=false;p.sdCharge=0;p.sdKick=6;setRad(p,7,14);p.gsp=0;sfx('charge');return}
  }else{
   p.crouch=false;
   if(I.down&&abs(p.gsp)>=0.5){p.rolling=true;setRad(p,7,14);sfx('roll')}
  }
 }
 if(PR.jump&&!p.crouch){doJump(p);return}
 const a=p.angle,sa=sin(a);
 if(!p.rolling){
  if(abs(a)>0.04)p.gsp+=SLP*sa;
  if(p.lock<=0&&!p.crouch){
   if(I.left&&!I.right){
    if(p.gsp>0){p.gsp-=DEC;if(p.gsp<=0)p.gsp=-0.5;p.skid=true}
    else{p.facing=-1;const tp=topOf(p);if(p.gsp>-tp){p.gsp-=accOf(p);if(p.gsp<-tp)p.gsp=-tp}}
   }else if(I.right&&!I.left){
    if(p.gsp<0){p.gsp+=DEC;if(p.gsp>=0)p.gsp=0.5;p.skid=true}
    else{p.facing=1;const tp=topOf(p);if(p.gsp<tp){p.gsp+=accOf(p);if(p.gsp>tp)p.gsp=tp}}
   }else p.gsp-=min(abs(p.gsp),FRC)*sign(p.gsp);
  }else if(p.crouch)p.gsp-=min(abs(p.gsp),FRC)*sign(p.gsp);
 }else{
  if(abs(a)>0.04)p.gsp+=(sign(p.gsp)===sign(sa)?SLPRD:SLPRU)*sa;
  if(p.lock<=0){
   if(I.left&&p.gsp>0){p.gsp-=RDEC;if(p.gsp<=0)p.gsp=-0.5}
   else if(I.right&&p.gsp<0){p.gsp+=RDEC;if(p.gsp>=0)p.gsp=0.5}
  }
  p.gsp-=min(abs(p.gsp),RFRC)*sign(p.gsp);
  if(p.gsp!==0)p.facing=sign(p.gsp);
  if(abs(p.gsp)<0.5){p.rolling=false;setRad(p,9,19)}
 }
 p.gsp=clamp(p.gsp,-16,16);
 p.xsp=p.gsp*cos(p.angle);p.ysp=p.gsp*sin(p.angle);
 if(!moveGround(p)){leaveGround(p);return}
 const A=abs(norm(p.angle));
 if(p.lock<=0&&abs(p.gsp)<2.5&&A>=0.7854){
  p.lock=30;
  if(A>=1.5708)leaveGround(p);
 }
}
function land(p,ang){
 const imp=p.ysp;
 p.angle=ang;
 const xs=p.xsp,ys=p.ysp,A=abs(ang);
 if(A<0.3927)p.gsp=xs;
 else if(A<0.7854)p.gsp=abs(xs)>ys?xs:ys*0.5*sign(sin(ang));
 else p.gsp=abs(xs)>ys?xs:ys*sign(sin(ang));
 p.onGround=true;
 if(!groundSense(p)){p.onGround=false;p.angle=0;return}
 p.xsp=p.gsp*cos(p.angle);p.ysp=p.gsp*sin(p.angle);
 if(p.hurt){p.hurt=false;p.gsp=0;p.xsp=0;p.ysp=0}
 p.jumped=false;p.used=false;p.chain=0;p.spring=false;p.crouch=false;
 if(p.act==='glide'){p.act='slide';p.gsp=p.xsp}
 else if(p.act!=='slide')p.act='';
 if(p.act!=='slide'){if(p.rolling)setRad(p,7,14);else setRad(p,9,19)}
 if(imp>3.5)fxLand(p,imp);
}
function landCheck(p,strict){
 const st=max(p.hr-14,0),wr=p.wr,hr=p.hr;
 const d1=castDir(p.x-wr,p.y,0,1,st,hr),d2=castDir(p.x+wr,p.y,0,1,st,hr);
 if(d1===null&&d2===null)return false;
 const dm=d1===null?d2:d2===null?d1:min(d1,d2);
 if(dm>(strict?hr-1:hr))return false;
 let ang=0;
 if(d1!==null&&d2!==null&&abs(d1-d2)<=18)ang=quant(Math.atan2(d2-d1,wr*2));
 if(p.act==='wbounce'){p.act='';p.ysp=-7.8;p.jumped=true;p.used=true;sfx('spring');fxShock(p.x,p.y+p.hr,16,'#7fc4ff');fxDust(p.x,p.y+p.hr,4,0,'#9fd6ff');return true}
 land(p,ang);
 return p.onGround;
}
function moveAir(p){
 p.wallDir=0;
 const n=max(1,Math.ceil(max(abs(p.xsp),abs(p.ysp))/3));
 let sx=p.xsp/n,sy=p.ysp/n;
 for(let i=0;i<n;i++){
  if(sx!==0){
   p.x+=sx;
   const dir=sign(sx);
   for(let k=1;k<=p.wr;k++){
    if(solid(p.x+dir*k,p.y)){p.x-=dir*(p.wr-k+1);p.xsp=0;sx=0;p.wallDir=dir;break}
   }
  }
  if(sy!==0){
   p.y+=sy;
   if(sy<0){
    const st=max(p.hr-14,0),d1=castDir(p.x-p.wr,p.y,0,-1,st,p.hr),d2=castDir(p.x+p.wr,p.y,0,-1,st,p.hr);
    let d=null;
    if(d1!==null)d=d1;
    if(d2!==null&&(d===null||d2<d))d=d2;
    if(d!==null&&d<p.hr){p.y+=p.hr-d;if(p.ysp<0)p.ysp=0;sy=0}
    else if(abs(p.xsp)>abs(p.ysp)&&landCheck(p,true))return true;
   }else if(landCheck(p,false))return true;
  }
 }
 return false;
}
function startGlide(p){
 p.act='glide';p.jumped=false;p.gdir=p.facing;p.gT=0;p.gSpd=4;p.xsp=p.gdir*4;
 if(p.ysp<0)p.ysp=0;
 setRad(p,10,10);sfx('burst');fxShock(p.x,p.y,16,'#ffffff');
}
function endGlide(p){
 p.act='';p.xsp*=0.25;p.used=true;setRad(p,7,14);
}
function glideStep(p,I){
 if(!I.jump){endGlide(p);return}
 const turning=(I.left&&p.gdir>0)||(I.right&&p.gdir<0);
 if(turning){p.gT+=0.0491;if(p.gT>=PI){p.gT=0;p.gdir=-p.gdir}}
 else if(p.gT>0)p.gT=max(0,p.gT-0.0491);
 else p.gSpd=min(p.gSpd+0.03125,14);
 p.xsp=p.gdir*p.gSpd*cos(p.gT);
 if(abs(p.xsp)>0.3)p.facing=sign(p.xsp);
 if(p.ysp<0.5)p.ysp=min(p.ysp+0.125,0.5);else p.ysp=max(p.ysp-0.125,0.5);
 if(F%3===0)pt(p.x-p.facing*10,p.y+2,-p.facing*0.6,0,10,'line','#ffffff',0,0);
 if(moveAir(p))return;
 if(p.wallDir!==0){p.act='climb';p.xsp=0;p.ysp=0;p.cdir=p.wallDir;p.facing=p.cdir;sfx('land');fxDust(p.x+p.cdir*8,p.y,3,p.cdir)}
}
function climbStep(p,I,PR){
 const dir=p.cdir;
 p.xsp=0;p.ysp=0;p.facing=dir;
 if(PR.jump){p.act='';p.jumped=true;p.xsp=-dir*4;p.ysp=-4;p.facing=-dir;p.used=true;setRad(p,7,14);sfx('jump');fxDust(p.x+dir*8,p.y,3,dir);return}
 const mv=I.up?-1:I.down?1:0;
 if(mv<0&&solid(p.x,p.y-p.hr-1))return;
 p.y+=mv;
 if(mv!==0&&F%6===0)fxDust(p.x+dir*8,p.y+8,1,dir);
 const front=yy=>solid(p.x+dir*(p.wr+1),yy);
 if(mv<0&&!front(p.y-6)){
  p.act='';p.onGround=true;p.angle=0;p.gsp=0;p.jumped=false;
  p.x+=dir*(p.wr+3);p.y-=4;
  setRad(p,9,19);
  if(!groundSense(p))p.onGround=false;
  return;
 }
 if(mv>0&&solid(p.x,p.y+p.hr+1)){
  p.act='';p.onGround=true;p.angle=0;p.gsp=0;p.jumped=false;
  setRad(p,9,19);
  if(!groundSense(p))p.onGround=false;
  return;
 }
 if(!front(p.y+6)&&!front(p.y)){p.act='';p.jumped=false;p.used=true;setRad(p,7,14)}
}
function airLogic(p,I,PR){
 for(const w of L.gusts)if(abs(p.x-w.x)<15&&p.y+p.hr>w.y-w.h&&p.y<w.y){p.ysp=max(p.ysp-0.42,-4.4);if(p.act==='wbounce')p.act='';if((F&3)===0)fxDust(p.x,p.y+p.hr,1,0,'#d8f6ff');break}
 if(p.act==='glide'){glideStep(p,I);return}
 if(p.act==='climb'){climbStep(p,I,PR);return}
 let grv=p.hurt?0.1875:GRV;
 if(!p.hurt){
  const tp=topOf(p),ai=p.sup?0.15:AIR;
  if(I.left&&!I.right){if(p.xsp>-tp)p.xsp=max(p.xsp-ai,-tp);p.facing=-1}
  else if(I.right&&!I.left){if(p.xsp<tp)p.xsp=min(p.xsp+ai,tp);p.facing=1}
 }
 if(PR.jump&&!p.sup&&p.rings>=50&&!p.hurt&&(p.jumped||p.act==='fly'||p.act==='burst')){goSuper(p)}
 else if(PR.jump&&p.ch===0&&p.shield>=2&&p.jumped&&!p.act&&!p.hurt&&!p.used){shieldAbility(p)}
 else if(PR.jump&&p.jumped&&!p.act&&!p.hurt&&!p.used){
  if(p.ch===0){p.act='burst';p.burstT=14;p.used=true;sfx('burst');fxShock(p.x,p.y,26,'#ffffff');fxSpark(p.x,p.y,8,'#bff6ff',2.4)}
  else if(p.ch===1){p.act='fly';p.flyT=480;p.flapT=12;p.jumped=false;setRad(p,9,15);sfx('flap');fxSpark(p.x,p.y,4,'#ffd0ec',1.4)}
  else{startGlide(p);return}
 }
 if(p.act==='burst'&&p.burstT>0)p.burstT--;
 if(p.act==='fly'){
  if(PR.jump){p.flapT=14;sfx('flap');fxDust(p.x-4,p.y-6,2,0,'#ffffff')}
  p.flyT--;
  if(p.flyT<=0){p.act='';p.used=true}
  else{grv=0.03125;if(p.flapT>0){p.flapT--;p.ysp=max(p.ysp-0.12,-2.4)}}
 }
 if(p.fdT>0){p.fdT--;p.ysp=0;p.xsp=p.facing*8;grv=0}
 if(p.ysp<0&&p.ysp>-4&&!p.hurt)p.xsp*=0.96875;
 if(p.jumped&&!I.jump&&p.ysp<-4&&(p.act===''||p.act==='burst'))p.ysp=-4;
 if(moveAir(p))return;
 p.ysp=min(p.ysp+grv,p.act==='fly'?2.5:16);
}
function loopTriggers(p){
 for(const o of L.loops){
  const dx=p.x-o.cx,dy=p.y-o.cy;
  if(dx*dx+dy*dy<(o.R-4)*(o.R-4)){if(dy<0)o.layer=dx<0?1:0}
  else if(dy>-o.R){
   if(dx<-(o.R+o.T)-10&&dx>-(o.R+o.T)-100)o.layer=0;
   else if(dx>(o.R+o.T)+10&&dx<(o.R+o.T)+100)o.layer=1;
  }
 }
}
const SHC=[null,['#7fc4ff','#bfe4ff'],['#ff7a2e','#ffd21f'],['#3a7aff','#9fd6ff'],['#ffe27a','#ffffff']];
function shieldAbility(p){
 p.used=true;
 if(p.shield===2){p.fdT=14;p.xsp=p.facing*8;p.ysp=0;sfx('boost');fxShock(p.x,p.y,18,'#ff7a2e')}
 else if(p.shield===3){p.act='wbounce';p.xsp=0;p.ysp=9;sfx('roll');fxShock(p.x,p.y,16,'#7fc4ff')}
 else{p.ysp=-5.5;sfx('jump');fxShock(p.x,p.y,20,'#ffe27a');fxSpark(p.x,p.y,10,'#ffe27a',2.4)}
}
function goSuper(p){
 p.sup=1;p.supT=0;p.used=false;p.hyper=!Duel.on&&G.em.every(v=>v)?1:0;
 hitstop=14;shake=8;G.flash=16;G.msgT=100;sfx('super');
 fxShock(p.x,p.y,34,'#fff6a0');fxShock(p.x,p.y,22,'#ffffff');fxSpark(p.x,p.y,24,'#ffe27a',3.2);
}
function endSuper(p){
 p.sup=0;p.inv=90;sfx('hurt');
 fxShock(p.x,p.y,26,'#ffffff');fxSpark(p.x,p.y,14,'#ffe27a',2.4);
}
function die(p){
 if(p.dead)return;
 p.dead=true;p.deadT=0;p.ysp=-7;p.xsp=0;p.onGround=false;p.act='';sfx('hurt');
 fxShock(p.x,p.y,24,'#ffffff');fxSpark(p.x,p.y,10,'#ffffff',2.2);shake=10;hitstop=6;
}
function scatterRings(p){
 const n=min(p.rings,32);
 for(let i=0;i<n;i++){
  const a=-PI/2+(rnd()-.5)*PI*1.7,sp=2+rnd()*3.5;
  L.scatter.push({x:p.x,y:p.y,xs:cos(a)*sp,ys:sin(a)*sp-1,life:300});
 }
}
function hurtPlayer(p,srcX){
 if(p.inv>0||p.dead||G.fin||p.sup)return;
 if(p.shield)p.shield=0;
 else if(p.rings>0){scatterRings(p);p.rings=0;G.combo=0}
 else{die(p);return}
 p.hurt=true;p.onGround=false;p.angle=0;p.rolling=false;p.sd=false;p.jumped=false;p.act='';p.crouch=false;
 p.wr=9;p.hr=19;
 p.ysp=-4;p.xsp=p.x<srcX?-2:2;p.inv=240;
 sfx('hurt');fxShock(p.x,p.y,22,'#ffffff');fxSpark(p.x,p.y,8,'#ffe28a',2.4);shake=8;hitstop=5;
}
function comboAdd(p,n){
 const c0=G.combo|0;G.combo=c0+n;G.comboT=150;
 if(((G.combo/10)|0)>((c0/10)|0)){const v=((G.combo/10)|0)*500;G.score+=v;addPop(p.x,p.y-24,v);G.rushT=50;sfx('ok')}
}
function updatePlayer(p){
 if(G.comboT>0&&--G.comboT===0)G.combo=0;
 if(G.rushT>0)G.rushT--;
 if(p.dead){p.deadT++;p.ysp=min(p.ysp+GRV,16);p.y+=p.ysp;return}
 let I=held,PR=pressed;
 if(G.fin){I=L.bosses.length?NONE:FIN;PR=NONE}
 if(p.inv>0)p.inv--;
 if(p.sup&&!G.fin){
  p.supT++;
  if(p.supT%(p.hyper?120:60)===0){p.rings--;hudPop=6;if(p.rings<=0){p.rings=0;endSuper(p)}}
  if(F%3===0)fxSpark(p.x+(rnd()-.5)*24,p.y+(rnd()-.5)*32,1,'#fff6a0',0.4);
 }
 if(p.lock>0)p.lock--;
 p.push=0;p.skid=false;
 if(p.onGround)groundLogic(p,I,PR);else airLogic(p,I,PR);
 loopTriggers(p);
 if(p.skid&&abs(p.gsp)<4)p.skid=false;
 if(p.onGround){p.ph+=abs(p.gsp)*0.12+0.04;p.spin+=abs(p.gsp)*0.1+0.25}else p.spin+=0.5;
 if(p.sd)p.spin+=0.6+p.sdCharge*0.15;
 if(p.onGround&&abs(p.gsp)<0.5&&!p.rolling&&!p.sd&&(I.up||I.down))p.lookT++;else p.lookT=0;
 if(p.onGround&&abs(p.gsp)<0.3&&!I.left&&!I.right&&!I.up&&!I.down&&!p.crouch)p.idleT++;else p.idleT=0;
 const tg=p.onGround&&abs(p.angle)>0.45?p.angle:0;
 p.da+=norm(tg-p.da)*0.35;
 const spd=p.onGround?abs(p.gsp):Math.hypot(p.xsp,p.ysp);
 if(spd>=8||p.sup){
  if(F%2===0){p.trail.push({x:p.x,y:p.y,s:playerSprite(p),f:p.facing,a:quantRot(p)});if(p.trail.length>5)p.trail.shift()}
 }else if(p.trail.length&&F%2===0)p.trail.shift();
 if(p.onGround&&abs(p.gsp)>=4.5&&!p.rolling&&!p.sd&&F%5===0)fxDust(p.x-p.facing*4,p.y+p.hr,1,p.facing);
 if(p.onGround&&p.rolling&&abs(p.gsp)>=3&&F%6===0)fxDust(p.x-sign(p.gsp)*4,p.y+p.hr,1,sign(p.gsp));
 if(p.skid&&F%3===0){fxDust(p.x,p.y+p.hr,2,-p.facing);if(F%6===0)fxSpark(p.x,p.y+p.hr-2,1,'#ffffff',0.8)}
 if(p.sd&&F%2===0)fxDust(p.x-p.facing*6,p.y+p.hr-2,1,p.facing);
 if(p.shield&&F%(p.shield===4?5:9)===0)fxSpark(p.x+(rnd()-.5)*36,p.y+(rnd()-.5)*36,1,SHC[p.shield][1],0.3);
 if(p.fdT>0&&F%2===0)fxSpark(p.x-p.facing*8,p.y,1,'#ff7a2e',0.8);
 if(p.y>L.H+40)die(p);
}
