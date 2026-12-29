'use strict';
let VW=480,VH=270;
const BIG=99999,PI=Math.PI,TAU=PI*2;
const cos=Math.cos,sin=Math.sin,abs=Math.abs,floor=Math.floor,min=Math.min,max=Math.max,rnd=Math.random;
const sign=v=>v>0?1:v<0?-1:0;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const norm=a=>{a%=TAU;if(a>PI)a-=TAU;else if(a<=-PI)a+=TAU;return a};
const Q=TAU/256;
const quant=a=>Math.round(a/Q)*Q;
const cv=document.getElementById('c');
const g=cv.getContext('2d');
const tv=document.getElementById('t'),tc=tv&&tv.getContext?tv.getContext('2d'):null,ovOn=!!tc,TQ=[];
const OVF='"Pretendard","Noto Sans KR","Noto Sans CJK KR","Apple SD Gothic Neo","Malgun Gothic","Segoe UI",Roboto,Galmuri11,sans-serif';
let dc=g;
const QS=2;
const rawDraw=g.drawImage;
g.drawImage=function(im,a,b,c,d,e,f,h,i){
 const n=arguments.length,s=im.hd;
 if(n===3){if(s)rawDraw.call(g,s,a,b,im.width,im.height);else rawDraw.call(g,im,a,b)}
 else if(n===5)rawDraw.call(g,s||im,a,b,c,d);
 else if(s){const kx=s.width/im.width,ky=s.height/im.height;rawDraw.call(g,s,a*kx,b*ky,c*kx,d*ky,e,f,h,i)}
 else rawDraw.call(g,im,a,b,c,d,e,f,h,i);
};
function setCanvas(){cv.width=VW*QS;cv.height=VH*QS;g.setTransform(QS,0,0,QS,0,0);g.imageSmoothingEnabled=false}
setCanvas();
