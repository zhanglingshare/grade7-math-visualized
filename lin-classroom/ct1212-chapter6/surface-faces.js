/* One textbook exercise, five models. Each answer is tied to a position on
   the solid. Only the outer boundary counts, including the hidden underside. */
(() => {
'use strict';
const $=id=>document.getElementById(id);
const shell=$('lesson'), stage=$('stage'),actions=$('actions');
const {solids,frame,pick,clamp,ease,TAU}=window.SurfaceGeometry;
const view=window.Enamel.create($('scene'),$('sky')),voice=window.makeLinNarrator();
const key='lin6-form-p152-surfaces-v1';
const branch=new URLSearchParams(location.search).get('from')==='lab';
const home=branch?'../ct1217-chapter6-3d/':'./';
$('exit').href=home;
if(branch)$('exit').querySelector('span').textContent='实验室';
function leave(e){
  voice.stop();
  if(e&&(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey))return;
  if(!branch)try{sessionStorage.setItem('lin6-back-form','1')}catch(_){}
}
$('exit').onclick=leave;
const svg=(id,box=24,cls='')=>'<svg aria-hidden="true" class="'+cls+'" viewBox="0 0 '+box+' '+box+'"><use href="#'+id+'"/></svg>';
const names=['圆柱','圆锥','五棱柱','六棱锥','组合体'];
const icons={'圆':'circle','椭圆':'oval','三角形':'tri','长方形':'rect','五边形':'penta','六边形':'hex','正方形':'square','梯形':'trap'};
const faceIcon=(name,cls='')=>svg(icons[name]+'Face',36,cls);
const poses=[[-.20,.45],[-.13,.255],[-.165,.41],[.13,.355],[-.49,.31]];
const prompts=[
 ['哪一面能\n贴平在纸上？','想象桌上有一张纸。圆柱的哪一面能整个贴在纸上？点一点。'],
 ['圆锥上，\n哪里是平的？','尖尖的圆锥，看上去像个三角形。转一转，找到能整个贴平的面。'],
 ['底面和侧面，\n形状一样吗？','先点一个底面，或是点旁边的一块平面。我们把它取出来看。'],
 ['六棱锥上，\n能找出哪些面？','沿着尖顶往下看，点一个侧面。你也可以先翻过来看底面。'],
 ['小房子外面，\n有哪些平面？','想象给这座小房子的外面刷漆。点一下屋顶、墙面或房子最下面的面。']
];
const results=[
 {top:'上底面是一个圆。另一个能贴平的面藏在哪里呢？',base:'下底面是一个圆。还有一个面也能贴平，找找看。'},
 {base:'圆锥只有一个圆形底面。围着它的侧面是弯的，不能算作三角形。'},
 {ends:'沿边数一圈，正好五条边。上下两个底面都是五边形。',sides:'斜着看好像歪了。转正后，四个角都是直角。五个侧面都是长方形。'},
 {base:'底面有六条边，是六边形。',sides:'侧面有三条边。这样的三角形有六个，都汇到同一个顶点。'},
 {roof:'四块斜屋顶，每一块都有三条边，都是三角形。',sides:'四周的墙面是四个长方形。前后两面宽，左右两面窄。',base:'房子最下面还有一个长方形。平放时看不见，也要算进去。'}
];
const totals=[
 '上下两个底面都是圆。侧面弯着，不能算作长方形。',
 results[1].base,
 '上下两个底面是五边形，周围的五个侧面都是长方形。',
 '一个六边形在底下，六个三角形围在旁边，上端相交在同一个顶点。',
 '屋顶有四个三角形。四面墙和底面一共是五个长方形。'
];
const rows=[
 [['圆','上、下底面各 1 个圆']],
 [['圆','底面是 1 个圆']],
 [['五边形','上、下底面各 1 个五边形'],['长方形','侧面有 5 个长方形']],
 [['六边形','底面是 1 个六边形'],['三角形','侧面有 6 个三角形']],
 [['三角形','屋顶有 4 个三角形'],['长方形','四面墙和底面共 5 个长方形']]
];
const wrong={
 '圆':'斜看像椭圆。取下的面只转了方向，正对着看，圆心到边上各点一样远。',
 '三角形':'从尖顶出发，沿金边回到起点。数数走过几条边。',
 '长方形':'斜看容易误判。正对着这块面看，四个角都是直角，长和宽不同。',
 '五边形':'从任意一个顶点出发，沿着金边走一圈。回到起点，数过几条边？',
 '六边形':'从一个顶点出发，沿金边走一圈。每经过一条边就数一次。'
};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const done=new Set(),found=new Set();
let mode='',s={},m=null,g=null,drag=null,focus=-1,sampled=null,anim=null,raf=0;
const current=()=>solids[s.index],all=()=>current().groups.every(v=>found.has(v));
const active=()=>current().faces[focus];
const moving=()=>mode==='search'||mode==='tour'||mode==='closed';
const figures=names.map((n,i)=>{
  const a=document.createElement('button');
  a.innerHTML=svg('fig'+i,50);
  a.title='图 '+(i+1)+' · '+n;
  a.onclick=()=>start(i,true);
  $('figures').appendChild(a);return a
});
function track(){
  figures.forEach((a,i)=>{
    a.classList.toggle('complete',done.has(i));
    a.setAttribute('aria-current',String(mode!=='summary'&&i===s.index));
    a.setAttribute('aria-label','图'+(i+1)+'，'+names[i]+(done.has(i)?'，已完成':''))
  })
}
function mark(){
  done.add(s.index);
  if(done.size===5)try{localStorage.setItem(key,'1')}catch(_){}
  track()
}
function render(){
  if(!m)return;
  $('summary').style.setProperty('--cx',m.wide?'58%':'50%');
  if(mode==='summary')return;
  g=view.draw(m,s);
  const cap=$('caption');
  cap.hidden=!(g.copy&&s.lift>.98);
  if(!cap.hidden){
    const b=g.copy.b,f=g.copy.f;
    cap.textContent=f.label+(s.correct?' · '+f.shape:'');
    cap.classList.toggle('done',s.correct);
    cap.style.left=clamp(b.x,65,m.w-65)+'px';
    cap.style.top=Math.min(b.b+10,m.h-28)+'px'
  }
}
function resize(){
  if(stage.clientWidth<1||stage.clientHeight<70)return;
  m=frame(stage.clientWidth,stage.clientHeight,getComputedStyle($('intro')).position==='absolute');
  view.backdrop(shell.clientWidth,shell.clientHeight,stage.offsetLeft,stage.offsetTop,m);
  render()
}
function tick(time){
  raf=0;
  const a=anim;
  if(a){
    const t=clamp((time-a.start)/a.ms);
    for(const p of Object.keys(a.to)){
      s[p]=a.from[p]+(a.to[p]-a.from[p])*(p==='lift'?t:ease(t));
      if(t===1)s[p]=a.to[p]
    }
    if(a.extra)a.extra(t);
    if(t===1)anim=null
  }
  render();
  if(anim)redraw()
}
function redraw(){if(!raf)raf=requestAnimationFrame(tick)}
function move(to,ms=780,extra=null){
  if(reduced.matches){
    anim=null;Object.assign(s,to);if(extra)extra(1);redraw();return
  }
  anim={from:{...s},start:performance.now(),ms,to,extra};redraw()
}
function button(id,label,action,primary=false,ico=''){
  const a=document.createElement('button');
  a.id=id;a.className='cta'+(primary?' gold':'');
  a.innerHTML=(ico&&ico!=='arrow'?svg(ico):'')+'<span>'+label+'</span>'+(ico==='arrow'?svg(ico):'');
  a.onclick=action;actions.appendChild(a);return a
}
function tool(id,label,action,ico='rewind'){
  const b=$(id);b.hidden=false;
  b.innerHTML=svg(ico)+label;b.onclick=action;
}
function state(next,title,text,prompt=505,auto=true){
  mode=next;anim=null;drag=null;stage.dataset.near=moving()?'':'fixed';
  shell.dataset.mode=mode;s.hover=s.hint=-1;s.pulse=s.scan=0;
  $('step').textContent=next==='summary'?'练习 2':'题图 0'+(s.index+1)+' / 05';
  $('phase').textContent=next==='summary'?'本题小结':names[s.index];
  $('question').textContent=title;
  $('cursorName').textContent='';
  $('summary').hidden=mode!=='summary';
  $('scene').hidden=mode==='summary';
  $('caption').hidden=true;
  $('tip').hidden=!moving();
  $('tip').innerHTML=svg('turn')+(mode==='search'?'拖动旋转 · 点击选面':'拖动旋转');
  $('reset').hidden=$('recap').hidden=true;
  actions.innerHTML='';track();redraw();
  voice.line(text,prompt,auto);
}
function start(i,auto=true){
  found.clear();focus=-1;sampled=null;
  const [yaw,tilt]=poses[i];
  s={index:i,tilt,yaw:yaw-.34,gap:0,lift:0,face:-1,hover:-1,hint:-1,group:'',correct:false,enter:0};
  shell.dataset.step=i+1;
  search(false,auto);
  move({enter:1,yaw},860);
  resize()
}
function pending(){
  // Prefer a face whose category the student has not yet identified.
  return current().groups.filter(group=>!found.has(group))
}
function nextPrompt(){
  if(!found.size)return prompts[s.index];
  const left=pending();
  if(s.index===0)return ['另一个圆\n藏在哪里？','转一转圆柱。找到和刚才那个圆相对的面，点一下。'];
  if(s.index===2)return left[0]==='ends'?['再找一个底面','刚才看过侧面。现在点一下上底面或下底面。']:['再找一个侧面','两个底面之间还有一圈平面。随便点其中一块。'];
  if(s.index===3)return left[0]==='base'?['底面在哪儿？','转到下面，点一点六棱锥的底面。']:['再看侧面','点一块从尖顶一直伸到底边的面。'];
  if(left.length>1)return ['还有哪里\n没刷到？','先别漏掉面前的墙和头顶的斜屋顶。还有房子下面呢？'];
  if(left[0]==='roof')return ['看看屋顶','点一块斜着的屋顶，看看它取下来是什么形状。'];
  if(left[0]==='sides')return ['看看墙面','点一面墙，把它转到正面。'];
  return ['还漏了哪一面？','假如把房子抬起来，下面还有一块没有刷到。翻过来看。']
}
function search(back=false,auto=true){
  const [title,text]=nextPrompt();
  const prev=s.lift;
  s.correct=false;s.group='';
  state('search',title,text,509,auto);
  tool('reset','复位',reset);
  button('hint','给我提示',hint,false,'guide');
  button('flipView','翻到底面',flip,true,'flipIcon');
  flipLabel();
  if(back&&prev)move({lift:0},490,t=>{if(t===1)s.face=-1});
  else{s.lift=0;s.face=-1}
}
function flipLabel(tilt=s.tilt){
  const a=$('flipView');
  if(mode!=='search'||!a)return;
  const text=tilt<-.12?'转回上方':'翻到底面';
  const label=a.querySelector('span');
  if(label&&label.textContent!==text)label.textContent=text
}
function freeze(){
  anim=null;s.enter=1;
  if(mode==='search'){s.lift=0;s.face=-1;s.hint=s.hover=-1;s.scan=0}
}
function reset(){
  if(!moving())return;
  freeze();s.gap=0;
  const [yaw,tilt]=poses[s.index];
  if(mode==='search')search();
  move({yaw:yaw+TAU*Math.round((s.yaw-yaw)/TAU),tilt},630);
  flipLabel(tilt)
}
function flip(){
  const back=anim?.to?.tilt??s.tilt;
  freeze();
  const tilt=back<-.12?poses[s.index][1]:-.85;
  move({tilt},845);flipLabel(tilt);
  voice.line(tilt<0?'现在从下方看。能找到刚才藏在下面的面吗？':'回到上方。点一点你想仔细看的面。',505)
}
function hint(){
  freeze();
  const i=s.index,group=(i===3&&!found.size)?'sides':pending()[0];
  const f=current().faces.find(q=>q.group===group);
  const tilt=group==='base'?-.82:group==='ends'||group==='top'?.64:group==='roof'?.46:.24;
  const yaw=poses[i][0]+TAU*Math.round((s.yaw-poses[i][0])/TAU);
  s.hint=f.id;
  move({tilt,yaw},1730,t=>{s.pulse=.5-.5*Math.cos(4*TAU*t)});
  flipLabel(tilt);
  voice.line('看发光的地方。点一下这块面，我们一起把它取出来。',505)
}
function select(f){
  if(mode!=='search'||!f)return;
  freeze();stage.dataset.near='';
  if(f.group==='curve'){
    const tilt=s.tilt<0?-.35:.4;
    move({scan:1,tilt},1280);flipLabel(tilt);
    voice.line(s.index?'轮廓像三角形，可亮线是弯的。'+(tilt<0?'再看下面平平的那块。':'翻到底面，找一找。'):'手指沿着亮线走，会绕到背后。这是曲面。找一找，哪里能贴平？',504);
    return
  }
  if(found.has(f.group)){
    voice.line(f.label+'已经找过了。'+nextPrompt()[1],505);redraw();return
  }
  focus=f.id;sampled={yaw:s.yaw,tilt:s.tilt};
  ask()
}


function choices(f){
  if(f.shape==='圆')return s.index===1?['三角形','椭圆','圆']:f.group==='top'?['椭圆','圆','长方形']:['圆','长方形','椭圆'];
  if(f.shape==='长方形')return f.group==='base'?['长方形','梯形','三角形']:s.index===2?['三角形','梯形','长方形']:['正方形','长方形','梯形'];
  if(f.shape==='三角形')return s.index===3?['三角形','五边形','六边形']:['长方形','梯形','三角形'];
  return s.index===2?['长方形','五边形','六边形']:['六边形','三角形','五边形']
}
function repeatLift(){
  Object.assign(s,sampled,{face:focus,lift:0,group:'',enter:1});
  move({lift:1},1140)
}
function ask(){
  const f=active();
  s.correct=false;
  state('ask','正对着看，\n是什么图形？','取下的是'+f.label+'。转到正面看，选出它的形状。',223);
  tool('recap','重看取面',repeatLift,'turn');tool('reset','换个面',()=>search(true));
  choices(f).forEach((name,i)=>{
    const a=button('choice'+i,name,()=>{
      if(name===f.shape){right();return}
      for(const b of actions.children)b.classList.toggle('rethink',b===a);
      voice.line(wrong[f.shape],115)
    });
    a.className='answer';a.innerHTML=faceIcon(name)+name
  });
  repeatLift()
}
function nextAction(){
  if(!all())return button('go','再找一处',()=>search(true),true,'arrow');
  if(s.index===4&&mode!=='closed')return button('go','屋顶下面呢？',join,true,'cut');
  if(done.size===5)return button('go','看本题小结',summary,true,'arrow');
  let next=(s.index+1)%5;
  while(done.has(next))next=(next+1)%5;
  button('go','下一图 · '+names[next],()=>start(next),true,'arrow')
}
function right(){
  const f=active();
  found.add(f.group);
  if(all()&&s.index!==4)mark();
  const text=all()&&s.index!==4?totals[s.index]:results[s.index][f.group];
  state('right',f.label+'是\n'+f.shape,text,505);
  s.correct=true;
  if(s.lift<1)move({lift:1},maxMs(1050*(1-s.lift)));
  tool('recap','重看取面',repeatLift,'turn');
  button('tour','放回去看',tour,false,'eye');
  nextAction()
}
const maxMs=t=>Math.max(200,Math.round(t));
function tour(){
  const f=active(),i=s.index;
  state('tour',f.label+'是\n'+f.shape,all()?totals[i]:results[i][f.group],505);
  s.face=-1;s.lift=0;s.correct=false;s.group=f.group;
  const ring=f.group==='roof'||f.group==='sides';
  const tilt=f.group==='base'?-.97:f.group==='ends'||f.group==='top'?.75:f.group==='roof'?.58:.23;
  move({yaw:s.yaw+(ring&&!reduced.matches?TAU:0),tilt},ring?4450:900);
  tool('reset','复位',reset);
  button('again','再取出来',()=>{s.correct=true;repeatLift();right()},false,'cut');nextAction()
}
function join(){
  state('join','拼好以后，\n这里还算吗？','看金色条纹。把屋顶盖回去，这块长方形还在房子的外表面上吗？',509);
  s.lift=0;s.face=-1;s.group='';s.correct=false;
  Object.assign(s,{yaw:-.50,tilt:.39,gap:0});
  let open=true;
  const show=v=>{
    open=v;move({gap:v?1:0},840);
    tool('recap',v?'盖回去看':'抬起屋顶',()=>show(!open),'cut')
  };
  show(true);
  button('inside','算在表面',()=>{
    show(false);voice.line('屋顶一盖，条纹就被完全挡在里面了。想想刷外墙时，能刷到它吗？',504)
  });
  button('outside','不算在表面',closed)
}
function closed(){
  state('closed','贴合的面\n藏在里面','对，贴合的面藏在里面。'+totals[4],505);
  mark();
  move({gap:0},830);
  tool('reset','复位',reset);
  button('joint','再看贴合处',join,false,'cut');nextAction()
}
function summary(){
  state('summary','平面图形\n藏在哪里？','先找能整个贴平的面，再说它的形状和位置。别漏掉底面，也别算进藏在里面的面。',[505,115]);
  const box=$('summary');box.innerHTML='';
  rows.forEach((items,i)=>{
    const a=document.createElement('button');
    a.innerHTML=svg('fig'+i,50)+'<b>'+names[i]+'</b><small>'+items.map(([shape,content])=>'<span>'+faceIcon(shape,'mini')+content+'</span>').join('')+'</small>'+svg('arrow');
    a.onclick=()=>start(i);box.appendChild(a)
  });
  button('restart','再找一遍',()=>{done.clear();start(0)},false,'rewind');
  button('exitLesson',branch?'回到实验室':'回到第六章',()=>{leave();location.href=home},true,'arrow');
  resize()
}
function orbit(dx,dy){
  if(!moving())return;
  freeze();s.gap=0;
  s.yaw+=dx*4.2;s.tilt=clamp(s.tilt+dy*3.38,-1.561,1.561);
  flipLabel();redraw()
}
function locate(e){
  const b=stage.getBoundingClientRect();
  return g&&pick(g,e.clientX-b.left,e.clientY-b.top)
}
stage.addEventListener('pointerdown',e=>{
  if(!moving()||!e.isPrimary||e.button!==0||e.target.closest('button,a')||!g)return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
  stage.setPointerCapture(e.pointerId)
});
stage.addEventListener('pointermove',e=>{
  if(!drag){
    if(e.pointerType==='mouse'&&mode==='search'){
      const f=e.target.closest('button,a')?null:locate(e),id=f?f.id:-1;
      stage.dataset.near=id>=0?'pick':'';
      if(s.hover!==id){s.hover=id;redraw()}
    }
    return
  }
  if(e.pointerId!==drag.id)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.moved){
    if(Math.hypot(dx,dy)<6)return;
    drag.moved=true;voice.startOnce()
  }
  drag.x=e.clientX;drag.y=e.clientY;
  const d=Math.max(140,Math.min(m.w,m.h));
  orbit(dx/d,dy/d)
});
stage.addEventListener('pointerleave',()=>{
  if(!drag&&s.hover!==-1){s.hover=-1;redraw()}
});
function endPointer(e){
  if(!drag||drag.id!==e.pointerId)return;
  const tap=!drag.moved&&e.type==='pointerup';drag=null;
  if(!tap)return;
  const f=locate(e);
  if(mode==='search'&&f)select(f);else voice.startOnce()
}
for(const type of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(type,endPointer);
stage.addEventListener('keydown',e=>{
  if(e.target!==stage||!moving()||!g)return;
  if(e.key==='0'){reset();return}
  if(e.key===' '&&mode==='search'){
    e.preventDefault();const list=g.list.filter(f=>f.group!=='join');
    const i=list.findIndex(f=>f.id===s.hover);
    const f=list[(i+1)%list.length];s.hover=f.id;
    $('cursorName').textContent=f.label+'，第'+((i+1)%list.length+1)+'块';redraw();return
  }
  if(e.key==='Enter'&&mode==='search'){
    e.preventDefault();
    select(g.list.find(f=>f.id===s.hover)||g.list.at(-1));return
  }
  if(/^Arrow(Left|Right|Up|Down)$/.test(e.key)){
    e.preventDefault();
    orbit(e.key==='ArrowRight'?.09:e.key==='ArrowLeft'?-.09:0,e.key==='ArrowDown'?.09:e.key==='ArrowUp'?-.09:0)
  }
});
let auto=branch;
try{
  auto=auto||sessionStorage.getItem('lin6-start-form')==='1';
  sessionStorage.removeItem('lin6-start-form')
}catch(_){}
start(0,auto);
window.addEventListener('resize',resize);
window.addEventListener('pageshow',resize);
if('ResizeObserver'in window)new ResizeObserver(resize).observe(stage);
})();

