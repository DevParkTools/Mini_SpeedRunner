'use strict';
const L={giants:[],W:0,H:1000,h:null,loops:[],blocks:[],signs:[],bosses:[],shots:[],noDeco:[],rings:[],scatter:[],enemies:[],springs:[],pads:[],spikes:[],monitors:[],posts:[],deco:[],goalX:999999,startX:70,baseY:500};
const gy=x=>L.h[clamp(floor(x),0,L.W-1)];
const ACTS=[
 {y0:640,script:a=>{
  a.f(380);a.r(40,6,24);a.m(190,'R');a.c(300,50);
  a.h(240,46);a.arc(20,200,40);
  a.f(200);a.c(100,50);
  a.s(300,-60);a.r(50,6,40);a.b(150,70);
  a.f(200);a.k(60);a.pf(60,90,100);a.ry(70,90,4,22);a.mp(110,90,'E');
  a.s(280,60);a.r(60,6,30);
  a.f(260);a.sp(50,0);a.pf(110,100,110);a.ry(120,100,4,22);a.gr(150,130,0);a.c(220,50);
  a.f(180);a.w(90);a.f(140);
  a.h(260,56);a.arc(10,220,50);
  a.f(120);a.p(40,1);a.l();a.f(260);a.m(120,'F');
  a.s(300,-50);a.c(100,40);a.r(40,6,36);
  a.f(220);a.k(60);
  a.h(240,40);a.r(20,6,30);
  a.f(300);a.pf(60,80,90);a.pf(190,96,90);a.ry(70,80,3,24);a.ry(200,96,3,24);a.gr(150,135,1);a.b(230,110);
  a.s(260,70);a.r(40,6,34);
  a.c(150,40);
  a.f(200);
  a.p(30,1);a.l();a.f(240);a.m(100,'R');
  a.h(220,36);a.r(20,6,30);
  a.f(240);a.sp(60,0);a.pf(100,100,90);a.pf(230,170,90);a.ry(110,100,3,26);a.ry(240,170,3,26);a.mp(280,170,'1');a.gr(260,205,2);
  a.s(260,-20);a.b(100,90);
  a.f(260);a.k(60);a.c(120,40);a.m(160,'R');a.m(60,'W');
  const ax=a.x();a.f(700);a.f(560);
  a.run(()=>{
   const fl=gy(ax);
   a.mk(ax,0,fl,fl-300,{x:ax-24,y:fl-900,w:24,h:1200});
   const ew={x:ax+640,y:-1500,w:24,h:fl+300+1500,k:'r'};L.blocks.push(ew);L.bosses[L.bosses.length-1].exit=ew;
   L.noDeco.push([ax-40,ax+760]);
  });
 }},
 {y0:640,script:a=>{
  a.f(300);a.r(40,6,24);a.c(230,50);a.m(200,'R');
  a.t(120,-28);a.r(10,4,26);a.t(120,-28);a.r(10,4,26);a.c(60,40);a.t(120,-28);a.r(10,4,26);a.m(60,'W');
  a.f(200);a.k(60);a.sp(120,0);a.pf(150,110,100);a.pf(280,190,100);a.ry(160,110,3,26);a.ry(290,190,3,26);a.mp(330,190,'E');a.gr(260,230,3);
  a.f(180);a.w(90);a.f(140);
  a.s(520,150);a.b(200,90);a.r(60,8,50);
  a.f(380);a.c(80,50);a.pf(30,90,90);a.pf(140,130,90);a.pf(250,90,90);a.ry(40,90,3,24);a.ry(150,130,3,24);a.ry(260,90,3,24);a.gr(150,175,4);a.b(250,110);
  a.h(420,120);a.arc(20,380,60);
  a.f(120);a.p(40,1);a.l();a.f(260);a.m(120,'F');
  a.pf(60,90,90);a.pf(190,130,90);a.ry(70,90,3,24);a.ry(200,130,3,24);a.gr(150,175,5);
  a.s(400,-110);a.r(60,6,40);a.c(200,40);
  a.t(100,-30);a.r(0,3,24);a.t(100,-30);a.r(0,3,24);a.f(160);a.k(60);
  a.s(300,60);a.c(80,50);
  a.f(220);a.m(100,'R');
  const fx=a.x();
  a.f(340);a.sign(40,'rtDig');a.sign(300,'rtZip');a.r(160,4,24);
  a.f(200);a.c(80,50);a.h(180,40);a.r(20,6,26);a.f(160);a.s(120,30);a.f(60);a.s(120,-30);a.f(200);a.k(60);
  const ax=a.x();a.f(700);a.f(560);
  a.run(()=>{
   const fl=gy(ax),yB=fl-280,gx=fx+360,B=L.blocks;
   B.push({x:fx+40,y:fl-70,w:80,h:14,k:'d'},{x:fx+150,y:fl-140,w:80,h:14,k:'d'},{x:fx+40,y:fl-210,w:80,h:14,k:'d'});
   B.push({x:fx+150,y:yB,w:ax+640-(fx+150),h:24,k:'d'});
   B.push({x:gx,y:yB-170,w:28,h:170,k:'r',brk:1,lbl:1});
   B.push({x:gx,y:yB-194,w:ax-gx,h:24,k:'d'});
   B.push({x:ax-24,y:-1500,w:24,h:(yB-170)+1500,k:'r'});
   B.push({x:ax+640,y:-1500,w:24,h:fl+300+1500,k:'r'});
   a.mk(ax,1,fl,yB+24,{x:ax-24,y:yB+24,w:24,h:fl+300-(yB+24)});
   a.mk(ax,2,yB,yB-170,{x:ax-24,y:yB-170,w:24,h:170});
   const g0=gx+60,rg=(px,py,n,sp)=>{for(let q=0;q<n;q++)L.rings.push({x:px+q*sp,y:py,got:0})};
   rg(g0+40,yB-24,6,24);
   rg(g0+170,yB-70,4,24);
   B.push({x:g0+330,y:yB-36,w:70,h:36,k:'d'});rg(g0+338,yB-62,4,18);
   L.enemies.push({t:'c',x:g0+500,y:yB-9,hx:g0+500,rg:70,dir:-1,alive:1,tt:0,fy:yB});
   for(let q=0;q<6;q++)L.rings.push({x:g0+640+q*18,y:yB-34-40*sin(PI*q/5),got:0});
   L.monitors.push({x:g0+820,y:yB-10,type:'R',alive:1},{x:g0+850,y:yB-10,type:'F',alive:1});
   B.push({x:g0+930,y:yB-30,w:60,h:30,k:'d'},{x:g0+990,y:yB-60,w:50,h:60,k:'d'});
   rg(g0+936,yB-56,3,18);rg(g0+996,yB-86,2,18);
   L.enemies.push({t:'b',x:g0+1000,y:yB-100,hx:g0+1000,hy:yB-100,dir:1,alive:1,tt:0});
   L.posts.push({x:ax-100,y:yB,on:0,t:0});
   if(!G.em[6])L.giants.push({x:g0+780,y:yB-60,got:0,idx:6});
   L.noDeco.push([fx,ax+760]);
  });
 }}
];
function seeded(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function build(i){
 const A=ACTS[i];
 L.h=new Float32Array(16000);
 L.loops=[];L.blocks=[];L.signs=[];L.bosses=[];L.shots=[];L.noDeco=[];
 L.rings=[];L.scatter=[];L.enemies=[];L.springs=[];L.gusts=[];L.pads=[];L.spikes=[];L.monitors=[];L.posts=[];L.deco=[];L.giants=[];
 PT.length=0;POPS.length=0;
 L.goalX=999999;L.H=1000;L.startX=70;L.baseY=A.y0-110;
 const Q=[];
 let x=0,y=A.y0,sx=0;
 const seg=(n,fn)=>{sx=x;for(let k=0;k<n;k++)L.h[x+k]=fn(k);x+=n};
 const ob=fn=>{const bx=sx;Q.push(()=>fn(bx))};
 const ring=(px,py)=>L.rings.push({x:px,y:py,got:0});
 const a={
  f:n=>seg(n,()=>y),
  s:(n,dy)=>{const y0=y;seg(n,k=>Math.round(y0+dy*(1-cos(PI*k/n))/2));y+=dy},
  h:(n,am)=>{const y0=y;seg(n,k=>Math.round(y0-am*sin(PI*k/n)))},
  t:(n,dy)=>{y+=dy;seg(n,()=>y)},
  l:()=>{const R=70,len=204,yy=y;seg(len,()=>yy);L.loops.push({cx:sx+len/2,cy:yy-R,R,T:12,layer:0,spr:null})},
  x:()=>x,
  run:fn=>ob(fn),
  mk:(x0,type,fl,ceilY,lk)=>{
   const b={type,x0,x1:x0+640,cx:x0+320,fl,ceilY,lock:Object.assign({k:'r',gone:true},lk)};
   L.blocks.push(b.lock);L.bosses.push(b);
  },
  r:(off,n,sp,rs)=>ob(bx=>{for(let q=0;q<n;q++){const px=bx+off+q*sp;ring(px,gy(px)-22-(rs||0))}}),
  ry:(off,up,n,sp)=>ob(bx=>{const yy=gy(bx+off)-up-22;for(let q=0;q<n;q++)ring(bx+off+q*sp,yy)}),
  arc:(off,w,hg)=>ob(bx=>{for(let q=0;q<6;q++){const u=q/5,px=bx+off+u*w;ring(px,gy(px)-24-hg*sin(PI*u))}}),
  c:(off,rg)=>ob(bx=>{const px=bx+off;L.enemies.push({t:'c',x:px,y:gy(px)-9,hx:px,rg,dir:-1,alive:1,tt:0,fy:null})}),
  b:(off,hh)=>ob(bx=>{const px=bx+off;L.enemies.push({t:'b',x:px,y:gy(px)-hh,hx:px,hy:gy(px)-hh,dir:1,alive:1,tt:0})}),
  w:(off)=>ob(bx=>{const px=bx+off,y0=gy(px);L.gusts.push({x:px,y:y0,h:150});for(let q=0;q<5;q++)ring(px,y0-34-q*24);ring(px-22,y0-150);ring(px+22,y0-150)}),
  sp:(off,ty)=>ob(bx=>{const px=bx+off;L.springs.push({x:px,y:gy(px),type:ty,anim:0})}),
  p:(off,d)=>ob(bx=>{const px=bx+off;L.pads.push({x:px,y:gy(px),dir:d,cool:0})}),
  m:(off,ty)=>ob(bx=>{const px=bx+off;L.monitors.push({x:px,y:gy(px)-10,type:ty,alive:1})}),
  mp:(off,up,ty)=>ob(bx=>{const px=bx+off;L.monitors.push({x:px,y:gy(px)-up-10,type:ty,alive:1})}),
  k:off=>ob(bx=>{const px=bx+off;L.posts.push({x:px,y:gy(px),on:0,t:0})}),
  sk:(off,n)=>ob(bx=>{for(let q=0;q<n;q++){const px=bx+off+q*16;L.spikes.push({x:px,y:gy(px)})}}),
  pf:(off,up,w)=>ob(bx=>{const px=bx+off;L.blocks.push({x:px,y:gy(px)-up,w,h:14,k:'d'})}),
  gr:(off,up,idx)=>ob(bx=>{if(!G.em[idx]){const px=bx+off;L.giants.push({x:px,y:gy(px)-up,got:0,idx})}}),
  sign:(off,key)=>ob(bx=>{const px=bx+off;L.signs.push({x:px,y:gy(px),k:key})})
 };
 A.script(a);
 if(i===0){L.merged=1;ACTS[1].script(a)}else L.merged=0;
 L.W=x;L.h[x]=L.h[x+1]=L.h[x-1];
 for(const f of Q)f();
 {const all=L.posts,keep=[],cut=L.merged?L.bosses[0].x1:0,gr=cut?[[0,cut],[cut,L.W]]:[[0,L.W]];
  for(const r of gr){const c=all.filter(q=>q.x>=r[0]+1250&&q.x<r[1]),n=r[1]-r[0];
   for(const f of [1/3,2/3]){let b=null,bd=1e9;for(const q of c){const d=abs(q.x-(r[0]+n*f));if(d<bd&&keep.indexOf(q)<0){bd=d;b=q}}if(b)keep.push(b)}}
  L.posts=keep.sort((a,b)=>a.x-b.x)}
 const R=seeded(i*977+13);
 const free=px=>!L.noDeco.some(r=>px>r[0]&&px<r[1]);
 for(let px=90;px<L.W-90;px+=26+floor(R()*34)){
  const hy=L.h[px];
  if(!free(px)||hy>=BIG||abs(gy(px+12)-gy(px-12))>8)continue;
  if(L.loops.some(o=>abs(px-o.cx)<o.R+o.T+36))continue;
  if(L.springs.some(q=>abs(q.x-px)<24)||L.posts.some(q=>abs(q.x-px)<24)||L.pads.some(q=>abs(q.x-px)<30)||L.spikes.some(q=>abs(q.x-px)<24))continue;
  L.deco.push({t:'f',x:px,y:hy,v:floor(R()*4),o:floor(R()*4)});
 }
 for(let px=200;px<L.W-160;px+=230+floor(R()*180)){
  const hy=L.h[px];
  if(!free(px)||hy>=BIG||abs(gy(px+30)-gy(px-30))>10)continue;
  if(L.loops.some(o=>abs(px-o.cx)<o.R+o.T+70))continue;
  if(L.blocks.some(q=>q.k==='d'&&q.x<px+20&&q.x+q.w>px-20&&q.y>hy-140&&q.y<hy))continue;
  L.deco.push({t:'p',x:px,y:hy,o:floor(R()*4)});
 }
 for(const b of L.bosses)resetBoss(b);
}
function solid(px,py){
 const x=floor(px),y=floor(py);
 if(x<0||x>=L.W)return true;
 if(y>=L.h[x])return true;
 const bl=L.blocks;
 for(let i=0;i<bl.length;i++){const b=bl[i];if(!b.gone&&x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h)return true}
 for(let i=0;i<L.loops.length;i++){
  const o=L.loops[i],dx=x+.5-o.cx;
  if(dx<-o.R-o.T||dx>o.R+o.T)continue;
  const dy=y+.5-o.cy,d2=dx*dx+dy*dy;
  if(d2>=o.R*o.R&&d2<=(o.R+o.T)*(o.R+o.T)){if(o.layer===0?dx>=-10:dx<10)return true}
 }
 return false;
}
function castDir(px,py,dx,dy,st,mx){
 let d=st;
 if(solid(px+dx*d,py+dy*d)){
  for(let k=0;k<16;k++){d--;if(!solid(px+dx*d,py+dy*d))return d+1}
  return null;
 }
 while(d<mx){d++;if(solid(px+dx*d,py+dy*d))return d}
 return null;
}
