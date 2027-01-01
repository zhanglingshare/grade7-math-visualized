(()=>{
'use strict';
const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
const mode=['review','exam'].includes(params.get('mode'))?params.get('mode'):'life';
const icon=k=>'<svg class="icon" aria-hidden="true"><use href="#'+k+'"/></svg>';
const num=i=>String(i).padStart(2,'0');
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const visited=()=>read('lin6-seen-v3',{});
const bg=s=>s.bg==='river'?'../everyday/view-3.webp':'../mistakes/'+s.bg+'.webp';
const reviewURL=id=>'../mistakes/?unit=6&ch=6&case='+id;
const examURL=id=>'../semester1/?unit=6&path=full&paper='+id[0]+'&q='+id.slice(2);
const svgImage=s=>'<img decoding="async" alt="" draggable="false" src="data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s)+'">';
const old=location.hash.match(/^#(?:train-|level-)(\d+)$/);
if(old?.[1]==='1'){location.replace('./solid.html');return}
document.querySelector('[data-mode="'+mode+'"]').setAttribute('aria-current','page');
 const chapters={'6.1.1':'立体图形与平面图形','6.1.2':'点、线、面、体','6.2.1':'直线、射线、线段','6.2.2':'线段的比较与运算','6.3.1':'角与度量','6.3.2':'角的比较与运算','6.3.3':'余角与补角','数学活动':'画星与折纸'};
 const books=review=>review?[
  ['cube',1,'少一块，表面积一定变小？','别忘了新露出的面。','万志建 · 例 1'],
  ['a4',1,'折起纸盒，谁在“东”的对面？','相邻面和相对面要分清。','模拟卷一 · 第 4 题'],
  ['ray',2,'射线 OA 能倒着写吗？','第一个字母是端点。','吴晓丽 · 概念辨析'],
  ['leaf',2,'剪去叶尖，周长为什么变短？','先辨清问的是条数还是长短。','万志建 · 例 2'],
  ['sticks',2,'两根木条的中点隔多远？','一端重合，也能朝相反方向。','丰台期末 · 第 17 题'],
  ['b19.2',2,'距 B 四厘米，C 在哪儿？','直线上要看 B 的两边。','模拟卷二 · 第 19 题'],
  ['minutes',3,'0′ 不够减 15′，向谁借？','借 1 度，要换成 60 分。','东莞中学 · 第 11 题'],
  ['compass',3,'故宫的两条视线夹多少度？','先认清从北量还是从南量。','丰台期末 · 第 9 题'],
  ['outer',3,'平分线落在了哪一边？','圈出“角外”，再决定加减。','丰台期末 · 第 25 题'],
  ['pair',3,'图里还藏着一个余角？','凑成 90° 就行，不必挨在一起。','朝阳期末 · 第 21 题'],
  ['fold',3,'两道折痕看起来垂直？','看着像直角，还得算一算。','万志建 · 例 3']
 ]:[
  ['1-4',1,'纸盒的对面','先固定一面，再折另五面。'],
  ['1-15',1,'两种位置的线段中点','两个中点分别在哪一段上？'],
  ['1-19',1,'点 C 在直线 AB 上','BC 长 3 厘米，C 在 B 的哪一侧？'],
  ['1-22',1,'平角上的两条平分线','转一整圈，哪些方向与 OA 夹 30°？'],
  ['1-23',1,'相遇、相距与三等分点','数轴与线段综合。先相遇还是先到三等分点？'],
  ['2-6',2,'从两个方向看积木','只知道各列最高层，怎样找到最少块数？'],
  
  ['2-19',2,'直线上找点','画出 B 的两侧，再找中点。'],
  ['2-22',2,'走到头再折回来','折返点前后，同一位置会经过几次？'],
  ['2-23',2,'两条射线一起转','动射线越过 OB，同样的夹角会再出现吗？']
 ];

const byUnit={
 '6.1.1':[['cube','a4'],['1-4','2-6']],
 '6.2.1':[['ray'],[]],
 '6.2.2':[['leaf','sticks','b19.2'],['1-15','1-19','1-23','2-19','2-22']],
 '6.3.1':[['minutes','compass'],[]],
 '6.3.2':[['outer','fold'],['1-22','2-23']],
 '6.3.3':[['pair'],[]]
};
const sourced=(window.LinSelections||[]).flatMap((row,b)=>row.filter(q=>q.ch==='ch6').map(q=>({...q,b:b+1}))).sort((a,b)=>a.rank-b.rank);
const realURL=(q,r='rise')=>'../semester1/?unit=6&path='+r+'&paper='+q.b+'&q='+q.n;
function examSeen(id,seen){
 const [book,no]=id.split('-').map(Number),q=(book===1?window.paperA:window.paperB)?.[no-1];
 try{return !!seen['mock-v3-'+id]||!!(q&&localStorage.getItem('lin-semester1-view-mock-v3-'+q.title))}catch{return false}
}
function realSeen(t){try{return !!localStorage.getItem('lin-semester1-view-'+t.id)}catch{return false}}
function openOutline(current){
 const views=visited();
 const link=(kind,id,url,title)=>'<a data-kind="'+kind+'" href="'+url+'"'+(current===id?' aria-current="page"':'')+'>'+((kind==='e'?examSeen(id,views):views[kind==='solid'?kind:kind+'-'+id])?'✓ ':'')+title+'</a>';
 const groups=Object.entries(chapters).map(([unit,name])=>{
  let body=unit==='6.1.1'?link('solid','solid','./solid.html','认识几何体'):'';
  for(const s of GeometrySix.scenes)if(s.unit===unit)body+=link('l',s.id,'?scene='+s.id,s.name+' · '+s.topic);
  const [rr,ee]=byUnit[unit]||[[],[]];
  for(const [id,,title] of books(true))if(rr.includes(id))body+=link('r',id,reviewURL(id),'易错 · '+title);
  for(const [id,,title] of books(false))if(ee.includes(id))body+=link('e',id,examURL(id),'卷'+(id[0]==='1'?'一':'二')+'第'+id.slice(2)+'题 · '+title);
  return '<section><h3>'+unit+'　'+name+'</h3>'+body+'</section>'
 });
 $('entries').innerHTML='<section><h3>期末选编 · 按难度看</h3>'+sourced.map(t=>'<a href="'+realURL(t)+'">'+t.lv+' · '+t.title+'</a>').join('')+'</section>'+groups.join('');
 const dialog=$('outline');
 $('dismiss').onclick=()=>dialog.close();
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
 dialog.showModal();dialog.scrollTop=0;
}

if(mode==='life')life();else collection();
if(params.has('outline'))openOutline();

function life(){
 const {scenes,frame}=window.GeometrySix;
 $('lab').hidden=false;
 let index=-1,task,value,raf=0,drag=null,large=false;
 const slider=$('slide'),stage=$('art'),preview=$('model'),links=$('scenes');
 const last=read('lin6-position-v3',{});
 const routes=['','solid','blocks','box','printer','spin','beam','copy','park','sum','mid','fans','clock','compass','side','split','corner','star'];
 const requested=params.get('scene')||routes[+old?.[1]]||(location.hash==='#three-views'?'blocks':last.id);
 $('pickScene').onclick=()=>{stop();openOutline(task.id)};
 $('outline').addEventListener?.('close',()=>{if(!large)$('pickScene').focus({preventScroll:true})});
 const pos=Math.max(0,scenes.findIndex(s=>s.id===requested));
 const remembered=!params.has('scene')&&last.id===scenes[pos].id&&Number.isFinite(last.v)?last.v:null;
 links.innerHTML=scenes.map((s,i)=>'<a href="?scene='+s.id+'" data-index="'+i+'" aria-label="'+s.place+' · '+s.name+'"><span style="background-image:url('+bg(s)+')">'+svgImage(frame(s,s.start).scene)+'</span><b>'+s.name+'</b></a>').join('');
 const buttons=[...links.children];
 function mark(){
  const views=visited();
  for(const [i,s] of scenes.entries())buttons[i].classList.toggle('seen',!!views['l-'+s.id])
 }
 function remember(){save('lin6-position-v3',{id:task.id,v:value})}
 function stop(){
  if(raf)cancelAnimationFrame(raf);
  raf=0;$('go').innerHTML=icon('play');$('go').title='演示到下一处停顿';
  $('go').setAttribute('aria-label','演示到下一处停顿')
 }
 function update(v,force=false){
  const next=Math.max(task.min,Math.min(task.max,task.min+Math.round((v-task.min)/task.step)*task.step));
  if(!force&&next===value)return;
  const f=frame(task,next);value=f.v;
  stage.innerHTML=f.scene;
  stage.setAttribute('aria-label',task.name+'，'+f.value+'。拖动画面，或用下方滑条改变。');
  slider.value=value;slider.setAttribute('aria-valuetext',f.value);
  slider.style.setProperty('--percent',((value-task.min)/(task.max-task.min)*100)+'%');
  $('val').textContent=f.value;
  if(preview.dataset.at!==task.id+':'+value){preview.innerHTML=f.model;preview.dataset.at=task.id+':'+value}
  preview.setAttribute('aria-label',task.topic+'。'+f.rows.map(r=>r.join(' ')).join('。'));
  f.rows.forEach(([k,m],i)=>{
   const row=$('equations').children[i];
   if(row.firstElementChild.textContent!==k)row.firstElementChild.textContent=k;
   if(row.lastElementChild.textContent!==m)row.lastElementChild.textContent=m
  });
  if($('hint').textContent!==f.tip)$('hint').textContent=f.tip;
  [...$('snaps').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(task.marks[i][0]===value)))
 }
 function choose(i,v=null){
  stop();drag=null;index=(i+scenes.length)%scenes.length;task=scenes[index];
  const s=task;
  $('photo').style.setProperty('--photo','url("'+bg(s)+'")');
  $('photo').dataset.scene=s.id;
  $('prompt').textContent=s.title;$('action').textContent=s.how;
  $('where').textContent=s.place;$('fraction').textContent=num(index+1)+' / '+num(scenes.length);
  $('concept').textContent=s.unit+'　'+s.topic;
  $('note').textContent='改编自'+s.source;
  const review=$('toReview'),exam=$('toExam');
  review.href=s.review?reviewURL(s.review):'?mode=review';
  const near=({duel:'A12',split:'B12',side:'A12',tools:'A12',ruler:'A12',lights:'B12',mid:'A6',twin:'B6',parts:'B6',sum:'A6',corner:'C6',equal:'C6',ratio:'C6'})[s.id];
  const example=sourced.find(t=>t.code===near);
  exam.href=example?realURL(example,example.rank===3?'plus':'mid'):s.exam?examURL(s.exam):'?mode=exam';
  review.innerHTML=(s.review?'相关易错题':'易错题目录')+icon('next');
  exam.innerHTML=(example?'相关'+example.lv:s.exam?'模拟卷'+(s.exam[0]==='1'?'一':'二')+' · 第 '+s.exam.slice(2)+' 题':'期末考试目录')+icon('next');
  $('equations').innerHTML='<div><span></span><b></b></div>'.repeat(3);
  slider.min=s.min;slider.max=s.max;slider.step=s.step;slider.setAttribute('aria-label',s.name+'，拖动观察变化');
  $('snaps').innerHTML=s.marks.map(([n,label])=>'<button value="'+n+'">'+label+'</button>').join('');
  for(const b of $('snaps').children)b.onclick=()=>{stop();update(+b.value);remember()};
  function viewed(){
   const seen=visited();seen['l-'+s.id]=Date.now();save('lin6-seen-v3',seen);mark();
  }
  if(params.has('outline')&&!params.has('scene'))$('outline').onclose=()=>{params.delete('outline');viewed();$('outline').onclose=null};
  else viewed();
  buttons.forEach((b,k)=>k===index?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));
  const active=buttons[index];
  links.scrollLeft=active.offsetLeft-(links.clientWidth-active.offsetWidth)/2;
  document.title=s.name+' · 第六章生活数学 · 林老师数学教室';
  update(v??s.start,true);remember();
  try{history.replaceState(null,'',location.pathname+'?scene='+s.id)}catch{}
 }
 function play(){
  if(raf){stop();remember();return}
  const reverse=task.id==='park';
  if(value===(reverse?task.min:task.max))update(reverse?task.max:task.min);
  const start=value,target=task.marks.map(x=>x[0]).find(x=>reverse?x<start:x>start)??(reverse?task.min:task.max);
  const duration=Math.max(1150,6800*Math.abs(target-start)/(task.max-task.min));
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){update(target);remember();return}
  $('go').innerHTML=icon('pause');$('go').title='暂停';$('go').setAttribute('aria-label','暂停');
  const at=performance.now();
  function tick(t){
   const ratio=Math.max(0,Math.min(1,(t-at)/duration));
   update(start+(target-start)*ratio);
   if(ratio>=1){stop();remember();return}
   raf=requestAnimationFrame(tick)
  }
  raf=requestAnimationFrame(tick)
 }
 function zoom(){
  large=!large;$('photo').classList.toggle('large',large);document.body.classList.toggle('zoom',large);
  $('zoom').innerHTML=icon(large?'small':'large');$('zoom').title=large?'退出放大':'放大场景';
  $('zoom').setAttribute('aria-label',$('zoom').title);
  document.querySelector('header').inert=large;document.querySelector('.paper').inert=large;document.querySelector('.shelf').inert=large;
  $('zoom').focus({preventScroll:true})
 }
 $('zoom').onclick=zoom;
 $('go').onclick=play;$('redo').onclick=()=>{stop();update(task.start);remember()};
 slider.oninput=()=>{stop();update(+slider.value);remember()};
 stage.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  stop();drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:value};
  stage.setPointerCapture(e.pointerId)
 };
 stage.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(task.id==='wrap'&&drag.start>=100&&Math.abs(dy)>Math.abs(dx)){
   update(Math.max(100,drag.start+dy/(Math.min(stage.clientWidth/720,stage.clientHeight/420)*2.5)))
  }else if(task.id==='park')update(drag.start-dy*100/(Math.min(stage.clientWidth/720,stage.clientHeight/420)*140));
  else if(['lights','ruler','clock','compass','corner','gauge','split'].includes(task.id)){
   const r=stage.getBoundingClientRect(),f=Math.min(r.width/720,r.height/420);
   const x=(e.clientX-r.left-r.width/2)/f+360,y=(e.clientY-r.top-r.height/2)/f+210;
   const [cx,cy]=({gauge:[360,343],split:[350,300],corner:[360,329],lights:[360,336],ruler:[283,355],clock:[357,206],compass:[353,212]})[task.id];
   if(Math.hypot(cx-x,cy-y)<28)return;
   let a=Math.atan2(cy-y,x-cx)*180/Math.PI;
   if(task.id==='clock'){if(x<cx)return;update((90-a)/6)}
   if(task.id==='corner')update(a);
   if(['lights','gauge','split'].includes(task.id))update(y>cy?(x<cx?180:0):a);
   if(task.id==='ruler')update((a-30)/5);
   if(task.id==='compass')update(x<cx?task.min:90+a)
  }else update(drag.start+dx*(task.max-task.min)/Math.min(stage.clientWidth*.63,480))
 };
 stage.onlostpointercapture=()=>{drag=null;remember()};
 stage.onpointercancel=()=>{drag=null;remember()};
 stage.onpointerup=()=>{drag=null;remember()};
 buttons.forEach((b,k)=>b.onclick=e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();choose(k);
  if(matchMedia('(max-width:760px)').matches)window.scrollTo(0,0)
 });
 $('previous').onclick=()=>choose(index-1);$('following').onclick=()=>choose(index+1);
 document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='Escape'){if(large)zoom();else stop()}
  if(e.code==='Space'&&e.target===document.body){e.preventDefault();play()}
 });
 window.addEventListener('pageshow',mark);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();remember()}});
 window.addEventListener('pagehide',()=>{stop();remember()});
 choose(pos,remembered)
}

