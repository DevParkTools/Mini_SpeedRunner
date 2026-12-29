'use strict';
let ac=null,mg=null;
function initAudio(){
 if(ac){if(ac.state==='suspended')ac.resume();return}
 try{const C=window.AudioContext||window.webkitAudioContext;ac=new C();mg=ac.createGain();mg.gain.value=0.22;mg.connect(ac.destination)}catch(e){ac=null}
}
function tn(f0,f1,d,type,v,t0,isMusic){
 if(!ac)return;
 if(isMusic?!S.music:!S.sfx)return;
 const t=t0||ac.currentTime,o=ac.createOscillator(),gn=ac.createGain();
 o.type=type;
 o.frequency.setValueAtTime(f0,t);
 if(f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(f1,20),t+d);
 gn.gain.setValueAtTime(v,t);
 gn.gain.exponentialRampToValueAtTime(0.001,t+d);
 o.connect(gn);gn.connect(mg);o.start(t);o.stop(t+d+0.03);
}
const SFX={
 jump:()=>tn(260,640,.14,'square',.2),
 ring:()=>{tn(1319,1319,.06,'square',.16);tn(1760,1760,.14,'square',.16,ac.currentTime+.06)},
 charge:()=>tn(180,420,.12,'sawtooth',.2),
 release:()=>tn(90,700,.25,'sawtooth',.25),
 roll:()=>tn(300,150,.15,'square',.15),
 hurt:()=>tn(500,100,.35,'sawtooth',.25),
 pop:()=>{tn(700,120,.18,'square',.22);tn(200,60,.2,'sawtooth',.2)},
 spring:()=>tn(200,900,.2,'square',.22),
 boost:()=>tn(150,1000,.3,'sawtooth',.2),
 post:()=>{tn(880,880,.1,'square',.16);tn(1175,1175,.2,'square',.16,ac.currentTime+.1)},
 burst:()=>tn(900,300,.12,'triangle',.25),
 flap:()=>tn(220,160,.07,'triangle',.18),
 sel:()=>tn(800,800,.05,'square',.14),
 ok:()=>{tn(600,600,.06,'square',.16);tn(1000,1000,.1,'square',.16,ac.currentTime+.06)},
 tick:()=>tn(1500,1500,.03,'square',.1),
 land:()=>tn(120,60,.08,'triangle',.18),
 up:()=>{[0,1,2,3].forEach(i=>tn(660*(1+i*.25),660*(1+i*.25),.1,'square',.16,ac.currentTime+i*.09))},
 super:()=>{[0,1,2,3,4,5].forEach(i=>tn(440*(1+i*.2),440*(1+i*.2)*1.5,.14,'square',.2,ac.currentTime+i*.05))},
 warn:()=>{tn(180,180,.2,'sawtooth',.2);tn(180,180,.2,'sawtooth',.2,ac.currentTime+.3)},
 goal:()=>{[523,659,784,1047].forEach((f,i)=>tn(f,f,.2,'square',.16,ac.currentTime+i*.12))}
};
function sfx(n){if(!ac||!S.sfx)return;const f=SFX[n];if(f)f()}
const mf=n=>440*Math.pow(2,(n-69)/12);
const MEL={
 title:{bpm:84,bd:4,mel:[69,0,0,72,76,0,0,72,74,0,0,71,67,0,0,0,69,0,0,72,76,0,79,76,74,0,71,0,69,0,0,0],bass:[45,45,41,43,45,45,41,43]},
 boss:{bpm:176,bd:4,mel:[69,0,72,0,76,75,76,0,69,0,72,0,77,76,0,0,67,0,71,0,74,73,74,0,67,0,71,0,76,74,0,0],bass:[45,45,43,43,41,41,43,43]},
 special:{bpm:132,bd:4,mel:[76,0,79,0,83,0,79,0,76,0,74,0,72,0,0,0,74,0,77,0,81,0,77,0,74,0,72,0,71,0,0,0],bass:[40,40,43,43,45,45,43,38]},
 stage:{bpm:150,bd:4,mel:[72,0,76,0,79,76,0,74,72,0,76,0,81,79,0,0,77,0,81,0,84,81,0,79,77,76,74,0,72,0,0,0],bass:[48,48,53,53,55,55,48,43]}
};
let mus=null,musStep=0,musNext=0;
function playMusic(name){curMusic=name;mus=name?MEL[name]:null;musStep=0;musNext=ac?ac.currentTime+.05:0}
function musicTick(){
 if(!ac||!mus||!S.music)return;
 if(musNext<ac.currentTime-.5)musNext=ac.currentTime+.05;
 const sd=60/mus.bpm/2;
 while(musNext<ac.currentTime+.25){
  const i=musStep%mus.mel.length,n=mus.mel[i];
  if(n)tn(mf(n),mf(n),sd*.9,'square',.07,musNext,true);
  const b=mus.bass[floor(i/mus.bd)%mus.bass.length];
  if(i%2===0&&b)tn(mf(b),mf(b),sd*1.8,'triangle',.14,musNext,true);
  musNext+=sd;musStep++;
 }
}
