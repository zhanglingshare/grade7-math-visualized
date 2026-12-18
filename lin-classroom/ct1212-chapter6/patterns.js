/* 6.1.1 · 第 152 页图 6.1-4。从拼块到空白，始终只辨认平面图形。 */
(() => {
'use strict';
const $=id=>document.getElementById(id),stage=$('stage'),actions=$('actions'),shell=$('lesson');
const art=window.PatternTiles,view=art.create($('scene'),$('sky')),voice=window.makeLinNarrator();
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const clip=(x,l,r)=>Math.min(r,Math.max(l,x)), ease=p=>p*p*(3-2*p);
const svg=(id,box='0 0 24 24')=>'<svg aria-hidden="true" viewBox="'+box+'"><use href="#'+id+'"/></svg>';
const branch=new URLSearchParams(location.search).get('from')==='lab';
const destination=branch?'../ct1217-chapter6-3d/':'./';
const key='lin6-form-p152-pattern-v1';
$('exit').href=destination;
if(branch)$('exit').querySelector('span').textContent='实验室';
function leave(e){
  voice.stop();
  if(e&&(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey))return;
  if(!branch)try{sessionStorage.setItem('lin6-back-form','1')}catch(_){}
}
$('exit').onclick=leave;


const {lerp}=window.Gallery;
const {PI}=Math, names=['左上绿色','左上橙色','右上黄色','右上粉色','左下蓝色','中间青色','右下红色'];
const origin={spin:-.115,tilt:.395},flat={spin:0,tilt:0};
const base=()=>({...flat,names:false,split:0,fan:false,focus:-1,fly:0,found:Array(7).fill(0),hover:-1,probe:-1,stroke:0,error:false,style:'find',turn:0,marks:0,lens:0});
const s=base(),anim=new Map();
let phase=1,mode='',frameId=0,contact=null,model=null,m=null,spread=false,flatView=false,preview=false;
const count=()=>s.found.filter(Boolean).length;
function render(){
  if(!m)return;
  model=view.draw(m,s);
  $('shapeNames').hidden=!s.names;
  if(s.names){
    const p=model.t.find(t=>t.i===2),q=model.t.find(t=>t.i===5);
    const position=(id,x,y)=>{
      const style=$(id).style;
      style.left=clip(x,60,m.w-60)+'px';style.top=clip(y,16,m.h-65)+'px'
    };
    position('parallelName',p.mid[0],p.poly[1][1]-25);
    position('squareName',q.mid[0],q.poly[2][1]+27)
  }
  if($('height')){
    const pct=Math.round(100*s.turn);
    $('height').value=pct;
    $('height').style.setProperty('--pos',pct+'%');
    $('height').setAttribute('aria-valuetext',pct===0?'原方向':pct===100?'已转正':'正在转动')
  }
}
function resize(){
  const w=stage.clientWidth,h=stage.clientHeight;
  if(w<1||h<64)return;
  const wide=getComputedStyle($('intro')).position==='absolute';
  m=art.frame(w,h,wide);
  view.backdrop(shell.clientWidth,shell.clientHeight,stage.offsetLeft,stage.offsetTop,m);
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
function heading(n,label,title){
  phase=n;shell.dataset.step=String(n);
  $('question').textContent=title;
  $('phase').textContent=label;
  $('step').textContent='0'+n+' / 03';
  document.querySelectorAll('#progress i').forEach((el,i)=>el.classList.toggle('lit',i<n))
}
function tip(text){$('tip').innerHTML=svg('turn')+text}
function tool(text,fn){
  const b=$('side');
  b.hidden=!text;b.innerHTML=svg('eye')+(text||'');b.onclick=fn||null
}
const answer=(id,label,icon)=>'<button class="answer" id="'+id+'">'+svg(icon,'0 0 48 40')+label+'</button>';
const cta=(id,label,gold=false,icon='')=>'<button class="cta'+(gold?' gold':'')+'" id="'+id+'">'+(icon?svg(icon):'')+label+(gold?svg('arrow'):'')+'</button>';
function controls(html,bindings){
  const focus=actions.contains(document.activeElement);
  actions.innerHTML=html;
  for(const [id,fn] of Object.entries(bindings))$(id).onclick=fn;
  if(focus)actions.querySelector('button').focus({preventScroll:true})
}
function stopMotion(){
  anim.clear();contact=null;s.hover=-1;s.probe=-1;s.stroke=0;s.error=false
}
function enter(state){
  stopMotion();s.names=false;mode=state;flatView=false;spread=false;preview=false;
  stage.dataset.near=state==='square'||state==='proved'?'scrub':state==='acute'?'fixed':'';
  const pick=state==='find'||state==='pair';
  $('pieces').hidden=!pick;
  stage.setAttribute('aria-label',pick?'七巧板。拖动或按方向键旋转。用数字键一至七选中拼块，按回车确认，按零复位。':state==='fan'?'四块三角形拼板。点击中间的空白描边。':state==='acute'?'金色拼块的尖角和白色直角对比。':'用下方按钮观察图形。');
  tool('');$('reset').hidden=state==='acute'
}
function clearHint(){
  anim.delete('trace');s.probe=-1;s.stroke=0;s.error=false
}
function trace(index,error=false){
  clearHint();
  s.probe=index;s.error=error;
  animate('trace',index===7?1570:1390,(_,t)=>s.stroke=t)
}
function camera(to,ms=670){
  anim.delete('assembly');
  s.spin=Math.atan2(Math.sin(s.spin),Math.cos(s.spin));
  if(Math.abs(s.spin-to.spin)>PI)s.spin+=s.spin<to.spin?2*PI:-2*PI;
  change('view',to,ms)
}
function cameraButton(){
  tool(flatView?'斜着看':'正着看',()=>{
    flatView=!flatView;
    camera(flatView?flat:origin);cameraButton();voice.startOnce()
  })
}
function resetView(){
  clearHint();s.hover=-1;
  if(s.names){inspect(5);return}
  if(mode==='square'||mode==='proved'){replayProof();return}
  if(mode==='acute')return;
  flatView=mode==='pair'||mode==='fan'||mode==='counted';
  camera(flatView?flat:origin);
  if(mode==='fan'){s.split=0;redraw()}
  else if(mode==='find'){change('spread',{split:0},470);spread=false;spreadText();cameraButton()}
  else if(mode==='pair')cameraButton();
  else if(mode==='counted'){s.style='counted';change('spread',{split:.92},470);countButton()}
}
function pieceControls(){
  $('pieces').innerHTML=names.map((n,i)=>'<button id="tile'+i+'" aria-pressed="false">'+n+'拼块</button>').join('');
  names.forEach((n,i)=>{
    const b=$('tile'+i);
    b.onclick=()=>select(i);
    b.onfocus=()=>{s.hover=i;redraw()};
    b.onblur=()=>{s.hover=-1;redraw()}
  })
}
function spreadText(){
  $('spread').innerHTML=svg('spreadIcon')+(spread?'拼回去':'分开看');
  $('spread').classList.toggle('active',spread)
}
function spreadPieces(){
  spread=!spread;clearHint();s.hover=-1;spreadText();
  change('spread',{split:spread?.96:0},610);
  voice.startOnce()
}
function start(auto=true){
  Object.assign(s,base(),origin);enter('find');
  heading(1,'七巧板','哪些拼块\n是三角形？');tip('拖动旋转 · 点拼块');cameraButton();
  pieceControls();
  controls('<div id="hits" role="status">'+svg('triTile','0 0 48 40')+'已找到 <b id="number">0</b> 块</div>'+cta('spread','分开看',false,'spreadIcon')+'<button class="cta guide" id="hint">'+svg('guide')+'描一块</button>',
    {spread:spreadPieces,hint:()=>{
      const i=[4,0,6,1,3].find(i=>!s.found[i]);
      if(i===undefined)return;
      camera(flat);flatView=true;cameraButton();
      trace(i);voice.line('跟着亮点走一圈。数数有几条边，再点这块拼板。',505)
    }});
  voice.line('沿着每块拼板的边走一圈。只有三条边的，就点一下，把它点亮。',[505,7],auto);
  resize()
}
function select(i){
  if(i<0||i>6||!Number.isInteger(i))return;
  if(mode==='pair'){
    if(i===2||i===5)inspect(i);
    else{
      trace(i,true);
      voice.line('这块是已经找过的三角形。看看亮着的这两块。',505)
    }
    return
  }
  if(mode!=='find')return;
  if(s.found[i]){
    voice.line('打过勾的已经数过了。找一找还没点亮的拼块。',505);return
  }
  if(art.tangram[i].length!==3){
    trace(i,true);voice.line('沿着亮线数一圈，这块有四条边。再找一块只有三条边的。',505);return
  }
  const wasHelp=s.probe>=0;
  clearHint();s.hover=-1;
  const n=count()+1;
  s.found[i]=n;
  $('tile'+i).setAttribute('aria-pressed','true');
  $('number').textContent=n;
  if(n===5){counted();return}
  if(n===1||wasHelp)voice.line('对，这块有三条边。再找一找，大小和方向都可以不同。',115);
  else if(n===4)voice.line('还剩最后一块三角形。找找看，哪一块还没打勾？',505);
  redraw()
}
function countButton(){
  const apart=s.style==='counted';
  $('original').innerHTML=svg('eye')+(apart?'看原图':'看标记')
}
function counted(){
  enter('counted');s.style='counted';
  heading(1,'七巧板','一共找到了\n五块三角形');tip('拖动旋转');
  controls(cta('original','看原图',false,'eye')+cta('go','看剩下两块',true),{
    original:()=>{
      const show=s.style!=='counted';
      s.style=show?'counted':'whole';
      countButton();camera(flat);change('spread',{split:show?.92:0},650)
    },go:()=>pair(false)
  });
  voice.line('五块都找齐了。大三角形、小三角形，换个方向也都有三条边。',504);
  camera(flat);change('spread',{split:.92},770);resize()
}
function pair(retry){
  const oldSplit=s.split;
  enter('pair');Object.assign(s,flat,{style:'pair',focus:-1,fly:0,turn:0,marks:0,split:oldSplit});
  heading(2,'剩下两块','哪一块\n是正方形？');
  tip('拖动旋转 · 点拼块');flatView=true;cameraButton();pieceControls();
  controls(answer('yellow','黄色拼块','goldTile')+answer('cyan','青色拼块','jadeTile'),{yellow:()=>select(2),cyan:()=>select(5)});
  voice.line(retry?'再看看另一块。它的四条边一样长吗？四个角呢？':'剩下的两块都有四条边。别看摆放的方向，哪一块是正方形？',[509,7]);
  resize();change('spread',{split:0},570)
}
const ramp=(v,a,b)=>ease(clip((v-a)/(b-a),0,1));
function inspect(i){
  const square=i===5;
  enter(square?'square':'acute');
  s.focus=i;s.fly=0;s.marks=0;s.turn=0;
  if(square){
    heading(2,'正方形','转一转，\n形状变了吗？');
    tip('拖动转一转');
    controls(adjust()+cta('go','看下一幅',true),{lower:()=>place(0),lift:()=>place(1),go:fan});
    bindSlider();tool('看两块',twoShapes);
    voice.line('青色这块，四条边一样长，四个角都是直角。斜着放，它还是正方形。',504)
  }else{
    heading(2,'平行四边形','这个尖角\n能填满直角吗？');
    $('tip').innerHTML=svg('angle')+'白线标出直角';
    controls(cta('repeat','再比一次',false,'rewind')+cta('go','回去再选',true),{repeat:replayProof,go:()=>pair(true)});
    voice.line('黄块是平行四边形。这个尖角比白线标出的直角小，所以这块不是正方形。',[505,115])
  }
  resize();replayProof()
}
function twoShapes(){
  stopMotion();
  Object.assign(s,flat,{names:true,fly:0,focus:-1,turn:0,marks:0,split:0});
  heading(2,'剩下两块','放回原图，\n还能认出来吗？');
  stage.dataset.near='fixed';
  $('tip').innerHTML=svg('angle')+'看边和角';
  controls(cta('look','看正方形',false,'eye')+cta('go','看下一幅',true),{look:()=>inspect(5),go:fan});
  tool('');
  voice.line('黄块的两组对边分别平行，是平行四边形。青块四边相等，四个角都是直角，是正方形。',115);
  resize()
}
function adjust(){
  return '<div class="adjust"><button id="lower">斜放</button><input type="range" min="0" max="100" id="height" step="1" aria-label="转动正方形"><button id="lift">摆正</button></div>'
}
function bindSlider(){
  $('height').oninput=e=>place(Number(e.target.value)/100,true)
}
function settle(){
  anim.clear();s.hover=-1;s.probe=-1;s.split=0;s.marks=1;
  if(mode==='proved'){
    s.lens=1;s.stroke=1;s.tilt=0;preview=false;proofButton()
  }else{
    Object.assign(s,flat);s.fly=1
  }
}
function place(value,direct=false){
  if(mode!=='square'&&mode!=='proved')return;
  settle();
  const to=mode==='square'?{turn:value}:{turn:value,spin:value*art.angle};
  if(direct){Object.assign(s,to);redraw()}else change('orient',to,820)
}
function replayProof(){
  if(mode==='proved'){openLens();return}
  if(mode!=='square'&&mode!=='acute')return;
  anim.clear();s.hover=-1;s.probe=-1;s.marks=0;
  const az=Math.atan2(Math.sin(s.spin),Math.cos(s.spin)),t0=s.tilt,spread=s.split;
  const square=mode==='square';
  const again=s.fly>.7;
  animate('proof',square?3150:2000,(_,p)=>{
    const t=ramp(p,0,.22);
    s.spin=az*(1-t);s.tilt=t0*(1-t);s.split=spread*(1-t);
    s.fly=again?1:ramp(p,square?.12:.15,square?.38:.57);
    s.turn=square?ramp(p,.49,.79):0;
    s.marks=square?ramp(p,.73,1):ramp(p,.53,.94)
  })
}
function fan(){
  enter('fan');Object.assign(s,base(),{fan:true,style:'fan',tilt:.31,spin:-.12,split:.94});
  heading(3,'看空白','中间的空白\n是什么图形？');
  tip('点空白描边');tool('看拼合',assemble);
  controls(answer('three','三角形','triTile')+answer('four','正方形','squareTile')+answer('none','没有图形','noTile'),
    {three:()=>chooseGap('three'),four:()=>chooseGap('four'),none:()=>chooseGap('none')});
  voice.line('四块三角形拼到一起。盯住中间没放拼块的地方，那里是什么图形？',[505,223]);
  resize();change('assembly',{...flat,split:0},1490)
}
function assemble(){
  stopMotion();
  const t=s.tilt,r=Math.atan2(Math.sin(s.spin),Math.cos(s.spin)),v=s.split;
  animate('assembly',2380,(_,p)=>{
    const a=ramp(p,0,.35),b=ramp(p,.52,1);
    s.spin=(1-a)*r;
    s.tilt=lerp(t,.36,a)*(1-b);
    s.split=lerp(v,.97,a)*(1-b)
  });
  voice.line('看看每块三角形的边，怎样把中间的空白围起来。',[505,115])
}
function outline(){
  stopMotion();s.split=0;camera(flat,480);trace(7)
}
function chooseGap(id){
  if(mode!=='fan')return;
  if(id!=='four'){
    $(id).classList.add('rethink');outline();
    voice.line(id==='three'?'数数边界上的亮点，一共有四个角。再看看这些角。':'中间没放拼块，可周围的边围出了一块空白。沿着亮线看一圈。',[505,7]);
    return
  }
  enter('proved');
  heading(3,'空白里的正方形','没有拼块，\n也有正方形');
  tip('拖动转一转');proofButton();
  controls(cta('replayGap','再看一次',false,'rewind')+cta('again','从头来')+cta('finish','完成',true),
    {replayGap:openLens,again:()=>start(),finish:finishLesson});
  try{localStorage.setItem(key,'1')}catch(_){}
  voice.line('看放大镜里，四条边等长，四个角都是直角。沿着边看，空白处也能找到正方形。',504);
  resize();openLens()
}
function proofButton(){tool(preview?'放大看':'看原图',()=>{
  if(preview){openLens();return}
  stopMotion();preview=true;
  change('small',{...flat,split:0,turn:0,lens:0,marks:0,stroke:0},710);proofButton()
})}
function openLens(){
  stopMotion();preview=false;proofButton();
  const spin0=Math.atan2(Math.sin(s.spin),Math.cos(s.spin)),tilt0=s.tilt,split0=s.split;
  s.marks=0;s.lens=0;s.turn=0;
  animate('proof',4370,(_,p)=>{
    const t=ramp(p,0,.137);
    s.split=split0*(1-t);s.tilt=tilt0*(1-t);
    s.stroke=clip((p-.14)/.25,0,1);
    s.lens=ramp(p,.39,.58);
    s.turn=ramp(p,.62,.85);
    s.spin=spin0*(1-t)+art.angle*s.turn;
    s.marks=ramp(p,.79,1)
  })
}
function finishLesson(){
  leave();stopMotion();location.href=destination
}
function orbit(dx,dy){
  if(mode==='acute'||s.names)return;
  if(mode==='square'||(mode==='proved'&&!preview)){place(clip(s.turn+dx*1.95-dy*.6,0,1),true);return}
  if(mode==='proved'){anim.delete('small');s.lens=0;s.marks=0}
  anim.delete('view');anim.delete('assembly');
  if(mode==='fan')s.split=0;
  s.spin=(s.spin+dx*3.3)%(2*PI);
  s.tilt=clip(s.tilt-dy*2.6,0,.91);
  if((mode==='find'||mode==='pair')&&flatView){flatView=false;cameraButton()}
  redraw()
}
function locate(e){
  if(!model)return -1;
  const rect=stage.getBoundingClientRect();
  return art.hit(model,e.clientX-rect.left,e.clientY-rect.top)
}
stage.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||e.target.closest('button'))return;
  contact={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
  stage.setPointerCapture(e.pointerId)
});
stage.addEventListener('pointermove',e=>{
  const d=contact;
  if(!d){
    if(e.pointerType==='mouse'&&(mode==='find'||mode==='pair'||mode==='fan')){
      const i=locate(e);
      stage.dataset.near=i>=0?'pick':'';
      if(s.hover!==i){s.hover=i;redraw()}
    }
    return
  }
  if(e.pointerId!==d.id)return;
  const x=e.clientX-d.x,y=e.clientY-d.y;
  if(!d.moved){
    if(Math.hypot(x,y)<6)return;
    d.moved=true;s.hover=-1;voice.startOnce()
  }
  d.x=e.clientX;d.y=e.clientY;
  const u=Math.min(m.w,m.h);
  orbit(x/u,y/u)
});
stage.addEventListener('pointerleave',()=>{
  if(!contact&&s.hover!==-1){s.hover=-1;redraw()}
});
function endPointer(e){
  if(!contact||contact.id!==e.pointerId)return;
  const tap=!contact.moved&&e.type==='pointerup';contact=null;
  if(!tap)return;
  const i=locate(e);
  if(s.names){
    if(i===5)inspect(5);else voice.startOnce();return
  }
  if(mode==='fan'){
    if(i===7){
      outline();voice.line('沿着亮线数一数，有几条边？看看每个角。',[505,7])
    }else if(i>=0)voice.line('你碰到的是橙色拼块。看看它们围住的那块空白。',505)
  }else if((mode==='find'||mode==='pair')&&i>=0)select(i);
  else voice.startOnce()
}
for(const type of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(type,endPointer);
stage.addEventListener('keydown',e=>{
  if(e.target!==stage)return;
  if(e.key==='0'){resetView();return}
  if(/^[1-7]$/.test(e.key)&&(mode==='find'||mode==='pair')){
    s.hover=Number(e.key)-1;redraw();return
  }
  if(e.key==='Enter'||e.key===' '){
    e.preventDefault();
    if(mode==='fan')outline();else if(s.hover>=0)select(s.hover);
    return
  }
  if(!/^Arrow(Left|Right|Up|Down)$/.test(e.key))return;
  e.preventDefault();
  orbit((e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0)*.09,(e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0)*.09)
});
$('reset').onclick=resetView;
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
