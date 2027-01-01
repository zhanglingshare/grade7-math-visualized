(()=>{
'use strict';
const $=id=>document.getElementById(id),items=[...(window.fieldItems||[]),...window.reviewItems].sort((a,b)=>a.ch-b.ch),scenes=window.FloatLab;
const names=['有理数','有理数的运算','代数式','整式的加减','一元一次方程','几何图形初步'];
const chapter=i=>'第'+'一二三四五六'[i-1]+'章 · '+names[i-1];
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const pad=n=>String(n).padStart(2,'0');
const fmt=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 .replace(/\(([^()\/]+)\)\/(\d+(?:\.\d+)?)|(\d+|x)\/(\d+)/g,(_,a,b,c,d)=>'<span class="frac"><span>'+(a||c)+'</span><span>'+(b||d)+'</span></span>')
 .replace(/\[([^\]]+)\]/g,'<mark>$1</mark>').replaceAll('~','<br>');
const stepText=s=>q.id==='b20'?fmt(s).replace(/(80−50|x−50)/g,'<em class="cut">$1</em>'):fmt(s);
function diagram(id){
 if(id==='a4'){
  let cells='';
  [[0,1],[1,1],[2,1],[3,1],[1,0],[1,2]].forEach(([x,y],j)=>{
   cells+='<g transform="translate('+(x*27+1)+' '+(y*27+1)+')"><rect width="27" height="27" fill="'+([0,2].includes(j)?'#ffe295':'#eff5ee')+'" stroke="#735c36"/><text x="13.5" y="19.5" font-size="17" text-anchor="middle" fill="#153933">'+'东江岸水风月'[j]+'</text></g>'
  });
  return '<svg class="mini" role="img" aria-label="横排从左到右是东、江、岸、水。风在江上面，月在江下面。" viewBox="0 0 110 83">'+cells+'</svg>'
 }
 if(id==='b19.2')return '<svg class="baseAB" role="img" aria-label="同一直线上的 A、B 两点，相距 12 厘米" viewBox="0 0 314 46"><path d="M10 32H304" stroke="#166253" stroke-width="2"/><circle cx="82" cy="32" r="4" fill="#166253"/><circle cx="232" cy="32" r="4" fill="#166253"/><g text-anchor="middle" font-size="17" fill="#173f36"><text x="82" y="22">A</text><text x="232" y="22">B</text><text x="157" y="22" font-size="15">12 厘米</text></g></svg>';
 return ''
}
const relatedMocks={a1:'A1',b6:'B8','a16.1':'A16',b3:'B5',a6:'B4',b4:'B7',b7:'A7',a12:'A8','a17.2':'A17',b20:'B21'};
const src=q=>'卷'+(q.paper===1?'一':'二')+'第 '+q.number+' 题'+(q.part?'（'+q.part+'）':'');
const read=(key,alt)=>{try{return JSON.parse(localStorage.getItem('lin-mistakes-1-'+key))??alt}catch{return alt}};
const write=(key,v)=>{try{localStorage.setItem('lin-mistakes-1-'+key,JSON.stringify(v))}catch{}};
const raw=read('marked',[]),marked=new Set(items.map(q=>q.id).filter(key=>Array.isArray(raw)&&raw.includes(key)));
const params=new URLSearchParams(location.search);
const inClass=window.parent!==window&&params.has('lesson');
const onlySix=params.get('unit')==='6';
if(onlySix){
 $('home').href='../ct1212-chapter6/?mode=review';
 $('home').querySelector('span').textContent='第六章';
 $('home').setAttribute('aria-label','返回第六章易错题');
 $('listTitle').textContent='第六章 · 易错题';
 $('chapters').style.display='none';
}
const groups={
 all:['every','全部',a=>true],
 source:['sourced','公开选题',a=>!!a.meta],
 errors:['mistyped','错例与错解',a=>a.meta&&['c','e','w','r','i','d'].includes(a.meta.type)],
 mock:['practice','模拟',a=>!a.meta],
 marked:['marked','标记再看',a=>marked.has(a.id)]
};
const labs=window.LifeBench;
let experiment=!!labs&&params.get('view')!=='paper';
if(labs){
 $('modes').hidden=false;$('interests').hidden=onlySix;
 $('interests').innerHTML=labs.topics.map((name,t)=>'<button id="interest'+t+'">'+name+'</button>').join('');
 labs.topics.forEach((name,t)=>groups['theme'+t]=['interest'+t,name,a=>labs.all[a.id]?.topic===t]);
}
let setting=null, grab=null, value=0, state={}, focusedId='';
const activeLab=()=>!!(experiment&&setting);
// Only one explicit replay can run. A pause preserves the fold or assembly
// position. A cancelled snap always leaves the selected brick layout intact.
let labFrame=0;
function haltLab(){
 if(!labFrame)return;
 cancelAnimationFrame(labFrame);labFrame=0;
 if(setting.motion)$('demoRun').textContent='继续';
 if(state.seated!=null){
  delete state.seated;
  if(activeLab())$('labArt').innerHTML=labs.sample(q.id,value,state).svg
 }
}
function animateLab(duration,update){
 let start,last=-Infinity;
 const frame=stamp=>{
  if(start==null)start=stamp;
  const t=Math.min(1,(stamp-start)/duration);
  labFrame=t===1?0:requestAnimationFrame(frame);
  if(stamp-last>=32||t===1){last=stamp;update(t)}
 };
 labFrame=requestAnimationFrame(frame)
}
function toggleDemo(){
 if(labFrame){haltLab();return}
 const from=state.phase<1?state.phase:0;
 state.phase=from;
 animateLab(setting.motion.duration*(1-from),t=>{
  state.phase=t===1?1:from+t*(1-from);
  readLab(value,false)
 });
 readLab(value,false)
}
function seekDemo(pos){
 haltLab();state.phase=Math.max(0,Math.min(1,pos));readLab(value,false)
}
function chooseBlocks(k){
 const old=state.kind??0;
 haltLab();state.kind=k;
 const start=Number(old===1||old===2);
 if(old!==k&&(old>>1)===(k>>1)&&!reduce?.matches&&!(k>=2&&value===2)){
  state.seated=start;
  animateLab(560,t=>{
   if(t===1)delete state.seated;
   else state.seated=start+(1-2*start)*t*t*(3-2*t);
   $('labArt').innerHTML=labs.sample(q.id,value,state).svg
  })
 }
 readLab(value,false)
}
function rotateBlocks(angle){
 state.yaw=((angle%360)+360)%360;
 $('labArt').innerHTML=labs.sample(q.id,value,state).svg
}
function changeY(y){
 const {min,max}=setting.aux;
 state.y=Math.max(min,Math.min(max,Math.round(y)));
 state.flip=false;state.slip=false;
 readLab(value)
}
function readLab(x,manual=true){
 const p=setting;
 if(manual){haltLab();if(p.motion)state.phase=1}
 value=+(p.min+Math.round((Math.max(p.min,Math.min(p.max,x))-p.min)/p.step)*p.step).toFixed(5);
 const result=labs.sample(q.id,value,state);
 if(p.motion){
  const t=state.phase??1,label=p.motion.label(t,value),percent=Math.round(t*100);
  $('demoRun').textContent=labFrame?'暂停':t>0&&t<1?'继续':p.motion.play;
  $('demoRange').value=percent;
  $('demoRange').setAttribute('aria-valuetext',label+'，'+percent+'%');
  $('demoPhase').textContent=label
 }
 if(p.kinds)p.kinds.forEach((_,k)=>$('op'+k).setAttribute('aria-pressed',String((state.kind??0)===k)));
 if(p.routes)p.routes.forEach((_,k)=>$('route'+k).setAttribute('aria-pressed',String((state.route??0)===k)));
 if(p.aux){
  const y=state.y??p.aux.start;
  $('positions').hidden=!!state.flip;
  $('compareSlip').hidden=!state.flip;
  $('compareSlip').textContent=state.slip?'改回正确符号':'试试漏掉负号';
  $('compareSlip').setAttribute('aria-pressed',String(!!state.slip));
  $('auxKnob').value=y;
  $('lessY').disabled=y===p.aux.min;$('moreY').disabled=y===p.aux.max;
  $('auxValue').textContent=String(y).replace('-','−')
 }
 $('knob').value=value;
 $('knob').setAttribute('aria-valuetext',result.value);
 $('knobValue').textContent=result.value;
 $('less').disabled=value<=p.min;$('more').disabled=value>=p.max;
 $('labArt').innerHTML=result.svg;
 $('labArt').setAttribute('aria-label',(state.weigh?'天平验算':p.place)+'。'+p.control+' '+result.value+'。'+result.title);
 for(const [id,str] of [['labCaption',result.title],['equation',result.math],['liveTip',result.hint],['labTrap',result.trap]]){
  if($(id).textContent!==str)$(id).textContent=str
 }
 for(const b of $('positions').children)b.setAttribute('aria-pressed',String(+b.dataset.to===value));
 if(p.flip){
  $('flipLab').textContent=p.flip[Number(!!state.flip)];
  $('flipLab').setAttribute('aria-pressed',String(!!state.flip));
 }
 if(q.id==='cube'){
  $('lift').textContent=state.out?'装回红箱':'移走红箱';
  $('lift').setAttribute('aria-pressed',String(!!state.out))
 }
}
function labView(){
 setting=labs?.all[q.id]||null;
 if(!labs)return;
 if(focusedId!==q.id){value=setting?.start??0;state={};focusedId=q.id}
 const active=activeLab(),weigh=!!(active&&setting.weigh&&state.weigh);
 $('work').classList.toggle('live',active);$('work').classList.toggle('crate',q.id==='cube');
 $('stage').classList.toggle('workshop',active&&!!(setting.motion||setting.kinds||setting.aux));
 $('tryLab').setAttribute('aria-pressed',String(active&&!weigh));
 $('tryScale').hidden=!setting?.weigh;
 $('tryScale').setAttribute('aria-pressed',String(weigh));
 $('tryPaper').setAttribute('aria-pressed',String(!active));
 $('tryLab').disabled=!setting;
 $('typeLabel').textContent=weigh?'代回验算':active?'情境试算':tagFor(q);
 $('topic').textContent=weigh?setting.equation:active?setting.title:q.title;
 $('setting').textContent=weigh?'天平 · 比较两边的数':active?setting.place:q.scene||scenes.place(q.id);
 $('dragHint').textContent=active&&!weigh?(q.id==='cube'?'拖动旋转 · 点一下拆装':setting.dragHint||'左右拖动'):'左右拖动';
 if(!active)return;
 if(q.id==='sign'&&state.quick)setting={...setting,max:5,marks:[['起点',0],['追平',3],['终局',5]]};
 const p=setting;
 $('labMotion').hidden=!p.motion;
 $('brickOps').hidden=$('spinLab').hidden=!p.kinds;
 if(p.motion)$('demoRange').setAttribute('aria-label',p.motion.name||(q.id==='fold'?'折纸进度':'组装进度'));
 $('routes').hidden=!p.routes;$('positions').hidden=false;$('compareSlip').hidden=true;
 if(p.routes)p.routes.forEach((name,k)=>$('route'+k).textContent=name);
 $('auxRail').hidden=!p.aux;
 if(p.aux){
  $('auxKnob').min=p.aux.min;$('auxKnob').max=p.aux.max
 }
 $('contextLabel').textContent=weigh?'验算方法':'模拟情境';
 $('scenario').textContent=weigh?'把实验里的 x 代回原题化简后的等式。天平只表示数的大小，数大的一边下沉。':p.prompt;
 $('flipLab').hidden=!p.flip||weigh;
 $('race').hidden=q.id!=='sign';
 $('race').textContent=state.quick?'换长局':'连追五分';
 $('race').setAttribute('aria-label',state.quick?'换到 14 比 12 那一局':'换到连拿五分那一局');
 if(q.id==='sign')$('setting').textContent=state.quick?'乒乓球 · 连拿五分':'乒乓球 · 追到 14 比 12';
 $('paperName').textContent=q.title;
 $('labArt').style.backgroundImage='url("'+p.image+'")';
 $('lift').hidden=q.id!=='cube';
 $('knobName').textContent=weigh?'试放 x':p.control;
 for(const k of ['min','max','step'])$('knob')[k]=p[k];
 $('positions').innerHTML=p.marks.map(([name,s])=>'<button data-to="'+s+'">'+name+'</button>').join('');
 for(const b of $('positions').children)b.onclick=()=>{if(q.id==='cube')state.pitch=+b.dataset.to===45?28:-28;readLab(+b.dataset.to)};
 readLab(value,false)
}
function setMode(liveMode,weigh=false){
 if(liveMode===experiment&&!!state.weigh===weigh)return;
 state.weigh=weigh;
 experiment=liveMode;stop();grab=null;drag=null;
 labView();locationForQuestion();
 if(!activeLab()){
   if(t>=1||t===0)render(reduce?.matches?stops[0]:0);
   if(!reduce?.matches)play()
 }
 if(!big&&window.scrollY>0)window.scrollTo(0,0)
}
if(labs){
 $('demoRun').onclick=toggleDemo;
 $('auxKnob').oninput=e=>changeY(+e.target.value);
 $('compareSlip').onclick=()=>{state.slip=!state.slip;readLab(value)};
 $('lessY').onclick=()=>changeY((state.y??setting.aux.start)-1);
 $('moreY').onclick=()=>changeY((state.y??setting.aux.start)+1);
 for(let k=0;k<3;k++)$('route'+k).onclick=()=>{state.route=k;readLab(value)};
 $('demoRange').oninput=e=>seekDemo(+e.target.value/100);
 for(let k=0;k<4;k++)$('op'+k).onclick=()=>chooseBlocks(k);
 $('spinLab').onclick=()=>rotateBlocks((state.yaw??30)+90);
 $('tryLab').onclick=()=>setMode(true);
 $('tryScale').onclick=()=>setMode(true,true);
 $('flipLab').onclick=()=>{
  state.flip=!state.flip;state.slip=false;readLab(value);
  if(q.id==='shift'&&!reduce?.matches)toggleDemo()
 };
 $('tryPaper').onclick=$('toPaper').onclick=()=>setMode(false);
 $('knob').oninput=e=>readLab(+e.target.value);
 $('less').onclick=()=>readLab(value-setting.step);$('more').onclick=()=>readLab(value+setting.step);
 $('race').onclick=()=>{
  const end=value===setting.max;
  state.quick=!state.quick;
  value=end?(state.quick?5:9):Math.min(value,3);
  labView()
 };
 $('resetLab').onclick=()=>{haltLab();state={weigh:!!state.weigh};value=setting.start;labView()};
 $('lift').onclick=()=>{state.out=!state.out;
   state.toss=!reduce?.matches&&value>0&&value<90&&(state.pitch??28)>0;
   readLab(value);state.toss=false};
 const art=$('labArt');
 // Use the actual SVG viewport, including letterboxing in the expanded view.
 const scenePoint=e=>{
  const {left,top,width,height}=art.getBoundingClientRect(),unit=Math.min(width/900,height/600);
  return [450+(e.clientX-left-width/2)/unit,300+(e.clientY-top-height/2)/unit]
 };
 art.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  grab={x:e.clientX,y:e.clientY,v:value,pitch:state.pitch??28,drag:false};
  if(setting.aux){
   const [u,v]=scenePoint(e);
   if(v>=125&&v<340)grab.ticket=true;
   if(v>=340&&v<=500){
    grab.startYValue=state.flip?0:state.y??setting.aux.start;
    grab.startU=u
   }
  }
  if(setting.kinds||setting.motion){
   const [u,v]=scenePoint(e);
   if(v>=120&&v<=510){
    if(setting.kinds)grab.yaw=state.yaw??30;
    if(setting.transfer)grab.transfer=setting.transfer(u,v);
    grab.demo=!!setting.motion;
    grab.scrub=q.id==='fold'
   }
  }
  if(!state.weigh&&(setting.onTrack||setting.tapHeight)){
   const [u,v]=scenePoint(e);
   grab.direct=(setting.onTrack||setting.tapHeight)(u,v);
   if(grab.direct!=null&&setting.onTrack)grab.trackY=v;
  }
  art.setPointerCapture(e.pointerId)
 };
 art.onpointermove=e=>{
  if(!e.isPrimary||!grab)return;
  const dx=e.clientX-grab.x,dy=e.clientY-grab.y,cube=q.id==='cube';
  if(!grab.drag&&Math.max(Math.abs(dx),cube?Math.abs(dy):0)<5)return;
  grab.drag=true;
  if(grab.startYValue!=null){
   changeY(grab.startYValue+(scenePoint(e)[0]-grab.startU)/setting.aux.stepWidth(value));
   return
  }
  if(grab.yaw!=null){rotateBlocks(grab.yaw+dx*270/art.clientWidth);return}
  if(grab.scrub){seekDemo((scenePoint(e)[0]-30)/840);return}
  if(grab.trackY!=null){readLab(setting.onTrack(scenePoint(e)[0],grab.trackY));return}
  if(cube)state.pitch=Math.max(-74,Math.min(76,grab.pitch-dy*170/art.clientWidth));
  const u=grab.v+dx*(setting.max-setting.min)/(art.clientWidth*.77);
  readLab(cube?((u+135)%360+360)%360-135:u);
 };
 art.onpointerup=e=>{
  if(!grab||!e.isPrimary)return;
  if(!grab.drag&&Math.abs(e.clientY-grab.y)<7){
   if(grab.yaw!=null)chooseBlocks((state.kind??0)^1);
   else if(grab.transfer)readLab(value+grab.transfer);
   else if(grab.ticket)$('flipLab').click();
   else if(grab.startYValue!=null)changeY(grab.startYValue+(scenePoint(e)[0]<450?-1:1)*(value<0?-1:1));
   else if(q.id==='cube')$('lift').click();
   else if(grab.direct!=null)readLab(grab.direct);
   else if(grab.demo)toggleDemo();
   else if(setting.max-setting.min<=3*setting.step)readLab(value>=setting.max?setting.min:value+setting.step);
   else readLab(setting.min+Math.max(0,Math.min(1,(e.clientX-art.getBoundingClientRect().left)/art.clientWidth))*(setting.max-setting.min))
  }
  grab=null
 };
 art.onpointercancel=art.onlostpointercapture=()=>{grab=null}
}


