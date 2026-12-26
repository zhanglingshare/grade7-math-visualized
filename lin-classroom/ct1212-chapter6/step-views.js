/* 6.1.1 · 第 152–153 页图 6.1-5、6.1-6。三个方向，共用一个工件。 */
(() => {
'use strict';
const $=id=>document.getElementById(id),stage=$('stage'),actions=$('actions'),shell=$('lesson');
const G=window.Workpiece,view=window.Atelier.create($('scene'),$('sky')),voice=window.makeLinNarrator();
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const clip=(x,l,r)=>Math.min(r,Math.max(l,x)), ease=p=>p*p*(3-2*p);
const svg=(id,box='0 0 24 24')=>'<svg aria-hidden="true" viewBox="'+box+'"><use href="#'+id+'"/></svg>';
const branch=new URLSearchParams(location.search).get('from')==='lab';
const destination=branch?'../ct1217-chapter6-3d/':'./';
const key='lin6-form-p153-views-v1';
$('exit').href=destination;
if(branch)$('exit').querySelector('span').textContent='实验室';
function leave(e){
  voice.stop();
  if(e&&(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey))return;
  if(!branch)try{sessionStorage.setItem('lin6-back-form','1')}catch(_){}
}
$('exit').onclick=leave;

const board=$('blueprint'),dirs=['前面','左面','上面'],clips=[10,196,17];
const lessons=[
 {ask:'哪边高？',think:'想象你站在工件正前方，哪一边更高？选一幅图。',
  options:['左边高','右边高','一样高'],answer:1,
  hints:['看金色的轮廓。顺着台阶往右走，是往上走，还是往下走？',null,'两块台面离底面一样远吗？沿金色的轮廓找一找。'],
  focus:'沿着轮廓走',guide:'跟着金色的轮廓看。',
  title:'左低右高',explain:'从前面看，左低右高。正面是一个完整的面，里面不用添线。'},
 {ask:'里面怎么画？',think:'从左边平着看，矮台阶在眼前。后面高出来的部分，还看得见吗？',
  options:['不画线','画竖线','画横线'],answer:2,
  hints:['矮台阶只挡住了下半截。它的上沿在图里会留下什么线？','看看矮台面的两条亮边。它们离底面一样高，重合后是什么方向？',null],
  focus:'让两条棱重合',guide:'盯住矮台面的两条亮边。把滑杆慢慢拖到最右边，看它们怎样合在一起。',
  title:'一条横线',explain:'这两条棱一样高。从左面看，它们重合成一条横线。横线下方近，上方远。'},
 {ask:'线在哪儿？',think:'从正上方往下看。左右两块台面，哪一块更宽？分界线会落在哪里？',
  options:['竖线偏右','竖线居中','竖线偏左'],answer:0,
  hints:[null,'如果竖线在正中间，两块台面就一样宽了。再比比左右两边。','如果竖线偏左，左边就比较窄。看看工件，左边真的更窄吗？'],
  focus:'让两条棱重合',guide:'看中间这个竖直的面。向右拖动滑杆，它的上边和下边会在哪里重合？',
  title:'竖线偏右',explain:'从上面看，两条棱重合成一条竖线。左边的台面较宽，所以竖线偏右。'}
];
const seen=new Set();
let s={...G.home,dir:0,progress:0,mark:0,wire:true,wireAlpha:1,enter:1,review:false};
let m,mode='ask',move=null,req=0,drag=null,guided=true,reached=false,boardDir=-1;
const loop=n=>(n+1)%3;
const navigation=()=>[loop(s.dir),loop(loop(s.dir)),s.dir].find(i=>!seen.has(i));
const q=()=>lessons[s.dir];
const signedAngle=a=>Math.atan2(Math.sin(a),Math.cos(a));
const say=(msg,prompt,auto=true)=>voice.line(msg,prompt,auto);
const button=(id,cls,label)=>'<button id="'+id+'" class="'+cls+'">'+label+'</button>';
function sketch(d,choice){
  const {width:w,height:h,poly,line}=G.diagram(d);
  let p=poly,l=line;
  if(choice!==undefined&&choice!==lessons[d].answer){
    if(!d)p=choice===0?p.map(([x,y])=>[w-x,y]):[[0,0],[w,0],[w,h],[0,h]];
    if(d===1)l=choice===0?null:[[w/2,0],[w/2,h]];
    if(d===2){const x=choice===1?w/2:w-l[0][0];l=[[x,0],[x,h]]}
  }
  const points=a=>a.map(v=>v.map(n=>+n.toFixed(4)).join(' ')).join(' L');
  const onBoard=choice===undefined;
  const box=onBoard?[0,0,w,h]:[-.14,-.14,w+.28,h+.28];
  const lineWidth=onBoard?'2.15':'1.65';
  return '<svg aria-hidden="true" viewBox="'+box.join(' ')+'" stroke="none" style="stroke:none"><path d="M'+points(p)+'Z" fill="currentColor"/>'+
    '<path d="M'+points(p)+'Z'+(l?' M'+points(l):'')+'" fill="none" stroke="#113346" stroke-linejoin="miter" vector-effect="non-scaling-stroke" stroke-width="'+lineWidth+'"/></svg>'
}
function tabs(){
  shell.dataset.mode=mode;shell.dataset.step=String(s.dir+1);
  $('step').textContent=mode==='review'?'03 / 03':'0'+(s.dir+1)+' / 03';
  document.querySelectorAll('#progress i').forEach((p,i)=>p.classList.toggle('lit',seen.has(i)||i===s.dir));
  dirs.forEach((name,i)=>{
    const el=$('dir'+i),done=seen.has(i);
    el.setAttribute('aria-pressed',String(i===(s.review?boardDir:s.dir)));
    el.setAttribute('aria-label',name+(done?'，已观察':''));
    el.innerHTML=(done?svg('tick'):'')+name
  })
}
function tools(){
  const proof=mode==='proof';
  $('wire').hidden=proof||s.review;
  $('wire').setAttribute('aria-pressed',String(s.wire));
  $('tip').innerHTML=proof?svg('slideIcon')+'左右拖动':svg('turn')+'拖动旋转';
  $('align').hidden=s.review||proof;
  $('align').innerHTML=svg('focusIcon')+'对准'+dirs[s.dir];
  $('reset').setAttribute('aria-label',proof?'回到立体图':'复位');
  $('reset').querySelector('span').textContent=proof?'回到立体图':'复位';
  stage.setAttribute('aria-label',proof?'沿观察路线左右拖动，按左右方向键调整，按零回到起点':'台阶形工件。拖动或按方向键旋转，按零复位。')
}
function resize(){
  m=G.frame(stage.clientWidth,stage.clientHeight,getComputedStyle($('intro')).position==='absolute');
  const a=m.sheet;
  Object.assign(board.style,{width:a.size+'px',height:a.size+'px',left:a.x+'px',top:a.y+'px'});
  view.backdrop(shell.clientWidth,shell.clientHeight,stage.offsetLeft,stage.offsetTop,m);
  view.draw(m,s)
}
function draw(){if(!req)req=requestAnimationFrame(tick)}
function tick(t){
  req=0;
  const run=move;
  if(run){
    const u=G.clamp((t-run.at)/run.ms);
    run.frame(u);
    if(u>=1&&run===move){move=null;run.end()}
  }
  view.draw(m,s);
  if(move)draw()
}
function run(ms,frame,end=()=>{}){
  move=null;
  if(reduce.matches||ms<16){frame(1);end();draw();return}
  move={at:performance.now(),ms,frame,end};draw()
}
function stop(){move=null;drag=null;s.enter=1}
function place(t){
  guided=true;
  const a=G.clamp(t);
  Object.assign(s,G.route(s.dir,a),{progress:a,wireAlpha:1-G.range(.02,.39,a)});
  if(mode==='proof'){
    const el=$('height');
    el.value=Math.round(a*1000);el.style.setProperty('--pos',(a*100)+'%');
    el.setAttribute('aria-valuetext',a===1?'正对'+dirs[s.dir]:!a?'立体图':'转动了'+Math.round(a*100)+'%')
  }
}
function trace(to,ms,finish=()=>{},restart=false){
  stop();
  const from={...s},a=restart||!guided?0:s.progress;
  const start=G.route(s.dir,a),delta=signedAngle(start.yaw-from.yaw);
  const msIn=restart||!guided?Math.min(730,250+Math.abs(delta)*185+Math.abs(start.tilt-from.tilt)*190):0;
  const span=msIn+ms,total=span||1;
  run(span,t=>{
    const elapsed=t*total;
    if(elapsed<msIn){
      if(mode==='proof'){
        const el=$('height');el.value=0;el.style.setProperty('--pos','0%');el.setAttribute('aria-valuetext','回到立体图')
      }
      const z=ease(elapsed/msIn);
      guided=false;
      s.yaw=from.yaw+delta*z;
      for(const k of ['tilt','skew'])s[k]=from[k]+(start[k]-from[k])*z;
      s.progress=from.progress*(1-z);s.wireAlpha=0;
    }else{
      const u=ms?G.clamp((elapsed-msIn)/ms):1;
      place(t>=1?to:a+(to-a)*(u*.65+ease(u)*.35))
    }
  },finish)
}
function setTitle(msg,flat){
  $('phase').textContent=flat?'图 6.1-6':'图 6.1-5';
  $('question').textContent='从'+dirs[s.dir]+'看，\n'+msg
}
function ask(d,auto=true){
  stop();board.hidden=true;boardDir=-1;
  mode='ask';reached=false;s.review=false;s.mark=0;s.dir=d;place(0);
  setTitle(q().ask,false);tabs();tools();
  actions.innerHTML=q().options.map((name,i)=>button('opt'+i,'answer',sketch(d,i)+'<span>'+name+'</span>')).join('');
  q().options.forEach((_,i)=>$('opt'+i).onclick=()=>choose(i));
  say(q().think,[clips[d],223],auto);
  s.enter=.36;resize();
  run(380,u=>s.enter=.36+.64*ease(u))
}
function choose(i){
  if(mode!=='ask')return;
  if(i===q().answer){prove();return}
  const again=$('opt'+i).classList.contains('rethink');
  q().options.forEach((_,j)=>$('opt'+j).classList.toggle('rethink',j===i));
  s.mark=1;
  const end=again||s.progress>.81?1:[.62,.675,.64][s.dir];
  trace(end,again?1050:1630);
  say(q().hints[i],[505,9])
}
function actionLabel(){
  const el=$('go'),next=navigation();
  el.classList.toggle('wait',!reached);
  el.innerHTML=(!reached?'对准'+dirs[s.dir]:next===undefined?'三图对照':'从'+dirs[next]+'看')+svg('arrow')
}
function arrived(){
  if(mode!=='proof'||reached)return;
  reached=true;
  seen.add(s.dir);
  if(seen.size===3)try{localStorage.setItem(key,'1')}catch(_){}
  setTitle(q().title,true);tabs();actionLabel();
  say(q().explain,[clips[s.dir],115])
}
function playRoute(){
  s.mark=1;
  const pause=s.dir!==0&&!reached,finish=pause?[0,.65,.54][s.dir]:1;
  const back=!guided||s.progress>.02;
  say(!reached?q().guide:q().explain,!reached&&pause?[504,6]:[504]);
  trace(finish,pause?2050:s.dir?3370:3150,()=>{
    if(!pause)arrived()
  },back)
}
function prove(){
  stop();mode='proof';reached=false;tabs();tools();
  setTitle(q().focus,false);
  actions.innerHTML='<div class="adjust">'+button('again','',svg('rewind')+'重看')+
    '<div id="scrub"><input type="range" min="0" max="1000" value="0" id="height" aria-label="向右拖动滑杆，逐渐对准'+dirs[s.dir]+'"><small aria-hidden="true"><span>立体图</span><span>从'+dirs[s.dir]+'看</span></small></div></div>'+
    button('go','cta gold','');
  $('again').onclick=playRoute;
  $('height').oninput=e=>seek(Number(e.target.value)/1000);
  $('go').onclick=()=>{
    if(!reached){
      voice.stop();
      trace(1,Math.max(530,(1-s.progress)*2750),arrived);return
    }
    const next=navigation();next===undefined?summary():ask(next)
  };
  actionLabel();playRoute()
}
function seek(t){
  move=null;s.enter=1;place(t);draw();
  if(s.progress===1)arrived()
}


function light(d){
  boardDir=d;
  dirs.forEach((name,i)=>$('paper'+i).setAttribute('aria-pressed',String(i===d)));
  tabs()
}
function compare(d){
  stop();
  light(d);s.mark=1;s.dir=d;
  say(q().explain,[clips[d],115]);
  trace(1,d?2700:2100,()=>{},!guided||s.progress>0)
}
function summary(){
  stop();mode='review';s.review=true;s.mark=0;place(0);
  $('phase').textContent='图 6.1-6';
  $('question').textContent='一个工件，\n三幅图';
  tools();
  board.hidden=false;
  board.innerHTML=dirs.map((name,i)=>button('paper'+i,'',sketch(i)+'<span>'+name+'</span>')).join('');
  dirs.forEach((name,i)=>$('paper'+i).onclick=()=>compare(i));
  light(-1);
  actions.innerHTML=button('redo','cta','再看一遍')+'<a id="back" class="cta" href="'+destination+'">'+(branch?'回实验室':'回第六章')+'</a><a class="cta gold" id="nextBook" href="./cube-views.html'+(branch?'?from=lab':'')+'">九块积木'+svg('arrow')+'</a>';
  $('nextBook').onclick=()=>{voice.stop();try{sessionStorage.setItem('lin6-start-form','1')}catch(_){}};
  $('redo').onclick=()=>{seen.clear();ask(0)};
  $('back').onclick=leave;
  say('工件没有变。换个方向，看到的图形就不同。点一幅图，让工件转给你看。',[115]);
  s.enter=.25;resize();run(390,u=>s.enter=.25+.75*ease(u))
}
function home(){
  stop();s.mark=mode==='proof'?1:0;
  if(mode==='proof'){seek(0);return}
  if(s.review)light(-1);
  trace(0,0,()=>{},true)
}
function orbit(dx,dy){
  move=null;s.enter=1;guided=false;s.progress=0;s.mark=0;s.wireAlpha=1;
  if(s.review&&boardDir!==-1)light(-1);
  s.skew=Math.max(0,s.skew-Math.hypot(dx,dy)*1.5);
  s.yaw=signedAngle(s.yaw+dx);s.tilt=clip(s.tilt+dy,-Math.PI/2,Math.PI/2);draw()
}
stage.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||e.target.closest('button,input,a,#blueprint'))return;
  stop();
  if(mode==='proof'&&!guided)place(0);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY};
  stage.setPointerCapture(e.pointerId);
  voice.startOnce();draw()
});
stage.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  drag.x=e.clientX;drag.y=e.clientY;
  if(mode==='proof')seek(s.progress+dx/clip(m.size*.75,120,425));
  else orbit(dx*3.65/Math.max(230,m.size),dy*3.2/Math.max(250,m.size))
});
for(const k of ['pointercancel','pointerup','lostpointercapture'])stage.addEventListener(k,e=>{
  if(drag&&drag.id===e.pointerId)drag=null
});
stage.addEventListener('keydown',e=>{
  if(e.target!==stage)return;
  if(e.key==='0'){home();return}
  if(!/^Arrow(Up|Down|Left|Right)$/.test(e.key))return;
  e.preventDefault();
  const x=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0,y=e.key==='ArrowUp'?-1:e.key==='ArrowDown'?1:0;
  if(mode==='proof')seek(Math.round((s.progress+.05*(x-y))*100)/100);
  else orbit(x*.1,y*.1)
});
$('align').onclick=()=>{
  voice.startOnce();s.mark=1;
  trace(1,s.dir?2500:1950,()=>{},!guided||s.progress>=1)
};
$('wire').onclick=()=>{
  s.wire=!s.wire;
  if(s.wire&&s.wireAlpha<.35)home();
  tools();draw()
};
$('reset').onclick=home;
dirs.forEach((name,i)=>$('dir'+i).onclick=()=>{
  if(s.review)compare(i);
  else ask(i)
});
let auto=branch;
try{
  auto=auto||sessionStorage.getItem('lin6-start-form')==='1';
  sessionStorage.removeItem('lin6-start-form')
}catch(_){}
ask(0,auto);
window.addEventListener('resize',resize);
window.addEventListener('pageshow',resize);
if('ResizeObserver'in window)new ResizeObserver(resize).observe(stage);
})();
