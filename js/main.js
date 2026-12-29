'use strict';
let last=performance.now(),acc=0;
function frame(t){
 if(!innerWidth||!innerHeight){requestAnimationFrame(frame);return}
 let dt=t-last;last=t;
 if(dt>100)dt=100;
 acc+=dt;
 while(acc>=1000/60){update();clearPressed();acc-=1000/60}
 draw();
 requestAnimationFrame(frame);
}
loadArt();
layout();
updateTouchUI();
playMusic('title');
if(window.HR3_TEST){window.HR3_TEST.api={G,L,S,update,draw,held,pressed,clearPressed,beginAct,build,solid,setState:s=>{state=s},getState:()=>state,cam,tap,setSize:(w,h)=>{VW=w;VH=h;setCanvas();if(ovOn){tv.width=w*3;tv.height=h*3}},menuRects,PT,setPhase:n=>{tphase=n},setStT:n=>{stT=n},setSel:n=>{S.char=n},goSuper,L,SS,ssBuild,enterSpecial}}
else requestAnimationFrame(frame);