async function collection(){
 const review=mode==='review';
 $('library').hidden=false;
 const title=review?'易错题':'期末考试';
 document.title='第六章 · '+title+' | 林老师数学教室';
 $('kind').textContent=title;
 $('about').textContent=review?'动手试一试，再看原题讲解。每题都有易错提醒。':'先读题，再找要分情况的地方。公开选题和自编卷分开看。';
 const cards=books(review);
 $('pickItem').onclick=()=>openOutline();
 const names=review?['全部','立体图形','线与线段','角','已标记']:['全部','自编卷一','自编卷二','期末选编'];
 let filter=0;
 function build(){
  const marks=read('lin-mistakes-1-marked',[]),seen=visited();
  const selected=cards.filter(([id,g])=>!filter||g===filter||(filter===4&&Array.isArray(marks)&&marks.includes(id)));
  const real=review||filter&&filter!==3?[]:sourced;
  const seenItem=id=>review?seen['r-'+id]:examSeen(id,seen);
  $('count').textContent='看过 '+(cards.filter(a=>seenItem(a[0])).length+(review?0:sourced.filter(realSeen).length))+' / '+(cards.length+(review?0:sourced.length));
  $('filters').innerHTML=names.map((n,i)=>'<button aria-pressed="'+(filter===i)+'">'+n+'</button>').join('');
  [...$('filters').children].forEach((b,i)=>b.onclick=()=>{filter=i;build();$('filters').children[i].focus({preventScroll:true})});
  const badges={A6:'BC＝2',B6:'MN',C6:'40°',A12:'45°',B12:'100°'};
  $('catalog').innerHTML=real.map(t=>'<a href="'+realURL(t)+'" data-source="'+t.code+'"><div class="thumb" aria-hidden="true"><b>'+badges[t.code]+'</b></div><div class="info"><small>'+t.lv+' · '+t.name.split(' · ')[0]+' '+t.no+(realSeen(t)?'　✓ 看过末步':'')+'</small><h2>'+t.title+'</h2><p>'+t.hint+'</p></div>'+icon('next')+'</a>').join('')+selected.map(([id,g,hint,text,from])=>{
   const url=review?reviewURL(id):examURL(id);
   const source=review?from:names[g]+' · 第 '+id.slice(2)+' 题';
   return '<a href="'+url+'"><div class="thumb" data-id="'+id+'" aria-hidden="true">'+icon(review?'pen':'paper')+'</div><div class="info"><small>'+source+(seenItem(id)?'　✓ 看过':'')+'</small><h2>'+hint+'</h2><p>'+text+'</p></div>'+icon('next')+'</a>'
  }).join('')||'<p>在易错题里点「标记再看」，想回头看的题就留在这里。</p>';
  previews()
 }
 function previews(){
  for(const e of document.querySelectorAll('.thumb')){
   const id=e.dataset.id;if(!id)continue;
   if(review&&window.LifeBench){
    const task=LifeBench.all[id];if(!task)continue;
    const art=LifeBench.sample(id,id==='a4'?38:task.start,{}).svg;
    e.style.backgroundImage='linear-gradient(#071d244d,#071d244d),url("../mistakes/'+task.image+'")';
    e.innerHTML=svgImage(art)
   }else if(!review&&window.drawLessonFigure){
    const q=(id[0]==='1'?window.paperA:window.paperB)[Number(id.slice(2))-1];
    const short={'1-19':'BC = 3','1-22':'∠MON','1-23':'PQ = 6','1-15':'MN ＝ ?','2-22':'A ⇄ B','2-23':'∠BOC'};
    e.innerHTML=q?.fig?svgImage(drawLessonFigure(q.fig,0,true)):'<b>'+(short[id]||'几何')+'</b>'
   }
  }
 }
 build();window.addEventListener('pageshow',build);
 // Labels and question links remain usable even on a slow connection.
 const files=review?['mistakes/field-art.js?v=4','mistakes/scenes.js?v=4','mistakes/experiments.js?v=4']:['semester1/paper-a.js?v=21','semester1/paper-b.js?v=21','semester1/figures.js?v=3'];
 for(const path of files){
  const ok=await new Promise(res=>{const tag=document.createElement('script');tag.onload=()=>res(true);tag.onerror=()=>res(false);tag.src='../'+path;document.head.appendChild(tag)});
  if(!ok)return
 }
 build()
}
})();
