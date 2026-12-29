'use strict';
const FSRC=`A 01110 10001 10001 11111 10001 10001 10001
B 11110 10001 10001 11110 10001 10001 11110
C 01110 10001 10000 10000 10000 10001 01110
D 11110 10001 10001 10001 10001 10001 11110
E 11111 10000 10000 11110 10000 10000 11111
F 11111 10000 10000 11110 10000 10000 10000
G 01110 10001 10000 10111 10001 10001 01111
H 10001 10001 10001 11111 10001 10001 10001
I 01110 00100 00100 00100 00100 00100 01110
J 00111 00010 00010 00010 00010 10010 01100
K 10001 10010 10100 11000 10100 10010 10001
L 10000 10000 10000 10000 10000 10000 11111
M 10001 11011 10101 10101 10001 10001 10001
N 10001 11001 10101 10011 10001 10001 10001
O 01110 10001 10001 10001 10001 10001 01110
P 11110 10001 10001 11110 10000 10000 10000
Q 01110 10001 10001 10001 10101 10010 01101
R 11110 10001 10001 11110 10100 10010 10001
S 01111 10000 10000 01110 00001 00001 11110
T 11111 00100 00100 00100 00100 00100 00100
U 10001 10001 10001 10001 10001 10001 01110
V 10001 10001 10001 10001 10001 01010 00100
W 10001 10001 10001 10101 10101 11011 10001
X 10001 10001 01010 00100 01010 10001 10001
Y 10001 10001 01010 00100 00100 00100 00100
Z 11111 00001 00010 00100 01000 10000 11111
0 01110 10001 10011 10101 11001 10001 01110
1 00100 01100 00100 00100 00100 00100 01110
2 01110 10001 00001 00010 00100 01000 11111
3 11110 00001 00001 01110 00001 00001 11110
4 00010 00110 01010 10010 11111 00010 00010
5 11111 10000 11110 00001 00001 10001 01110
6 00110 01000 10000 11110 10001 10001 01110
7 11111 00001 00010 00100 01000 01000 01000
8 01110 10001 10001 01110 10001 10001 01110
9 01110 10001 10001 01111 00001 00010 01100
. 00000 00000 00000 00000 00000 01100 01100
, 00000 00000 00000 00000 01100 00100 01000
: 00000 01100 01100 00000 01100 01100 00000
! 00100 00100 00100 00100 00100 00000 00100
? 01110 10001 00001 00110 00100 00000 00100
- 00000 00000 00000 11111 00000 00000 00000
+ 00000 00100 00100 11111 00100 00100 00000
> 10000 01000 00100 00010 00100 01000 10000
< 00001 00010 00100 01000 00100 00010 00001
/ 00001 00001 00010 00100 01000 10000 10000
& 01100 10010 10100 01000 10101 10010 01101
' 00100 00100 01000 00000 00000 00000 00000
" 01010 01010 01010 00000 00000 00000 00000
( 00010 00100 01000 01000 01000 00100 00010
) 01000 00100 00010 00010 00010 00100 01000
= 00000 00000 11111 00000 11111 00000 00000
% 11001 11010 00010 00100 01000 01011 10011
* 00000 10101 01110 11111 01110 10101 00000
^ 00100 01010 10001 00000 00000 00000 00000`;
const GIDX={},GROWS=[];
FSRC.split('\n').forEach((ln,i)=>{const p=ln.split(' ');GIDX[p[0]]=i;GROWS.push(p.slice(1))});
const atlasCache={};
function atlas(col){
 let c=atlasCache[col];if(c)return c;
 c=document.createElement('canvas');c.width=GROWS.length*6;c.height=7;
 const x=c.getContext('2d');x.fillStyle=col;
 for(let i=0;i<GROWS.length;i++)for(let r=0;r<7;r++)for(let b=0;b<5;b++)if(GROWS[i][r][b]==='1')x.fillRect(i*6+b,r,1,1);
 atlasCache[col]=c;return c;
}
function drawStr(s,x,y,col,sc,ctx){
 const at=atlas(col),t=ctx||g;
 for(let i=0;i<s.length;i++){const gi=GIDX[s[i]];if(gi===undefined)continue;t.drawImage(at,gi*6,0,5,7,x+i*6*sc,y,5*sc,7*sc)}
}
const KOF='11px Galmuri11,"Malgun Gothic","Apple SD Gothic Neo","Noto Sans KR",sans-serif';
let fontGen=0;
const hasKo=s=>/[^\x00-\x7f]/.test(s);
const smooth=(s,sc)=>hasKo(s)||(sc||1)<2;
const koCache={};
function koSpr(s,col){
 const key=fontGen+'|'+col+'|'+s;let c=koCache[key];if(c)return c;
 const m=mkc(4,4).getContext('2d');m.font=KOF;
 const w=Math.ceil(m.measureText(s).width)+2;
 c=mkc(w,14);const x=c.getContext('2d');x.font=KOF;x.textBaseline='top';x.fillStyle=col;x.fillText(s,1,1);
 const id=x.getImageData(0,0,w,14),a=id.data;
 for(let i=3;i<a.length;i+=4)a[i]=a[i]>110?255:0;
 x.putImageData(id,0,0);
 koCache[key]=c;return c;
}
try{if(document.fonts&&document.fonts.load)document.fonts.load('11px Galmuri11','\ud55c\uae00').then(()=>{fontGen++})}catch(e){}
const koScale=sc=>sc>=3?2:1;
function tw(s,sc){
 s=String(s);
 if(smooth(s,sc))return (koSpr(s,'#ffffff').width-2)*koScale(sc);
 return s.length*6*sc-sc;
}
function koDraw(s,x,y,col,ol,sc,al,sh){
 if(ovOn){TQ.push([s,x,y,col,ol,sc,al,sh]);return}
 const k=koScale(sc),sp=koSpr(s,col),w=(sp.width-2)*k;
 if(al==='center')x-=w>>1;else if(al==='right')x-=w;
 x=Math.round(x)-k;y=Math.round(y+(7*sc-11*k)/2)-k;
 if(ol){
  const o=koSpr(s,ol);
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(dx||dy)g.drawImage(o,x+dx*k,y+dy*k,o.width*k,o.height*k);
  g.drawImage(o,x,y+k,o.width*k,o.height*k);
 }else if(sh!==false){const o=koSpr(s,'#0b1440');for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(dx||dy)g.drawImage(o,x+dx*k,y+dy*k,o.width*k,o.height*k);g.drawImage(o,x,y+k*2,o.width*k,o.height*k)}
 g.drawImage(sp,x,y,sp.width*k,sp.height*k);
}
function text(s,x,y,col,sc,al,sh){
 sc=sc||1;s=String(s);
 if(smooth(s,sc)){koDraw(s,x,y,col||'#ffffff',null,sc,al,sh);return}
 s=s.toUpperCase();
 const w=tw(s,sc);
 if(al==='center')x-=w>>1;else if(al==='right')x-=w;
 x=Math.round(x);y=Math.round(y);
 if(sh!==false){for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(dx||dy)drawStr(s,x+dx,y+dy,'#0b1440',sc);drawStr(s,x+1,y+2,'#0b1440',sc)}
 drawStr(s,x,y,col||'#ffffff',sc);
}
function textO(s,x,y,col,ol,sc,al){
 sc=sc||1;s=String(s);
 if(smooth(s,sc)){koDraw(s,x,y,col,ol,sc,al);return}
 s=s.toUpperCase();
 const w=tw(s,sc);
 if(al==='center')x-=w>>1;else if(al==='right')x-=w;
 x=Math.round(x);y=Math.round(y);
 for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(dx||dy)drawStr(s,x+dx,y+dy,ol,sc);
 drawStr(s,x,y+1,ol,sc);
 drawStr(s,x,y,col,sc);
}
const T={
 pressStart:['PRESS START','시작 버튼을 누르세요'],
 tapStart:['TAP TO START','화면을 터치하세요'],
 enterTap:['PRESS ENTER OR TAP','엔터 키 또는 터치'],
 fan:['ORIGINAL FAN PROJECT','오리지널 팬 프로젝트'],
 startGame:['RUN!','뛰어!'],
 options:['OPTIONS','설정'],
 selChar:['WHO IS LATE?','누가 늦었나요'],
 back:['BACK','뒤로'],
 start:['RUN!','출발'],
 hintW:['TAP A CARD  THEN  START','늦은 사람을 고르고 출발을 누르세요'],
 hintN:['TAP A ROW THEN START','늦은 사람을 고르고 출발을 누르세요'],
 settings:['SETTINGS','설정'],
 paused:['PAUSED','일시정지'],
 resume:['RESUME','계속하기'],
 music:['MUSIC','배경음'],
 sound:['SOUND','효과음'],
 touch:['TOUCH PAD','터치 패드'],
 fs:['FULLSCREEN','전체화면'],
 restart:['RESTART ACT','이 구간 다시 뛰기'],
 quit:['QUIT TO TITLE','타이틀로 나가기'],
 lang:['LANGUAGE','언어'],
 on:['ON','켬'],off:['OFF','끔'],auto:['AUTO','자동'],
 langv:['ENGLISH','한국어'],
 score:['SCORE','점수'],time:['TIME','시간'],rings:['RINGS','마일'],
 super:['1ST','일등석'],
 hint50:['50 MILES! JUMP AGAIN IN AIR = FIRST CLASS','50마일! 공중 점프 한 번 더 = 일등석 승급'],
 zone:['TERMINAL','국제선 청사'],zoneW:['AIRPORT','공항'],act:['GATE','게이트'],
 passed:[' HAS PASSED',' 통과!'],
 rot:['ROTATE','화면 회전'],
 zoneAct:['TERMINAL GATE ','국제선 청사 게이트 '],
 tb:['TIME BONUS','시간 보너스'],rb:['RING BONUS','마일리지 보너스'],
 pressJ:['PRESS JUMP OR TAP','점프 키 또는 터치'],
 thanks:['BOARDED! FLIGHT IS TOMORROW','탑승 완료! 내일 비행기였습니다'],
 final:['FINAL SCORE','최종 점수'],best:['BEST ','최고 점수 '],
 over:['GATE CLOSED','탑승 마감'],
 bootTap:['TAP OR PRESS ANY KEY','아무 키나 누르거나 터치하세요'],
 warn:['WARNING','경고!'],
 boss0:['SCAN DRONE','보안 검색 드론'],boss1:['LUGGAGE CART','수하물 카트'],boss2:['32KG SUITCASE','32kg 초과 캐리어'],
 rtDig:['BACKPACK ^','배낭족 ^'],rtZip:['OTHERS >','나머지 >'],
 dig1:['PACK','배낭족'],dig2:['ONLY','전용'],
 superMsg:['FIRST CLASS!','일등석 승급!'],
 hyperMsg:['PRIVATE JET!','전용기 승급!'],hyper:['JET','전용기'],
 gem:['PASSPORT!','여권 획득!'],ssFail:['MISS','실패'],blue:['BOARDING ','탑승 표시 '],gems:['PASSPORTS ','여권 '],
 ssHint:['LEFT/RIGHT: TURN  AVOID RED','좌우: 방향 전환  빨간 표시 피하기'],
 keyHint:['LEFT/RIGHT: CHOOSE   ENTER: START   ESC: BACK','좌우: 선택   Enter: 시작   Esc: 뒤로']
};
const tr=k=>{const v=T[k];return S.lang==='ko'?v[1]:v[0]};
const logoCache={};
function logo(str,sc,bands,ol){
 const key=str+sc+bands.join('')+ol;
 if(logoCache[key])return logoCache[key];
 const pad=sc*2,w=tw(str,sc)+pad*2,h=7*sc+pad*2+sc*2;
 const mk=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
 const m=mk(),mx=m.getContext('2d');
 mx.imageSmoothingEnabled=false;
 drawStr(str,pad,pad,'#ffffff',sc,mx);
 const tint=col=>{const c=mk(),x=c.getContext('2d');x.drawImage(m,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,w,h);return c};
 const o=tint(ol),out=mk(),ox=out.getContext('2d');
 const ot=Math.max(1,sc>>1);for(let dy=-ot;dy<=ot*2;dy++)for(let dx=-ot;dx<=ot;dx++)ox.drawImage(o,dx,dy);
 const f=mk(),fx=f.getContext('2d');
 fx.drawImage(m,0,0);fx.globalCompositeOperation='source-atop';
 const bh=(7*sc)/bands.length;
 for(let i=0;i<bands.length;i++){fx.fillStyle=bands[i];fx.fillRect(0,Math.round(pad+i*bh),w,Math.ceil(bh))}
 ox.drawImage(f,0,0);
 logoCache[key]=out;return out;
}
