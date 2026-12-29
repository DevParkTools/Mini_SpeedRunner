'use strict';
const ell=(x,y,rx,ry,col)=>{dc.fillStyle=col;dc.beginPath();dc.ellipse(x,y,rx,ry,0,0,TAU);dc.fill()};
const poly=(pts,col)=>{dc.fillStyle=col;dc.beginPath();dc.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)dc.lineTo(pts[i],pts[i+1]);dc.closePath();dc.fill()};
const line=(x1,y1,x2,y2,col,w)=>{dc.strokeStyle=col;dc.lineWidth=w;dc.beginPath();dc.moveTo(x1,y1);dc.lineTo(x2,y2);dc.stroke()};
function mkc(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function pxDisc(x,cx,cy,r,col){x.fillStyle=col;for(let yy=-r;yy<=r;yy++){const w=Math.floor(Math.sqrt(r*r-yy*yy+0.25));x.fillRect(cx-w,cy+yy,w*2+1,1)}}
function pxCircle(cx,cy,r,col,al){
 g.fillStyle=col;g.globalAlpha=al;
 const n=Math.max(12,Math.round(r*2.4));
 for(let i=0;i<n;i++){const a=i/n*TAU;g.fillRect(Math.round(cx+cos(a)*r),Math.round(cy+sin(a)*r),2,2)}
 g.globalAlpha=1;
}
function hexRGB(h){const n=parseInt(h.slice(1),16);return [n>>16&255,n>>8&255,n&255]}
function pixelize(raw,pal,outline){
 const w=raw.width,h=raw.height,x=raw.getContext('2d'),id=x.getImageData(0,0,w,h),a=id.data;
 const pr=pal?pal.map(hexRGB):null,mask=new Uint8Array(w*h);
 for(let i=0;i<w*h;i++){
  const o=i*4;
  if(a[o+3]>100){
   mask[i]=1;a[o+3]=255;
   if(pr){
    let b=0,bd=1e9;
    for(let k=0;k<pr.length;k++){const dr=a[o]-pr[k][0],dg=a[o+1]-pr[k][1],db=a[o+2]-pr[k][2],d=dr*dr+dg*dg+db*db;if(d<bd){bd=d;b=k}}
    a[o]=pr[b][0];a[o+1]=pr[b][1];a[o+2]=pr[b][2];
   }
  }else a[o+3]=0;
 }
 if(!outline){x.putImageData(id,0,0);return raw}
 const W2=w+2,H2=h+2,out=mkc(W2,H2),ox=out.getContext('2d'),oc=hexRGB(outline),od=ox.createImageData(W2,H2),b=od.data;
 for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){
  const i=yy*w+xx;
  if(mask[i]){const o=((yy+1)*W2+xx+1)*4,s=i*4;b[o]=a[s];b[o+1]=a[s+1];b[o+2]=a[s+2];b[o+3]=255}
 }
 const m=(xx,yy)=>xx>=0&&yy>=0&&xx<w&&yy<h&&mask[yy*w+xx];
 for(let yy=0;yy<H2;yy++)for(let xx=0;xx<W2;xx++){
  const o=(yy*W2+xx)*4;
  if(b[o+3])continue;
  if(m(xx,yy-1)||m(xx-2,yy-1)||m(xx-1,yy)||m(xx-1,yy-2)){b[o]=oc[0];b[o+1]=oc[1];b[o+2]=oc[2];b[o+3]=255}
 }
 ox.putImageData(od,0,0);
 return out;
}
const SC={};
const HD={};
function hdPat(w){
 const p=g.createPattern(w.hd,'repeat'),k=w.width/w.hd.width;
 p.setTransform(new DOMMatrix([k,0,0,k,0,0]));
 return p;
}
function loadArt(){
 const A=window.HR3_ART;
 if(!A)return;
 const img=new Image();
 img.onload=()=>{
  for(const key in A.index){
   const q=A.index[key],c=mkc(q[2],q[3]);
   c.getContext('2d').drawImage(img,q[0],q[1],q[2],q[3],0,0,q[2],q[3]);
   const w=key==='medal'?c:{width:q[4],height:q[5],hd:c};
   HD[key]=w;
   if(key!=='grass'&&key!=='medal'&&key!=='rock')SC[key]=w;
  }
  dirtPat=null;rockPat=null;
 };
 img.src='data:image/webp;base64,'+A.sheet;
}
function sprite(key,w,h,pal,outline,fn){
 let c=SC[key];if(c)return c;
 const raw=mkc(w,h),x=raw.getContext('2d');
 x.imageSmoothingEnabled=false;
 const prev=dc;dc=x;x.save();x.translate(w/2,h/2);fn(x);x.restore();dc=prev;
 c=pixelize(raw,pal,outline);SC[key]=c;return c;
}
function put(c,x,y,flip){
 x=Math.round(x);y=Math.round(y);
 if(flip){g.save();g.translate(x,y);g.scale(-1,1);g.drawImage(c,-(c.width>>1),-(c.height>>1));g.restore()}
 else g.drawImage(c,x-(c.width>>1),y-(c.height>>1));
}
const CH=[
 {name:'지각생',body:'#1fb8c9',hi:'#6fe8f2',dk:'#0f7f8e',belly:'#f6e3c4',bd:'#d9b98c',shoe:'#ff7a1a',sd:'#b84a05',gl:'#ffffff',ol:'#07262c',tag:'ALL-ROUNDER',tagK:'비행기 놓침 4회',desc:['SUITCASE SPIN','TAP JUMP IN AIR','HITS A WIDE AREA'],descK:['캐리어 풍차돌리기','공중에서 점프 한 번 더','넓은 범위 공격']},
 {name:'단체관광',body:'#e86fb0',hi:'#ffa6d4',dk:'#a93d7e',belly:'#fbe3ef',bd:'#e0b4c8',shoe:'#7e57ff',sd:'#4a2fb8',gl:'#ffffff',ol:'#3a1230',tag:'BEGINNER FRIENDLY',tagK:'초보 추천 · 깃발 분실',desc:['FLIGHT','TAP JUMP IN AIR','FLAP TO FLY UP'],descK:['양산 비행','공중에서 점프 한 번 더','연타하면 양산으로 상승']},
 {name:'배낭족',body:'#58b83a',hi:'#93e86b',dk:'#2f7d1f',belly:'#e9f5c8',bd:'#bcd68a',shoe:'#c7552b',sd:'#7d2f12',gl:'#ffe08a',ol:'#14310a',tag:'EXPLORER',tagK:'공항 노숙 3일 차',desc:['GLIDE & CLIMB','HOLD JUMP IN AIR','BREAKS LUGGAGE PILES'],descK:['양산 활강과 벽타기','공중에서 점프 유지','쌓인 짐 부수기']}
];
CH.forEach(c=>{c.pal=[c.body,c.hi,c.dk,c.belly,c.bd,c.shoe,c.sd,c.gl,'#ffffff','#161616']});
const SUPC=CH.map(c=>{const q=Object.assign({},c,{body:'#ffd84a',hi:'#fff6b0',dk:'#c28a12',belly:'#fff3c8',bd:'#e6c060',ol:'#4a2d00',gl:'#ffffff'});q.pal=[q.body,q.hi,q.dk,q.belly,q.bd,q.shoe,q.sd,q.gl,'#ffffff','#161616'];return q});
const chTag=c=>S.lang==='ko'?c.tagK:c.tag,chDesc=(c,k)=>(S.lang==='ko'?c.descK:c.desc)[k];
function shoe(c,x,y){ell(x,y+0.8,6,3.6,c.sd);ell(x,y,5.6,3.2,c.shoe)}
function figDraw(ci,pose,fr,sup){
 const c=sup?SUPC[ci]:CH[ci],ph=fr/8*TAU;
 if(pose==='ball'){
  dc.save();dc.rotate(fr/8*PI);
  ell(0,0,12,12,c.dk);ell(-0.6,-0.6,11,11,c.body);
  line(-10,0,10,0,c.dk,2);line(0,-10,0,10,c.dk,2);
  ell(6,6,3,3,c.shoe);ell(-6,6,2.5,2.5,c.belly);
  dc.restore();
  ell(-4,-5,5,3,c.hi);
  return;
 }
 dc.save();
 let glide=false;
 if(pose==='glide'){glide=true;pose='fall';dc.rotate(1.2)}
 let lx1=-4,ly1=16.5,lx2=5,ly2=16.5,armA=0.3,eyeY=-11,blink=false,lean=0,sq=1,wing=0,armsUp=glide;
 switch(pose){
  case 'walk':{const s=sin(ph),k=cos(ph);lx1=-s*7;ly1=16.5-max(0,k)*3.5;lx2=s*7;ly2=16.5-max(0,-k)*3.5;armA=s*0.9;break}
  case 'run':{const a=fr*PI/2;lx1=-cos(a)*7;ly1=14+sin(a)*3;lx2=cos(a)*7;ly2=14-sin(a)*3;armA=cos(a)*1.1;lean=0.2;break}
  case 'fall':{ly1=14;lx2=6;ly2=12;armA=-0.9;break}
  case 'push':{const s=sin(ph);lx1=-3-s*3;lx2=4+s*3;armA=1.3;break}
  case 'skid':{lx1=-2;lx2=9;ly1=17;ly2=17;armA=-0.7;lean=-0.22;break}
  case 'climb':{ly1=13+(fr?2:0);ly2=15-(fr?2:0);armsUp=true;break}
  case 'fly':{ly1=15;ly2=15;armA=-1.3;wing=fr;break}
  case 'crouch':{sq=0.6;break}
  case 'look':{eyeY=-13;break}
  case 'hurt':{armA=-1.4;ly1=13;ly2=14;break}
  case 'idle':{blink=fr===1;if(fr===3)ly2=13.5;if(fr>=2)armA=0.8;break}
 }
 if(pose==='crouch'){dc.translate(0,8);dc.scale(1,sq)}
 if(lean)dc.rotate(lean);
 if(ci===0){
  poly([-5,-14,-19,-18,-8,-9],c.dk);poly([-6,-8,-20,-6,-7,-3],c.dk);poly([-4,-17,-12,-25,-1,-19],c.dk);
  poly([-6,-13,-15,-15,-8,-10],c.body);poly([-5,-16,-10,-21,-3,-18],c.body);
 }else if(ci===1){
  const sw=sin(ph)*0.5;
  ell(-9,8+sw*3,6.5,3.6,c.dk);ell(-9.5,7.5+sw*3,5.6,2.8,c.body);ell(-13,7+sw*3,2.2,2,'#ffffff');
  if(pose==='fly'){
   const ang=[-0.7,-0.15,0.4,-0.15][wing&3];
   dc.save();dc.translate(-4,-4);dc.rotate(ang);ell(-2,-8,4,10,c.bd);ell(-2,-8.5,3.2,9,'#ffffff');dc.restore();
  }
 }else{
  ell(-6,2,5.5,8.5,c.sd);ell(-6.4,1.6,4.6,7.6,c.dk);
  poly([-3,-16,-10,-23,-1,-19],c.dk);poly([-1,-17,-5,-24,3,-19],c.dk);
 }
 if(pose==='run'){
  ell(-cos(fr*PI/2)*6,15,6,4,c.sd);ell(cos(fr*PI/2)*6,15,6,4,c.shoe);
  line(-12,-4,-20,-4,'#ffffff',1);line(-12,5,-22,5,'#ffffff',1);
 }else shoe(c,lx1,ly1);
 ell(0.6,3.6,6.8,9.2,c.dk);ell(0,3,6.5,9,c.body);ell(-2,0,2.4,4,c.hi);
 ell(2.2,5.8,4.2,6.2,c.bd);ell(2,5,4,6,c.belly);
 if(pose!=='run')shoe(c,lx2,ly2);
 if(armsUp){
  line(2,-2,5,-18,c.dk,4);line(2,-2,5,-18,c.body,3);ell(5,-19,2.8,2.8,c.gl);
  line(-1,-1,2,-15,c.dk,4);line(-1,-1,2,-15,c.body,3);ell(2,-16,2.8,2.8,c.gl);
 }else{
  const ax=sin(armA)*7;
  line(0,-2,ax+3,6,c.dk,4);line(0,-2,ax+3,6,c.body,3);ell(ax+3,6.5,2.7,2.7,c.gl);
 }
 ell(2.8,-8.2,8.2,8.2,c.dk);ell(2,-9,8,8,c.body);ell(-0.5,-12.6,4,2.6,c.hi);
 if(ci===1){ell(-3,-18,3.4,4.6,c.dk);ell(-3,-18.4,2.8,4,c.body);ell(3.5,-19,3.2,4.4,c.dk);ell(3.5,-19.4,2.6,3.8,c.body);ell(-3,-18,1.2,2.4,c.bd)}
 if(ci===2){poly([-2,-16,-8,-19,-4,-13],c.dk);poly([2,-17,-3,-22,5,-16],c.dk)}
 ell(8,-6,4.2,3.2,c.belly);ell(11.2,-7,1.7,1.7,'#161616');
 if(pose==='hurt'){line(3,eyeY-2,8,eyeY+2,'#161616',1.5);line(8,eyeY-2,3,eyeY+2,'#161616',1.5);ell(8.5,-3.5,2,1.6,'#161616')}
 else{
  if(blink)line(3,eyeY,8,eyeY,'#161616',1.6);
  else{ell(5,eyeY,2.6,3.6,'#ffffff');ell(6.2,eyeY+0.3,1.2,1.8,'#161616')}
  line(7,-4,10,-4,'#161616',1);
 }
 dc.restore();
}
function charSprite(ci,pose,fr,sup){
 const c=sup?SUPC[ci]:CH[ci];
 return sprite('c'+ci+pose+fr+(sup?'s':''),56,64,c.pal,c.ol,()=>figDraw(ci,pose,fr,sup));
}
function headSprite(ci){
 const c=CH[ci];
 return sprite('head'+ci,16,16,c.pal,c.ol,()=>{ell(0.5,0.5,6.4,6.4,c.dk);ell(0,0,6,6,c.body);ell(-2,-3,2.4,1.6,c.hi);ell(3.5,1,2.6,2,c.belly);ell(1.2,-1,1.6,2.2,'#ffffff');ell(1.6,-0.8,0.8,1.2,'#161616')});
}
function gearSprite(){
 return sprite('gear',20,20,['#ffffff','#a9b4d0'],'#0a0e24',()=>{
  for(let i=0;i<8;i++){dc.save();dc.rotate(i*PI/4);dc.fillStyle='#ffffff';dc.fillRect(-2,-8.5,4,4);dc.restore()}
  dc.strokeStyle='#ffffff';dc.lineWidth=3.4;dc.beginPath();dc.arc(0,0,5.2,0,TAU);dc.stroke();
  dc.strokeStyle='#a9b4d0';dc.lineWidth=1;dc.beginPath();dc.arc(0,0,3.8,0.5,2.4);dc.stroke();
 });
}
function ringSpr(i){
 const w=Math.abs(cos(i/8*PI))*5.4+1;
 return sprite('ring'+i,16,16,['#ffd21f','#fff7a8','#c98a00'],'#6b3f00',()=>{
  dc.strokeStyle='#ffd21f';dc.lineWidth=2.6;dc.beginPath();dc.ellipse(0,0,w,6,0,0,TAU);dc.stroke();
  ell(-w*0.5,-3.6,1,1,'#fff7a8');
 });
}
function crabSpr(fr){
 return sprite('crab'+fr,38,28,['#e84a2e','#ff8a6a','#a02c18','#ffb0c0','#ffffff','#111111'],'#3a0d08',()=>{
  line(-6,3,-8-fr*2,9,'#a02c18',2.5);line(6,3,8+fr*2,9,'#a02c18',2.5);line(-2,4,-3+fr,10,'#a02c18',2.5);line(2,4,3-fr,10,'#a02c18',2.5);
  ell(0,2.4,10,7,'#a02c18');ell(0,1.4,10,7,'#e84a2e');ell(0,-1,7,3,'#ff8a6a');
  ell(-11,-5-fr*2,4.2,4.2,'#ffb0c0');ell(11,-7+fr*2,4.2,4.2,'#ffb0c0');
  line(-3,-5,-3,-10,'#a02c18',1.5);line(3,-5,3,-10,'#a02c18',1.5);
  ell(-3,-10,2.4,2.4,'#ffffff');ell(3,-10,2.4,2.4,'#ffffff');ell(-2.6,-9.6,1,1,'#111111');ell(3.4,-9.6,1,1,'#111111');
 });
}
function buzzSpr(fr){
 return sprite('buzz'+fr,40,32,['#f2c230','#ffe27a','#c8941a','#222222','#cfeaff','#ffffff','#e33333','#111111'],'#2a1d05',()=>{
  const wy=fr?-9:-12;
  ell(-4,wy,8,4+fr*2,'#cfeaff');ell(4,wy-1,8,4+fr*2,'#ffffff');
  ell(0,1.6,10,7,'#c8941a');ell(0,0.6,10,7,'#f2c230');ell(0,-2,6,2.6,'#ffe27a');
  line(-3,-6,-3,6,'#222222',2);line(3,-5,3,6,'#222222',2);
  ell(10,0,3.2,3.2,'#e33333');poly([-10,0,-16,2,-10,4],'#222222');
  ell(7,-3,1.6,1.6,'#111111');
 });
}
function monSpr(type,fr){
 return sprite('mon'+type+fr,24,24,['#3b4a6b','#0b1220','#1c2b4a','#ffd21f','#4aa8ff','#ffffff','#6b7ba0'].concat(CH[0].pal).concat(['#ff7a2e','#ffb02e','#3a7aff','#ffe27a']),'#05080f',()=>{
  dc.fillStyle='#3b4a6b';dc.fillRect(-9,-9,18,18);dc.fillStyle='#6b7ba0';dc.fillRect(-9,-9,18,2);
  dc.fillStyle='#0b1220';dc.fillRect(-7,-7,14,12);
  if(fr){dc.fillStyle='#1c2b4a';dc.fillRect(-7,-5,14,1);dc.fillRect(-7,-1,14,1);dc.fillRect(-7,3,14,1)}
  if(type==='R'){dc.strokeStyle='#ffd21f';dc.lineWidth=2;dc.beginPath();dc.arc(0,-1,4,0,TAU);dc.stroke()}
  else if(type==='S'){ell(0,-1,5,5,'#4aa8ff');ell(-1.5,-2.5,1.6,1.6,'#ffffff')}
  else if(type==='F'){poly([0,-7,4,-1,2,4,0,2,-2,4,-4,-1],'#ff7a2e');poly([0,-3,2,1,0,3,-2,1],'#ffd21f')}
  else if(type==='W'){poly([0,-7,4,-1,4,1,0,5,-4,1,-4,-1],'#3a7aff');ell(-1.5,-1,1.4,1.4,'#ffffff')}
  else if(type==='E'){poly([2,-7,-3,0,0,0,-2,6,4,-2,1,-2],'#ffe27a')}
  else{ell(0,-1,5,5,'#ffffff');ell(1,-1,2,2.4,'#111111')}
  dc.fillStyle='#6b7ba0';dc.fillRect(-10,9,20,2);
 });
}
function springSpr(type,st){
 const cap=type?'#e33333':'#ffd21f',capd=type?'#8f1010':'#b8860b';
 return sprite('spr'+type+st,24,24,['#7a7f8c','#d6dbe6',cap,capd,'#4a4f5c'],'#10131c',()=>{
  const c=st?4:0;
  dc.fillStyle='#7a7f8c';dc.fillRect(-8,4,16,5);dc.fillStyle='#4a4f5c';dc.fillRect(-8,7,16,2);
  line(-5,4,5,0+c,'#d6dbe6',2.4);line(5,0+c,-5,-4+c*2,'#d6dbe6',2.4);
  dc.fillStyle=capd;dc.fillRect(-9,-9+c*2,18,6);dc.fillStyle=cap;dc.fillRect(-9,-9+c*2,18,4);
 });
}
function spikeSpr(){
 return sprite('spike',16,16,['#e6ebf2','#9aa4b5','#6b7385'],'#1a1d26',()=>{
  poly([-7,7,0,-7,7,7],'#9aa4b5');poly([-7,7,0,-7,1,7],'#e6ebf2');
 });
}
function padSpr(fr){
 return sprite('pad'+fr,36,12,['#2b2f4a','#ffd21f','#8f7410','#4a5080'],'#0a0c18',()=>{
  dc.fillStyle='#2b2f4a';dc.fillRect(-16,0,32,5);dc.fillStyle='#4a5080';dc.fillRect(-16,0,32,1);
  for(let k=0;k<3;k++){const o=((fr+k)%3)*9-9;poly([o-6,3,o-2,3,o+2,-3,o-2,-3],'#ffd21f')}
 });
}
function postSpr(on,fr){
 return sprite('post'+on+fr,16,52,['#c8ccd6','#8a8f9c','#e33333','#8f1010','#3aa0ff','#ffffff','#1d5aa8'],'#10131c',()=>{
  dc.fillStyle='#c8ccd6';dc.fillRect(-2,-16,4,40);dc.fillStyle='#8a8f9c';dc.fillRect(1,-16,1,40);
  dc.fillStyle='#8a8f9c';dc.fillRect(-5,22,10,4);
  if(!on){ell(0,-20,5,5,'#e33333');ell(-1.5,-21.5,1.5,1.5,'#ffffff')}
  else{const w=Math.abs(cos(fr/4*PI))*5+0.8;ell(0,-20,w,5,fr%2?'#ffffff':'#3aa0ff')}
 });
}
function poleSpr(){
 return sprite('pole',10,60,['#c8ccd6','#8a8f9c'],'#10131c',()=>{dc.fillStyle='#c8ccd6';dc.fillRect(-2,-26,4,52);dc.fillStyle='#8a8f9c';dc.fillRect(1,-26,1,52);dc.fillStyle='#8a8f9c';dc.fillRect(-4,24,8,4)});
}
function boardSpr(kind){
 const pal=['#e33333','#ffd21f','#ffffff','#8f1010','#b8860b'].concat(CH[0].pal,CH[1].pal,CH[2].pal);
 return sprite('board'+kind,28,20,pal,'#10131c',()=>{
  if(kind==='F'){dc.fillStyle='#e33333';dc.fillRect(-12,-8,24,16);dc.fillStyle='#8f1010';dc.fillRect(-12,5,24,3);dc.fillStyle='#ffffff';dc.fillRect(-8,-4,16,3);dc.fillRect(-8,1,10,3)}
  else if(kind==='B'){dc.fillStyle='#ffd21f';dc.fillRect(-12,-8,24,16);dc.fillStyle='#b8860b';dc.fillRect(-12,5,24,3);ell(0,-1,4,4,'#ffffff')}
  else{const c=CH[+kind];dc.fillStyle='#ffffff';dc.fillRect(-12,-8,24,16);dc.fillStyle=c.body;dc.fillRect(-12,5,24,3);ell(0,-1,6,6,c.body);ell(-1,-2,3,2,c.hi);ell(1,0,2,2.4,'#ffffff');ell(1.4,0.2,1,1.2,'#161616')}
 });
}
function flowerSpr(v,fr){
 const cols=[['#ff7ab8','#ffd21f'],['#ffd21f','#ff7a2e'],['#ffffff','#ffd21f'],['#b07aff','#ffd21f']][v];
 return sprite('fl'+v+fr,14,20,['#2f9a3c','#4fd24a',cols[0],cols[1],'#ffffff'],'#14310a',()=>{
  const sw=[-1,0,1,0][fr];
  dc.fillStyle='#2f9a3c';dc.fillRect(sw*0.5-0.5,-2,1.6,11);
  for(let k=0;k<5;k++){const a=k/5*TAU;ell(sw+cos(a)*3,-5+sin(a)*3,2,2,cols[0])}
  ell(sw,-5,1.8,1.8,cols[1]);
  poly([0,9,4,6,2,9],'#4fd24a');
 });
}
function palmSpr(fr){
 return sprite('palm'+fr,72,96,['#8a5a2b','#b57a3c','#6a3f18','#2f9a3c','#4fd24a','#1f7a2c','#7be06f'],'#14310a',()=>{
  const sw=[-2,0,2,0][fr];
  for(let k=0;k<9;k++){const y=44-k*9,x=Math.sin(k*0.35)*3+sw*k*0.12;dc.fillStyle=k%2?'#8a5a2b':'#b57a3c';dc.fillRect(x-4,y-9,8,9);dc.fillStyle='#6a3f18';dc.fillRect(x+2,y-9,2,9)}
  const tx=Math.sin(8*0.35)*3+sw*1.0,ty=-34;
  const fronds=[[-0.2,-1.1],[0.2,-0.9],[-0.7,-0.4],[0.7,-0.4],[-1,0.2],[1,0.2]];
  fronds.forEach((f,i)=>{
   const ex=tx+f[0]*30+sw*2,ey=ty+f[1]*-22+8*Math.abs(f[0])+ (i>3?6:0);
   dc.fillStyle=i%2?'#2f9a3c':'#4fd24a';dc.beginPath();dc.moveTo(tx,ty);dc.quadraticCurveTo((tx+ex)/2,ty-14-Math.abs(f[1])*6,ex,ey);dc.quadraticCurveTo((tx+ex)/2,ty-4,tx,ty+3);dc.fill();
  });
  ell(tx,ty+2,4,3,'#6a3f18');
 });
}
function animalSpr(v,fr){
 const cols=[['#ffffff','#ffb0c0'],['#ffd8a0','#c8843a'],['#cfe8ff','#6aa6e0']][v];
 return sprite('an'+v+fr,16,16,[cols[0],cols[1],'#111111'],'#1a1a1a',()=>{
  ell(0,2,4.6,3.6,cols[0]);ell(3,-1,3,3,cols[0]);
  poly([2,-3,3,-9-fr*2,4,-3],cols[0]);poly([3.5,-3,5.5,-8-fr*2,6,-3],cols[1]);
  ell(4,-1,0.8,0.8,'#111111');ell(-4,3,1.8,1.8,cols[1]);
 });
}
function wingSpr(){
 return sprite('wing',72,52,['#ffffff','#d8e4f4','#9fb4d8','#ffd21f'],'#243a6a',()=>{
  dc.translate(-8,0);
  for(let k=0;k<5;k++){
   const a=-0.9+k*0.34,len=44-k*3;
   dc.save();dc.rotate(a);dc.fillStyle=k%2?'#d8e4f4':'#ffffff';dc.beginPath();dc.moveTo(0,0);dc.quadraticCurveTo(len*0.5,-7,len,-1);dc.quadraticCurveTo(len*0.5,6,0,3);dc.fill();dc.restore();
  }
  ell(-2,0,5,4,'#d8e4f4');
 });
}
function cloudSpr(i){
 const key='cl'+i;if(SC[key])return SC[key];
 const W=[110,84,134][i],H=48,c=mkc(W,H),x=c.getContext('2d');
 const bl=[[[22,30,13],[44,20,18],[66,28,14],[86,32,10]],[[18,28,11],[36,18,15],[56,28,12]],[[26,30,14],[52,18,18],[80,24,16],[108,32,12]]][i];
 for(const b of bl)pxDisc(x,b[0],b[1]+2,b[2],'#c9e4f7');
 for(const b of bl)pxDisc(x,b[0],b[1],b[2]-1,'#ffffff');
 x.fillStyle='#c9e4f7';x.fillRect(0,38,W,1);
 SC[key]=c;return c;
}
function mtnTile(){
 if(SC.mtn)return SC.mtn;
 const w=512,h=150,c=mkc(w,h),x=c.getContext('2d');
 for(let i=0;i<w;i++){
  const t=i/w*TAU,hh=Math.floor(78+sin(t*2)*28+sin(t*5+1)*12+sin(t*11+2)*4),y=h-hh;
  x.fillStyle='#e3f5fc';x.fillRect(i,y,1,3);
  x.fillStyle='#a6d8ea';x.fillRect(i,y+3,1,16);
  x.fillStyle='#86c0d8';x.fillRect(i,y+19,1,h-y-19);
  if(((i>>1)+(y>>1))%3===0){x.fillStyle='#a6d8ea';x.fillRect(i,y+19,1,1)}
 }
 SC.mtn=c;return c;
}
function hillTile(){
 if(SC.hill)return SC.hill;
 const w=512,h=120,c=mkc(w,h),x=c.getContext('2d');
 for(let i=0;i<w;i++){
  const t=i/w*TAU,hh=Math.floor(54+sin(t*3+0.5)*16+sin(t*7)*6),y=h-hh;
  x.fillStyle='#7be08f';x.fillRect(i,y,1,2);
  x.fillStyle='#43b865';x.fillRect(i,y+2,1,22);
  x.fillStyle='#2f9a54';x.fillRect(i,y+24,1,h-y-24);
 }
 for(let i=8;i<w;i+=26){
  const t=i/w*TAU,hh=Math.floor(54+sin(t*3+0.5)*16+sin(t*7)*6),y=h-hh;
  x.fillStyle='#1f7a3c';x.fillRect(i,y-9,6,10);x.fillStyle='#2a9a4c';x.fillRect(i+1,y-12,4,4);x.fillStyle='#14582a';x.fillRect(i+4,y-9,2,10);
 }
 SC.hill=c;return c;
}
function dirtTile(){
 if(SC.dirt)return SC.dirt;
 const c=mkc(32,32),x=c.getContext('2d');
 x.fillStyle='#a8611f';x.fillRect(0,0,32,32);
 x.fillStyle='#98551a';x.fillRect(0,0,16,16);x.fillRect(16,16,16,16);
 x.fillStyle='#bd7330';x.fillRect(0,0,16,1);x.fillRect(16,16,16,1);x.fillRect(0,0,1,16);x.fillRect(16,16,1,16);
 x.fillStyle='#6e3a12';x.fillRect(15,0,1,16);x.fillRect(31,16,1,16);x.fillRect(0,15,16,1);x.fillRect(16,31,16,1);
 const sp=[[4,5],[10,10],[22,4],[26,22],[7,24],[20,27],[28,9],[13,19]];
 sp.forEach((p,i)=>{x.fillStyle=i%2?'#d49a55':'#5e2f0e';x.fillRect(p[0],p[1],i%3===0?3:2,2)});
 SC.dirt=c;return c;
}
let dirtPat=null;
function getDirtPat(){if(!dirtPat)dirtPat=HD.dirt?hdPat(HD.dirt):g.createPattern(dirtTile(),'repeat');return dirtPat}
let skyPat=null,skyH=0;
