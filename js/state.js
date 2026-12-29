'use strict';
let state='title',F=0,stT=0,fadeA=0,fadeDir=0,fadeCb=null,tphase=1,msel=0,retState='title',menuMode='options',selT=0,selBounce=0,hitstop=0,shake=0,hudPop=0,curMusic=null;
const menuRects=[];
let panelRect=null;
const S={music:true,sfx:true,touch:'auto',char:0,best:0,lang:''};
try{Object.assign(S,JSON.parse(localStorage.getItem('hr3save')||'{}'))}catch(e){}
if(!S.lang)S.lang='ko';
function save(){try{localStorage.setItem('hr3save',JSON.stringify(S))}catch(e){}}
