'use strict';
let skyC=null;
function drawSky(){
 if(!skyPat||skyH!==VH){
  const c=mkc(2,VH),x=c.getContext('2d');
  const cols=['#2a78e6','#3a8cf0','#52a2f5','#6db5f8','#8ac7fa','#a6d6fb','#c0e4fc','#d6f0fd'];
  const bh=VH/cols.length;
  for(let i=0;i<cols.length;i++){const y0=floor(i*bh),y1=floor((i+1)*bh);x.fillStyle=cols[i];x.fillRect(0,y0,2,y1-y0)}
  for(let i=1;i<cols.length;i++){const y=floor(i*bh);x.fillStyle=cols[i];x.fillRect(0,y-2,1,1);x.fillRect(1,y-1,1,1);x.fillStyle=cols[i-1];x.fillRect(1,y,1,1);x.fillRect(0,y+1,1,1)}
  skyPat=g.createPattern(c,'repeat-x');skyH=VH;
 }
 g.fillStyle=skyPat;g.fillRect(0,0,VW,VH);
 if(DPFx.ok){
  if(!skyC||skyC.width!==cv.width||skyC.height!==cv.height){
   skyC=DPFx.mk(cv.width,cv.height);
   const x=skyC.getContext('2d');
   x.drawImage(DPFx.sky(.8,.16,.9,1),0,0,skyC.width,skyC.height);
   DPFx.flare(x,skyC.width*.8,skyC.height*.16,skyC.width,skyC.height,44*QS,.6);
  }
  rawDraw.call(g,skyC,0,0,VW,VH);
 }
}
function tileRow(tile,by,f,camX){
 const w=tile.width,h=tile.height;
 let x=-(((floor(camX*f))%w)+w)%w;
 for(;x<VW;x+=w)g.drawImage(tile,x,by-h);
}
function jungleTile(){
 if(SC.jungle)return SC.jungle;
 const w=512,h=150,c=mkc(w,h),x=c.getContext('2d'),R=seeded(77);
 x.fillStyle='#1b5a30';x.fillRect(0,70,w,h-70);
 for(let i=0;i<w;i+=10){
  const r=12+((R()*10)|0),cy=62+((R()*16)|0)+Math.round(sin(i/w*TAU*3)*6);
  pxDisc(x,i,cy,r+2,'#14452a');
 }
 for(let i=0;i<w;i+=10){
  const r=12+((R()*10)|0),cy=62+((R()*16)|0)+Math.round(sin(i/w*TAU*3)*6);
  pxDisc(x,i,cy,r,'#1f7a3c');pxDisc(x,i-3,cy-4,Math.max(4,r-6),'#2f9a4c');pxDisc(x,i-5,cy-7,Math.max(2,r-12),'#56c26a');
 }
 for(let i=40;i<w;i+=96){
  x.fillStyle='#4a2f14';x.fillRect(i,18,4,60);x.fillStyle='#6a4a22';x.fillRect(i,18,1,60);
  for(let k=0;k<5;k++){const a=-PI*0.9+k*PI*0.45,ex=i+2+cos(a)*20,ey=20+sin(a)*10+6;x.fillStyle=k%2?'#1f7a3c':'#2f9a4c';x.beginPath();x.moveTo(i+2,20);x.quadraticCurveTo((i+2+ex)/2,8+sin(a)*6,ex,ey);x.quadraticCurveTo((i+2+ex)/2,18,i+2,24);x.fill()}
 }
 SC.jungle=c;return c;
}
function drawBg(camX,camY,baseY){
 drawSky();
 if(!DPFx.ok){pxDisc(g,floor(VW*0.8),floor(VH*0.16),14,'#fff6b8');pxDisc(g,floor(VW*0.8),floor(VH*0.16),11,'#ffe27a')}
 const oy=(baseY-camY);
 const mb=floor(VH*0.66+oy*0.10);
 tileRow(mtnTile(),mb,0.06,camX);
 g.fillStyle='#9aa7b8';g.fillRect(0,mb,VW,VH-mb);
 for(let i=0;i<8;i++){
  const w=SC['cl'+(i%3)]||cloudSpr(i%3);
  const x=(((i*170-camX*0.12+F*(0.1+(i%3)*0.05))%1360)+1360)%1360-140,y=14+((i*37)%72)+oy*0.05;
  if(DPFx.ok){const cw0=96+(i%3)*34;g.imageSmoothingEnabled=true;rawDraw.call(g,DPFx.cloud(i&3,'#ffffff','#9cb9e2'),x,y,cw0,cw0*.47);g.imageSmoothingEnabled=false}
  else g.drawImage(w,Math.round(x),Math.round(y));
 }
 const jb=floor(VH*0.80+oy*0.16);
 tileRow(jungleTile(),jb,0.14,camX);
 g.fillStyle='#bcd4ea';g.fillRect(0,jb,VW,VH-jb);
 const hb=floor(VH*0.88+oy*0.22);
 tileRow(hillTile(),hb,0.26,camX);
 g.fillStyle='#6f7f98';g.fillRect(0,hb,VW,VH-hb);
}
const runRib=new DPFx.Ribbon(20);
function drawRunRib(p){
 const v=abs(p.onGround?p.gsp:p.xsp);
 runRib.push(p.x,p.y,p.dead?0:clamp((v-6)/4,p.sup?.6:0,1));
 runRib.draw(g,18,p.sup?'#ffe27a':'#ff8a3a',.6);
}
function drawEarth(x0,x1,H,yb){
 x0=x0-(x0&1)-2;
 g.fillStyle=getDirtPat();
 for(let x=x0;x<x1+4;x+=2){const hy=H(x);if(hy>=BIG||hy>yb)continue;g.fillRect(x,hy,2,yb-hy+2)}
 const grass=HD.grass;
 for(let x=x0;x<x1+4;x+=2){
  const hy=H(x);if(hy>=BIG||hy>yb)continue;
  const nh=H(x+2),diff=nh>=BIG?0:abs(nh-hy),dr=2+((x*13>>1)&3);
  if(grass){
   g.fillStyle='#5a6882';g.fillRect(x,hy+7,2,4+diff);
   if(diff){g.fillStyle='#e8eef6';g.fillRect(x,hy+5,2,diff+2)}
   g.drawImage(grass,((x%32)+32)%32,0,2,12,x,hy-1,2,12);
   continue;
  }
  g.fillStyle='#4a230a';g.fillRect(x,hy+7,2,dr+diff+2);g.fillStyle='#6a3512';g.fillRect(x,hy+9+dr+diff,2,3);
  g.fillStyle='#2a9b3c';g.fillRect(x,hy+4,2,3+diff);
  g.fillStyle='#4fd24a';g.fillRect(x,hy+1,2,3+diff);
  g.fillStyle='#a6f06a';g.fillRect(x,hy,2,1);
 }
}
function loopSprite(o){
 if(o.spr)return o.spr;
 const S2=2*(o.R+o.T)+4,c=mkc(S2,S2),x=c.getContext('2d'),id=x.createImageData(S2,S2),b=id.data;
 const hx=S2/2;
 for(let yy=0;yy<S2;yy++)for(let xx=0;xx<S2;xx++){
  const dx=xx+.5-hx,dy=yy+.5-hx,d=Math.sqrt(dx*dx+dy*dy);
  if(d<o.R||d>o.R+o.T)continue;
  let col;
  if(d<o.R+1)col=[255,255,255];
  else if(d<o.R+4)col=[232,238,246];
  else if(d<o.R+6)col=[255,210,58];
  else if(d>o.R+o.T-2)col=[62,74,98];
  else{const k=((xx>>4)+(yy>>4))&1;col=k?[138,152,176]:[122,136,160];if(((xx*7+yy*13)&31)===0)col=[160,174,198]}
  const i=(yy*S2+xx)*4;b[i]=col[0];b[i+1]=col[1];b[i+2]=col[2];b[i+3]=255;
 }
 x.putImageData(id,0,0);
 o.spr=c;return c;
}
