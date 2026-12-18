/* 人教版七上 6.1.1 第151页 · 各部分能否都在同一平面内？ */
(() => {
'use strict';
const $=id=>document.getElementById(id),stage=$('stage'),actions=$('actions'),shell=$('lesson');
const art=window.GizaScene,view=art.build($('scene'),$('sky')),voice=window.makeLinNarrator();
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const clip=(x,l,r)=>Math.min(r,Math.max(l,x)), ease=p=>p*p*(3-2*p);
const svg=(id,box='0 0 24 24')=>'<svg aria-hidden="true" viewBox="'+box+'"><use href="#'+id+'"/></svg>';
const branch=new URLSearchParams(location.search).get('from')==='lab';
const destination=branch?'../ct1217-chapter6-3d/':'./';
const key='lin6-form-p151-v1';
$('exit').href=destination;
if(branch)$('exit').querySelector('span').textContent='实验室';
function leave(e){
  voice.stop();
  if(e&&(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey))return;
  if(!branch)try{sessionStorage.setItem('lin6-back-form','1')}catch(_){}
}
$('exit').onclick=leave;
const origin={az:.564,el:.338},look={az:.57,el:.445},angled={az:.63,el:.272};
const trial={az:1.24,el:.36};
const s={...origin,probe:0,fixed:false,stone:1,level:1,grid:0,fold:0,anchor:1,gap:0,pulse:1,control:false};
let w=0,h=0,phase=0,frameId=0,contact=null,proj=null,side=false,matched=false,summary=false,tower=false,testing=false;
let downOnce=false,raised=false,feedback='',draggingSlider=false;
const anim=new Map();
function render(){
  if(w>0&&h>0)proj=view.draw(w,h,s)
}
function resize(){
  w=stage.clientWidth;h=stage.clientHeight;
  s.wide=getComputedStyle($('intro')).position==='absolute';
  const compact=w<shell.clientWidth*.8;
  view.sky(shell.clientWidth,shell.clientHeight,stage.offsetTop+h*(w<=640?.47:.485),compact||w<640);
  render()
}
function tick(time){
  frameId=0;
  const done=[];
  anim.forEach((a,name)=>{
    const t=clip((time-a.start)/a.ms,0,1);a.fn(ease(t),t);
    if(t===1){anim.delete(name);if(a.after)done.push(a.after)}
  });
  render();done.forEach(f=>f());if(anim.size)redraw()
}
function redraw(){if(!frameId)frameId=requestAnimationFrame(tick)}
function animate(name,ms,fn,after){
  anim.delete(name);
  if(reduce.matches||ms===0){fn(1,1);redraw();if(after)after();return}
  anim.set(name,{start:performance.now(),fn,ms,after});redraw()
}
function change(name,to,ms=680,done){
  const from={...s};
  animate(name,ms,(t)=>{
    Object.keys(to).forEach(k=>{s[k]=t===1?to[k]:from[k]+(to[k]-from[k])*t})
  },done)
}
function camera(next,ms=670){
  s.az=Math.atan2(Math.sin(s.az),Math.cos(s.az));
  if(next.az!==undefined&&Math.abs(s.az-next.az)>Math.PI)s.az+=s.az<next.az?2*Math.PI:-2*Math.PI;
  change('camera',next,ms)
}
function handlePulse(){
  if(reduce.matches)return;
  animate('ring',2250,(t,p)=>s.pulse=p===1?1:(p*3)%1)
}
function heading(n,label,title){
  phase=n;shell.dataset.step=String(n);
  $('question').textContent=title;
  $('phase').textContent=label;
  $('step').textContent='0'+n+' / 03';
  document.querySelectorAll('#progress i').forEach((el,i)=>el.classList.toggle('lit',i<n))
}
function sideText(v){
  side=v;
  $('side').innerHTML=svg('eye')+(v?'转回来':phase===1?'贴地看':'从侧面看')
}
function normal(){
  if(phase===1)return origin;
  if(testing)return trial;
  if(phase===2||tower)return look;
  return angled
}
function resetView(){
  sideText(false);
  camera({...normal(),gap:0},580);
}
function ground(){
  sideText(true);
  // A small offset in step 2 keeps the base visible while the apex is draggable.
  const alongEdge=phase===3&&(!tower||testing);
  camera({az:alongEdge?Math.PI/2:phase===1?0:.05,el:phase===2?.047:0,gap:phase===1?1:0},700);
}
$('side').onclick=()=>{
  if(side)resetView();else ground();
  voice.startOnce()
};
$('reset').onclick=resetView;
function options(a,b,onChoice){
  actions.innerHTML=[a,b].map(([id,icon,label])=>'<button id="'+id+'" class="answer">'+svg(icon,'0 0 48 40')+label+'</button>').join('');
  for(const [id] of [a,b])$(id).onclick=()=>onChoice(id);
}
function start(auto=true){
  anim.clear();contact=null;downOnce=false;raised=false;matched=false;summary=false;tower=false;testing=false;
  feedback='';draggingSlider=false;
  Object.assign(s,origin,{probe:0,fixed:false,level:1,grid:0,fold:0,stone:1,control:false,gap:0,anchor:1,pulse:1});
  heading(1,'看金字塔','塔尖也在\n蓝色平面内吗？');sideText(false);
  stage.setAttribute('aria-label','一座底面铺在蓝色平面上的金字塔。拖动或用方向键旋转，按零复位。');
  options(['inPlane','inside','在平面内'],['offPlane','outside','在平面外'],pick);
  voice.line('蓝色网格表示底面所在的平面。转一转，看看金色的塔尖在哪里。',[505,7],auto);
  if(!reduce.matches){s.az=1.036;s.el=.17;camera(origin,1260)}
  resize()
}
function pick(id){
  if(phase!==1)return;
  if(id==='inPlane'){
    $('inPlane').classList.add('rethink');ground();
    voice.line('顺着蓝色平面看。金色的塔尖和蓝线之间，还隔着一段距离。',[505,115]);
    return
  }
  anim.clear();contact=null;
  heading(2,'移动塔尖','把塔尖移到蓝色平面上');sideText(false);
  s.control=true;s.anchor=1;s.el=clip(s.el,.12,1.01);
  stage.dataset.near='no';stage.setAttribute('aria-label','底面固定的金字塔模型。上下拖动金点，或用下方滑块调节塔尖。可拖动其余区域旋转。');
  actions.innerHTML='<div class="adjust"><button id="lower">落下</button><input id="height" type="range" min="0" max="100" step="1" value="100" aria-label="调节塔尖高度"><button id="lift">抬起</button></div><button class="cta gold" id="go" disabled>下一步'+svg('arrow')+'</button>';
  const bar=$('height');
  bar.addEventListener('pointerdown',()=>{draggingSlider=true;beginMove()});
  bar.addEventListener('input',()=>{beginMove();level(+bar.value);if(!draggingSlider)explainHeight()});
  bar.addEventListener('change',()=>{draggingSlider=false;explainHeight()});
  bar.addEventListener('pointercancel',()=>{draggingSlider=false;explainHeight()});
  bar.addEventListener('pointerup',()=>{draggingSlider=false;explainHeight()});
  bar.addEventListener('blur',()=>{draggingSlider=false;explainHeight()});
  $('lower').onclick=()=>glide(0);
  $('lift').onclick=()=>glide(downOnce&&s.level===0?10:100);
  $('go').onclick=tilted;
  level(100);feedback='high';
  voice.line('底面在平面内，塔尖在外面。这是立体图形。向下拖动金点。',[44,115]);
  camera({...look,gap:0},820);change('peel',{stone:0},790);handlePulse();resize()
}
function level(n){
  if(phase!==2)return;
  const v=clip(Math.round(n),0,100);s.level=v/100;
  const range=$('height');range.value=String(v);range.style.setProperty('--pos',v+'%');
  range.setAttribute('aria-valuetext',v?'塔尖离开底面，高度为原来的百分之'+v:'塔尖落在底面内');
  const wasDown=downOnce;
  if(!v)downOnce=true;
  if(wasDown&&v)raised=true;
  $('go').disabled=!raised;
  $('lift').textContent=downOnce&&!v?'抬一点':'抬起';
  $('question').textContent=!v?(raised?'正方形是平面图形':'再抬高一点，会怎样？'):downOnce?'塔尖离开了平面':'把塔尖移到蓝色平面上';
  redraw()
}
function explainHeight(){
  if(phase!==2)return;
  const now=s.level===0?'flat':downOnce?'up':'toward';
  if(feedback===now)return;
  feedback=now;
  if(now==='flat'){
    voice.line(raised?'现在，正方形的各部分都在同一平面内。它是平面图形。':'正方形的各部分都在同一平面内。它是平面图形。再抬高一点试试。',[505,115]);handlePulse()
  }else if(now==='up'){
    voice.line('即使只抬高一点，塔尖也在底面所在的平面外。这是立体图形。',115)
  }else{
    voice.line('塔尖还在蓝色平面上方。再往下拖，直到金点和蓝点重合。',115)
  }
}
function beginMove(){
  anim.delete('height');anim.delete('camera');anim.delete('peel');anim.delete('ring');
  s.gap=0;s.stone=0;s.pulse=1;
}
function glide(to){
  if(phase!==2)return;
  beginMove();
  const from=s.level*100;
  animate('height',610,p=>level(from+(to-from)*p),()=>{level(to);explainHeight()})
}
function tilted(){
  if(phase!==2||!raised)return;
  anim.clear();contact=null;draggingSlider=false;s.control=false;stage.dataset.near='no';
  heading(3,'斜着放','斜放的正方形属于哪一类？');sideText(false);
  stage.setAttribute('aria-label','一个斜放的正方形。蓝色网格与它共用一条边所在的直线。可转动观察。');
  options(['solidChoice','solid','立体图形'],['flatChoice','sheet','平面图形'],judge);
  const height=s.level;
  camera({...angled,gap:0},1020);
  animate('hinge',1430,(p,raw)=>{
    s.level=height*(1-ease(clip(raw/.34,0,1)));
    s.fold=ease(clip((raw-.37)/.63,0,1));s.anchor=1-s.fold
  });
  voice.line('把正方形斜着放。它的各部分还能都在同一平面内吗？',[509,7]);resize()
}
function align(repeat){
  anim.delete('hinge');
  Object.assign(s,{fold:1,anchor:0,stone:0,level:0,control:false});
  sideText(false);camera({az:.82,el:.13,gap:0},880);
  if(repeat&&matched&&s.grid>.96)animate('plane',1600,p=>s.grid=1-Math.pow(Math.sin(Math.PI*p),2));
  else change('plane',{grid:1},1430);
  matched=true;
  stage.setAttribute('aria-label','斜放的正方形与倾斜的蓝色网格完全贴合。可旋转观察。')
}
function judge(id){
  if(phase!==3||summary)return;
  align(id==='solidChoice');
  if(id==='solidChoice'){
    $('solidChoice').classList.add('rethink');
    voice.line('平面也可以倾斜。网格转过来，能贴住整个正方形吗？',[504,115]);
    return
  }
  summary=true;
  try{localStorage.setItem(key,'1')}catch(_){}
  heading(3,'回看','斜着放，\n仍是平面图形');
  voice.line('正方形斜着放，各部分仍在同一平面内。它还是平面图形。',115);
  actions.innerHTML='<button class="cta" id="contrast">只抬塔尖</button><button class="cta" id="again">再来一次</button><a id="finish" class="cta gold" href="'+destination+'">完成'+svg('arrow')+'</a>';
  $('again').onclick=()=>start();$('finish').onclick=leave;$('contrast').onclick=compare;
  resize()
}
function compare(){
  if(!summary)return;
  anim.clear();contact=null;tower=!tower;testing=false;
  s.fixed=tower||s.probe>0;
  $('again').textContent=tower?'倾斜网格':'再来一次';
  $('again').onclick=tower?tryPlane:()=>start();
  const before={...s},fromTower=before.level>0;
  sideText(false);
  camera(tower?look:angled,840);
  // Pivot the square back first. Never extrude a point from a tilted base.
  const stow=before.probe>0?.28:0;
  animate('compare',stow?1810:1340,(p,total)=>{
    const reset=stow?ease(clip(total/stow,0,1)):1;
    const raw=clip((total-stow)/(1-stow),0,1);
    const a=ease(clip(raw/.47,0,1)),b=ease(clip((raw-.47)/.53,0,1));
    const part=tower?(fromTower?a:b):a;
    s.level=tower?(before.level+(1-before.level)*part):before.level*(1-part);
    s.grid=tower?before.grid*(1-a):before.grid+(1-before.grid)*b;
    s.fold=tower?before.fold*(1-a):before.fold+(1-before.fold)*b;
    s.anchor=1-s.fold;s.probe=before.probe*(1-reset);s.fixed=tower||s.probe>0
  });
  $('question').textContent=tower?'倾斜网格，\n能碰到所有点吗？':'斜着放，\n仍是平面图形';
  $('contrast').textContent=tower?'斜放整面':'只抬塔尖';
  stage.setAttribute('aria-label',tower?'底面是正方形，塔尖在蓝色平面外。可旋转观察。':'正方形与蓝色平面一起倾斜。可旋转观察。');
  voice.line(tower?'固定底面，抬起塔尖。试着倾斜网格，能让五个顶点都在平面内吗？':'整个正方形一起倾斜。能找到一个平面，让它的各部分都在里面。',115)
}
function tryPlane(){
  if(!summary||!tower)return;
  // Keep the base rigid. Only the blue plane turns about one edge.
  anim.clear();testing=!testing;sideText(false);
  Object.assign(s,{level:1,grid:0,fold:0,anchor:1,fixed:true,gap:0});
  camera(testing?trial:look,760);
  const start=s.probe,target=testing?1:0;
  animate('probe',1530,(p,k)=>{
    const t=testing?ease(clip((k-.25)/.75,0,1)):ease(clip(k/.75,0,1));
    s.probe=t===1?target:start+(target-start)*t;
  });
  $('again').textContent=testing?'放平网格':'倾斜网格';
  $('question').textContent=testing?'还有两个角\n在平面外':'倾斜网格，\n能碰到所有点吗？';
  stage.setAttribute('aria-label',testing?'蓝色网格经过塔尖和底面的一条边。另外两个红色顶点在平面外。':'网格贴着底面，塔尖在这个平面外。');
  voice.line(testing?'网格转到塔尖了。看两个红点，它们离开了蓝色平面。':'底面所在的平面只有一个。网格一贴住底面，塔尖就留在平面外。',115)
}
function orbit(dx,dy){
  anim.delete('camera');
  if(side)sideText(false);
  s.gap=0;s.az=(s.az-dx*4.3)%(2*Math.PI);
  s.el=clip(s.el+dy*3.4,.03,phase===2?1.01:1.22);
  redraw()
}
function near(x,y){
  if(!proj||!s.control)return false;
  const [px,py]=proj.apex;
  return Math.hypot(x-px,y-py)<Math.max(36,.155*proj.u)
}
stage.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||e.target.closest('button'))return;
  const b=stage.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;
  const grab=near(x,y);
  if(grab)beginMove();
  contact={id:e.pointerId,grab,x:e.clientX,y:e.clientY,travel:0,start:e.clientY,initial:s.level,span:art.H*proj.cb*proj.u};
  stage.setPointerCapture(e.pointerId);voice.startOnce()
});
stage.addEventListener('pointermove',e=>{
  if(!contact){
    if(e.pointerType==='mouse'&&s.control){
      const b=stage.getBoundingClientRect();
      stage.dataset.near=near(e.clientX-b.left,e.clientY-b.top)?'yes':'no'
    }
    return
  }
  if(e.pointerId!==contact.id)return;
  const d=contact,dx=e.clientX-d.x,dy=e.clientY-d.y;
  d.travel+=Math.hypot(dx,dy);d.x=e.clientX;d.y=e.clientY;
  if(d.travel<3)return;
  if(d.grab){
    const ratio=d.initial-(d.y-d.start)/d.span;
    level(ratio<.032&&d.y>d.start?0:ratio*100)
  }else orbit(dx/Math.min(w,h),dy/Math.min(w,h))
});
function finish(e){
  if(!contact||contact.id!==e.pointerId)return;
  const d=contact;contact=null;
  if(!d.grab||phase!==2)return;
  if(d.travel<4&&e.type==='pointerup')glide(s.level===0?10:0);
  else explainHeight()
}
for(const evt of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(evt,finish);
stage.addEventListener('keydown',e=>{
  if(e.target!==stage)return;
  if(e.key==='0'){resetView();return}
  if(!/^Arrow(Left|Right|Up|Down)$/.test(e.key))return;
  e.preventDefault();
  orbit((e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0)*.07,(e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0)*.07)
});
let auto=branch;
try{
  auto=auto||sessionStorage.getItem('lin6-start-form')==='1';
  sessionStorage.removeItem('lin6-start-form')
}catch(_){}
start(auto);
window.addEventListener('resize',resize);
window.addEventListener('pageshow',resize);
if('ResizeObserver'in window)new ResizeObserver(resize).observe(stage);
})();
