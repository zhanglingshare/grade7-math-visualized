(function(){
'use strict';
const missions=window.FWMissions,M=window.FWLinear;
const T=window.FWTeach;
if(!missions||!M||!T||!window.FWLessonScene)return;
const pretty=s=>String(s).replace(/-/g,'−').replace(/\*/g,'×').replace(/\//g,'/').replace(/=/g,' = ');
const escape=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const num=n=>+n.toFixed(2);
const cyan='#78ebf9',gold='#ffcf80',white='#eaf8ff',dim='#a2bdce';
function label(x,y,s,c=white,size=15,anchor='middle'){
 return '<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" fill="'+c+'" font-size="'+size+'" font-weight="600">'+escape(s)+'</text>';
}
function line(x,y,u,v,c,w=2,dashed=false){
 return '<path d="M'+x+' '+y+'L'+u+' '+v+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" '+(dashed?'stroke-dasharray="4 6"':'')+'/>';
}
function dot(x,y,c){
 return '<circle cx="'+x+'" cy="'+y+'" r="12" fill="'+c+'" opacity=".14"/><circle cx="'+x+'" cy="'+y+'" r="5" fill="'+c+'" stroke="#fff" stroke-width="1.5"/>';
}
function jet(x,y,c,reverse=false){
 return '<g transform="translate('+x+' '+y+') scale('+(reverse?-1:1)+' 1)"><path d="M-7 -2L-37 0L-7 2" fill="'+c+'" opacity=".48"/><path d="M15 0L4 -3L-6 -13L-9 -13L-6 -3L-13 -5L-11 0L-13 5L-6 3L-9 13L-6 13L4 3Z" fill="'+c+'" stroke="#fff" stroke-width=".6"/><path d="M15 0H-11L-13 5L-6 3L-9 13L-6 13L4 3Z" fill="#142837" opacity=".4"/></g>';
}
function block(x,y,w,h,c){
 return '<g stroke="'+c+'" stroke-width="1"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" fill-opacity=".24"/><path d="M'+x+' '+y+'l6 -5h'+w+'l-6 5Z" fill="'+c+'" fill-opacity=".58"/><path d="M'+(x+w)+' '+y+'l6 -5v'+h+'l-6 5Z" fill="'+c+'" fill-opacity=".13"/></g>';
}
function scene(t,p,history,done){
 const custom=window.FWLessonScene(t,p,done);if(custom)return custom;
 const [kind,a,b,c,d]=t.scene||[],x=Number(M.equation(t.eq).x.n)/Number(M.equation(t.eq).x.d);
 const ends=(l,r)=>label(22,25,l,cyan,14,'start')+label(338,25,r,gold,14,'end');
 const track=(y)=>line(28,y,332,y,'#557489',1.5,true);
 let pic='',caption='';
 if(kind==='meet'||kind==='chase'){
   const meet=kind==='meet',distance=meet?c:a*x;
   const posA=28+304*p*a*x/distance,posB=28+304*(c+(meet?-1:1)*b*x*p)/distance;
   pic=ends('甲  '+a+' 千米/时','乙  '+b+' 千米/时')+track(77)+track(119)
    +line(28,77,posA,77,cyan,3)+line(28+304*c/distance,119,posB,119,gold,3)
    +line(posA,77,posA,119,cyan,1,true)+line(posB,77,posB,119,gold,1,true)
    +jet(posA,77,cyan)+jet(posB,119,gold,meet)+label(180,52,(meet?'起点相距 ':'乙领先 ')+c+' 千米',white,15);
   caption=p===1?(meet?'两段路正好接上':'甲追上乙，位置相同'):meet?'相向而行，间距在缩小':'同向前进，甲走得更快';
 }else if(kind==='climb'){
   const u=Math.max(0,(p*x-c)/(x-c));
   pic=ends('甲  10 米/分','乙  15 米/分')+'<path d="M28 140L260 42L330 140Z" fill="#86cae2" opacity=".07"/>'
    +line(28,140,260,42,'#67889b',2,true)+line(28,140,260,42,'#314454')
    +line(28,140,28+232*p,140-98*p,cyan,4)+line(28,150,28+232*u,150-98*u,gold,4)+dot(28+232*p,140-98*p,cyan)+dot(28+232*u,150-98*u,gold)+label(37,71,'先走 30 分钟',white,14,'start');
   caption=p<1/3?'甲先登山，乙还在山脚':p===1?'同时登顶，上升高度相同':'乙出发了，登高更快';
 }else if(kind==='wind'||kind==='water'){
   const water=kind==='water',u=Math.min(1,p*b/a);
   pic=ends((water?'顺流':'顺风')+'  '+a+' 小时',(water?'逆流':'逆风')+'  '+b+' 小时')
    +track(85)+track(133)+label(180,54,water?'水流向右  →':'风向  →   '+c+' 千米/时',dim,14)
    +line(28,85,28+304*u,85,cyan,3)+line(332,133,332-304*p,133,gold,3);
   pic+=water?dot(28+304*u,85,cyan)+dot(332-304*p,133,gold):jet(28+304*u,85,cyan)+jet(332-304*p,133,gold,true);
   caption=p===1?'两个单程一样长':(u===1?'顺向已到，逆向还在走':'同一时间尺度，比较两趟行程');
 }else if(kind==='energy'){
   const m=p*x,L=a-m,R=b+m;
   pic=ends('甲舱  '+a+' − x','乙舱  '+b+' + x');
   for(const [cx,v,col] of [[44,L,cyan],[246,R,gold]]){
     pic+=block(cx,142-0.92*v,62,0.92*v,col);
     for(let j=0;j<10;j++)pic+=line(cx-6,142-j*10,cx-3,142-j*10,dim,1);
   }
   pic+=line(124,92,232,92,dim,1,true)+label(180,76,'转移 x 格',white,14)+label(180,122,'总量 '+(a+b),dim,13);
   if(p>0&&p<1)pic+=dot(124+108*((p*4)%1),92,gold);
   caption=p===1?['乙比甲多 12 格','甲、乙电量相等','甲是乙的 2 倍'][c]:'甲送出多少，乙就收到多少';
 }else if(kind==='stock'){
   const total=a*x+b,scale=296/Math.max(total,c*x);
   pic=ends('分法一  每人/队 '+a,'分法二  每人/队 '+c).replaceAll('每人/队',a===3?'每人':'每队');
   const stop=26+scale*total;
   for(const [n,rem,y,col] of [[a,b,65,cyan],[c,-d,126,gold]]){
     const w=scale*n*x;
     pic+=block(26,y,w,17,col)+label(27,y-11,n+'x',col,14,'start');
     pic+=line(26+w,y+9,26+w+(stop-26-w)*p,y+9,rem>0?'#80e9bf':'#ff907f',5,true);
     pic+=label(332,y-11,(rem>0?'余 ':'缺 ')+Math.abs(rem),white,14,'end');
   }
   pic+=line(stop,36,stop,151,white,1,true);
   caption=p===1?'两种分法还原出同一批库存':d>0?'余下的加回，缺的扣掉':'两次都要加上余下的箱数';
 }else if(kind==='ratio'){
   pic=ends('甲  2 份','乙  5 份');
   for(let j=0;j<7;j++){
    let u=25+44*j;
    pic+='<g opacity="'+(p*7>=j?1:.15)+'">'+block(u,71,34,40,j<2?cyan:gold)+label(u+17,96,'x')+'</g>';
   }
   pic+=line(25,133,327,133,dim,1)+label(180,155,'共 84 块',white,14);
   caption='每一小格代表相同的数量';
 }else{
   const ref=M.equation(t.eq);
   const v=done?x:Math.round(-10+40*p);
   const L=Number(ref.l[0].n)/Number(ref.l[0].d)*v+Number(ref.l[1].n)/Number(ref.l[1].d);
   const R=Number(ref.r[0].n)/Number(ref.r[0].d)*v+Number(ref.r[1].n)/Number(ref.r[1].d);
   const tilt=24*Math.tanh((L-R)/5);
   const val=done?ref.x:M.number(String(v));
   const left=M.show(M.evaluate(ref.l,val)),right=M.show(M.evaluate(ref.r,val));
   pic=label(180,26,pretty(t.eq),white,t.eq.length>21?18:21)
    +'<path d="M180 95L158 142H202Z" fill="#385366" stroke="#8397a2"/>'+line(130,143,230,143,dim,3)
    +line(63,94+tilt,297,94-tilt,white,2)+dot(180,94,gold);
   for(const [u,y,col,n] of [[63,94+tilt,cyan,left],[297,94-tilt,gold,right]]){
     pic+=line(u-39,y,u+39,y,col,4)+label(u,y-12,n,col,17);
   }
   caption=(done?'验算':'试代')+'  x = '+(done?M.show(ref.x):v)+'   ·   '+(Math.abs(L-R)<1e-8?'两边相等':L>R?'左边大':'右边大');
 }
 return '<svg viewBox="0 0 360 190" width="100%" role="img" aria-label="'+escape(caption)+'">'+pic+label(180,180,caption,dim,14)+'</svg>';
}
const styles=`
:host{color-scheme:dark}
*{box-sizing:border-box}
dialog{--gold:#ffcf80;--ice:#83e4ee;--dim:#abc2d0;--line:#88cced33;margin:0;padding:0;width:100%;height:100dvh;max-width:none;max-height:none;overflow:auto;border:0;color:#f2f6fc;background:radial-gradient(ellipse at 24% 28%,#142e40 0,transparent 59%),#071019;font:16px/1.55 system-ui,"PingFang SC","Microsoft YaHei",sans-serif;overscroll-behavior:contain;touch-action:manipulation}
dialog::backdrop{background:#071019}
main{width:min(1140px,100%);padding:clamp(14px,3.5vw,48px);margin:auto}
button,input{font:inherit;color:inherit;border-radius:6px;background:transparent;border:0}
button{cursor:pointer;padding:7px 11px;transition:background .15s;touch-action:manipulation}
button:active{transform:translateY(1px)}
button:focus-visible,input:focus-visible{outline:2px solid var(--ice)}
header,footer,.row,.control,.panel{display:flex;align-items:center;justify-content:space-between;gap:10px}
header{padding-bottom:15px;border-bottom:1px solid var(--line);font-size:14px}
header button,.small{border:1px solid var(--line);color:var(--dim);font-size:14px}
b,.gold{color:var(--gold)}
em{font-style:normal;color:var(--ice)}
.pips{display:flex;gap:6px}
.pips i{width:26px;height:4px;background:#3c5463}
.pips .on{background:var(--gold)}
.pips .past{background:var(--ice)}
section{display:grid;grid-template-columns:1.15fr 1fr;gap:clamp(20px,4vw,62px);padding:5vh 0;align-items:center}
h1{font-size:clamp(26px,3.3vw,43px);line-height:1.18;letter-spacing:.03em;margin:6px 0 16px}
.kicker{font:600 13px/1.5 system-ui;letter-spacing:.1em;color:var(--gold)}
p{margin:0}
.question{font-size:clamp(16px,1.55vw,20px);line-height:1.65;color:#dbebf5}
.scope{margin-top:23px;background-image:linear-gradient(#72d0e70a 1px,transparent 1px),linear-gradient(90deg,#72d0e70a 1px,transparent 1px),radial-gradient(ellipse,#163b52aa,#0c1b29cc);background-size:24px 24px,24px 24px,auto;border-block:1px solid var(--line);position:relative;padding:10px}
.scope:before,.scope:after{content:"";width:13px;height:13px;border-color:#76ced9;position:absolute;pointer-events:none}
.scope:before{top:-1px;left:0;border-top:2px solid var(--ice);border-left:2px solid var(--ice)}
.scope:after{bottom:-1px;right:0;border-bottom:2px solid var(--ice);border-right:2px solid var(--ice)}
.scope svg{display:block;max-height:34vh;overflow:visible}
.control button{font-size:13px;white-space:nowrap;color:var(--ice);padding:6px}
input[type=range]{accent-color:var(--ice);width:100%;min-width:60px;cursor:pointer}
.work{min-width:0;background:#0f1c28e3;border:1px solid var(--line);padding:22px;border-radius:13px;box-shadow:0 20px 70px #0003}
.work h2{font-weight:600;font-size:20px;margin:0;line-height:1.35}
.row{margin:0 0 12px}
.row button{white-space:nowrap;font-size:14px;color:var(--gold);padding:5px}
.panel{background:#06131e;border:1px solid #65b7cc80;padding:6px 12px;border-radius:7px;font-size:21px;color:var(--ice)}
.panel input{min-width:0;flex:1;padding:4px 0;font:500 21px/1.45 ui-monospace,monospace;color:white;outline:none;user-select:text!important}
.panel:focus-within{border-color:var(--ice)}
.panel span{font-size:14px;color:var(--dim)}
.keys{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin:11px 0}
.keys button,.mine{background:#1a2c3c;font-size:20px;min-height:46px;border:1px solid #87cdee1a}
.keys .op{color:var(--ice);background:#113345}
.keys .edit{color:var(--gold);font-size:15px}
.keys .wide{grid-column:span 2}
.primary{width:100%;font-weight:700;background:linear-gradient(115deg,#ffe4ac,#e3af64);color:#231d16;padding:12px 10px;letter-spacing:.03em}
.tip{font-size:15px;color:var(--gold);line-height:1.5;margin:10px 0}
.tip:empty{display:none}
.bad{color:#ffb7a5}
.mini{font-size:14px;color:var(--dim);margin:8px 0 14px;overflow-wrap:anywhere}
.mine{display:block;font-size:18px;width:100%;text-align:left;margin-top:9px}
.mine b{margin-right:15px}
.mine.incorrect{border-color:#ff9f8c}
.log{color:var(--ice);font-size:17px;overflow-wrap:anywhere;line-height:1.8}
.formula{font-size:19px;overflow-wrap:anywhere}
.steps{padding:10px 0 10px 13px;border-left:2px solid var(--ice);margin:12px 0}
.steps small{display:block;color:var(--dim);margin-top:6px}.steps div{font:16px/1.7 ui-monospace,monospace;overflow-wrap:anywhere}
summary{color:var(--ice);cursor:pointer;margin:8px 0;font-size:14px}
footer{font-size:13px;color:var(--dim);padding:8px 0 20px}
@media(min-width:801px){main{min-height:100%;display:flex;flex-direction:column;justify-content:center}.work{align-self:center}header{margin-top:auto}footer{margin-bottom:auto}}
@media(max-width:800px){
 main{max-width:580px;padding:10px 15px calc(8px + env(safe-area-inset-bottom))}
 header{padding:0 0 8px;gap:4px;font-size:13px}
 header button{font-size:13px;padding:6px 8px}
 .pips{gap:4px}.pips i{width:13px}
 section{display:block;padding:11px 0 0}
 .kicker{font-size:12px;letter-spacing:.04em}
 h1{font-size:22px;display:inline;vertical-align:middle;margin:0 0 0 8px}
 .question{font-size:16px;line-height:1.45;margin-top:6px}
 .scope{margin:9px 0;padding:2px 7px}
 .scope svg{height:clamp(138px,22vh,197px);max-height:none}
 .control{gap:4px}.control button{padding:3px 6px;font-size:12px}
 .work{padding:0;border:0;box-shadow:none;background:transparent}
 .work h2{font-size:17px}
 .row{margin-bottom:5px}
 .keys{gap:5px;margin:8px 0}
 .keys button{padding:3px 0;min-height:clamp(38px,5.45vh,52px)}
 .panel{padding:3px 10px}.panel input{font-size:18px}
 .primary{padding:10px}
 .mini,.tip{margin:6px 0;font-size:14px}
 footer{padding:8px 0}.small{font-size:13px;padding:5px 8px}
 .log,.formula{font-size:16px}
 .mine{font-size:16px}
}
@media(max-height:700px) and (max-width:800px){
 main{padding:7px 12px}header{padding-bottom:4px}section{padding-top:6px}
 h1{font-size:19px}.question{font-size:15px;margin-top:3px}
 .scope{margin:6px 0}.scope svg{height:128px}
 .keys button{min-height:36px}.keys{gap:4px;margin:5px 0}
 .primary{padding:8px}.row{margin-bottom:2px}.control button{padding:2px 4px}
}
@media(hover:hover){button:hover:not(.primary){background:#285068}.primary:hover{filter:brightness(1.1)}}
nav{display:flex;align-items:center;justify-content:center;gap:6px;margin-top:16px;padding:4px;border-radius:10px;background:#07131e;box-shadow:inset 0 0 0 1px #89c8dc21}
nav button{flex:1;color:#afc5d5;padding:9px 4px;font-size:15px}
nav button[aria-pressed=true]{background:#204253;color:var(--ice);box-shadow:0 0 0 1px #67ccd955}
article{min-width:0}
.work .row .tools{margin-left:auto;display:flex}
.tools button{font-size:13px}
.tools button+button{color:var(--ice)}
.scope svg{overflow:hidden}
.control input{height:26px}
.sheet{padding:14px 0}
.math{font-size:clamp(17px,2.5vw,25px);font-weight:540;line-height:1.65;color:var(--ice);overflow-wrap:anywhere;text-align:center;letter-spacing:.02em;white-space:normal}
.math i{font-style:normal;color:var(--gold)}
.fr{display:inline-flex;flex-direction:column;align-items:stretch;vertical-align:middle;font-size:.88em;line-height:1.28;margin:.12em .15em;min-width:1.25em}
.fr span:first-child{border-bottom:1.5px solid currentColor;padding:0 .1em}
.prev{font-size:16px;color:var(--dim);margin-bottom:5px}
.why{color:#e2eff6;margin:15px 0;font-size:17px;line-height:1.65}
.lesson-step{background:linear-gradient(90deg,#183c4d66,#27526938);border-block:1px solid #62c3d23b;padding:16px 4px}
.why,.lesson-step{animation:arrive .3s ease-out}
@keyframes arrive{from{opacity:.2;transform:translateY(6px)}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}
button:disabled{opacity:.38;cursor:default}
.actionRow{display:flex;gap:10px;align-items:center}
.actionRow .small{flex:0 0 auto;height:44px}
.cue{display:flex;justify-content:center;gap:3px;margin-top:4px}
.cue button{padding:4px 10px;font-size:13px;background:#0c202f;color:#d5edf4}
.tip.bad,.bad{color:#ffae99}
.tip:not(:empty){border-left:2px solid currentColor;padding-left:10px}
.notes{margin:0 0 8px;font-size:14px;color:var(--dim)}
.mark{font-size:13px;color:var(--dim)}
article .scope{margin-top:12px}
#feedback{overflow-wrap:anywhere}
.reading .scope svg{max-height:44vh}
main{padding-top:clamp(8px,3vh,30px);padding-bottom:clamp(8px,3vh,30px)}
section{padding:clamp(12px,3vh,35px) 0}
@media(max-width:800px){
 main{padding-block:8px}section{padding:9px 0}
 header{padding-bottom:6px}header button{padding:5px 7px}
 nav{margin-top:8px;gap:3px}nav button{font-size:14px;padding:6px 1px}
 .pips{display:none}.tools button{font-size:13px}
 .scope{padding:3px 6px 0}article .scope{margin-top:6px}
 .scope svg{height:clamp(144px,21vh,192px)}
 .reading .scope svg{height:clamp(170px,26vh,240px)}
 .why{margin:12px 0;font-size:16px}
 .lesson-step{padding:10px 4px}
 footer{padding:0 0 18px}.mark{font-size:12px}
 .mini{margin-block:5px}
 .keys{margin:6px 0}
 .log{line-height:1.4}
}
@media(max-height:700px) and (max-width:800px){
 nav{margin-top:5px}nav button{padding:4px 1px}section{padding:6px 0}
 .scope svg{height:135px}.control input{height:21px}
 .row button{padding:4px 3px}.keys button{min-height:36px}
 .sheet{padding:8px 0}.question{font-size:15px}
}
@media(orientation:landscape) and (min-width:650px) and (max-height:540px){
 main{max-width:none;padding:6px 14px}
 section{display:grid;gap:15px;grid-template-columns:1fr 1fr;padding-block:6px}
 .work{padding:0}.keys button{min-height:31px;padding:0}
 .scope svg,.reading .scope svg{height:125px}nav{margin:3px auto;max-width:410px}
 nav button{font-size:13px;padding:2px}header{padding-bottom:4px}
 .question{font-size:14px}h1{font-size:18px}footer{padding:1px}
}

#fold{display:none;color:var(--gold);border-left:1px solid var(--line);border-radius:0;padding:4px 2px 4px 10px;font-size:14px}
#fold:focus{outline:none}
@media(max-width:800px) and (orientation:portrait){
 #fold{display:block;white-space:nowrap}
 main:not(.typing) .keys,main:not(.typing) #submit{display:none}
 main:not(.typing) .scope svg{height:auto;max-height:32vh}
 main:not(.typing) .scope{margin:14px 0 16px;padding:9px}
 main:not(.typing) .control button{padding:7px}
 main:not(.typing) .work .row{margin-bottom:10px}
 main:not(.typing) .panel{padding:9px 12px}
 main:not(.typing) .panel input{min-width:0}
 main:not(.typing) article h1{font-size:24px}
 main:not(.typing) .question{font-size:17px;line-height:1.55;margin:10px 0}
 main:not(.typing) .work h2{font-size:18px}
 main:not(.typing) .row button{padding-block:9px}
 main:not(.typing) .cue button{font-size:14px;padding:8px 12px}
 .reading .scope svg{max-height:27vh}
 .reading .question{font-size:16px}
 main:not(.typing) .tools button{white-space:nowrap}
 main:not(.typing) .panel input{font-size:17px}
 main.typing .cue{display:none}
 main.typing .question{font-size:15px}
 main.typing nav{margin-top:5px}
 main.typing nav button{padding-block:4px}
}
@media(max-width:800px) and (max-height:730px) and (orientation:portrait){
 main.typing nav{display:none}
 main.typing .scope svg{height:130px}
 main.typing .control{display:none}
 main.typing .scope{margin:4px 0}
 main.typing .keys button{min-height:35px}
 main.typing .row button{padding:3px}
 main.typing .keys{margin:5px 0}
 main:not(.typing) article h1{font-size:21px}
 main:not(.typing) .question{font-size:16px}
 main:not(.typing) .scope{margin:8px 0;padding:4px}
 main:not(.typing) .cue button{padding:5px 8px}
}
@media(max-width:370px){
 .tools{flex-shrink:0}
 .work .tools button{font-size:12px;padding-inline:3px}
 .row{gap:4px}
 main:not(.typing) .work h2{font-size:16px}
}
`;
function formula(s){
 const text=escape(pretty(s));
 return text.replace(/(\([^()]*\)|\d+(?:\.\d+)?x?|x)\/(\d+)/g,(_,n,d)=>'<span class="fr"><span>'+n.replace(/^\((.*)\)$/,'$1')+'</span><span>'+d+'</span></span>').replaceAll('□','<i>□</i>');
}
const labModes={model:'用 x 列出方程',step:'写出一个中间等式',repair:'改正错行',answer:'求出 x 的值',mine:'找到第一处错误'};
function open(no,complete,exit,options={}){
 const flight=options.flight,act=flight||missions[no],single=Number.isInteger(options.only),start=single?options.only:0;
 const key='fw_written_v1_'+no;
 const host=document.createElement('div'),shadow=host.attachShadow({mode:'open'});
 document.body.append(host);
 shadow.innerHTML='<style>'+styles+'</style><dialog aria-label="'+act.title+'"><main></main></dialog>';
 const $=s=>shadow.querySelector(s),dlg=$('dialog'),main=$('main');
 const initial=()=>({i:start,mistakes:0,hints:0,mode:'',lines:[],input:'',used:false,review:[],helped:false});
 let state=initial(),stored=true,task,phase,frame,utter,closed=false,view='solo',step=0,blank='',passed=false,plan=[],readOn=false;
 if(!single)try{
   const saved=JSON.parse(localStorage.getItem(key));
   if(saved&&act.waves[saved.i]&&Array.isArray(saved.lines)&&Array.isArray(saved.review)&&typeof saved.input==='string'){
     state={...initial(),...saved};
     if(state.used||state.review.includes(state.i))state.helped=true;
   }
 }catch(e){stored=false}
 const final=()=>single||state.i===act.waves.length-1;
 const done=()=>state.mode==='done';
 function save(){
   if(single)return;
   try{
     if(done()&&final())localStorage.removeItem(key);
     else localStorage.setItem(key,JSON.stringify(state));
   }catch(e){stored=false}
 }
 const root=()=>M.show(M.equation(task.eq).x);
 const last=()=>state.lines[state.lines.length-1]||task.eq;
 function stop(){
   if(utter){utter.onend=utter.onerror=null;speechSynthesis.cancel();utter=null}
   if($('#read'))$('#read').textContent=view==='watch'?'听讲':'听题';
 }
 function close(dest){
   if(closed)return;
   closed=true;cancelAnimationFrame(frame);stop();dlg.close();host.remove();exit(dest,{helped:state.helped,hints:state.hints,mistakes:state.mistakes});
 }
 function feedback(msg,bad=false){
   const output=$('#feedback');if(!output)return;
   output.className='tip'+(bad?' bad':'');
   output.textContent=msg;
   if(output.getBoundingClientRect().bottom>innerHeight)output.scrollIntoView({block:'nearest'});
   if(main.classList.contains('typing')&&$('#submit')&&$('#submit').getBoundingClientRect().bottom>innerHeight)$('#submit').scrollIntoView({block:'nearest'});
 }
 function read(){
   if(utter){readOn=false;stop();return}
   if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){feedback('浏览器没有朗读功能，请看下方的文字。');return}
   let text=(task.q||'')+(!task.scene?'。原方程，'+task.eq:'');
   if(view==='watch'){const s=plan[step];text=s.name+'。'+s.why+'。'+s.eq;readOn=true}
   else if(view==='follow')text+='。'+task.tip+'。'+task.frame[0];
   else if(done())text=task.explain;
   else text+='。'+$('h2').textContent;
   utter=new SpeechSynthesisUtterance(T.speakMath(text));
   utter.lang='zh-CN';utter.rate=.82;
   const chinese=speechSynthesis.getVoices().filter(v=>/zh[-_]cn/i.test(v.lang));
   const voice=chinese.find(v=>/xiaoxiao|晓晓/i.test(v.name))||chinese[0];
   if(voice)utter.voice=voice;
   utter.onend=()=>{utter=null;stop()};
   utter.onerror=()=>{utter=null;readOn=false;stop();feedback('系统没有可用的中文语音，可以继续看文字和图。')};
   $('#read').textContent='停止';speechSynthesis.speak(utter);
 }
 const changing=()=>view==='watch'&&window.FWChange?.has(task,plan[step]?.change);
 const checkpoints=()=>{
   const k=task.scene?.[0];
   return {train:[[0,'进洞'],[.5,'车头出洞'],[1,'车尾出洞']],ring:[[0,'出发'],[.5,'首次相遇'],[1,'第二次相遇']],cross:[[0,'8:00'],[.5,'8:30'],[.75,'相遇'],[1,'9:00']],route:[[0,'起点'],[.6,'青山'],[230/300,'翠湖'],[1,'绿水']],tariff:[[.6,'180 方'],[.8,'240 方'],[1,'300 方']],lever:[[0,'左端'],[.5,'距支点 30 厘米'],[1,'支点']]}[k]||[];
 };
 function draw(){
   const solved=view==='watch'?plan[step].solved:view==='solo'&&done();
   $('#svg').innerHTML=changing()?FWChange.draw(task,plan[step].change,phase):scene(task,phase,state.lines,solved);
   if($('#time'))$('#time').value=String(Math.round(phase*1000));
 }
 function pause(){
   cancelAnimationFrame(frame);frame=null;
   if($('#play'))$('#play').textContent=phase>=1?'↻ 重播':'▷ 演示';
 }
 function play(){
   if(frame){pause();$('#play').textContent='▷ 继续';return}
   if(phase>=1||$('#play').textContent==='▷ 演示')phase=0;
   const target=checkpoints().map(c=>c[0]).find(v=>v>phase+.0001)||1;
   const duration=changing()?2500:6000;
   const origin=performance.now()-phase*duration;
   $('#play').textContent='Ⅱ 暂停';
   function tick(now){
     phase=Math.max(0,Math.min(target,(now-origin)/duration));draw();
     if(phase>=target){pause();if(target<1)$('#play').textContent='▷ 继续'}
     else frame=requestAnimationFrame(tick);
   }
   frame=requestAnimationFrame(tick);
 }
 function mark(hint,why){
   if(done())return;
   if(!state.review.includes(state.i))state.review.push(state.i);
   if(flight)options.onAssist?.();
   else if(!state.helped||!hint)stored=T.log(task,why||labModes[state.mode]||'代回检验')&&stored;
   state.helped=true;
   if(hint){if(!state.used)state.hints++;state.used=true}
   else state.mistakes++;
   save();
 }
 function keypad(full){
   const keys=full?'7 8 9 + − ⌫ 4 5 6 × / 清空 1 2 3 ( ) x 0 . = 左移 右移'.split(' '):
     '7 8 9 4 5 6 1 2 3 0 . − / ⌫ 清空'.split(' ');
   return '<div class="keys">'+keys.map(k=>'<button type="button" data-key="'+k+'" class="'+
    (/^\d$/.test(k)?'':/清空|⌫|移/.test(k)?'edit':'op')+((full&&k==='=')||(!full&&['/','⌫','清空'].includes(k))?' wide':'')+'">'+k+'</button>').join('')+'</div>';
 }
 function buttons(){
   return '<div class="tools"><button id="hint">重点提示</button><button id="trap">难点提示</button></div>';
 }
 const status='<p id="feedback" class="tip" role="status"></p>';
 function field(title,submit,full,prefix='',unit=''){
   return '<div class="panel">'+prefix+'<input aria-label="'+escape(title)+'" maxlength="94" inputmode="none" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="'+(full?'输入等式':'填数或分数')+'">'+(unit?'<span>'+unit+'</span>':'')+'<button id="fold" type="button">写答案</button></div>'+status+keypad(full)+'<button class="primary" id="submit">'+submit+'</button>';
 }
 function teach(){
   const entry=plan[step],end=step===plan.length-1;
   return '<div class="row"><h2>'+entry.name+'</h2><span class="gold">'+(step+1)+' / '+plan.length+'</span></div>'+
    '<div class="lesson-step">'+(entry.prev&&!changing()?'<div class="math prev">'+formula(entry.prev)+'</div>':'')+'<div class="math'+(entry.wrong?' bad':'')+'">'+formula(entry.eq)+'</div></div>'+
    '<p class="why">'+entry.why+'</p>'+status+'<div class="actionRow"><button class="small" id="previous" '+(step?'':'disabled')+'>上一步</button><button id="forward" class="primary">'+(end?'跟老师做':'看下一步')+'</button></div>';
 }
 function follow(){
   const filled=task.frame[0].replace('□',String(task.frame[1]));
   let out='<div class="row"><h2>填上关键一步</h2>'+buttons()+'</div><div class="notes">'+task.tip+'</div><div class="sheet math">'+formula(passed?filled:task.frame[0])+'</div>';
   if(!passed)return out+field('方框里填什么','检查这一步',false);
   return out+'<p class="why"><em>这一步对了。</em>'+task.trap+'</p>'+status+'<button class="primary" data-view="solo">回到自己做</button>';
 }
 function inputArea(){
   const mode=state.mode,full=['model','step','repair'].includes(mode);
   const titles={...labModes,step:state.lines.length?'再写一步':'写出第一步变形',repair:'改正第 '+(task.bad+1)+' 行',verify:task.test};
   const button={model:'检查方程',step:'检查这一步',repair:'检查改正结果',answer:'验算答案',verify:'确认检验'};
   if(task.key==='15-3'&&mode==='step'&&state.lines.length<4)titles.step=['先去分母','试着去括号','移项','合并同类项'][Math.min(state.lines.length,3)];
   if(mode==='lead'||mode==='judge'||mode==='mine'){
     const [head,items]=mode==='mine'?[titles.mine,task.lines]:task[mode];
     return '<div class="row"><h2>'+head+'</h2>'+buttons()+'</div>'+
       (mode==='judge'?'<div class="log">x = '+root()+' '+task.unit+'</div>':'')+
       items.map((s,i)=>'<button class="mine" data-line="'+i+'"><b>'+(i+1)+'</b>'+escape(mode==='mine'?pretty(s):s)+'</button>').join('')+status;
   }
   let body='<div class="row"><h2>'+titles[mode]+'</h2>'+buttons()+'</div>';
   if(mode==='repair')body+='<p class="mini">从 '+pretty(task.lines[task.bad-1]||task.eq)+' 出发</p><p class="bad mini">错行　'+pretty(task.lines[task.bad])+'</p>';
   if(mode==='step'&&state.lines.length||mode==='answer')body+='<div class="log">'+escape(pretty(last()))+'</div>';
   if(mode==='verify')body+='<div class="log">x = '+root()+' '+task.unit+'</div>';
   body+=field(titles[mode],button[mode],full,mode==='answer'?'x = ':'',mode==='answer'?task.unit:'');
   if(mode==='answer'&&task.key==='15-3')body+='<button id="undo">改上一步</button>';
   else if(mode==='answer'&&!task.lines)body+='<div class="row"><button id="more">＋ 再写一步</button><button id="undo">改上一步</button></div>';
   if(mode==='step'&&state.lines.length)body+='<div class="row">'+(task.key==='15-3'&&state.lines.length<4?'<span></span>':'<button id="finish">直接填 x</button>')+'<button id="undo">改上一步</button></div>';
   return body;
 }
 const score=()=>Math.max(0,100-5*state.mistakes-3*state.hints);
 function result(){
   const goal=final(),own=state.lines.map(s=>'<div>'+escape(pretty(s))+'</div>').join('');
   let h='<h2><em>✓ '+(goal&&!single?'行动完成':'检验通过')+'</em></h2><div class="steps">'+own+'<div><b>x = '+root()+' '+task.unit+'</b></div></div>'+
    '<p>'+task.explain+'</p>';
   if(flight)return h+status+'<button class="primary" id="next">起飞 · 选择航门　▸</button>';
   if(state.helped)h+='<p class="mini">这题已放进错题重练。下次不看提示独立做对，就会移出。</p>';
   if(goal&&!single)h+='<p class="mini">'+(state.review.length?'建议回看　'+state.review.map(i=>act.waves[i].name).join('、'):'全程独立答对')+'<br>'+score()+' 分　纠错 '+state.mistakes+' 次　提示 '+state.hints+' 题</p>';
   h+=status+'<button class="primary" id="next">'+(goal?(single||Number(no)>=36?'返回第五章':'下一行动'):'下一题 · '+act.waves[state.i+1].name)+'</button>';
   if(goal)h+='<button id="replay">再练一次</button>';
   return h;
 }
 function beginMode(){return task.lines?'mine':task.scene?'model':'step'}
 function render(){
   stop();pause();task=act.waves[state.i];plan=T.plan(task);
   if(!state.mode)state.mode=task.lead?'lead':beginMode();
   const solved=done()&&view==='solo'||view==='watch'&&plan[step].solved;
   const k=task.scene?.[0];
   const goal={ac:.5,sale:65/140,swim:.6,tariff:250/300,lever:.75,temp:.32,table:.5,integer:5/14,bolt:10/22,desk:10/12,parts:10/30,wins:.6};
   const point=goal[k]??1;
   const init={ac:.2,swim:.25,table:0,digits:0,age:0,sequence:0,bolt:.32,desk:.42,parts:.53,ring:0,train:0,area:0,cross:0,repeat1:0,repeat2:0,repeat3:0};
   phase=solved?point:view==='watch'&&task.scene?(step?point:0):task.scene?(init[k]??(checkpoints().length ? .25 : .65)):.28;
   const pips=act.waves.map((t,i)=>'<i class="'+(i<state.i||done()&&i===state.i?'past':i===state.i?'on':'')+'"></i>').join('');
   const context=task.q?'<p class="question">'+task.q+'</p>':'';
   const sub=checkpoints(),motion=changing()||task.scene;
   if(changing())phase=1;
   const controls=solved?'':'<div class="control">'+(motion?'<button id="play">▷ 演示</button>':'<span class="mark" style="white-space:nowrap">拖动试数</span>')+
    '<input id="time" type="range" min="0" max="1000" aria-label="'+(motion?'拖动观察变化':'拖动试代不同的 x')+'"><button id="end">'+(motion?'看终点':'归零')+'</button></div>'+
     (sub.length?'<div class="cue">'+sub.map(([v,s])=>'<button data-at="'+v+'">'+s+'</button>').join('')+'</div>':'');
   const tabs=[['watch','看林老师做'],['follow','跟老师做'],['solo',done()?'看结果':'自己做']].map(([id,text])=>'<button data-view="'+id+'" aria-pressed="'+(id===view)+'">'+text+'</button>').join('');
   main.className=view==='watch'?'reading':'';
   main.innerHTML='<header><button id="back">‹ '+(flight?'简报':'第五章')+'</button><span>'+(flight?'苍穹行动':single?'单题重练':+no>=37?'选做':('行动 '+no))+'　'+act.title+'</span><div class="pips">'+pips+'</div><button id="read">'+(view==='watch'?'听讲':'听题')+'</button></header>'+
    '<nav aria-label="学习方式">'+tabs+'</nav><section><article><span class="kicker">第 '+(state.i+1)+' / '+act.waves.length+' 题</span> <h1>'+task.name+'</h1>'+context+
    '<div class="scope"><div id="svg"></div>'+controls+'</div></article><div class="work">'+(view==='watch'?teach():view==='follow'?follow():done()?result():inputArea())+'</div></section>'+
    '<footer><span class="mark">'+(stored?'人教版七上 · 对照第 '+task.page+' 页':'本次进度可能无法保存')+'</span>'+(+no<=20&&!done()&&!single?'<button class="small" id="guide">原版语音跟练</button>':'')+'</footer>';
   draw();
   if($('#time'))$('#time').oninput=e=>{pause();phase=e.target.value/1000;draw();if($('#play'))$('#play').textContent=phase>=1?'↻ 重播':'▷ 继续'};
   const input=$('.panel input');
   if(input){
     input.onfocus=()=>{fold(true)};
     input.value=view==='follow'?blank:state.input;
     input.oninput=()=>{if(view==='follow')blank=input.value;else{state.input=input.value;save()}};
     input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();submit()}};
   }
   dlg.scrollTop=0;
   save();
   if(changing()){
     if(matchMedia('(prefers-reduced-motion: reduce)').matches)pause();
     else play();
   }
   if(flight&&view==='solo'&&done())$('#read').textContent='听讲';
   if(view==='watch'&&readOn)read();
 }
 function fold(on){
   if(!$('#fold'))return;
   main.classList.toggle('typing',on);
   $('#fold').textContent=on?'收起':'写答案';
   if(on){
     const sub=$('#submit');
     if(sub.getBoundingClientRect().bottom>innerHeight)sub.scrollIntoView({block:'nearest'});
   }else{$('.panel input').blur();dlg.scrollTop=0}
 }
 function finishWave(){
   state.mode='done';
   if(!flight&&!state.helped)stored=T.log(task,null)&&stored;
   if(final()&&!single)complete(score(),state.review.length===0);
 }
 function submit(){
   const input=M.clean($('.panel input').value);
   if(!input){feedback('先写下你的想法，可以用下方键盘。');return}
   if(view==='follow'){
     try{
       if(!M.eq(M.number(input),M.number(String(task.frame[1])))){feedback(task.trap,true);return}
     }catch(e){feedback(e.message,true);return}
     passed=true;render();return;
   }
   try{M.check(task,state.mode,input,[task.eq,...state.lines])}
   catch(e){mark(false);feedback(e.message,true);return}
   state.input='';
   if(state.mode==='verify'){
     if(task.judge)state.mode='judge';else finishWave();
   }else if(state.mode==='answer')state.mode='verify';
   else{
     state.lines.push(input);
     const multi=task.key==='15-3'&&state.lines.length<4;
     state.mode=multi?'step':'answer';
   }
   render();
 }
 function edit(k){
   const field=$('.panel input');
   let a=field.selectionStart,b=field.selectionEnd;
   field.focus({preventScroll:true});
   if(k==='左移'||k==='右移'){
     a=k==='左移'?Math.max(0,a-1):Math.min(b+1,field.value.length);
     field.setSelectionRange(a,a);return;
   }
   if(k==='清空')field.value='';
   else{
     if(k==='⌫'){if(a===b)a=Math.max(0,a-1);k=''}
     if(field.value.length-b+a+k.length<=94)field.setRangeText(k,a,b,'end');
   }
   field.oninput();
 }
 function showMode(v){
   if(v===view)return;
   if(v!=='solo'&&!done())mark(true,v==='watch'?'看过讲解':'用过跟练');
   view=v;readOn=false;render();
 }
 function hintText(){
   if(view==='follow')return task.tip;
   if(state.mode==='verify')return task.testHint;
   if(state.mode==='repair')return task.why;
   if(state.mode==='answer')return task.calc;
   if(state.mode==='step'&&task.name==='五步连解')
    return ['两边同乘 6，把两个分子分别括起来。','看看括号前的负号，括号内各项要一起变号。','把含 x 的项移到左边，常数移到右边。','把同类项分别合并，再求 x。'][Math.min(3,state.lines.length)];
   return task.tip;
 }
 main.addEventListener('pointerdown',e=>{if(e.target.closest('[data-key]'))e.preventDefault()});
 main.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.dataset.key)return edit(b.dataset.key);
   if(b.dataset.view)return showMode(b.dataset.view);
   if(b.dataset.at!==undefined){pause();phase=Number(b.dataset.at);draw();$('#play').textContent=phase===1?'↻ 重播':'▷ 继续';return}
   if(b.dataset.line!==undefined){
     const i=Number(b.dataset.line),mine=state.mode==='mine',right=mine?task.bad:task[state.mode][2];
     if(i!==right){
       mark(false,mine?'判断首个错行':'判断条件');b.classList.add('incorrect');
       feedback(mine?(i<task.bad?'这一行和上一行等价，继续往下看。':'再往前查一步，这行之前已经出现了错误。'):task[state.mode][3][i],true);
     }else{
       if(mine)state.mode='repair';
       else if(state.mode==='judge')finishWave();
       else state.mode=beginMode();
       render();
     }
     return;
   }
   switch(b.id){
     case 'back':return close();
     case 'guide':return close('guide');
     case 'fold':{
       if(main.classList.contains('typing'))return fold(false);
       $('.panel input').focus({preventScroll:true});fold(true);return;
     }
     case 'read':return read();
     case 'play':return play();
     case 'end':phase=task.scene||changing()?1:.25;draw();pause();break;
     case 'hint':case 'trap':
       mark(true,'用过提示');feedback(b.id==='trap'?task.trap:hintText());break;
     case 'forward':if(step===plan.length-1)return showMode('follow');step++;render();break;
     case 'previous':step=Math.max(0,step-1);render();break;
     case 'submit':return submit();
     case 'more':state.mode='step';state.input='';render();break;
     case 'finish':state.mode='answer';state.input='';render();break;
     case 'undo':state.input=state.lines.pop();state.mode=task.scene&&!state.lines.length?'model':'step';render();break;
     case 'replay':state=initial();step=0;passed=false;blank='';render();break;
     case 'next':
       if(flight)return close('launch');
       if(final())return close(single||Number(no)>=36?undefined:'next');
       state.i++;state.input='';state.lines=[];state.mode='';state.used=false;state.helped=false;
       passed=false;step=0;blank='';render();break;
   }
 });
 dlg.addEventListener('cancel',e=>{e.preventDefault();close()});
 dlg.showModal();render();
 return close;
}
window.FWEquationDeck={open,cards:Object.values(missions).filter(a=>+a.no>=26&&+a.no<=36),optional:[missions[37],missions[38]]};
})();
