'use strict';
function quantRot(p){return (p.act==='glide'||p.act==='slide')?0:Math.round(p.da/(PI/8))*(PI/8)}
const hit=(ax,ay,aw,ah,bx,by,bw,bh)=>abs(ax-bx)<aw+bw&&abs(ay-by)<ah+bh;
const attacking=p=>p.sup||p.rolling||p.sd||p.jumped||p.act==='glide'||p.act==='slide';
function addPop(x,y,s){L.scatter.pops=L.scatter.pops||[];POPS.push({x,y,t:0,s})}
const POPS=[];
function bounce(p,ey){
 if(p.onGround)return;
 if(p.ysp>0&&p.y<=ey)p.ysp=-p.ysp;
 else if(p.ysp>0)p.ysp-=1;else p.ysp+=1;
}
function chainPts(p){const v=[100,200,500,1000][min(p.chain,3)];p.chain++;return v}
function addRing(p,silent){
 const prev=p.rings;
 p.rings=min(p.rings+1,999);
 hudPop=8;
 if(!silent)comboAdd(p,1);
 if(p.rings>=50&&prev<50&&!p.sup)G.hintT=300;
 if(!silent)sfx('ring');
 if(floor(p.rings/100)>floor(prev/100)){G.lives++;sfx('up')}
}
function updateEnts(){
 const p=G.p;
 for(const e of L.enemies){
  if(!e.alive)continue;
  e.tt++;
  if(e.t==='c'){
   e.x+=e.dir*0.5;
   const fxd=e.fy!=null,nx=e.x+e.dir*10;
   if(abs(e.x-e.hx)>e.rg||(!fxd&&(gy(nx)>=BIG||abs(gy(nx)-gy(e.x))>14))){e.dir=-e.dir;e.x+=e.dir}
   e.y=(fxd?e.fy:gy(e.x))-9;
  }else{
   e.x=e.hx+sin(e.tt*0.025)*80;e.y=e.hy+sin(e.tt*0.06)*8;e.dir=cos(e.tt*0.025)>0?1:-1;
  }
 }
 for(const s of L.springs)if(s.anim>0)s.anim--;
 for(const d of L.pads)if(d.cool>0)d.cool--;
 for(const k of L.posts)if(k.on)k.t++;
 for(let i=L.scatter.length-1;i>=0;i--){
  const r=L.scatter[i];
  r.life--;r.ys+=0.09375;r.x+=r.xs;r.y+=r.ys;
  if(r.ys>0&&solid(r.x,r.y+5)){r.ys=-r.ys*0.75;r.y-=2}
  if(solid(r.x+sign(r.xs)*4,r.y))r.xs=-r.xs*0.5;
  if(r.life<=0||r.y>L.H+50){L.scatter.splice(i,1);continue}
  if(!p.dead&&r.life<270&&hit(p.x,p.y,p.wr+4,p.hr,r.x,r.y,6,6)){
   L.scatter.splice(i,1);addRing(p);fxSpark(r.x,r.y,3,'#fff6a0',1.2);
  }
 }
 for(let i=POPS.length-1;i>=0;i--){POPS[i].t++;if(POPS[i].t>40)POPS.splice(i,1)}
 updateBosses(p);
 if(p.dead)return;
 const bw=p.act==='burst'&&p.burstT>0?12:0,pw=p.wr+bw,ph=p.hr-1+bw,att=attacking(p);
 for(const r of L.rings){
  if(r.got)continue;
  if(p.shield===4){const mx=p.x-r.x,my=p.y-r.y,md=Math.hypot(mx,my);if(md<90&&md>2){r.x+=mx/md*4.5;r.y+=my/md*4.5}}
  if(hit(p.x,p.y,p.wr+5,p.hr,r.x,r.y,7,7)){r.got=1;addRing(p);fxSpark(r.x,r.y,4,'#fff6a0',1.3)}
 }
 for(const e of L.enemies){
  if(!e.alive||!hit(p.x,p.y,pw,ph,e.x,e.y,9,8))continue;
  if(att){
   e.alive=0;comboAdd(p,3);const v=chainPts(p);G.score+=v;addPop(e.x,e.y-8,v);fxExplode(e.x,e.y);fxAnimal(e.x,e.y);sfx('pop');bounce(p,e.y);hitstop=4;shake=max(shake,3);
  }else hurtPlayer(p,e.x);
 }
 for(const m of L.monitors){
  if(!m.alive)continue;
  if(!att){
   const dxm=p.x-m.x;
   if(abs(p.y-m.y)<12&&abs(dxm)<pw+6){p.x=m.x+(dxm<0?-1:1)*(pw+6);if(p.gsp*dxm<0)p.gsp=0;if(p.xsp*dxm<0)p.xsp=0}
   continue;
  }
  if(!hit(p.x,p.y,pw+(abs(p.gsp)>6?6:0),ph,m.x,m.y,10,10))continue;
  m.alive=0;comboAdd(p,2);fxExplode(m.x,m.y);sfx('pop');bounce(p,m.y);G.score+=10;hitstop=4;shake=max(shake,3);
  pt(m.x,m.y-4,0,-0.8,50,'icon','',monSpr(m.type,0),0);
  if(m.type==='R'){for(let n=0;n<10;n++)G.fc.push({sx:m.x-cam.x,sy:m.y-cam.y,t:-n*4,i:n});addPop(m.x,m.y-14,'+10');sfx('ring')}
  else if(m.type==='S'){p.shield=1;sfx('post')}
  else if(m.type==='F'||m.type==='W'||m.type==='E'){p.shield=m.type==='F'?2:m.type==='W'?3:4;sfx('post');fxShock(p.x,p.y,24,SHC[p.shield][1])}
  else{G.lives++;sfx('up')}
 }
for(const b of L.bosses){
  if(!b.active||b.dead||b.st==='enter')continue;
  const hb=HB[b.type];
  if(!hit(p.x,p.y,pw,ph,b.x,b.y,hb[0],hb[1]))continue;
  const vul=bossVul(b);
  if(att){
   if(vul&&b.inv<=0){
    b.hp--;b.inv=70;hitstop=8;shake=12;sfx('pop');G.score+=500;
    fxShock(b.x,b.y,30,'#ffffff');fxSpark(b.x,b.y,14,'#ffe28a',3);
    bounceAway(p,b.x);
    if(b.hp<=0)defeatBoss(b);
   }else if(!vul){bounceAway(p,b.x);sfx('post');fxSpark((p.x+b.x)/2,(p.y+b.y)/2,6,'#ffffff',2)}
  }else hurtPlayer(p,b.x);
 }
 for(const w of L.blocks){
  if(w.k!=='r'||!w.brk||w.gone)continue;
  if(p.ch===2&&p.x>w.x-p.wr-8&&p.x<w.x+w.w+p.wr+8&&p.y>w.y-p.hr&&p.y<w.y+w.h+p.hr&&(p.push||p.wallDir||p.act==='climb'||att)){
   w.gone=true;sfx('pop');shake=12;hitstop=6;
   for(let n=0;n<26;n++)pt(w.x+rnd()*w.w,w.y+rnd()*w.h,(rnd()-.5)*5,-rnd()*4,40,'deb',['#8a8f9c','#c8ccd6','#4a4f5c'][n%3],3+(n%3),0.2);
  }
 }
 for(const q of L.giants){
  if(q.got||G.fin||fadeDir!==0)continue;
  if(hit(p.x,p.y,p.wr+4,p.hr,q.x,q.y,16,16)){q.got=1;enterSpecial(q)}
 }
 for(const w of L.gusts){
  const fy=p.y+p.hr;
  if(p.onGround&&abs(p.x-w.x)<12&&fy>w.y-8&&fy<w.y+8){
   p.onGround=false;p.angle=0;p.ysp=-3.4;p.rolling=false;p.jumped=false;p.sd=false;p.crouch=false;p.act='';p.spring=true;p.wr=9;p.hr=19;
   sfx('spring');fxShock(w.x,w.y-8,18,'#d8f6ff');
  }
 }
 for(const s of L.springs){
  const fy=p.y+p.hr;
  if(abs(p.x-s.x)<12&&fy>s.y-14&&fy<s.y+8&&(p.ysp>=0||p.onGround)){
   p.onGround=false;p.angle=0;p.ysp=s.type?-16:-10;
   p.rolling=false;p.jumped=false;p.sd=false;p.crouch=false;p.act='';p.spring=true;p.wr=9;p.hr=19;
   s.anim=10;sfx('spring');fxShock(s.x,s.y-8,16,'#ffd21f');fxDust(s.x,s.y,4,0);
  }
 }
 for(const d of L.pads){
  if(p.onGround&&d.cool<=0&&abs(p.x-d.x)<14&&abs(p.y+p.hr-d.y)<10){
   p.gsp=d.dir*14;p.facing=d.dir;d.cool=20;p.lock=0;sfx('boost');
   for(let n=0;n<5;n++)pt(d.x-d.dir*(8+n*4),d.y-6-n*2,-d.dir*3,0,10,'line','#ffe27a',0,0);
  }
 }
 for(const s of L.spikes){
  if(hit(p.x,p.y,p.wr,p.hr-1,s.x,s.y-6,7,6))hurtPlayer(p,s.x);
 }
 for(const k of L.posts){
  if(!k.on&&p.x>k.x&&abs(p.y+19-k.y)<150){k.on=1;k.t=0;G.cp={x:k.x,gy:k.y,time:G.time};sfx('post');fxSpark(k.x,k.y-22,10,'#9fd6ff',2)}
 }
 if(Duel.on){if(p.x>L.goalX&&Duel.live){sfx('goal');Duel.decide(true)}}
 else if(!G.fin&&p.x>L.goalX){G.fin=1;G.finT=0;sfx('goal');playMusic(null)}
}
