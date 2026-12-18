/* 人教版七上 6.1.1 第151页 图6.1-2、图6.1-3 · 辨认棱柱和棱锥 */
(() => {
'use strict';
const $=id=>document.getElementById(id),stage=$('stage'),actions=$('actions'),shell=$('lesson');
const art=window.SolidRoom,view=art.create($('scene'),$('sky')),voice=window.makeLinNarrator();
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const clip=(x,l,r)=>Math.min(r,Math.max(l,x)), ease=p=>p*p*(3-2*p);
const svg=(id,box='0 0 24 24')=>'<svg aria-hidden="true" viewBox="'+box+'"><use href="#'+id+'"/></svg>';
const branch=new URLSearchParams(location.search).get('from')==='lab';
const destination=branch?'../ct1217-chapter6-3d/':'./';
const key='lin6-form-p151-solids-v1';
$('exit').href=destination;
if(branch)$('exit').querySelector('span').textContent='实验室';
function leave(e){
  voice.stop();
  if(e&&(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey))return;
  if(!branch)try{sessionStorage.setItem('lin6-back-form','1')}catch(_){}
}
$('exit').onclick=leave;

const startAngles={
 box:{az:.89,el:.28,roll:0},
 tower:{az:.52,el:.27,roll:0},
 pen:{az:1.012,el:.18,roll:.24}
};
const explainAngles={
 box:{az:.78,el:.26,roll:0},
 tower:{az:.58,el:.41,roll:0},
 pen:{az:.63,el:.09,roll:.24}
};
const front={az:0,el:0,roll:0},turned={az:.81,el:.29,roll:0};
const s={kind:'box',...startAngles.box,pass:false,mix:0,miss:-1,duo:false,trace:1,travel:-1};
let w=0,h=0,phase=1,frameId=0,contact=null,models=[],solid=true,paired=false;
let penView=0;
const anim=new Map();
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
function render(){
  if(w<1||h<1)return;
  models=view.draw(w,h,s);
  if(phase===1&&!s.pass){
    const pct=100*Math.abs(wrap(s.az))/Math.PI;
    $('height').value=Math.round(pct);
    $('height').style.setProperty('--pos',pct+'%');
    $('height').setAttribute('aria-valuetext',pct<9?'正对青色这一头':pct>91?'正对另一头':'已转过约'+Math.round(1.8*pct)+'度');
    $('pick').setAttribute('aria-label','选择金点标记的面')
  }
  const labels=$('captions');
  labels.hidden=!(s.duo&&paired&&s.mix>.74);
  if(!labels.hidden){
    const y=Math.min(h-83,Math.max(...models.map(g=>g.bottom))+14);
    for(let i=0;i<2;i++){
       const t=labels.children[i];
       t.style.left=models[i].cx+'px';t.style.top=y+'px'
    }
  }
}
function resize(){
  w=stage.clientWidth;h=stage.clientHeight;
  if(w<1||h<1)return;
  s.wide=getComputedStyle($('intro')).position==='absolute';
  view.backdrop(shell.clientWidth,shell.clientHeight,w,h,stage.offsetLeft,stage.offsetTop,s.wide);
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
function interrupt(){
  contact=null;stage.dataset.near='';anim.clear();s.travel=-1;s.trace=1
}
function show(kind,n,label,question){
  interrupt();paired=false;solid=true;penView=0;
  Object.assign(s,startAngles[kind],{kind,miss:-1,pass:false,duo:false,mix:0});
  heading(n,label,question);tool('');
  stage.setAttribute('aria-label',label+'。拖动或按方向键旋转，按零复位。也可用下方按钮作答。')
}
function start(auto=true){
  show('box',1,'看包装盒','另一个三角形\n藏在哪儿？');
  tip('拖动旋转 · 点选面');
  controls('<div class="adjust"><button id="near">这一头</button><input type="range" id="height" min="0" max="100" step="1" aria-label="转动包装盒，从青色这一头到另一头"><button id="lift">另一头</button></div>'+cta('pick','选金点处'),
    {near:()=>turnBox(0),lift:()=>turnBox(100),pick:()=>choose({face:models[0].selected.i})});
  $('height').oninput=e=>turnBox(Number(e.target.value),true);
  voice.line('青色框里有一个三角形。转动包装盒，点出另一个三角形。',[505,44],auto);
  resize()
}
function turnBox(pct,manual=false){
  voice.startOnce();anim.delete('camera');s.miss=-1;
  const dest={az:pct*Math.PI/100,el:0,roll:0};
  if(manual){Object.assign(s,dest);redraw()}
  else camera(dest,820)
}
function tower(){
  show('tower',2,'看金字塔','四个三角形侧面\n都经过哪个点？');
  tip('拖动旋转 · 点选顶点');
  controls(answer('bottom','底面上的点','base')+answer('top','塔尖','peak'),{
    bottom:()=>{
      const g=models[0];
      const z=g.verts.slice(0,4).map(v=>v[2]);
      choose({vertex:z.indexOf(Math.max(...z))})
    },
    top:()=>choose({vertex:4})
  });
  voice.line('看这座金字塔。点一点，哪一个金点在四个三角形侧面上？',[505,7]);
  resize()
}
function pencil(){
  show('pen',3,'看铅笔','这支铅笔的笔杆\n像哪一类？');
  tip('拖动旋转');
  controls(answer('prism','棱柱','column')+answer('cone','棱锥','pyramid'),{
    prism:()=>prove(),
    cone:()=>{
      $('cone').classList.add('rethink');s.miss=1;
      observeEnd(1);
      voice.line('看这支没削过的铅笔。两头都有六边形，侧面会聚到一个点吗？',[505,115])
    }
  });
  penButton();
  voice.line('这支铅笔还没削过。看看笔杆的两头，它像棱柱还是棱锥？',[509,7]);
  resize()
}
function penButton(){
  tool(['看笔端','换一头','看整支'][penView],()=>observeEnd((penView+1)%3))
}
function observeEnd(n){
  penView=n;penButton();voice.startOnce();
  camera(n===0?startAngles.pen:{az:n===1?0:Math.PI,el:0,roll:0},n===2?1100:720)
}
function choose(hit){
  if(!hit||s.duo||s.pass||phase===3)return;
  if(phase===1){
    if(hit.face===1){prove();return}
    s.miss=hit.face;
    if(hit.face===0)voice.line('这是青色框标出的那一头。转一转，找出另一头的三角形。',[505,44]);
    else voice.line('沿着亮起的边数一数，这个面有四条边。再转一转，找三角形。',[505,44])
  }else{
    if(hit.vertex===4){prove();return}
    if(hit.vertex===undefined){
      voice.line('你点到了一个面。沿着它的边找，点一下几个面相交的金点。',505);return
    }
    s.miss=hit.vertex;
    camera({az:[-2.35,2.35,.79,-.79][hit.vertex],el:.29,roll:0},540);
    $('bottom').classList.add('rethink');
    voice.line('这里有两个三角形侧面相交。找一找，哪一点能碰到四个侧面？',[505,115])
  }
  redraw()
}
const evidence={
  box:['三棱柱','两个三角形底面','两个三角形底面互相平行，平移后完全重合。这个包装盒像三棱柱。'],
  tower:['四棱锥','四个侧面\n共用一个顶点','四个三角形侧面交在同一个顶点。底面是四边形，这座塔像四棱锥。'],
  pen:['六棱柱','两个六边形底面','笔杆两端是互相平行、能完全重合的六边形。所以笔杆像六棱柱。']
};
function prove(){
  interrupt();s.pass=true;s.miss=-1;
  const [name,why,words]=evidence[s.kind];
  heading(phase,'认出'+name,why);
  tip('拖动旋转');
  const again=cta('again',phase===2?'再看交点':'再叠一次',false,'rewind');
  if(phase===3){
    try{localStorage.setItem(key,'1')}catch(_){}
    controls(again+cta('compare','并排对照',true)+cta('leave','完成'),{again:reveal,compare:compare,leave:finishLesson})
  }else{
    controls(again+cta('go',phase===1?'看金字塔':'看铅笔',true),{again:reveal,go:phase===1?tower:pencil})
  }
  voice.line(words,504);
  resize();reveal()
}
function modeButton(){tool(solid?'看图形':'看实物',toggleMaterial)}
function stopProof(){
  anim.delete('proof');anim.delete('surface');s.travel=-1;s.trace=1
}
function toggleMaterial(){
  stopProof();solid=!solid;modeButton();
  change('surface',{mix:solid?0:1},510)
}
function reveal(){
  stopProof();solid=false;modeButton();
  const point=s.kind==='tower';
  s.trace=point?0:1;
  camera(explainAngles[s.kind],950);
  change('surface',{mix:1},720);
  // A congruent copy follows the lateral edges, or four lights converge on a single apex.
  animate('proof',3210,(t,p)=>{
    const u=ease(clip((p-.30)/.53,0,1));
    if(point)s.trace=u;
    else s.travel=p<.30||p===1?-1:u
  })
}
function compare(){
  interrupt();paired=false;
  Object.assign(s,front,{duo:true,pass:true,mix:0,miss:-1});
  heading(3,'并排对照','都像三角形，\n就一样吗？');
  stage.setAttribute('aria-label','并排的包装盒和金字塔。拖动或按方向键一起旋转，按零回到正面。');
  tip('拖动一起转');tool('');
  controls(cta('showPair','一起转过来',true,'turn')+cta('leave','完成'),{showPair:()=>turnPair(false),leave:finishLesson});
  voice.line('正对着看，两个轮廓都是三角形。一起转过来，看看它们有什么不同。',[505,115]);
  resize()
}
function turnPair(manual){
  if(paired)return;
  paired=true;
  if(!manual)camera(turned,1650);
  animate('surface',manual?550:1750,(t,p)=>s.mix=ease(clip(manual?p:(p-.25)/.75,0,1)));
  heading(3,'并排对照','左边看两端，\n右边看顶点');
  controls(cta('front','再看正面')+cta('repeat','再来一次')+cta('done','完成',true),{front:compare,repeat:()=>start(),done:finishLesson});
  voice.line('左边的两个三角形底面平行，能重合。右边的三角形侧面都交在同一个顶点。',115);
  resize()
}
function finishLesson(){interrupt();leave();location.href=destination}
function resetView(){
  if(s.duo){compare();return}
  if(!s.pass)s.miss=-1;
  if(phase===3&&!s.pass){penView=0;penButton()}
  camera((s.pass?explainAngles:startAngles)[s.kind],690)
}
$('reset').onclick=resetView;
function orbit(dx,dy){
  anim.delete('camera');
  if(s.duo&&!paired){
    turnPair(true);
    if(Math.abs(dx)<.003){s.az=.26}
  }
  if(!s.pass){
    if(phase===3&&penView){penView=0;penButton()}
    if(phase===1)s.miss=-1
  }
  s.az=wrap(s.az-dx*4.8);
  s.el=clip(s.el+dy*3.5,s.kind==='tower'&&!s.duo?-.53:-1.17,s.kind==='tower'&&!s.duo?.87:1.17);
  redraw()
}
function locate(e){
  if(s.pass||phase===3||!models[0])return null;
  const box=stage.getBoundingClientRect();
  return art.hit(models[0],e.clientX-box.left,e.clientY-box.top)
}
stage.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||e.target.closest('button'))return;
  contact={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
  stage.setPointerCapture(e.pointerId)
});
stage.addEventListener('pointermove',e=>{
  const d=contact;
  if(!d){
    if(e.pointerType==='mouse')stage.dataset.near=locate(e)?'pick':'';
    return
  }
  if(d.id!==e.pointerId)return;
  const x=e.clientX-d.x,y=e.clientY-d.y;
  if(!d.moved){
    if(Math.hypot(x,y)<6)return;
    d.moved=true;
    if(!s.duo)voice.startOnce()
  }
  d.x=e.clientX;d.y=e.clientY;
  const scale=Math.min(w,h);
  orbit(x/scale,y/scale)
});
function endPointer(e){
  if(!contact||e.pointerId!==contact.id)return;
  const tap=!contact.moved&&e.type==='pointerup';contact=null;
  if(!tap)return;
  const hit=locate(e);
  if(hit)choose(hit);
  else if(s.duo&&!paired)turnPair(false);
  else voice.startOnce()
}
for(const name of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(name,endPointer);
stage.addEventListener('keydown',e=>{
  if(e.target!==stage)return;
  if(e.key==='0'){resetView();return}
  if(e.key==='Enter'||e.key===' '){
    e.preventDefault();
    if(s.duo&&!paired)turnPair(false);
    else if(phase===1&&!s.pass)choose({face:models[0].selected.i});
    return
  }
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