const sixOrder=['cube','a4','ray','leaf','sticks','b19.2','minutes','compass','outer','pair','fold'];
const sixItems=onlySix?items.filter(a=>a.ch===6).sort((a,b)=>sixOrder.indexOf(a.id)-sixOrder.indexOf(b.id)):null;
const pool=(g,ch=0)=>(sixItems||items).filter(a=>(onlySix||!ch||a.ch===ch)&&groups[g][2](a));
let group=Object.prototype.hasOwnProperty.call(groups,params.get('group'))?params.get('group'):'all';
let ch=onlySix?6:/^[1-6]$/.test(params.get('ch'))?+params.get('ch'):0;
const legacy=window.reviewItems[Number(params.get('q'))-1];
function initial(){
 if(!pool(group,ch).length&&!onlySix)ch=0;
 if(!pool(group,ch).length)group='all';
 const start=legacy?.id||params.get('case')||(!params.has('pick')&&!params.has('group')&&!ch?read('resume',''):'');
 const found=pool(group,ch).find(a=>a.id===(start||(!params.has("pick")&&!params.has("group")&&!ch&&experiment?"cube":"")))||pool(group,ch)[0];
 return items.indexOf(found)
}
const sourceNotes={
 i:'这是公开研究中六年级学生接受整数大小访谈时的回答，见表 1 附近第 21 轮访谈。按本册“有理数大小比较”归类，不能用来推算中国七年级的错误率。',
 d:'论文第 3 节引述了这个算式和错误的合并步骤。图中圈数、配对、代值检查由教室补充，不是受访者的原始作答。',
 a:'原讲评记录了混米题和错选的编号，未能核清原选项图片。这里用“直接平均单价”作对照示意，不计入有明确错法的题组。',
 r:'原卷把这个说法列为选项。下方研究的文献综述专门提到，把 −a 一概看成负数，是教师观察到的一种误解。研究没有给出这道试题的错误率。',
 c:'老师记录了课堂上的实际回答。这里重述了当时的提问，用数轴解释原因。',
 e:'原文讲过这道题及相关误区。错法和讲法经整理，图中试算用来帮助理解。',
 w:'题目本身就给了一份带错误的解题过程，要求找出错误。这是卷中设问，不是学生答卷。',
 o:'从原卷的判断或选择题里抽出一个说法来辨析。错法是讲解示意，原卷不提供选择人数。',
 p:'题目取自公开试卷。这里的错法是为讲清易错点而推演的，不能据此判断有多少同学答错。'
};
const tagFor=a=>a.meta?.kind||'教室模拟';
function showEvidence(){
 stop();
 const {name,no,url,kind,type}=q.meta;
 const anchor=(url,label)=>'<a href="'+url.replaceAll('&','&amp;')+'" target="_blank" rel="noopener noreferrer">'+label+icon('out')+'</a>';
 $('reference').innerHTML='<strong>'+kind+' · '+no+'</strong><h3>'+name+'</h3><p>'+(q.id==='both'?'原文网页没有完整显示去分母前的分式。本题只取原文能核对的右边常数、同乘 24、去分母后的错式和正解。':q.id==='fold'?'原文例 3 沿两条折痕折叠。依据讲评中 128° 减去 18° 的位置关系重新绘图，并把图上先后顺序写入题干。':sourceNotes[type])+'</p>'+anchor(url,'查阅原材料')+
 q.extra.map(([short,title,url])=>'<section><p>相关资料 · '+title+'</p>'+anchor(url,'查阅'+short)+'</section>').join('');
 $('evidence').showModal();$('evidence').scrollTop=0
}
$('trace').onclick=showEvidence;
$('done').onclick=()=>$('evidence').close();
$('why').onclick=()=>{
 const open=$('proof').hidden;
 $('why').setAttribute('aria-expanded',String(open));$('why').textContent=open?'收起验算':'怎么验';$('proof').hidden=!open
};
if(inClass){
 $('home').querySelector('span').textContent='回到课堂';$('home').setAttribute('aria-label','回到课堂');
 $('home').onclick=e=>{e.preventDefault();window.parent.postMessage('lin-close-life',location.origin)}
}
const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)');
const stops=[.235,.575,1],duration=15600;
let live='',i=0,q,t=0,phase=-1,playing=false,id=0,beg=0,lastFrame=-1,big=false;
const drawer=$('drawer');
function render(v){
 t=Math.min(1,Math.max(0,v));
 const k=scenes.step(t);
 if(phase!==k){
  phase=k;
  [...$('stops').children].forEach((b,j)=>{
   if(k===j)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
   $('explain').children[j].classList.toggle('active',j===k)
  });
  $('part').textContent='第 '+(k+1)+' 步';
  $('scrub').setAttribute('aria-valuetext','第'+(k+1)+'步，'+q.frames[k][0]);
  $('drawing').setAttribute('aria-label',(q.scene||scenes.place(q.id))+'。'+q.frames[k].join('。'))
 }
 const hint=scenes.link(q.id,t);
 if(hint!==live){
  live=hint;
  $('linked').textContent=live;
  $('linked').hidden=!live
 }
 $('drawing').innerHTML=scenes.art(q,t);
 const v1000=Math.round(t*1000);
 $('scrub').value=v1000;$('scrub').style.setProperty('--at',v1000/10+'%')
}
function sync(){
 $('run').innerHTML=icon(playing?'pause':t>=1?'again':'play')+(playing?'暂停演示':t>=1?'再看一遍':t===0?'播放演示':'继续演示')
}
function stop(){
 haltLab();
 if(id)cancelAnimationFrame(id);
 id=0;playing=false;sync()
}
function tick(stamp){
 id=0;if(!playing)return;
 if(stamp-lastFrame>=1000/30-1){
  render((stamp-beg)/duration);lastFrame=stamp
 }
 if(t>=1){stop();return}
 id=requestAnimationFrame(tick)
}
function play(){
 if(activeLab()||playing||drawer.open||$('evidence').open)return;
 if(t>=1)render(0);
 playing=true;sync();beg=performance.now()-t*duration;lastFrame=-1;id=requestAnimationFrame(tick)
}
function seek(v){stop();render(v);sync()}
const toggle=()=>playing?stop():play();
$('run').onclick=toggle;$('replay').onclick=()=>{seek(0);play()};
$('flat').onclick=()=>seek(0);
$('scrub').oninput=e=>seek(Number(e.target.value)/1000);
$('scrub').onpointerdown=stop;
let drag=null;
$('drawing').onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return;
 drag={x:e.clientX,y:e.clientY,t,moved:false};$('drawing').setPointerCapture(e.pointerId)
};
$('drawing').onpointermove=e=>{
 if(!drag||!e.isPrimary)return;
 const dx=e.clientX-drag.x;
 if(!drag.moved&&(Math.abs(dx)<6||Math.abs(dx)<Math.abs(e.clientY-drag.y)))return;
 drag.moved=true;
 seek(drag.t+dx/($('drawing').clientWidth*.67))
};
$('drawing').onpointerup=e=>{
 if(drag&&e.isPrimary&&!drag.moved&&Math.abs(drag.y-e.clientY)<7)toggle();drag=null
};
$('drawing').onpointercancel=()=>{drag=null};
$('drawing').setAttribute('role','img');
function markLabel(){
 const has=marked.has(q.id);
 $('save').setAttribute('aria-pressed',String(has));$('save').title=has?'取消标记':'标记这道题';
 $('save').setAttribute('aria-label',has?'取消标记':'标记再看');
 $('save').querySelector('span').textContent=has?'已标记':'标记再看'
}
$('save').onclick=()=>{
 if(marked.has(q.id))marked.delete(q.id);else marked.add(q.id);
 write('marked',[...marked]);markLabel();if(group==='marked'&&!marked.has(q.id)){group='all';locationForQuestion()}
};
function board(expand){
 $('allsteps').setAttribute('aria-expanded',String(expand));$('allsteps').textContent=expand?'只看这步':'展开三步';
 $('explain').classList.toggle('open',expand)
}
$('allsteps').onclick=()=>board(!$('explain').classList.contains('open'));
function question(n){
 stop();drag=null;grab=null;phase=-1;i=(n+items.length)%items.length;q=items[i];
 document.title=q.title+' · 易错题复习 · 七年级上册';
 $('origin').hidden=!!q.meta;
 $('trace').hidden=$('slip').hidden=$('why').hidden=!q.meta;
 $('proof').hidden=true;$('why').setAttribute('aria-expanded','false');$('why').textContent='怎么验';
 if(q.meta){
  const {short,no,type}=q.meta;
  $('trace').textContent=short+' · '+no+' ↗';
  $('trace').setAttribute('aria-label','查出处，'+short+' '+no);
  $('wrong').innerHTML=fmt(q.trap);
  $('fault').textContent=({i:'访谈回答',d:'研究错例',r:'常见误解',c:'课堂回答',w:'卷中错解',e:'错法对照'})[type]||'错法示意';
  const alt=onlySix?null:items.find(a=>a.id===q.match?.key);
  $('proof').innerHTML=fmt(q.proof)+(alt?'<section>'+fmt(q.match.note)+'<a href="?case='+alt.id+'&amp;group=source'+(inClass?'&amp;lesson=1':'')+'">对照第'+'一二三四五六'[alt.ch-1]+'章 · '+fmt(alt.title)+icon('out')+'</a></section>':'')
 }else{
  const related=relatedMocks[q.id];
  const target=related?('paper='+(related[0]==='A'?1:2)+'&q='+related.slice(1)):'paper='+q.paper+'&q='+q.number;
  $('origin').href='../semester1/?unit='+q.ch+'&path=full&'+target;
  const note=related?'往期题 · 看同类题':'模拟'+src(q);
  $('origin').innerHTML=note+icon('out');$('origin').setAttribute('aria-label',note)
 }
 $('chapter').textContent=chapter(q.ch);
 $('setting').textContent=q.scene||scenes.place(q.id);
 $('topic').textContent=q.title;
 const club=scenes.club(q.id);
 $('stage').classList.toggle('club',club);$('stage').classList.toggle('river',q.id==='boat');
 $('drawing').title=q.id==='b20'?'左右拖动画面，比较两张账单':q.id==='a4'?'左右拖动画面，慢慢折纸盒':'轻点暂停，左右拖动画面';
 $('flat').textContent=club||q.id==='boat'?'回到开头':'放回纸上';
 const questionText=q.id==='a16.1'?q.stem.replace('− (−12)','[− (−12)]'):q.stem;
 $('stem').innerHTML=(q.id==='a4'?diagram(q.id):'')+fmt(questionText)+(q.id==='b19.2'?diagram(q.id):'');
 $('choices').className=q.choices.some(c=>c.length>5)?'wide':'';
 $('choices').innerHTML=q.choices.map((c,i)=>'<span><b>'+'ABCD'[i]+'</b>'+fmt(c)+'</span>').join('');
 $('warn').textContent=q.warn;
 $('stops').innerHTML=q.frames.map(([word],j)=>'<button aria-label="第'+(j+1)+'步 '+word+'"><small>0'+(j+1)+'</small>'+word+'</button>').join('');
 $('explain').innerHTML=q.frames.map(([word,math,why],j)=>'<div class="line"><i>0'+(j+1)+'</i><b>'+stepText(math)+'</b><p>'+stepText(why)+'</p></div>').join('');
 [...$('stops').children].forEach((el,j)=>el.onclick=()=>seek(stops[j]));
 labView();locationForQuestion();
 markLabel();board(false);
 if(window.scrollY>0)window.scrollTo(0,0);
 if(activeLab()){t=0;return}
 if(reduce?.matches){seek(stops[0])}else{render(0);if(!document.hidden)play();else sync()}
}
function locationForQuestion(){
 const seq=pool(group,ch),n=seq.indexOf(q),old=window.reviewItems.indexOf(q);
 $('counter').innerHTML=(ch?'本章 ':'')+'<b>'+pad(n+1)+'</b> / '+pad(seq.length);
 $('counter').setAttribute('aria-label','打开选题，当前为'+(ch?chapter(ch):'全册')+'，'+groups[group][1]+'第'+(n+1)+'题，共'+seq.length+'题');
 $('size').textContent=onlySix?pool('all').length:items.length;
 $('prev').disabled=$('nextQ').disabled=seq.length<2;
 const query=new URLSearchParams();
 if(old<0)query.set('case',q.id);
 else{query.set('q',old+1);if(!onlySix)write('last',old+1)}
 if(ch)query.set('ch',ch);
 if(group!=='all')query.set('group',group);
 if(labs&&!experiment)query.set('view','paper');
 else if(activeLab()&&state.weigh)query.set('view','scale');
 if(inClass)query.set('lesson',1);
 if(onlySix){
  query.set('unit','6');
  try{
   const seen=JSON.parse(localStorage.getItem('lin6-seen-v3')||'{}');
   seen['r-'+q.id]=Date.now();localStorage.setItem('lin6-seen-v3',JSON.stringify(seen))
  }catch{}
 }else write('resume',q.id);
 try{history.replaceState(null,'',location.pathname+'?'+query.toString())}catch{}
}
function advance(delta){
 const seq=pool(group,ch),n=seq.indexOf(q);
 question(items.indexOf(seq[(n+delta+seq.length)%seq.length]))
}
$('nextQ').onclick=()=>advance(1);$('prev').onclick=()=>advance(-1);
function list(g,c){
 const source=pool(g);
 if(onlySix)c=6;else if(!pool(g,c).length)c=0;
 for(const [key,[id,label]] of Object.entries(groups)){
  const b=$(id);
  b.setAttribute('aria-pressed',String(g===key));b.textContent=label+' '+pool(key).length;
  b.onclick=()=>list(key,key.startsWith('theme')?0:c)
 }
 const chapterId=Number(c)||q.ch;
 $('stepUp').innerHTML='<a href="../semester1/?path=mid&unit='+chapterId+'">第'+('一二三四五六'[chapterId-1])+'章 · 中档讲题 ›</a><a href="../semester1/?path=plus&unit='+chapterId+'&all=list">本章难题 ›</a>';
 for(const a of $('stepUp').children)if(inClass)a.target='_top';
 $('guide').textContent=onlySix?'点“原题讲解”看错在哪一步。点题目旁的出处，可以核对原材料。':({
  all:'可以按章节找题，也可以直接进球馆、去户外或拆一件东西。',
  source:'公开试卷和讲评文章都可以查出处。题目下方会标清错法的来历。',
  errors:'专看有材料记录的误解、课堂回答、讲评错例和试卷里给出的错误步骤。',
  mock:'这里有本期和往期模拟题。题目右上角可以打开原题或本期同类题。',
  marked:'把没想通的一步留在这里。下次可以只翻这些题。'
 })[g]||'可以跨章挑一个场景。点“原题讲解”看题目条件和林老师的三步板书。';
 $('chapters').innerHTML=['全册',...'一二三四五六'].map((label,k)=>{
  const n=pool(g,k).length;
  return '<button aria-pressed="'+(k===c)+'" '+(n?'':'disabled')+' aria-label="'+(k?chapter(k):'全册')+' '+n+'题">'+(k?label+'章':label)+'<small>'+n+'</small></button>'
 }).join('');
 [...$('chapters').children].forEach((el,k)=>el.onclick=()=>list(g,k));
 const rows=names.map((_,h)=>{
  if(c&&h+1!==c)return '';
  const part=source.filter(a=>a.ch===h+1);
  const links=part.map((a,j)=>'<button data-i="'+items.indexOf(a)+'"'+(q===a?' aria-current="true"':'')+'><small>'+pad(j+1)+'</small><span>'+(labs?.all[a.id]?'<i>'+labs.all[a.id].place+'</i>':'')+a.title+'</span>'+(marked.has(a.id)?icon('bookmark'):'')+'<em data-kind="'+(a.meta?.type||'mock')+'">'+tagFor(a)+'</em></button>').join('');
  return links?'<section class="unit"><h3>'+chapter(h+1)+'<span>'+part.length+' 题</span></h3>'+links+'</section>':''
 });
 $('catalog').innerHTML=rows.join('')||'<p class="empty">还没标记题目。想再看哪一道，点题目上方的书签就能留在这里。</p>';
 $('catalog').querySelectorAll('button').forEach(b=>b.onclick=()=>{group=g;ch=c;drawer.close();if(g.startsWith('theme'))experiment=true;question(+b.dataset.i)});
 drawer.scrollTop=0;$('catalog').scrollTop=0
}
$('choose').onclick=$('counter').onclick=()=>{stop();grab=null;list(group,ch);drawer.showModal();drawer.scrollTop=0};
$('hide').onclick=()=>drawer.close();
for(const d of [drawer,$('evidence')])d.onclick=e=>{if(e.target!==d)return;const b=d.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)d.close()};
function zoom(){
 big=!big;$('stage').classList.toggle('big',big);
 const words=big?'退出放大':'放大演示';
 $('zoom').title=words;$('zoom').setAttribute('aria-label',words);$('zoom').innerHTML=icon(big?'close':'expand');
 $('zoom').focus({preventScroll:true})
}
$('zoom').onclick=zoom;
document.addEventListener('keydown',e=>{
 if(drawer.open||$('evidence').open||e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.key==='Escape'){if(big)zoom();else stop();return}
 if(activeLab()){
  if(e.target===$('knob')||e.target===$('demoRange')||e.target===$('auxKnob'))return;
  if(e.code==='Space'&&e.target===document.body&&setting.motion){e.preventDefault();toggleDemo();return}
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();readLab(value+(e.key==='ArrowRight'?1:-1)*setting.step)}
  return
 }
 if(e.target===$('scrub'))return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();seek(stops[Math.min(2,Math.max(0,phase+(e.key==='ArrowRight'?1:-1)))])}
 if(e.code==='Space'&&e.target===document.body){e.preventDefault();toggle()}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
window.addEventListener('pagehide',stop);
question(initial());
if(params.get('view')==='scale'&&setting?.weigh)setMode(true,true);
if(params.get('pick')==='1')$('choose').onclick()
})();
