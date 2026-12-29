DPSettings.setup({
theme:{bg:'#10163a',text:'#ffffff',accent:'#ffd21f',accentText:'#10163a',line:'#060a20',off:'#3b4a9a'},
onChange:save,
rows:[
DPFx.row,
{tab:'sound',type:'toggle',label:'배경음',get:()=>S.music,set:v=>{S.music=v}},
{tab:'sound',type:'toggle',label:'효과음',get:()=>S.sfx,set:v=>{S.sfx=v;sfx('sel')}},
{tab:'screen',type:'choice',label:'언어',options:[['ko','한국어'],['en','English']],get:()=>S.lang,set:v=>{S.lang=v}},
{tab:'control',type:'choice',label:'조이스틱과 버튼',options:[['auto','자동'],['on','항상 표시'],['off','숨김']],get:()=>S.touch,set:v=>{S.touch=v;updateTouchUI()}},
{tab:'control',type:'range',label:'버튼 크기',min:.8,max:1.4,step:.05,get:()=>S.ps,set:v=>{S.ps=v;layout()}},
{tab:'control',type:'range',label:'버튼 진하기',min:.3,max:1,step:.05,get:()=>S.po,set:v=>{S.po=v;layout()}},
{tab:'control',type:'toggle',label:'왼손 모드',get:()=>S.lefty,set:v=>{S.lefty=v;layout()}},
{tab:'game',type:'button',label:'이어서 달리기',text:'계속',close:true,when:()=>state==='pause',run:()=>{}},
{tab:'game',type:'button',label:'구간 다시 시작',text:'다시',close:true,when:()=>state==='pause',run:()=>fadeTo(()=>{beginAct();state='card';stT=0;playMusic(null)})},
{tab:'game',type:'button',label:'타이틀로 나가기',text:'나가기',danger:true,close:true,when:()=>state==='pause',run:()=>fadeTo(()=>{state='title';tphase=1;msel=0;stT=0;menuT0=0;playMusic('title')})}
],
onClose(){clearPressed();if(state==='pause')state='play'}
});
