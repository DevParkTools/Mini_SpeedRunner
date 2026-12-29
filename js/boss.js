'use strict';
const HB=[[30,20],[34,24],[32,38]];
function resetBoss(b){
 if(b.cleared){b.active=1;b.dead=1;b.hide=1;b.defT=999;b.st='dead';if(b.lock)b.lock.gone=true;if(b.exit)b.exit.gone=true;return}
 b.active=0;b.dead=0;b.defT=0;b.inv=0;b.t=0;b.st='wait';b.dir=-1;b.n=0;b.hide=0;
 b.maxhp=[8,6,8][b.type];b.hp=b.maxhp;
 b.x=b.cx;b.vx=0;b.vy=0;
 b.y=b.type===0?b.fl-320:b.fl-HB[b.type][1]-300;
 if(b.lock)b.lock.gone=true;
}
function bossVul(b){
 if(b.type===0)return b.st!=='enter';
 if(b.type===1)return b.st==='stun';
 return b.st==='rest';
}
function bounceAway(p,bx){
 if(p.act==='glide'||p.act==='climb'){p.act='';p.used=true;setRad(p,7,14)}
 if(p.onGround)leaveGround(p);
 p.xsp=(p.x<bx?-1:1)*3.5;p.ysp=-3.5;p.jumped=true;
}
function defeatBoss(b){
 b.dead=1;b.defT=0;b.st='dead';G.score+=10000;
 L.shots.length=0;playMusic(null);
 addPop(b.x,b.y-30,'10000');
}
function shot(b,o){L.shots.push(Object.assign({fl:b.fl,x0:b.x0,x1:b.x1},o))}
function bossAI(b,p){
 b.t++;if(b.inv>0)b.inv--;
 const fl=b.fl,gyb=fl-HB[b.type][1];
 if(b.type===0){
  if(b.st==='enter'){b.y+=(fl-120-b.y)*0.05;if(b.t>80){b.st='patrol';b.t=0}}
  else if(b.st==='patrol'){
   const r=b.hp<=4?250:200,sp=b.hp<=4?0.034:0.026;
   const tx=b.cx+sin(b.t*sp)*r;
   b.x+=(tx-b.x)*0.1;b.y+=((fl-120+sin(b.t*0.07)*14)-b.y)*0.1;b.dir=cos(b.t*sp)>0?1:-1;
   if(b.t%(b.hp<=4?50:75)===0){shot(b,{k:'bomb',x:b.x,y:b.y+20,vx:b.dir*1.2,vy:0});sfx('burst')}
   if(b.t>330){b.st='tele';b.t=0}
  }else if(b.st==='tele'){
   b.x+=(p.x-b.x)*0.06;b.y+=sin(b.t*1.2)*1.5;
   if(b.t>40){b.st='dive';b.t=0}
  }else if(b.st==='dive'){
   b.y+=(gyb-6-b.y)*0.12;b.x+=clamp(p.x-b.x,-2.4,2.4);
   if(b.t>110){b.st='rise';b.t=0}
  }else if(b.st==='rise'){
   b.y-=3;if(b.y<=fl-120){b.st='patrol';b.t=0}
  }
  b.x=clamp(b.x,b.x0+50,b.x1-50);
 }else if(b.type===1){
  if(b.st==='enter'){b.vy+=0.4;b.y+=b.vy;if(b.y>=gyb){b.y=gyb;b.vy=0;b.st='idle';b.t=0;shake=12;sfx('land');fxDust(b.x,fl,8,0)}}
  else if(b.st==='idle'){
   b.dir=p.x<b.x?-1:1;
   if(b.t>(b.hp<=3?30:50)){b.st='charge';b.t=0;b.vx=b.dir*(b.hp<=3?8:6.5);sfx('boost')}
  }else if(b.st==='charge'){
   b.x+=b.vx;if(b.t%4===0)fxDust(b.x-b.dir*20,fl,1,b.dir);
   if(b.x<=b.x0+44||b.x>=b.x1-44){
    b.x=clamp(b.x,b.x0+44,b.x1-44);b.vx=0;b.st='stun';b.t=0;shake=14;sfx('pop');hitstop=4;
    for(let q=0;q<8;q++)pt(b.x+b.dir*30,b.y-10,-b.dir*(1+rnd()*2),-rnd()*3,26,'deb','#cfd8e8',3,0.12);
   }
  }else if(b.st==='stun'){
   if(b.t%12===0)fxSpark(b.x+(rnd()-.5)*30,b.y-34,1,'#ffd21f',0.5);
   if(b.t>130){b.st='rain';b.t=0;b.n=0}
  }else if(b.st==='rain'){
   if(b.t%26===1&&b.n<(b.hp<=3?8:6)){b.n++;shot(b,{k:'spike',x:clamp(p.x+(rnd()-.5)*90,b.x0+30,b.x1-30),y:b.ceilY+12,vx:0,vy:0,w:24})}
   if(b.t>26*7+40){b.st='idle';b.t=0}
  }
 }else{
  if(b.st==='enter'){b.vy+=0.4;b.y+=b.vy;if(b.y>=gyb){b.y=gyb;b.vy=0;b.st='idle';b.t=0;shake=12;sfx('land');fxDust(b.x,fl,8,0)}}
  else if(b.st==='idle'){
   b.dir=p.x<b.x?-1:1;
   if(b.t>(b.hp<=4?30:55)){b.st='air';b.t=0;b.vy=-10.8;b.vx=clamp((p.x-b.x)/48,-5,5)}
  }else if(b.st==='air'){
   b.x+=b.vx;b.vy+=0.45;b.y+=b.vy;b.x=clamp(b.x,b.x0+44,b.x1-44);
   if(b.vy>0&&b.y>=gyb){
    b.y=gyb;b.vy=0;b.vx=0;b.st='land';b.t=0;shake=12;sfx('pop');fxDust(b.x,fl,8,0);
    const sp=b.hp<=4?4.4:3.4;
    shot(b,{k:'wave',x:b.x-26,y:fl,vx:-sp,vy:0});shot(b,{k:'wave',x:b.x+26,y:fl,vx:sp,vy:0});
   }
  }else if(b.st==='land'){
   if(b.t>14){if(b.hp<=4&&b.n===0){b.n=1;b.st='idle';b.t=25}else{b.n=0;b.st='rest';b.t=0}}
  }else if(b.st==='rest'){
   if(b.t%14===0)fxSpark(b.x,b.y-30,1,'#ffd21f',0.6);
   if(b.t>110){b.st='idle';b.t=0}
  }
 }
}
function updateShots(p){
 for(let i=L.shots.length-1;i>=0;i--){
  const q=L.shots[i];
  let rem=false;
  if(q.k==='bomb'){
   q.vy+=0.2;q.x+=q.vx;q.y+=q.vy;
   const direct=!p.dead&&hit(p.x,p.y,p.wr,p.hr,q.x,q.y,8,8);
   if(q.y>=q.fl-8||direct){
    fxExplode(q.x,min(q.y,q.fl-8));sfx('pop');shake=max(shake,4);
    if(!p.dead&&p.shield!==2&&(direct||(abs(p.x-q.x)<26&&p.y+p.hr>q.fl-40)))hurtPlayer(p,q.x);
    rem=true;
   }
  }else if(q.k==='spike'){
   if(q.w>0)q.w--;
   else{
    q.vy=min(q.vy+0.5,9);q.y+=q.vy;
    if(!p.dead&&p.shield!==4&&hit(p.x,p.y,p.wr,p.hr,q.x,q.y,8,12))hurtPlayer(p,q.x);
    if(q.y>=q.fl-10){fxDust(q.x,q.fl,4,0);rem=true}
   }
  }else{
   q.x+=q.vx;
   if(q.x<q.x0+10||q.x>q.x1-10)rem=true;
   if(!p.dead&&p.shield!==2&&hit(p.x,p.y+p.hr-6,p.wr,6,q.x,q.fl-8,8,8))hurtPlayer(p,q.x);
   if(F%4===0)fxDust(q.x,q.fl,1,sign(q.vx),'#e6c9a0');
  }
  if(rem)L.shots.splice(i,1);
 }
}
function updateBosses(p){
 for(const b of L.bosses){
  if(b.dead){
   b.defT++;
   if(b.defT<110){if(b.defT%5===0){fxExplode(b.x+(rnd()-.5)*60,b.y+(rnd()-.5)*50);sfx('pop');shake=6}}
   else if(b.defT===110){b.hide=1;shake=16;sfx('pop');fxExplode(b.x,b.y);fxShock(b.x,b.y,50,'#ffffff');for(let q=0;q<6;q++)fxAnimal(b.x+(rnd()-.5)*50,b.y)}
   else if(b.defT===170&&!G.fin){G.fin=1;G.finT=0;sfx('goal');b.cleared=1;G.cont=(L.merged&&G.act===0&&L.bosses.indexOf(b)===0)?1:0;if(b.exit)b.exit.gone=true}
   continue;
  }
  if(!b.active){
   if(!p.dead&&p.x>b.x0+90&&p.x<b.x1&&abs(p.y-(b.fl-19))<150){
    b.active=1;b.st='enter';b.t=0;b.lock.gone=false;playMusic('boss');G.warnT=130;sfx('warn');shake=12;
   }
   continue;
  }
  bossAI(b,p);
 }
 updateShots(p);
}
function bombSpr(f){
 return sprite('bomb'+f,20,20,['#222222','#ff7a2e','#ffd21f','#555555','#ffffff'],'#000000',()=>{
  ell(0,2,7,7,'#222222');ell(-2,0,2.4,2.4,'#555555');line(2,-4,5,-8,'#ff7a2e',2);
  ell(5,-9,f?3:2,f?3:2,'#ffd21f');
 });
}
function ballSpr(){
 return sprite('ball',28,28,['#4a4f5c','#c8ccd6','#8a8f9c'],'#101218',()=>{
  for(let k=0;k<8;k++){dc.save();dc.rotate(k*PI/4);poly([-3,-8,0,-13,3,-8],'#c8ccd6');dc.restore()}
  ell(0,0,8,8,'#4a4f5c');ell(-1,-1,6,6,'#8a8f9c');
 });
}
function waveSpr(f){
 return sprite('wave'+f,26,22,['#ffb02e','#e8481f','#ffd21f'],'#4a1a08',()=>{
  poly([-10,8,-4,-6-f*2,2,8],'#ffb02e');poly([-1,8,5,-10+f*2,10,8],'#e8481f');
  poly([-6,8,-3,-1,0,8],'#ffd21f');
 });
}
const P0=['#d93a3a','#ff7a6a','#8f1c24','#3a4a6a','#9fd6ff','#e8f6ff','#ffd21f','#222222'];
const P1=['#3a6ad9','#7aa6ff','#1c3a8f','#cfd8e8','#8a96aa','#ff3a3a','#222222','#ffd21f'];
const P2=['#8a8f9c','#c8ccd6','#4a4f5c','#ff9a1f','#ffd21f','#222222','#e8481f'];
function bossSpr(type,f){
 if(type===0)return sprite('b0'+f,96,72,P0,'#2a0a0e',()=>{
  const j=f&1;
  ell(-40,6,5,3+j*2,'#ffd21f');ell(40,6,5,3+j*2,'#ffd21f');
  poly([-30,10,-42,16,-30,22],'#222222');poly([30,10,42,16,30,22],'#222222');
  poly([-22,-8,-26,-24,-14,-14],'#3a4a6a');poly([22,-8,26,-24,14,-14],'#3a4a6a');
  ell(0,9,34,15,'#8f1c24');ell(0,7,34,14,'#d93a3a');ell(-10,2,14,4,'#ff7a6a');
  dc.fillStyle='#9fd6ff';dc.beginPath();dc.ellipse(0,-4,19,17,0,PI,TAU);dc.fill();
  dc.fillStyle='#e8f6ff';dc.beginPath();dc.ellipse(-7,-12,6,3.5,-0.5,0,TAU);dc.fill();
  ell(0,-5,8,8,'#ffd21f');ell(-3,-7,2,2,'#222222');ell(3,-7,2,2,'#222222');
  line(-7,-12,-1,-9,'#222222',1.6);line(7,-12,1,-9,'#222222',1.6);
  dc.fillStyle='#3a4a6a';dc.fillRect(-5,19,10,9);poly([-6,27,0,35,6,27],'#222222');
 });
 if(type===1)return sprite('b1'+f,112,80,P1,'#0a1030',()=>{
  const st=f>=2,lg=f&1;
  for(let k=0;k<3;k++){const lx=-26+k*18;line(lx,16,lx-5+((k+lg)&1)*10,29,'#222222',3.2)}
  poly([-30,-14,-34,-32,-22,-20],'#cfd8e8');poly([-12,-22,-9,-40,-2,-22],'#cfd8e8');poly([6,-20,12,-36,16,-18],'#cfd8e8');
  ell(-8,5,36,26,'#1c3a8f');ell(-8,3,35,25,'#3a6ad9');ell(-18,-9,14,6,'#7aa6ff');line(-8,-22,-8,27,'#1c3a8f',2.4);
  ell(28,9,12,11,'#8a96aa');poly([34,3,52,-12,40,13],'#cfd8e8');
  ell(34,5,4,4,st?'#ffd21f':'#ff3a3a');ell(34,5,1.5,1.5,'#222222');line(24,14,36,15,'#222222',1.4);
 });
 return sprite('b2'+f,100,110,P2,'#14161c',()=>{
  const rest=f>=2;
  ell(-14,38,10,8,'#4a4f5c');ell(14,38,10,8,'#4a4f5c');
  ell(-35,8,9,18,'#4a4f5c');ell(35,8,9,18,'#4a4f5c');
  ell(-35,7,8,17,'#8a8f9c');ell(35,7,8,17,'#8a8f9c');
  ell(-37,25,9,8,'#c8ccd6');ell(37,25,9,8,'#c8ccd6');
  ell(0,8,29,31,'#4a4f5c');ell(0,6,28,30,'#8a8f9c');ell(-9,-6,10,12,'#c8ccd6');
  line(8,-12,14,0,'#4a4f5c',2);line(14,0,8,8,'#4a4f5c',2);line(-14,14,-6,24,'#4a4f5c',2);
  ell(0,10,9,9,rest?'#ffd21f':'#e8481f');ell(0,10,5,5,rest?'#ffffff':'#ff9a1f');
  ell(0,-29,14,12,'#4a4f5c');ell(0,-30,13,11,'#8a8f9c');ell(-4,-34,5,3,'#c8ccd6');
  ell(-5,-30,3,3,rest?'#4a4f5c':'#ff9a1f');ell(5,-30,3,3,rest?'#4a4f5c':'#ff9a1f');
  poly([-12,-38,-8,-48,-3,-39],'#4a4f5c');poly([12,-38,8,-48,3,-39],'#4a4f5c');
 });
}
function drawBosses(){
 for(const b of L.bosses){
  if(!b.active||b.hide)continue;
  if(b.inv>0&&!b.dead&&(F>>1&1))continue;
  const fr=(F>>3)&1,vs=b.st==='stun'||b.st==='rest'?2+fr:fr;
  put(bossSpr(b.type,vs),b.x,b.y+(b.dead?(rnd()-.5)*3:0),b.type===1&&b.dir<0);
 }
}
function drawShots(){
 for(const q of L.shots){
  if(q.k==='bomb')put(bombSpr((F>>2)&1),q.x,q.y);
  else if(q.k==='spike'){
   if(q.w>0&&(F>>1&1)){g.fillStyle='#ff5a5a';g.fillRect(Math.round(q.x)-6,q.fl-3,12,3)}
   put(ballSpr(),q.x,q.y);
  }else put(waveSpr((F>>2)&1),q.x,q.fl-9,q.vx<0);
 }
}
