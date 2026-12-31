(()=>{
'use strict';
const $=k=>document.getElementById(k);
const src=window.LifeSources,models=window.LifeLab.models;
const params=new URLSearchParams(location.search);
const homeNo=Number(params.get('c'));
const original=Number.isInteger(homeNo)&&homeNo>0&&homeNo<=6?homeNo-1:0;
const scoped=Number.isInteger(homeNo)&&homeNo>0&&homeNo<=6,pool=scoped?[original]:models.map((_,k)=>k);
const inClass=window.parent!==window&&params.has('lesson');
const chapters='一二三四五六';
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
const icon=n=>'<svg aria-hidden="true"><use href="#'+n+'"/></svg>';
const menu=$('menu'),scene=$('draw'),slider=$('drag');
let i,task,source,value,pair,extra,drag=null,large=false,raf=0,playing=false,elapsed=0;
function closeLesson(){window.parent.postMessage('lin-close-life',location.origin)}
if(inClass){
 $('back').querySelector('span').textContent='回到课堂';
 $('back').setAttribute('aria-label','回到课堂');
 $('back').onclick=e=>{e.preventDefault();closeLesson()};
}
function stage(){
 const cur=task.calc(value,extra,pair);
 scene.innerHTML=window.LifeArt.art(i,cur,extra);
 scene.setAttribute('aria-label',task.place+'。'+task.label+task.value(value)+'。'+cur.live+'。'+cur.bottom);
 $('now').textContent=cur.live;
 $('work').innerHTML=cur.rows.map(([name,math],k)=>'<div class="working'+(i===3&&k===pair?' chosen':'')+'"><span>'+name+'</span><b>'+math+'</b></div>').join('');
 $('conclusion').textContent=cur.bottom;
 $('hint').textContent=cur.tip;
 $('switch').textContent=task.toggle[extra?1:0];
 $('switch').setAttribute('aria-pressed',String(extra));
 slider.value=value;
 slider.style.setProperty('--pos',100*(value-task.min)/(task.max-task.min)+'%');
 slider.setAttribute('aria-valuetext',task.value(value));
 $('value').textContent=task.value(value);
 [...$('choices').children].forEach((el,j)=>el.setAttribute('aria-pressed',String(task.stops[j][0]===(i===3?pair:value))))
}
function set(v,manual=false){
 const num=Math.max(task.min,Math.min(task.max,task.min+Math.round((v-task.min)/task.step)*task.step));
 if(!Number.isFinite(num))return;
 if(manual&&(i===0||i===4)&&extra)extra=false;
 if(value!==num||manual){value=num;stage()}
}
function playLabel(){
 $('play').innerHTML=icon(playing?'pause':'resume')+(playing?'暂停':elapsed?'继续':i===4?'试航':'演示')
}
function stop(reset=true){
 if(raf)cancelAnimationFrame(raf);
 playing=false;raf=0;
 if(reset){
  if(elapsed&&i===4)stage();
  elapsed=0
 }
 playLabel()
}
function run(){
 if(playing){stop(false);return}
 if(menu.open)return;
 if(i===4){
  const start=performance.now()-elapsed;
  const trial=task.calc(value,extra,pair);
  playing=true;playLabel();
  let last=-1;
  function voyage(t){
   if(!playing)return;
   elapsed=Math.max(0,t-start);
   if(elapsed>=8000){stop();return}
   const part=reduce.matches?Math.floor(elapsed/1600):Math.floor(elapsed/40)/40;
   if(last!==part){
    scene.innerHTML=window.LifeArt.art(i,{...trial,elapsedHours:part},extra);
    $('now').textContent=part<2?'顺水去程 · 共 2 小时':'逆水回程 · 共 3 小时';
    last=part
   }
   raf=requestAnimationFrame(voyage)
  }
  raf=requestAnimationFrame(voyage);return
 }
 if(!elapsed){
  pair=3; extra=false;value=task.route[0];stage()
 }
 playing=true;playLabel();
 const start=performance.now()-elapsed,route=task.route,segment=i===3?2300:2100;
 function loop(t){
  if(!playing)return;
  elapsed=Math.max(0,t-start);
  const j=Math.floor(elapsed/segment);
  if(j>=route.length-1){set(route.at(-1));stop();return}
  let p=Math.min(1,Math.max(0,(elapsed/segment-j-.2)/.72));
  p=reduce.matches?+(p>=.6):p*p*(3-2*p);
  set(route[j]+(route[j+1]-route[j])*p);
  raf=requestAnimationFrame(loop)
 }
 raf=requestAnimationFrame(loop)
}
function restore(){
 stop();extra=false;pair=3;value=task.start;stage()
}
function select(n){
 i=pool[((n%pool.length)+pool.length)%pool.length];
 task=models[i];source=src[i];drag=null;
 const lesson='第'+chapters[i]+'章';
 document.body.dataset.lesson=String(i+1);
 document.title=task.title+' · 生活里的数学';
 $('title').textContent=task.title;
 $('unit').textContent=lesson+' · '+source.chapter;
 $('kind').textContent=task.place+'　·　'+task.action;
 $('source').textContent=lesson+'　'+source.sec+(i===4?' 课件条件':' 课件原题');
 $('question').textContent=source.question;
 const related=(window.fieldItems||[]).filter(q=>q.ch===i+1);
 const trail='../mistakes/?ch='+(i+1)+(inClass?'&lesson=1':'');
 $('review').href=trail+'&pick=1';
 $('review').textContent='本章易错题';
 $('related').hidden=!related.length;
 $('related-title').textContent='第'+chapters[i]+'章 · '+source.chapter+'　'+related.length+' 道公开选题';
 $('related-items').innerHTML=related.map((q,n)=>'<a href="'+trail+'&amp;group=source&amp;case='+q.id+'"><small>'+('0'+(n+1)).slice(-2)+'</small><b>'+q.title+'</b><span>'+q.meta.kind+'</span></a>').join('');
 const training=$('train');
 training.href=i===4?'../ct1128-chapter5/':source.path+'#train-'+(source.k+1);
 training.setAttribute('aria-label','回本课 · '+source.lesson);
 training.target=inClass?'_top':'_self';
 training.onclick=inClass&&i===original?e=>{e.preventDefault();closeLesson()}:null;
 $('sliderTitle').textContent=task.label;
 slider.min=task.min;slider.max=task.max;slider.step=task.step;
 $('choices').innerHTML=task.stops.map(([,label])=>'<button>'+label+'</button>').join('');
 [...$('choices').children].forEach((el,idx)=>el.onclick=()=>{
  stop();
  if(i===3){pair=idx;value=idx===3?0:100;stage()}
  else set(task.stops[idx][0],true)
 });
 try{history.replaceState(null,'',location.pathname+'?c='+(i+1)+(inClass?'&lesson=1':''))}catch{}
 restore();window.scrollTo(0,0)
}
$('restore').onclick=restore;$('play').onclick=run;
slider.oninput=()=>{stop();set(+slider.value,true)};
slider.onpointerdown=()=>stop();
$('switch').onclick=()=>{
 stop();extra=!extra;
 if(extra&&i===0)value=65;
 if(extra&&i===3)value=100;
 if(extra&&i===4)value=15;
 stage()
};
function point(e){
 const b=scene.getBoundingClientRect();
 return {x:(e.clientX-b.left)*960/b.width,y:(e.clientY-b.top)*640/b.height}
}
function move(e){
 if(!drag||drag.id!==e.pointerId)return;
 const {x,y}=point(e);
 let v=drag.value+(x-drag.x)*(task.max-task.min)/560;
 if(i===1)v=drag.value+(drag.y-y)/56;
 if(i===2)v=drag.value+(x-drag.x)/82;
 if(i===5&&drag.dial){
  const dx=x-340,dy=y-355;
  if(Math.hypot(dx,dy)<32)return;
  v=Math.atan2(dx,-dy)*30/Math.PI;
  if(v<0)v=dy>0?30:0
 }
 if(Math.hypot(x-drag.x,y-drag.y)>4){drag.moved=true;set(v,true)}
}
scene.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return;
 const p=point(e);stop();
 drag={...p,value,id:e.pointerId,dial:Math.hypot(p.x-340,p.y-355)<245};
 scene.setPointerCapture(e.pointerId)
};
scene.onpointermove=move;
scene.onpointerup=e=>{
 if(!drag||drag.id!==e.pointerId)return;
 if(!drag.moved){
  const {x,y}=point(e);
  if(i===0&&y>=480)set((x-327)/5,true);
  else if(i===1)set((333-y)/56,true);
  else if(i===2)set((x-92)/82,true);
  else if(i===3)set(value>50?0:100,true);
  else if(i===5&&drag.dial&&x>=340)set(Math.atan2(x-340,355-y)*30/Math.PI,true)
 }
 drag=null
};
scene.onpointercancel=scene.onlostpointercapture=()=>{drag=null};
$('next').onclick=()=>select(pool.indexOf(i)+1);$('prev').onclick=()=>select(pool.indexOf(i)-1);
$('lessons').innerHTML=pool.map(k=>'<button><span>第'+chapters[k]+'章 · '+src[k].chapter+'</span><b>'+models[k].title+'</b></button>').join('');
[...$('lessons').children].forEach((b,k)=>b.onclick=()=>{menu.close();select(k)});
if(pool.length<2){for(const id of ['choose','prev','next'])$(id).hidden=true}
$('choose').onclick=()=>{
 stop(false);
 [...$('lessons').children].forEach((b,k)=>b.setAttribute('aria-current',k===i?'true':'false'));
 menu.showModal();menu.scrollTop=0
};
$('close').onclick=()=>menu.close();
function zoom(){
 large=!large;
 $('experiment').classList.toggle('large',large);
 const b=$('zoom');
 b.title=large?'退出放大':'放大画面';
 b.setAttribute('aria-label',b.title);b.innerHTML=icon(large?'x':'wide');
 for(const el of document.querySelectorAll('header,main>:not(#experiment)'))el.inert=large;
 b.focus({preventScroll:true})
}
$('zoom').onclick=zoom;
document.addEventListener('keydown',e=>{
 if(menu.open||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='Escape'){if(large)zoom();else if(inClass)closeLesson();else stop(false)}
 if(e.code==='Space'&&e.target===document.body){e.preventDefault();run()}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop(false)});
window.addEventListener('pagehide',()=>stop(false));
select(0);
if(inClass)window.parent.postMessage('lin-life-ready',location.origin);
})();
