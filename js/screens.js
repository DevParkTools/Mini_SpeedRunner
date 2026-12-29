'use strict';
function textB(s,x,y,col,al){text(s,x,y,col,1,al,false);if(!ovOn)text(s,x+1,y,col,1,al,false)}
function selBg(t){
 g.fillStyle='#b9cde2';g.fillRect(0,0,VW,VH);
 const o=(t*0.35)%120;
 for(let i=-4;i<VW/60+VH/60+6;i++){
  const x=i*60-o;
  g.fillStyle=i&1?'#c6d8ea':'#adc3dc';
  g.beginPath();g.moveTo(x,0);g.lineTo(x+30,0);g.lineTo(x+30-VH*0.7,VH);g.lineTo(x-VH*0.7,VH);g.closePath();g.fill();
 }
 for(let k=0;k<3;k++){
  const cx=Math.round(VW*(0.2+k*0.35)+sin(t*0.01+k)*10),cy=Math.round(VH*(0.62+0.1*k%2)),r=Math.round(VH*0.3);
  g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=6;g.beginPath();g.arc(cx,cy,r,0,TAU);g.stroke();
  g.strokeStyle='rgba(255,255,255,.2)';g.lineWidth=3;g.beginPath();g.arc(cx,cy,r-12,0,TAU);g.stroke();
 }
 g.fillStyle='rgba(28,36,56,.08)';g.fillRect(0,0,VW,VH);
}
function selFrame(x,y,w,h,sel,c){
 g.fillStyle='#1c2438';g.fillRect(x-3,y-3,w+6,h+6);
 if(sel){
  g.fillStyle=F>>3&1?'#ffe27a':'#ffd21f';g.fillRect(x-2,y-2,w+4,h+4);
  g.fillStyle='#1c2438';g.fillRect(x,y,w,h);
  g.fillStyle='#ffd21f';g.fillRect(x+1,y+1,w-2,h-2);
  g.fillStyle='#f4f6fa';g.fillRect(x+3,y+3,w-6,h-6);
 }else{
  g.fillStyle='#8a93a8';g.fillRect(x-2,y-2,w+4,h+4);
  g.fillStyle='#f4f6fa';g.fillRect(x,y,w,h);
 }
}
function selBack(x,y,w,h,c,sel){
 g.fillStyle=sel?c.hi:'#d8e0ee';g.globalAlpha=sel?0.45:1;g.fillRect(x,y,w,h);g.globalAlpha=1;
 g.fillStyle=sel?c.body:'#c4cfe2';g.globalAlpha=sel?0.35:0.6;
 for(let i=-2;i<w/12+h/12;i++){g.beginPath();g.moveTo(x+i*12,y+h);g.lineTo(x+i*12+6,y+h);g.lineTo(x+i*12+6+h,y);g.lineTo(x+i*12+h,y);g.closePath();g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.fill();g.restore()}
 g.globalAlpha=1;
}
function selChips(x,y,c){
 const cs=[c.body,c.hi,c.shoe];
 for(let k=0;k<3;k++){g.fillStyle='#1c2438';g.fillRect(x+k*12,y,12,8);g.fillStyle=cs[k];g.fillRect(x+k*12+1,y+1,10,6)}
}
function selArrow(cx,cy,dir){
 g.fillStyle='#4a0a0a';g.beginPath();g.moveTo(cx,cy+dir*7);g.lineTo(cx-8,cy-dir*4);g.lineTo(cx+8,cy-dir*4);g.closePath();g.fill();
 g.fillStyle='#e8301f';g.beginPath();g.moveTo(cx,cy+dir*5);g.lineTo(cx-6,cy-dir*3);g.lineTo(cx+6,cy-dir*3);g.closePath();g.fill();
}
function fernTile(){
 return sprite('fern',480,60,['#0f4a22','#1b6a2e','#2f9a4c','#56c26a','#8fe08a'],'#07260f',()=>{
  const R=seeded(5);
  for(let c=0;c<7;c++){
   const cx=-240+34+c*68+(R()-.5)*8,n=8;
   for(let k=0;k<n;k++){
    const a=-PI/2+(k-(n-1)/2)*0.34+(R()-.5)*0.12,len=30+R()*24,bx=cx,by=30;
    const ex=bx+cos(a)*len,ey=by+sin(a)*len,mx=(bx+ex)/2-sin(a)*7*(k%2?1:-1),my=(by+ey)/2+cos(a)*9*(k%2?1:-1);
    dc.fillStyle=['#1b6a2e','#2f9a4c','#56c26a'][k%3];
    dc.beginPath();dc.moveTo(bx-2,by);dc.quadraticCurveTo(mx,my,ex,ey);dc.quadraticCurveTo(mx+sin(a)*10,my-cos(a)*10,bx+5,by);dc.fill();
    dc.strokeStyle='#8fe08a';dc.lineWidth=1;dc.beginPath();dc.moveTo(bx,by);dc.quadraticCurveTo(mx,my,ex,ey);dc.stroke();
   }
  }
 });
}
function drawFern(){
 const f=fernTile(),w=f.width,o=-Math.round(((cam.x*1.35)%w+w)%w),y=VH-f.height+14;
 for(let x=o;x<VW;x+=w)g.drawImage(f,x,y);
}
function drawSelectScreen(){
 const t=selT;
 selBg(t);
 const wide=VW>=420;
 {const ty=wide?10:26,tx=VW/2,ts=tr('selChar');for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(dx||dy)text(ts,tx+dx,ty+dy,'#ffffff',2,'center',false);text(ts,tx,ty,'#0f1830',2,'center',false);text(ts,tx+1,ty,'#0f1830',2,'center',false)}
 const poses=['run','ball','idle'];
 if(wide){
  const cw=min(170,floor((VW-40)/3)),gap=14,total=3*cw+2*gap,x0=(VW-total)>>1,y0=62,chh=VH-y0-62;
  for(let i=0;i<3;i++){
   const c=CH[i],x=x0+i*(cw+gap),sel=i===S.char,bo=sel&&selBounce>0?Math.round(Math.abs(sin(selBounce*0.5))*selBounce*0.6):0,y=y0-bo;
   selChips(x+((cw-36)>>1),y-14,c);
   selFrame(x,y,cw,chh,sel,c);
   const ph=chh-68;
   g.fillStyle='#ffffff';g.fillRect(x+4,y+4,cw-8,18);g.fillStyle='#1c2438';g.fillRect(x+4,y+22,cw-8,2);
   textO(c.name,x+cw/2,y+6,sel?'#ffd21f':'#ffffff','#1c2438',2,'center');
   selBack(x+4,y+24,cw-8,ph-24,c,sel);
   let pose='idle',fr=0,by=0;
   if(sel){const m=poses[(t>>5)%3];pose=m;fr=m==='run'?(t>>1)&3:m==='ball'?t&7:0;if(m==='ball')by=-Math.abs(sin(t*0.15))*10}
   else{fr=(t+i*40)%200<7?1:0}
   const s=charSprite(i,pose,fr),cs=(ph-24>=s.height*2-12)?2:1,sw=s.width*cs,sh=s.height*cs,cy=y+24+Math.round((ph-24)/2);
   g.fillStyle='rgba(28,36,56,.25)';g.fillRect(Math.round(x+cw/2-16),cy+sh/2-10,32,4);
   g.save();g.beginPath();g.rect(x+4,y+24,cw-8,ph-24);g.clip();
   g.globalAlpha=sel?1:0.8;
   g.drawImage(s,Math.round(x+cw/2-sw/2),Math.round(cy-sh/2+by+Math.sin(t*0.06+i)*(sel?0:1.5)),sw,sh);
   g.globalAlpha=1;g.restore();
   if(sel){const ab=Math.round(Math.sin(t*0.15)*2);selArrow(x+cw/2,y+24-1+ab+10,1)}
   const lh=13,d0=y+chh-8-3*lh;
   textB(chTag(c),x+cw/2,d0-18,'#1f4fa8','center');
   for(let k=0;k<3;k++)textB(chDesc(c,k),x+cw/2,d0+k*lh,k===0?'#0b1220':'#1c2744','center');
   menuRects.push({x,y:y0,w:cw,h:chh,id:'c'+i});
  }
 }else{
  const rh=clamp(floor((VH-62-58-16)/3),32,80),x=10,w=VW-20,nl=clamp(floor((rh-32)/13),0,3);
  for(let i=0;i<3;i++){
   const c=CH[i],y=62+i*(rh+8),sel=i===S.char;
   selFrame(x,y,w,rh,sel,c);
   selBack(x+4,y+4,64,rh-8,c,sel);
   let pose='idle',fr=0;
   if(sel){const m=poses[(t>>5)%3];pose=m;fr=m==='run'?(t>>1)&3:m==='ball'?t&7:0}
   g.save();g.beginPath();g.rect(x+4,y+4,64,rh-8);g.clip();put(charSprite(i,pose,fr),x+36,y+rh/2+2);g.restore();
   textO(c.name,x+78,y+4,sel?'#ffd21f':'#ffffff','#1c2438',2,'left');
   selChips(x+w-42,y+7,c);
   if(rh>=40)textB(chTag(c),x+78,y+22,'#1f4fa8','left');
   for(let k=0;k<nl;k++)textB(chDesc(c,k),x+78,y+35+k*13,k===0?'#0b1220':'#1c2744','left');
   menuRects.push({x,y,w,h:rh,id:'c'+i});
  }
 }
 const bw=140,bh=28,bx=(VW-bw)>>1,by=VH-bh-8;
 g.fillStyle=F>>4&1?'#e8481f':'#ff6a3a';g.fillRect(bx,by,bw,bh);
 g.fillStyle='#ffd21f';g.fillRect(bx,by,bw,2);g.fillRect(bx,by+bh-2,bw,2);g.fillRect(bx,by,2,bh);g.fillRect(bx+bw-2,by,2,bh);
 text(tr('start'),VW/2,by+7,'#ffffff',2,'center');
 menuRects.push({x:bx,y:by,w:bw,h:bh,id:'go'});
 g.fillStyle='rgba(28,36,56,.75)';g.fillRect(6,6,52,24);
 text(tr('back'),32,14,'#ffffff',1,'center');
 menuRects.push({x:6,y:6,w:52,h:24,id:'back'});
 if(wide||VH>=250)textB(wide?tr('hintW'):tr('hintN'),VW/2,VH-bh-22,'#0b1220','center');
 if(!touchSeen)textB(tr('keyHint'),VW/2,wide?30:45,'#0b1220','center');
 drawGear();
}
function bounceOut(t){t=clamp(t,0,1);if(t<1/2.75)return 7.5625*t*t;if(t<2/2.75){t-=1.5/2.75;return 7.5625*t*t+.75}if(t<2.5/2.75){t-=2.25/2.75;return 7.5625*t*t+.9375}t-=2.625/2.75;return 7.5625*t*t+.984375}
function easeOutBack(t){t=clamp(t,0,1);const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2)}
const titleLogo=new Image();
titleLogo.src='data:image/svg+xml;utf8,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%221600%22 height=%22760%22 viewBox=%220 0 800 380%22%3E%3Cpath d=%22M70 214q330 -90 640 -180%22 fill=%22none%22 stroke=%22%23ffffff%22 stroke-width=%2210%22 stroke-dasharray=%2226 18%22/%3E%3Cg transform=%22translate(700 52) scale(1.05)%22%3E%3Cpath d=%22M-60 0q-6 -14 -16 -26h14l20 18h70q26 0 34 12q-8 10 -34 10h-70q-14 0 -18 -14z%22 fill=%22%23fff%22 stroke=%22%231b1a2e%22 stroke-width=%221.5%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3Cpath d=%22M-76 -26h14l20 18h-24z%22 fill=%22%23ff4d6d%22 stroke=%22%231b1a2e%22 stroke-width=%221.5%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3Cpath d=%22M4 4l-26 26h14l36 -26z%22 fill=%22%23c8d4e4%22 stroke=%22%231b1a2e%22 stroke-width=%221.5%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3Cpath d=%22M-36 0h56%22 stroke=%22%236aa8e0%22 stroke-width=%224%22 stroke-dasharray=%224 5%22/%3E%3Cpath d=%22M42 -3h9l5 6h-14z%22 fill=%22%236aa8e0%22/%3E%3C/g%3E%3Cg transform=%22translate(20 88) scale(4.200)%22%3E%3Cg transform=%22translate(2.800 0) scale(.9)%22%3E%3Cpath d=%22M15 9q3 4 0 6q-3 -2 0 -6zM10 17q3 4 0 6q-3 -2 0 -6z%22 fill=%22%237ad4ff%22 stroke=%22%231b1a2e%22 stroke-width=%22.8%22/%3E%3Cg transform=%22translate(0 0) rotate(16 28 44)%22%3E%3Cg transform=%22translate(9 42) rotate(-38) scale(0.9)%22%3E%3Cpath d=%22M-3 -9v-6h6v6%22 fill=%22none%22 stroke=%22%235a6478%22 stroke-width=%222%22/%3E%3Crect x=%22-7%22 y=%22-9%22 width=%2214%22 height=%2218%22 rx=%222.500%22 fill=%22%23ff4d6d%22 stroke=%22%231b1a2e%22 stroke-width=%221.5%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3Cpath d=%22M-3.500 -8v16M0 -8v16M3.500 -8v16%22 stroke=%22%2300000033%22 stroke-width=%221.200%22/%3E%3Ccircle cx=%22-4%22 cy=%2210%22 r=%221.700%22 fill=%22%231b1a2e%22/%3E%3Ccircle cx=%224%22 cy=%2210%22 r=%221.700%22 fill=%22%231b1a2e%22/%3E%3C/g%3E%3Cg transform=%22translate(30 45) rotate(-50)%22%3E%3Cpath d=%22M0 0v9%22 stroke=%22%231b1a2e%22 stroke-width=%227.6%22 stroke-linecap=%22round%22/%3E%3Cpath d=%22M0 0v9%22 stroke=%22%233a6ad8%22 stroke-width=%225%22 stroke-linecap=%22round%22/%3E%3Cpath d=%22M-2.500 8h5q4 1 4 4.500h-9z%22 fill=%22%23fff%22 stroke=%22%231b1a2e%22 stroke-width=%221.5%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3C/g%3E%3Cg transform=%22translate(31 32) rotate(70)%22%3E%3Cpath d=%22M0 0v10%22 stroke=%22%231b1a2e%22 stroke-width=%226.6%22 stroke-linecap=%22round%22/%3E%3Cpath d=%22M0 0v10%22 stroke=%22%23ff7a2e%22 stroke-width=%224%22 stroke-linecap=%22round%22/%3E%3Ccircle cy=%2211%22 r=%222.600%22 fill=%22%23ffd7b0%22 stroke=%22%231b1a2e%22 stroke-width=%221.5%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3C/g%3E%3Cpath d=%22M22 46v-11q0 -7 7.500 -7t7.500 7v11z%22 fill=%22%23ff7a2e%22 stroke=%22%231b1a2e%22 stroke-width=%221.5%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3Cpath d=%22M25 34l3 2M31 39l3 -2M26 42l2 -2M32 32l2 1%22 stroke=%22%23ffd23a%22 stroke-width=%222.200%22/%3E%3Cg transform=%22translate(27 45) rotate(60)%22%3E%3Cpath d=%22M0 0v9%22 stroke=%22%231b1a2e%22 stroke-width=%227.6%22 stroke-linecap=%22round%22/%3E%3Cpath d=%22M0 0v9%22 stroke=%22%233a6ad8%22 stroke-width=%225%22 stroke-linecap=%22round%22/%3E%3Cpath d=%22M-2.500 8h5q4 1 4 4.500h-9z%22 fill=%22%23fff%22 stroke=%22%231b1a2e%22 stroke-width=%221.5%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3C/g%3E%3Cellipse cx=%2232%22 cy=%2219%22 rx=%2211.500%22 ry=%2211%22 fill=%22%23ffd7b0%22 stroke=%22%231b1a2e%22 stroke-width=%221.5%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3Cellipse cx=%2233.500%22 cy=%2220.5%22 rx=%222.6%22 ry=%223%22 fill=%22%23fff%22 stroke=%22%231b1a2e%22 stroke-width=%221.5%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3Cellipse cx=%2239.500%22 cy=%2220.5%22 rx=%222.2%22 ry=%223%22 fill=%22%23fff%22 stroke=%22%231b1a2e%22 stroke-width=%221.5%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3Ccircle cx=%2234.500%22 cy=%2220.800%22 r=%221%22 fill=%22%231b1a2e%22/%3E%3Ccircle cx=%2240.300%22 cy=%2220.800%22 r=%221%22 fill=%22%231b1a2e%22/%3E%3Cellipse cx=%2237%22 cy=%2227%22 rx=%223%22 ry=%222.400%22 fill=%22%23a02c3c%22 stroke=%22%231b1a2e%22 stroke-width=%221.5%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3Cpath d=%22M19 17q-1 -13 11 -13q12 0 12 11q-7 1 -10 -2q-3 1 -4 6q-5 4 -9 -2z%22 fill=%22%234a2c1c%22 stroke=%22%231b1a2e%22 stroke-width=%221.5%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3Cpath d=%22M28 11h15%22 stroke=%22%231b1a2e%22 stroke-width=%222%22/%3E%3Crect x=%2229%22 y=%228%22 width=%227%22 height=%225%22 rx=%222%22 fill=%22%2335c0ff%22 stroke=%22%231b1a2e%22 stroke-width=%221.5%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3Crect x=%2237%22 y=%228%22 width=%226%22 height=%225%22 rx=%222%22 fill=%22%2335c0ff%22 stroke=%22%231b1a2e%22 stroke-width=%221.5%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3Cg transform=%22translate(28 33) rotate(-80)%22%3E%3Cpath d=%22M0 0v10%22 stroke=%22%231b1a2e%22 stroke-width=%226.6%22 stroke-linecap=%22round%22/%3E%3Cpath d=%22M0 0v10%22 stroke=%22%23ff7a2e%22 stroke-width=%224%22 stroke-linecap=%22round%22/%3E%3Ccircle cy=%2211%22 r=%222.600%22 fill=%22%23ffd7b0%22 stroke=%22%231b1a2e%22 stroke-width=%221.5%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22/%3E%3C/g%3E%3C/g%3E%3C/g%3E%3C/g%3E%3Cg font-family=%22%27Black Han Sans%27,%27Apple SD Gothic Neo%27,%27Malgun Gothic%27,%27Noto Sans KR%27,sans-serif%22 font-weight=%22900%22 text-anchor=%22middle%22 paint-order=%22stroke%22 stroke-linejoin=%22round%22%3E%3Cg transform=%22rotate(-4 500 170)%22%3E%3Ctext x=%22500%22 y=%22176%22 font-size=%22104%22 fill=%22%23ffffff%22 stroke=%22%23141b33%22 stroke-width=%2220%22%3E%ED%83%91%EC%8A%B9 %EB%A7%88%EA%B0%90%3C/text%3E%3C/g%3E%3Cg transform=%22rotate(-4 500 270)%22%3E%3Crect x=%22312%22 y=%22206%22 width=%22392%22 height=%22122%22 rx=%2216%22 fill=%22%23e0263c%22 stroke=%22%23141b33%22 stroke-width=%229%22/%3E%3Ctext x=%22508%22 y=%22304%22 font-size=%22104%22 fill=%22%23ffe14d%22 stroke=%22%23141b33%22 stroke-width=%2216%22%3E5%EB%B6%84 %EC%A0%84%3C/text%3E%3C/g%3E%3C/g%3E%3C/svg%3E';
function drawTitle(){
 const t=stT,gYv=VH-Math.round(VH*0.15);
 drawBg(t*0.9,0,0);
 if(titleLogo.complete&&titleLogo.naturalWidth){
  const lw=Math.min(VW-16,VH*0.56*800/380),lh=lw*380/800,lx=(VW-lw)/2,ly=Math.max(2,VH*0.29-lh/2)+sin(t*0.06)*2;
  g.imageSmoothingEnabled=true;
  g.drawImage(titleLogo,lx,ly,lw,lh);
  g.imageSmoothingEnabled=false;
 }
 const sc=t*3;
 g.save();g.translate(-sc,0);drawEarth(sc,sc+VW,()=>gYv,VH);g.restore();
 const rx=VW*0.28,dx=VW*0.14,px=VW*0.82;
 put(charSprite(2,'run',(t>>1)&3),dx,gYv-19);
 put(charSprite(0,'run',(t>>1)&3),rx,gYv-19);
 put(charSprite(1,'fly',(t>>2)&3),px,gYv-30+sin(t*0.07)*6);
 if(t%4===0){fxDust(rx-12,gYv,1,1);fxDust(dx-12,gYv,1,1)}
 if(t%3===0)pt(rx-18,gYv-22+rnd()*6,-3,0,8,'line','#ffffff',0,0);
 drawPT(0);drawPT(1);
 {
  const items=[['start',tr('startGame')],['options',tr('options')]],my=Math.round(VH*0.58);
  items.forEach((it,i)=>{
   const y=my+i*32,on=i===msel,w=170,x=(VW-w)>>1,k=easeOutBack((t-stT0Menu())/12+(i*0.15));
   const off=Math.round((1-clamp(k,0,1))*90*(i%2?1:-1));
   g.fillStyle=on?'#2a3a8a':'rgba(16,22,58,.85)';g.fillRect(x+off,y,w,26);
   g.fillStyle=on?'#ffd21f':'#5a6ac0';g.fillRect(x+off,y,w,2);g.fillRect(x+off,y+24,w,2);g.fillRect(x+off,y,2,26);g.fillRect(x+off+w-2,y,2,26);
   text((on?'> ':'')+it[1],VW/2+off,y+6,on?'#ffd21f':'#ffffff',2,'center');
   menuRects.push({x,y,w,h:26,id:it[0]});
  });
 }
 drawGear();
}
let menuT0=0;
function stT0Menu(){return menuT0}
function drawCard(){
 const t=stT,k=easeOutBack(t/22),o=clamp((t-118)/18,0,1),zn=tr('zone');
 g.fillStyle='#0d1a4a';g.fillRect(0,0,VW,VH);
 for(let i=0;i<9;i++){g.fillStyle=i%2?'#122266':'#0f1d58';g.fillRect(0,Math.round(i*VH/9),VW,Math.ceil(VH/9))}
 const cy=Math.round(VH*0.36),ox=o*VW;
 g.save();g.translate(-(1-k)*VW-ox,0);
 g.fillStyle='#ffd21f';g.beginPath();g.moveTo(0,cy-26);g.lineTo(VW*0.7,cy-26);g.lineTo(VW*0.62,cy+18);g.lineTo(0,cy+18);g.fill();
 g.fillStyle='#e33333';g.beginPath();g.moveTo(0,cy+18);g.lineTo(VW*0.62,cy+18);g.lineTo(VW*0.55,cy+44);g.lineTo(0,cy+44);g.fill();
 g.restore();
 g.save();g.translate((1-k)*VW+ox,0);
 g.fillStyle='#3aa0ff';g.beginPath();g.moveTo(VW,cy-40);g.lineTo(VW*0.66,cy-40);g.lineTo(VW*0.72,cy+4);g.lineTo(VW,cy+4);g.fill();
 g.restore();
 g.save();g.translate(0,0);
 textO(zn,Math.round(VW*0.30)-(1-k)*VW-ox,cy-18,'#102a6b','#ffffff',3,'center');
 textO(tr('zoneW'),Math.round(VW*0.20)-(1-k)*VW-ox,cy+22,'#ffffff','#102a6b',2,'center');
 textO(tr('act'),Math.round(VW*0.86)+(1-k)*VW+ox,cy-34,'#ffffff','#102a6b',2,'center');
 textO(String(G.act+1),Math.round(VW*0.86)+(1-k)*VW+ox,cy-14,'#ffd21f','#102a6b',4,'center');
 g.restore();
 const ps=charSprite(G.p.ch,(t>>2&1)?'run':'run',(t>>1)&3);
 const px=Math.round(VW*0.18)+(1-k)*(-VW),py=Math.round(VH*0.72);
 put(ps,px+ ((t*3)%0),py);
 text(CH[G.p.ch].name,px+34,py-8,'#ffd21f',2);
 if(t%3===0)fxDust(px-14,py+19,1,1);
}
function drawResults(){
 const b=G.bonus,t=stT;
 g.fillStyle='#0d1a4a';g.fillRect(0,0,VW,VH);
 for(let i=0;i<9;i++){g.fillStyle=i%2?'#122266':'#0f1d58';g.fillRect(0,Math.round(i*VH/9),VW,Math.ceil(VH/9))}
 const k=(n,d)=>1-clamp(easeOutBack((t-d)/18),0,1.2);
 textO(CH[G.p.ch].name+tr('passed'),VW/2-k(0,0)*VW,Math.round(VH*0.12),'#ffd21f','#102a6b',2,'center');
 textO(tr('zoneAct')+(G.act+1),VW/2+k(0,6)*VW,Math.round(VH*0.12)+24,'#ffffff','#102a6b',1,'center');
 const lx=Math.max(10,(VW-290)>>1),rx=VW-lx,y0=Math.round(VH*0.36);
 const rows=[[tr('score'),G.score],[tr('tb'),b.tb],[tr('rb'),b.rb]];
 rows.forEach((r,i)=>{
  const off=k(0,14+i*8)*VW;
  text(r[0],lx-off,y0+i*30,'#ffd21f',2);text(r[1],rx+off*0,y0+i*30,'#ffffff',2,'right');
 });
 if(b.done&&(t>>4&1))text(tr('pressJ'),VW/2,VH-26,'#ffffff',1,'center');
}
function drawTally(){
 const b=G.bonus,k=clamp(b.t/16,0,1);
 g.globalAlpha=0.6*k;g.fillStyle='#0d1a4a';g.fillRect(0,0,VW,VH);g.globalAlpha=1;
 const lx=Math.max(10,(VW-290)>>1),rx=VW-lx,y0=Math.round(VH*0.36),ty=Math.round(VH*0.16);
 textO(CH[G.p.ch].name+tr('passed'),VW/2,ty,'#ffd21f','#102a6b',2,'center');
 textO(tr('zoneAct')+(G.act+1),VW/2,ty+24,'#ffffff','#102a6b',1,'center');
 const rows=[[tr('score'),G.score],[tr('tb'),b.tb],[tr('rb'),b.rb]];
 rows.forEach((r,i)=>{text(r[0],lx,y0+i*30,'#ffd21f',2);text(r[1],rx,y0+i*30,'#ffffff',2,'right')});
 if(b.done&&(F>>4&1))text(tr('pressJ'),VW/2,y0+110,'#ffffff',1,'center');
}
function drawEnding(){
 g.fillStyle='#0d1a4a';g.fillRect(0,0,VW,VH);
 for(let i=0;i<9;i++){g.fillStyle=i%2?'#122266':'#0f1d58';g.fillRect(0,Math.round(i*VH/9),VW,Math.ceil(VH/9))}
 drawPT(0);drawPT(1);
 textO(tr('thanks'),VW/2,Math.round(VH*0.2),'#ffd21f','#102a6b',2,'center');
 text(tr('final'),VW/2,Math.round(VH*0.42),'#ffffff',2,'center');
 text(G.score,VW/2,Math.round(VH*0.42)+24,'#ffd21f',3,'center');
 text(tr('best')+S.best,VW/2,Math.round(VH*0.42)+62,'#ffffff',2,'center');
 gemRow(Math.round(VW/2-48),Math.round(VH*0.42)+92);
 if(stT>>4&1)text(tr('pressJ'),VW/2,VH-26,'#ffffff',1,'center');
}
function drawOver(){
 g.fillStyle='#000000';g.fillRect(0,0,VW,VH);
 const k=bounceOut(stT/30);
 textO(tr('over'),VW/2,Math.round(VH*0.4-(1-k)*120),'#ffffff','#a02c18',Math.min(4,Math.floor((VW-20)/54)),'center');
}
function drawBoot(){
 g.fillStyle='#000000';g.fillRect(0,0,VW,VH);
 text('탑승 마감 5분 전',VW/2,VH/2-14,'#ffffff',2,'center');
 if(F>>5&1)text(tr('bootTap'),VW/2,VH/2+14,'#ffd21f',1,'center');
}
function drawIris(){
 if(fadeA<=0)return;
 const e=fadeA*fadeA*(3-2*fadeA);
 let cx=VW>>1,cy=VH>>1;
 if(state==='play'&&G.p){cx=clamp(Math.round(G.p.x-cam.x),0,VW);cy=clamp(Math.round(G.p.y-cam.y),0,VH)}
 const R=(1-e)*Math.hypot(max(cx,VW-cx),max(cy,VH-cy));
 g.fillStyle='#000000';
 if(R<=1){g.fillRect(0,0,VW,VH);return}
 for(let y=0;y<VH;y+=2){
  const dy=y+1-cy;
  if(abs(dy)>=R){g.fillRect(0,y,VW,2);continue}
  const hw=floor(Math.sqrt(R*R-dy*dy));
  if(cx-hw>0)g.fillRect(0,y,cx-hw,2);
  if(cx+hw<VW)g.fillRect(cx+hw,y,VW-cx-hw,2);
 }
}
function flushText(){
 if(!ovOn)return;
 const w=tv.width,kk=w/VW;
 tc.clearRect(0,0,w,tv.height);
 tv.style.opacity=fadeA>0?String(Math.max(0,1-fadeA*1.4)):'1';
 tc.textBaseline='middle';tc.lineJoin='round';tc.miterLimit=2;
 let lastPx=0;
 for(let i=0;i<TQ.length;i++){
  const q=TQ[i],s=q[0],sc=q[5]||1,m=koScale(sc),px=Math.round(10.5*m*kk);
  if(px!==lastPx){tc.font='700 '+px+'px '+OVF;lastPx=px}
  const W=tw(s,sc)*kk,nat=tc.measureText(s).width,al=q[6];
  let x=q[1]*kk,y=(q[2]+(7*sc-11*m)/2+5.5*m)*kk;
  let sx=1,off=0;
  if(nat>W&&W>0)sx=W/nat;
  const dw=nat*sx;
  if(al==='center'){x-=W/2;off=(W-dw)/2}else if(al==='right'){x-=W;off=W-dw}
  x=Math.round(x+off);y=Math.round(y);
  tc.save();tc.translate(x,y);if(sx!==1)tc.scale(sx,1);
  tc.textAlign='left';
  if(q[4]){tc.lineWidth=2*kk;tc.strokeStyle=q[4];tc.strokeText(s,0,0)}
  else if(q[7]!==false){tc.lineWidth=2*kk;tc.strokeStyle='#0b1440';tc.strokeText(s,0,kk);tc.strokeText(s,0,0)}
  tc.fillStyle=q[3]||'#ffffff';tc.fillText(s,0,0);
  tc.restore();
 }
}
function draw(){
 TQ.length=0;
 menuRects.length=0;
 g.globalAlpha=1;
 if(state==='boot')drawBoot();
 else if(state==='title')drawTitle();
 else if(state==='select')drawSelectScreen();
 else if(state==='options'){
  if(retState==='select')drawSelectScreen();else drawTitle();
  menuRects.length=0;TQ.length=0;
  drawPanel(tr('settings'),panelItems('options'),msel);
 }
 else if(state==='special')ssDraw();
 else if(state==='card')drawCard();
 else if(state==='results')drawResults();
 else if(state==='ending')drawEnding();
 else if(state==='over')drawOver();
 else{
  drawWorld();drawFern();drawHUD();
  if(G.bonus&&G.bonus.live)drawTally();
  if(state==='pause'){menuRects.length=0;TQ.length=0;drawPanel(tr('paused'),panelItems('pause'),msel)}
 }
 drawIris();
 flushText();
}
function fadeTo(cb){if(fadeDir!==0)return;fadeDir=1;fadeCb=cb}
