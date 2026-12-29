'use strict';
const GEMC=[['#ff4a4a','#ffa0a0','#a01c1c'],['#3a8aff','#9fcaff','#1c4aa0'],['#4ad25a','#a0f0a8','#1c7a2c'],['#ffd21f','#fff4a0','#a07a00'],['#c070ff','#e8c0ff','#6a2aa0'],['#ff9a3a','#ffd0a0','#a0561c'],['#f0f8ff','#ffffff','#8ab0d0'],['#3a3f5a','#4a5070','#202438']];
function gemSpr(i){
 const c=GEMC[i];
 return sprite('gem'+i,20,20,c,'#0a0e24',()=>{
  poly([0,-9,8,0,0,9,-8,0],c[0]);poly([0,-9,-8,0,0,0],c[1]);poly([0,0,8,0,0,9],c[2]);
 });
}
function gemRow(x,y){for(let i=0;i<7;i++)put(gemSpr(G.em[i]?i:7),x+i*16,y)}
function giantSpr(i){
 const w=Math.abs(cos(i/8*PI))*13+3;
 return sprite('giant'+i,44,44,['#ffd21f','#fff7a8','#c98a00'],'#6b3f00',()=>{
  dc.strokeStyle='#ffd21f';dc.lineWidth=5;dc.beginPath();dc.ellipse(0,0,w,15,0,0,TAU);dc.stroke();
  dc.strokeStyle='#fff7a8';dc.lineWidth=1.5;dc.beginPath();dc.ellipse(0,0,w-1,13,0,PI*1.1,PI*1.7);dc.stroke();
 });
}
function backSprite(ci,fr,sup){
 const c=sup?SUPC[ci]:CH[ci];
 return sprite('bk'+ci+fr+(sup?'s':''),44,50,c.pal,c.ol,()=>{
  const ph=fr&3,l1=[0,-3,0,3][ph],l2=[0,3,0,-3][ph],ar=[-2,0,2,0][ph];
  ell(-5,13+l1*0.5,3.6,5,c.dk);ell(5,13+l2*0.5,3.6,5,c.dk);
  ell(-5,19+l1,5.2,3.4,c.shoe);ell(5,19+l2,5.2,3.4,c.shoe);ell(-5,20+l1,5.2,1.6,c.sd);ell(5,20+l2,5.2,1.6,c.sd);
  if(ci===1){ell(0,10,6.5,6.5,c.hi);ell(0,13,3.2,3.2,'#ffffff')}
  ell(-10,3+ar,3.2,6.4,c.dk);ell(10,3-ar,3.2,6.4,c.dk);ell(-10,2+ar,2.8,6,c.body);ell(10,2-ar,2.8,6,c.body);
  ell(0,3,9.4,10.8,c.dk);ell(0,2.4,8.8,10.2,c.body);ell(-3,-1,3,4,c.hi);
  if(ci===0){for(let k=0;k<5;k++){const a=PI*(0.12+k*0.19);poly([Math.cos(a+PI)*6,-10-Math.sin(a)*4+3,Math.cos(a+PI)*17,-10-Math.sin(a)*13+10,Math.cos(a+PI)*6+3,-4],c.dk)}}
  if(ci===1){poly([-8,-14,-9,-24,-3,-17],c.dk);poly([8,-14,9,-24,3,-17],c.dk);poly([-7,-15,-8,-22,-4,-17],c.belly);poly([7,-15,8,-22,4,-17],c.belly)}
  if(ci===2){poly([-4,-17,0,-26,4,-17],c.dk);poly([-9,-12,-14,-20,-5,-15],c.dk);poly([9,-12,14,-20,5,-15],c.dk)}
  ell(0,-10,9.4,9,c.dk);ell(0,-10.6,8.8,8.4,c.body);ell(-3,-14,3,2,c.hi);
  if(ci===2){line(-3,-15,-3,-8,c.dk,1.2);line(3,-15,3,-8,c.dk,1.2)}
  if(ci===0)ell(0,-4,3,1.6,c.dk);
 });
}
function sphereSpr(c){
 const col=c===1?['#3a6aff','#1a2f9a','#9fb8ff']:['#ff4a4a','#9a1a1a','#ffb0b0'];
 return sprite('sph'+c,26,26,col,'#06082a',()=>{ell(0,1,10,10,col[1]);ell(0,0,10,10,col[0]);ell(-3,-4,4,3,col[2])});
}
const SS={N:20,cells:null,path:[],cx:0,cy:0,dx:1,dy:0,u:0,sp:16,turn:0,blue:0,total:0,st:'run',t:0,idx:0,img:null,buf:null,bw:0,bh:0,list:[],ending:0};
function enterSpecial(q){
 sfx('goal');
 fadeTo(()=>{ssBuild(q.idx);state='special';stT=0;playMusic('special')});
}
function ssBuild(idx){
 const N=SS.N,R=seeded(idx*131+7),dirs=[[1,0],[0,1],[-1,0],[0,-1]];
 let path=null,tries=0;
 while(!path&&tries<80){
  tries++;
  const len=26+idx*3,seen=new Set([10*100+10]),p=[[10,10]];
  let x=10,y=10,d=floor(R()*4),ok=true;
  for(let i=0;i<len&&ok;i++){
   const tdir=R()<0.3?(R()<0.5?1:3):0,order=[(d+tdir)%4,d,(d+1)%4,(d+3)%4];
   let placed=false;
   for(const nd of order){
    const nx=(x+dirs[nd][0]+N)%N,ny=(y+dirs[nd][1]+N)%N;
    if(!seen.has(nx*100+ny)){x=nx;y=ny;d=nd;seen.add(nx*100+ny);p.push([x,y]);placed=true;break}
   }
   if(!placed)ok=false;
  }
  if(ok)path=p;
 }
 if(!path){path=[];for(let i=0;i<20;i++)path.push([(10+i)%N,10])}
 const cells=new Uint8Array(N*N),onp=new Uint8Array(N*N);
 for(const q of path)onp[q[1]*N+q[0]]=1;
 for(let i=1;i<path.length;i++)cells[path[i][1]*N+path[i][0]]=1;
 const sxp=path[0][0],syp=path[0][1];
 for(const q of path){
  for(const d of dirs){
   const nx=(q[0]+d[0]+N)%N,ny=(q[1]+d[1]+N)%N,k=ny*N+nx;
   if(!onp[k]&&!cells[k]&&R()<0.38&&abs(nx-sxp)+abs(ny-syp)>2)cells[k]=2;
  }
 }
 for(let k=0;k<N*N;k++){
  const x=k%N,y=floor(k/N);
  if(!onp[k]&&!cells[k]&&R()<0.05&&abs(x-sxp)+abs(y-syp)>2)cells[k]=2;
 }
 SS.cells=cells;SS.path=path;SS.cx=sxp;SS.cy=syp;
 SS.dx=((path[1][0]-sxp+N+1)%N)-1;SS.dy=((path[1][1]-syp+N+1)%N)-1;
 SS.ang=Math.atan2(SS.dy,SS.dx);SS.u=0;SS.sp=26;SS.turn=0;SS.lean=0;SS.blue=0;SS.total=path.length-1;SS.st='run';SS.t=0;SS.idx=idx;SS.ending=0;
 SS.K=0;
}
function ssEnd(ok){
 if(SS.ending)return;
 SS.ending=1;
 fadeTo(()=>{
  if(ok){G.em[SS.idx]=1;G.gemT=140}
  state='play';stT=0;playMusic('stage');G.p.inv=90;SS.ending=0;
 });
}
function ssUpdate(){
 SS.t++;
 const N=SS.N;
 {let d=Math.atan2(SS.dy,SS.dx)-SS.ang;d=Math.atan2(Math.sin(d),Math.cos(d));SS.ang=Math.abs(d)<0.02?Math.atan2(SS.dy,SS.dx):SS.ang+d*0.22}
 if(SS.st==='run'){
  if(pressed.left)SS.turn=-1;
  if(pressed.right)SS.turn=1;
  if(pressed.back){SS.st='fail';SS.t=0;sfx('hurt');return}
  if(SS.t<50)return;
  SS.u+=1/SS.sp;
  if(SS.u>=1){
   SS.u-=1;
   SS.cx=(SS.cx+SS.dx+N)%N;SS.cy=(SS.cy+SS.dy+N)%N;
   const k=SS.cy*N+SS.cx,c=SS.cells[k];
   if(c===2){SS.st='fail';SS.t=0;sfx('hurt');return}
   if(c===1){
    SS.cells[k]=2;SS.blue++;sfx('ring');SS.sp=max(18,SS.sp-0.16);
    if(SS.blue>=SS.total){SS.st='ok';SS.t=0;sfx('up');return}
   }
   if(SS.turn<0){const t=SS.dx;SS.dx=SS.dy;SS.dy=-t;SS.turn=0}
   else if(SS.turn>0){const t=SS.dx;SS.dx=-SS.dy;SS.dy=t;SS.turn=0}
  }
 }else if(SS.t>110)ssEnd(SS.st==='ok');
}
function packRGB(c,f,fc){
 const a=hexRGB(c),b=hexRGB(fc),r=Math.round(a[0]+(b[0]-a[0])*f),gg=Math.round(a[1]+(b[1]-a[1])*f),bb=Math.round(a[2]+(b[2]-a[2])*f);
 return (255<<24|bb<<16|gg<<8|r)>>>0;
}
const SSC=['#2a8cff','#ff6fb0','#ff9a2e'];
function ssDraw(){
 const N=SS.N,cs=Math.max(8,Math.floor(Math.min(VW-6,VH-44)/N)),bw=N*cs,ox=Math.round((VW-bw)/2),oy=Math.round(28+(VH-28-12-bw)/2);
 g.fillStyle='#1a1050';g.fillRect(0,0,VW,VH);
 g.fillStyle='#0b1440';g.fillRect(ox-3,oy-3,bw+6,bw+6);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){g.fillStyle=((x+y)&1)?'#5ab0f8':'#2860d8';g.fillRect(ox+x*cs,oy+y*cs,cs,cs)}
 const r=cs-2;
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const c=SS.cells[y*N+x];
  if(c)g.drawImage(sphereSpr(c),ox+x*cs+1,oy+y*cs+1,r,r);
 }
 const nx=((SS.cx+SS.dx)%N+N)%N,ny=((SS.cy+SS.dy)%N+N)%N;
 if(SS.st==='run'&&(F>>3&1)){g.fillStyle='rgba(255,255,255,0.35)';g.fillRect(ox+nx*cs,oy+ny*cs,cs,cs)}
 const fu=SS.t<50?0:SS.u,pxc=(((SS.cx+0.5+SS.dx*fu)%N)+N)%N,pyc=(((SS.cy+0.5+SS.dy*fu)%N)+N)%N,px=ox+pxc*cs,py=oy+pyc*cs,pr=cs*0.62;
 g.save();g.translate(Math.round(px),Math.round(py));g.rotate(SS.ang);
 const top=HD['top'+(G.p.ch%3)+(SS.st==='run'&&SS.t>=50?(F>>2&1):0)];
 if(top){
  const ts=Math.round(cs*2.5);
  g.fillStyle='rgba(8,16,64,.35)';g.beginPath();g.arc(0,0,cs*0.8,0,TAU);g.fill();
  g.drawImage(top,-ts/2,-ts/2,ts,ts);
  g.fillStyle='#ffffff';g.beginPath();g.moveTo(cs*1.55,0);g.lineTo(cs*1.15,-cs*0.35);g.lineTo(cs*1.15,cs*0.35);g.fill();
  g.restore();
 }else{
 g.fillStyle='#0b1440';g.beginPath();g.moveTo(pr+2,0);g.lineTo(-pr*0.8-1,-pr-1);g.lineTo(-pr*0.8-1,pr+1);g.closePath();g.fill();
 g.fillStyle=SSC[G.p.ch%3]||'#ffd21f';g.beginPath();g.moveTo(pr,0);g.lineTo(-pr*0.75,-pr*0.85);g.lineTo(-pr*0.75,pr*0.85);g.closePath();g.fill();
 g.fillStyle='#ffffff';g.fillRect(-1,-1,3,3);
 g.restore();
 }
 if(SS.turn&&SS.st==='run'){g.fillStyle='#ffffff';const tx=SS.turn<0?SS.dy:-SS.dy,ty=SS.turn<0?-SS.dx:SS.dx;g.fillRect(Math.round(px+tx*cs*0.9)-2,Math.round(py+ty*cs*0.9)-2,4,4)}
 text(tr('blue')+(SS.total-SS.blue),8,8,'#ffffff',2);
 if(SS.st==='run'&&SS.t<150)textO(tr('ssHint'),VW/2,VH-12,'#ffffff','#102a6b',1,'center');
 if(SS.st==='ok'){textO(tr('gem'),VW/2,Math.round(VH*0.3),(F>>2&1)?'#ffffff':'#7fd6ff','#102a6b',3,'center');put(gemSpr(SS.idx),VW/2,Math.round(VH*0.3)+50)}
 if(SS.st==='fail')textO(tr('ssFail'),VW/2,Math.round(VH*0.3),'#ff7a7a','#3a0a0a',3,'center');
}
