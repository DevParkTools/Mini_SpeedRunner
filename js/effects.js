'use strict';
const G={score:0,lives:3,time:0,act:0,p:null,cp:null,fin:0,finT:0,bonus:null,em:[0,0,0,0,0,0,0],gemT:0,actT:0,cont:0,fc:[],flash:0,warnT:0,msgT:0,hintT:0};
const cam={x:0,y:0,look:0,lead:0};
const PT=[];
function pt(x,y,vx,vy,life,k,col,sz,gr){PT.push({x,y,vx,vy,l:life,m:life,k,c:col,s:sz||1,g:gr||0});if(PT.length>360)PT.shift()}
function updatePT(){
 for(let i=PT.length-1;i>=0;i--){
  const q=PT[i];
  q.l--;
  if(q.l<=0){PT.splice(i,1);continue}
  q.vy+=q.g;q.x+=q.vx;q.y+=q.vy;
  if(q.k==='animal'&&L.h&&q.vy>0&&q.y>gy(q.x)-6){q.y=gy(q.x)-6;q.vy=-2.4}
 }
}
function drawPT(pass){
 for(const q of PT){
  const front=q.k==='spark'||q.k==='ringfx'||q.k==='line'||q.k==='conf'||q.k==='icon';
  if((pass===1)!==front)continue;
  const t=q.l/q.m;
  if(q.k==='dust'){
   const s=Math.max(1,Math.round(q.s*(0.4+t*0.8)));
   g.globalAlpha=0.35+0.65*t;g.fillStyle=q.c;g.fillRect(Math.round(q.x-s/2),Math.round(q.y-s/2),s,s);g.globalAlpha=1;
  }else if(q.k==='spark'){
   const s=Math.max(1,Math.round(q.s*(0.4+t))),x=Math.round(q.x),y=Math.round(q.y);
   g.fillStyle=q.c;g.fillRect(x-s,y,2*s+1,1);g.fillRect(x,y-s,1,2*s+1);
   g.fillStyle='#ffffff';g.fillRect(x,y,1,1);
  }else if(q.k==='deb'){
   g.fillStyle=q.c;g.fillRect(Math.round(q.x),Math.round(q.y),q.s,q.s);
  }else if(q.k==='ringfx'){
   pxCircle(q.x,q.y,q.s*(1-t)+3,q.c,t);
  }else if(q.k==='line'){
   g.globalAlpha=t;g.fillStyle=q.c;g.fillRect(Math.round(q.x),Math.round(q.y),7,1);g.globalAlpha=1;
  }else if(q.k==='conf'){
   g.fillStyle=q.c;const w=(floor(q.l/4)&1)?3:1;g.fillRect(Math.round(q.x),Math.round(q.y),w,3);
  }else if(q.k==='animal'){
   put(animalSpr(q.s|0,q.vy<0?1:0),q.x,q.y,q.vx<0);
  }else if(q.k==='icon'){
   g.globalAlpha=Math.min(1,t*2);put(q.s,q.x,q.y);g.globalAlpha=1;
  }
 }
}
function fxDust(x,y,n,dir,col){
 for(let i=0;i<n;i++)pt(x+(rnd()-.5)*8,y,-dir*(0.3+rnd()*0.8)+(rnd()-.5)*0.6,-rnd()*0.7,14+((rnd()*8)|0),'dust',col||'#f3e7cf',3+((rnd()*2)|0),-0.01);
}
function fxSpark(x,y,n,col,sp){
 for(let i=0;i<n;i++){const a=rnd()*TAU,v=(sp||1.6)*(0.5+rnd());pt(x,y,cos(a)*v,sin(a)*v,14+((rnd()*8)|0),'spark',col||'#fff6a0',2,0.03)}
}
function fxShock(x,y,r,col){pt(x,y,0,0,12,'ringfx',col||'#ffffff',r,0)}
function fxExplode(x,y){
 pt(x,y,0,0,14,'ringfx','#ffe28a',18,0);
 for(let i=0;i<12;i++){const a=rnd()*TAU,v=1+rnd()*2.6;pt(x,y,cos(a)*v,sin(a)*v-1,26,'deb',['#e84a2e','#ffb02e','#fff3a0','#a02c18'][i%4],2+(i%2),0.12)}
 for(let i=0;i<4;i++)pt(x+(rnd()-.5)*10,y+(rnd()-.5)*10,0,-0.3,18,'dust','#d8d8d8',7,0);
}
function fxAnimal(x,y){pt(x,y,(rnd()<.5?-1:1)*(0.7+rnd()*0.8),-3,80,'animal','',floor(rnd()*3),0.12)}
function fxLand(p,imp){
 fxDust(p.x-6,p.y+p.hr,2+((imp>7)?2:0),-1);fxDust(p.x+6,p.y+p.hr,2+((imp>7)?2:0),1);
 if(imp>5)sfx('land');
}
