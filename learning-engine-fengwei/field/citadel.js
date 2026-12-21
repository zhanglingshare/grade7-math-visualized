// 一份存档，两种视角。只读已完成的军令；浏览、看旧貌、重复答题都不增加进度。
const City=(()=>{
 const quarters=[
  ['北关城防',[0,8,10,11]],['长街坊市',[3,4,14,15]],['水陆交通',[5,6,9,13]],['城南民生',[2,1,7,12]]
 ];
 const works=['开关迎客','开仓放粮','麦田丰收','安置新户','开市迎客','商船通航','石桥通车','新甲入库','城墙合龙','驿骑通行','烽台传信','列阵整军','营帐落成','校准货秤','藏书上架','飞鸽传书'];
 const root=$('city'),pins=$('pins'),deck=$('townDeck');
 let f=null,compare=false,night=false,level=[],view=-1,quarter=0,drag=null,progress=0,startY=0;
 const district=id=>quarters.findIndex(([,ids])=>ids.includes(id));
 const count=ids=>ids.reduce((n,i)=>n+level[i].count,0);
 const cap=ids=>ids.reduce((n,i)=>n+level[i].total,0);
 const preview=()=>compare?0:progress;
 function refresh(){
  level=Watch.places.map((p,id)=>{
    const jobs=records.map((v,i)=>i).filter(i=>Watch.byOrder[i]===id);
    const count=jobs.filter(i=>data[i]?.done).length;
    return {name:p[0],id,count,total:jobs.length,next:jobs.find(i=>!data[i]?.done),first:jobs[0],sound:p[4]}
  });progress=nDone()
 }
 function show(id=-1){
  root.classList.remove("fort");
  $('townCompare').hidden=false;
  root.classList.remove('training');
  const item=level[id],n=compare?0:item?.count||0;
  view=id;if(item)quarter=district(id);
  const saved=f;
  f={id,key:id===2?67:item?.first??0,age:saved?.age??0,night,city:true,
    count:n,win:n?3:0,full:!!n,zoom:0,near:false,pan:0,orbit:0,
    progress:preview(),levels:level.map(d=>compare?0:d.count),marks:[],sound:item?.sound??12};
  if(saved?.id===id)for(const k of ['pan','orbit','zoom','near'])f[k]=saved[k];
  $('townBack').textContent=item?'‹ 全城':'‹ 返回战场';
  $('townCompare').textContent=compare?'看今日':'开城之初';
  $('townCompare').setAttribute('aria-pressed',String(compare));
  $('townLight').textContent=night?'日景':'夜景';
  $('townLight').hidden=!world;
  pins.replaceChildren();
  const prefix=compare?'旧貌预览':!storage?'本次进度未保存':'烽火山河';
  if(!item){
   for(const [i,[name,ids]] of quarters.entries()){
    const b=document.createElement('button');
    b.className='district';b.innerHTML=name+' <small>'+(compare?0:count(ids))+'/'+cap(ids)+'</small> ›';
    b.onclick=()=>show(ids.find(k=>level[k].next!==undefined)??ids[0]);
    pins.append(b)
   }
   const last=Watch.byOrder[idx],built=level.filter(d=>d.count>0).length;
   deck.innerHTML='<div class="townKicker">'+prefix+'　／　'+preview()+' 道军令</div><h2>我的城池</h2><p>'+(compare?'城门初建，四方待兴。':progress?'已建设 '+built+' 处，点地名查看。':'点地名巡城，完成军令动工。')+'</p><button class="townGo" id="gotoSite">去'+level[last].name+' ›</button>';
   $('gotoSite').onclick=()=>show(last);
   if(!compare){
    const b=document.createElement('button');b.id='enterDrill';b.textContent='沙场试演　›';
    b.onclick=()=>training();deck.append(b);
    const defend=document.createElement('button');defend.id='enterFort';defend.textContent='雁回关 · 守城 ›';defend.onclick=()=>defense(0);deck.append(defend)
   }
  }else{
   const [name,sites]=quarters[quarter],next=item.next;
   const status=compare?'旧貌预览，不影响进度':n===0?'首道军令完成后，'+works[id]:works[id]+(n===item.total?' · 全部完成':' · 继续扩建');
   deck.innerHTML='<div class="townKicker">'+name+'　／　'+n+' / '+item.total+' 道军令</div><h2>'+item.name+'</h2><p>'+status+'</p><div class="sites">'+sites.map(i=>'<button data-site="'+i+'" aria-pressed="'+(i===id)+'">'+level[i].name+'</button>').join('')+'</div><div class="townActions"><button id="townZoom">看近景</button><button class="townGo" id="townMission">'+(compare?'返回今日':next===undefined?'重温 · '+Watch.orders[item.first]:'去办 · '+Watch.orders[next])+'　›</button></div>';
   deck.querySelectorAll('[data-site]').forEach(b=>b.onclick=()=>show(+b.dataset.site));
   if(f.near)$('townZoom').textContent='看全景';
   $('townZoom').onclick=()=>{f.near=!f.near;$('townZoom').textContent=f.near?'看全景':'看近景'};
   $('townMission').onclick=()=>{
    if(compare){compare=false;show(view);return}
    const i=next??item.first;close();jump(i)
   }
  }
  root.classList.toggle('detail',!!item);
  deck.animate?.([{opacity:.45,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:230})
 }
 // 通用入口优先续上未完成的演练。固定军令链接不受这个偏好影响。
 function entrySlot(){
  let slot=Drill.find(68);
  try{
   const saved=Drill.find(Number(localStorage.getItem('fh_last_drill'))-1);
   if(saved>=0)slot=saved
  }catch{}
  for(let i=0;i<Drill.plays.length;i++){
   const j=(slot+i)%Drill.plays.length;
   if(!data[Drill.plays[j][0]-1]?.done)return j
  }
  return slot
 }
 function training(slot=entrySlot()){
  root.classList.remove("fort");
  if(!f)open();
  view=-2;compare=false;drag=null;
  const key=Drill.plays[slot][0]-1,id=Watch.byOrder[key];
  f={city:true,key,id,age:0,near:false,count:level[id].count,progress,night,win:0,zoom:0,pan:0,orbit:0};
  Drill.attach(f,slot);const d=f.drill;
  try{localStorage.setItem('fh_last_drill',String(d.number))}catch{}
  root.classList.add('training');root.classList.remove('detail');
  $('townCompare').hidden=false;$('townCompare').setAttribute('aria-pressed','false');$('townCompare').textContent='慢放';$('townBack').textContent='‹ 全城';
  $('townLight').textContent=night?'日景':'夜景';
  pins.replaceChildren();
  deck.innerHTML='<div class="townKicker">沙场试演　·　第 '+d.number+' 令　·　'+(Siege.has(d.number)?'五步军令':Market.range(d.number)?'滑动调数':d.front?'暂停可换方案':'不计分')+'</div><h2>'+d.title+'</h2><p>'+d.goal+'</p>';
  const select=document.createElement('select');select.id='chooseDrill';select.setAttribute('aria-label','选择试演场景');
  select.add(new Option('换场景',-1));select.options[0].disabled=true;
  const groups=new Map();
  for(const [i,[n,name]] of Drill.plays.entries()){
   const r=route(n-1);
   if(!groups.has(r)){
    const g=document.createElement('optgroup');
    g.label='第 '+(r+1)+' 战 · '+campaigns[r];groups.set(r,g)
   }
   const opt=new Option(n+' · '+name+(data[n-1]?.review?' · 复查':data[n-1]?.done?' ✓':''),i);
   opt.dataset.mission=n;groups.get(r).append(opt)
  }
  for(const r of [...groups.keys()].sort((a,b)=>a-b)){
   const g=groups.get(r);
   g.append(...[...g.children].sort((a,b)=>a.dataset.mission-b.dataset.mission));select.append(g)
  }
  select.value='-1';select.onchange=()=>training(Number(select.value));deck.append(select);
  const stage=Defense.acts.findIndex(a=>a.n===d.number);
  if(stage>=0){
   const b=document.createElement('button');b.id='directFort';b.textContent='亲自布防 ›';
   b.onclick=()=>defense(stage);deck.querySelector('.townKicker').replaceChildren('第 '+d.number+' 令　',b)
  }
  Drill.controls(f,deck);
  const actions=document.createElement('div');actions.className='townActions';
  actions.innerHTML='<button id="prevDrill">‹ 上一场</button><button id="nextDrill">下一场 ›</button><button class="townGo" id="startDrill">'+(Siege.has(d.number)?(data[key]?.nextStep?'续第 '+(data[key].nextStep+1)+' 步':'接五步令'):(d.algebra||d.front)?'正式下令':'下令 · '+Watch.orders[key])+'</button>';
  deck.append(actions);
  $('prevDrill').onclick=()=>training((slot+Drill.plays.length-1)%Drill.plays.length);
  $('nextDrill').onclick=()=>training((slot+1)%Drill.plays.length);
  $('startDrill').onclick=()=>{close();jump(key);Watch.dispatch();load(key)};
 }
 function order(n){close();const j=n-1;jump(j);Watch.dispatch();load(j)}
 function defense(k=0){

  training(Drill.find(Defense.acts[k].n-1));
  root.classList.add('fort');Defense.setup(f,k);
  $('townLight').hidden=!world
 }
 $('fortMenu').onclick=()=>defense();
 function open(id=-1){
  if(f)return;
  refresh();Maneuvers.cancel();
  if($('menu').open)$('menu').close();
  if(paused)pause();
  FieldAudio.hush(false);startY=scrollY;window.scrollTo(0,0);
  $('game').classList.add('visiting');root.hidden=false;compare=false;night=false;show(id);
  $('townBack').focus({preventScroll:true})
 }
 function close(){
  f=null;drag=null;root.classList.remove('fort');root.hidden=true;$('game').classList.remove('visiting');
  if(location.hash==='#city'||location.hash.startsWith('#drill')||location.hash.startsWith('#defend'))history.replaceState(null,'',location.pathname+location.search);
  window.scrollTo(0,startY);last=0
 }
 function back(){if(view===-1)close();else show()}
 $('townBack').onclick=back;
 $('townAudio').onclick=()=>$('sound').click();
 $('townCompare').onclick=()=>{
  if(f.fort){drag=null;Defense.switchPlan(f);return}
  if(f.drill){
   f.drill.slow=!f.drill.slow;$('townCompare').textContent=f.drill.slow?'原速':'慢放';
   $('townCompare').setAttribute('aria-pressed',String(f.drill.slow));return
  }
  compare=!compare;show(view)
 };
 $('townLight').onclick=()=>{night=!night;if(f.drill){f.night=night;$('townLight').textContent=night?'日景':'夜景'}else show(view)};
 $('cityMenu').onclick=()=>open();
 $('progress').onclick=()=>open();
 $('districtTouch').onpointerdown=e=>{
  if(!f||paused||!e.isPrimary)return;
  const d=f.drill,r=d&&Market.range(d.number);
  drag={x:e.clientX,y:e.clientY,from:f.pan,id:e.pointerId,r,start:r?(d.value??Market.sample(d).pick):0};
  if(f.fort)drag.handle=Defense.drag(f.fort,e);
  e.currentTarget.setPointerCapture(e.pointerId)
 };
 $('districtTouch').onpointermove=e=>{
  if(!drag||!f||drag.id!==e.pointerId||paused)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(f.fort&&drag.handle){Defense.shift(f.fort,drag.handle,dx,dy);return}
  if(!drag.r){f.pan=clamp(drag.from+dx/innerWidth*1.55,-1,1);return}
  if(!drag.axis&&Math.max(Math.abs(dx),Math.abs(dy))>5)drag.axis=Math.abs(dx)>=Math.abs(dy)?'value':'view';
  if(!drag.axis)return;
  if(drag.axis==='view'){f.pan=clamp(drag.from+dy/innerHeight*2.8,-1,1);return}
  const [lo,hi,unit]=drag.r,d=f.drill;
  const space=Math.max(6,Math.min(20,innerWidth/(hi-lo)*unit*.87));
  const v=Math.min(hi,Math.max(lo,drag.start+Math.round(dx/space)*unit));
  if(d.value===v&&d.p===1)return;
  const previous=drag.last??drag.start;drag.last=v;
  d.values[3]=v;d.choice=3;d.value=v;d.p=1;d.time=.18+d.duration;d.hold=0;d.paused=true;
  for(let i=0;i<3;i++)d.controls.children[i].setAttribute('aria-pressed',String(d.values[i]===v));
  Market.remember(d,previous);d.update();if(!drag.beep||e.timeStamp-drag.beep>86){FieldAudio.fx('tick',f.sound);drag.beep=e.timeStamp}
 };
 $('districtTouch').onpointerup=$('districtTouch').onpointercancel=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  if(e.type==='pointerup'&&drag.axis==='value'&&f?.drill)FieldAudio.fx(Market.sample(f.drill).ok?'seal':'slip',f.drill.number);
  drag=null
 };
 function draw(dt){
  const [c,w,h]=surface(fx);
  if($('townAudio').textContent!==$('sound').textContent)$('townAudio').textContent=$('sound').textContent;
  if(f.fort){Defense.layout(f,w,h);Defense.tick(f,dt)}else Drill.tick(f,dt);
  f.age+=(f.fort?.paused?0:dt)*(f.drill?.slow?.5:1);f.zoom+=(Number(f.near)-f.zoom)*Math.min(1,dt*3.8);f.orbit+=(f.pan-f.orbit)*Math.min(1,dt*7);
  if(world){
   try{world.draw(f.age,'city',0,f.key,w,h,0,0,empty,f)}
   catch(e){console.warn('切换巡城视图',e);world=null;stage.hidden=true}
  }
  if(!world){
   $('townLight').hidden=true;
   if(view===-1)fallback(c,w,h);else Watch.light(c,w,h,f)
  }
  if(f.fort)Defense.hud(f,c,w,h);else if(f.drill)Drill.hud(f,c,w,h);
  if(view===-1){
   const y0=$('townTop').offsetHeight+$('townTop').offsetTop+26,y1=h-deck.offsetHeight+8;
   for(let i=0;i<4;i++){
    const b=pins.children[i],q=f.marks[i],margin=b.offsetWidth/2+7;
    if(h<365&&w>h){
     b.style.left=(i%2?.72:.28)*w+'px';
     b.style.top=(y0+(y1-y0-17)*(i<2?.14:.83))+'px';continue
    }
    const x=clamp(q?.x??w*(i%2?.72:.28),margin,w-margin);
    const y=clamp(q?.y??h*(.23+i*.155),y0+i*40,y1-(3-i)*40);
    b.style.left=x+'px';b.style.top=y+'px'
   }
  }
  if(f.fort?.paused)FieldAudio.hush(true);else FieldAudio.tick(f.sound,true,f.age)
 }
 const empty=new Set();
 function fallback(c,w,h){
  const base=h*.145,span=h*.63;
  f.marks=[];
  quarters.forEach(([,ids],i)=>{
   c.save();c.translate(0,base+i*span/4);
   c.beginPath();c.rect(0,0,w,span/4);c.clip();
   const id=ids.find(k=>f.levels[k]>0)??ids[0];Watch.light(c,w,span/4,{id,full:f.levels[id]>0,win:3,age:f.age,zoom:0});c.restore();
   f.marks.push({x:w*(i%2?.68:.32),y:base+(i+.5)*span/4})
  })
 }
 return {open,training,defense,order,back,draw,get active(){return !!f},get state(){return f}}
})();
