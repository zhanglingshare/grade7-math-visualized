(()=>{
 'use strict';
 const $=id=>document.getElementById(id),qs=new URLSearchParams(location.search),all=FoundationTopics;
 const def=all.find(d=>d.id===qs.get('topic'))||all[0],no=all.indexOf(def);
 const narr=makeLinNarrator(),stage=$('stage'),row=$('actions'),tool=$('extra'),lesson=$('lesson'),art=$('scene');
 const memory='lin6-foundation-'+def.id+'-v1',back='./#base-'+def.id;
 const icon=id=>'<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#'+id+'"/></svg>';
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let mode,show,hint,t,slider,raf=0,drag=null,launch=false,area;
 try{launch=sessionStorage.getItem('lin6-start-form')==='1';sessionStorage.removeItem('lin6-start-form')}catch(_){}
 document.title=def.name+' · 教材基础 · 林老师数学教室';
 document.querySelector('.book').innerHTML=def.unit+'<span>　'+def.name+'</span>';
 document.querySelector('header small').textContent='第 '+def.page+' 页';
 $('exit').href=back;
 const btn=(title,fn,cls='cta',id='',parent=row)=>{
  const el=document.createElement('button');el.type='button';el.textContent=title;el.className=cls;
  if(id)el.id=id;el.onclick=fn;parent.appendChild(el);return el
 };
 const say=(s,voice=[505,7],auto=true)=>narr.line(s,voice,auto);
 const note=s=>$('legend').innerHTML=s;
 const tip=(s,i='eye')=>$('tip').innerHTML=icon(i)+s;
 function draw(){
  const w=stage.clientWidth,h=stage.clientHeight,H=Math.max(60,$('tools').offsetTop-4),wide=getComputedStyle($('intro')).position==='absolute';
  const c=Gallery.ctx(art,w,h),scale=Math.min(w*(wide?.644:.978)/400,H/268);
  const dx=w*(wide?.641:.5)-200*scale,dy=H/2-134*scale;
  area={dx,dy,scale};
  c.save();c.translate(dx,dy);c.scale(scale,scale);
  FoundationArt.draw(c,def.id,mode==='demo'?null:def[mode][0],t,show,hint);c.restore()
 }
 function stop(){cancelAnimationFrame(raf);raf=0;drag=null;if(mode==='demo')tool.textContent='看演示'}
 function set(p){
  t=Math.max(0,Math.min(1,p));
  if(slider){slider.value=Math.round(t*100);slider.style.setProperty('--pos',100*t+'%');
   if(def.id==='measure')slider.setAttribute('aria-valuetext',Math.round(t*180)+' 度')}
  draw()
 }
 function run(v,dur=1300){
  stop();const start=performance.now(),src=t;
  const step=now=>{
   const p=motion.matches?1:Math.min(1,(now-start)/dur);
   set(src+(v-src)*(p*p*(3-2*p)));
   if(p<1)raf=requestAnimationFrame(step);else stop()
  };raf=requestAnimationFrame(step)
 }
 function control(text,fn){tool.textContent=text;tool.hidden=false;tool.onclick=fn}
 function setup(k,a,b){
  stop();narr.stop();slider=null;mode=k;show=hint=false;row.replaceChildren();
  lesson.dataset.mode=k;tool.hidden=$('reset').hidden=true;
  $('question').innerHTML=a+'<em>'+b+'</em>';
  const s=['demo','basic','more'].indexOf(k);
  $('step').textContent=['第 1 步','第 2 步','选做'][s];
  $('phase').textContent=['动手观察','基础判断','换个条件'][s];
  document.querySelectorAll('#progress i').forEach((el,i)=>el.classList.toggle('lit',i<=s));
  stage.setAttribute('aria-label',def.name+'。'+a+b+(s===0?'拖动滑杆，观察图形变化。':'根据图形选择答案。'));
  note('<span>'+def.name+'</span>')
 }
 function demo(auto=true){
  const d=def.demo;setup('demo',d[0],d[1]);
  const init=({surface:.63,ray:.5,measure:1/3,units:.5,equal:.3})[def.id]??0;
  tip(def.tool,'slideIcon');
  const holder=document.createElement('div');holder.className='adjust';row.appendChild(holder);
  const seek=v=>{stop();narr.stop();run(v)};
  btn(def.lo,()=>seek(0),'','open',holder);
  slider=document.createElement('input');slider.type='range';slider.min=0;slider.max=100;slider.id='height';
  slider.setAttribute('aria-label',def.tool);holder.appendChild(slider);
  slider.oninput=()=>{stop();narr.stop();set(+slider.value/100)};
  btn(def.hi,()=>seek(1),'','close',holder);
  btn('试一题',()=>quiz('basic'),'cta gold','go');
  $('reset').hidden=false;$('reset').onclick=()=>{stop();set(init)};
  control('看演示',()=>{if(raf){stop();tool.textContent='看演示';return}
    set(0);run(1,3000);tool.textContent='暂停';
  });
  say(d[2],[44,115],auto);set(init)
 }
 function mark(){
  try{localStorage.setItem(memory,mode==='more'||localStorage.getItem(memory)==='2'?'2':'1')}catch(_){}
 }
 function follow(href){
  narr.stop();try{sessionStorage.setItem('lin6-start-form','1')}catch(_){}
  location.href=href
 }
 function quiz(k){
  const q=def[k];setup(k,q[1],q[2]);t=0;
  const transfer=k==='more';
  if(def.id==='scale'&&transfer)note('<span>精确到分</span>');
  if(def.id==='split'&&transfer)note('<span>OB、OC 三等分 ∠AOD</span>');
  tip(transfer?'可以回看基础':'先看图，再判断');
  control('看演示',()=>demo());
  const commit=(j,el)=>{
    if(show)return;
    if(j!==q[4]){
      hint=true;el.classList.add('rethink');el.setAttribute('aria-pressed','true');
      tip('再试一次');say(q[5],[505,115]);if(def.id==='compare')run(1);else draw();return
    }
    show=true;mark();note('<b>答对了</b><span>'+def.name+'</span>');
    say(q[6],[502,504]);row.replaceChildren();tip(transfer?'变式完成':'基础完成','tick');
    if(transfer)btn('再练一次',()=>quiz('more'),'cta','again');
    else btn('做道变式',()=>quiz('more'),'cta','variant');
    btn('同步训练',()=>{location.href='./#train-'+def.level},'cta','train');
    const nxt=all[no+1];
    btn(nxt?'下一课':'回到目录',()=>nxt?follow('./foundation.html?topic='+nxt.id):location.href=back,'cta gold','go');
    if(def.id==='compare')run(1);else draw()
  };
  const long=q[3].some(x=>x.length>5);
  q[3].forEach((name,j)=>{const el=btn(name,()=>commit(j,el),'answer'+(long?' short':''),'option'+j)});
  say(q[1]+q[2]+(transfer&&def.id==='scale'?'精确到分。':transfer&&def.id==='split'?'OB、OC 三等分这个角。':''),[8,9]);draw()
 }
 function move(e){
  if(drag!==e.pointerId||mode!=='demo')return;
  const box=stage.getBoundingClientRect(),x=(e.clientX-box.left-area.dx)/area.scale,y=(e.clientY-box.top-area.dy)/area.scale;
  if(def.id==='measure'){set(Math.atan2(Math.max(0,207-y),x-200)/Math.PI)}
  else if(def.id==='rays')set((x-46)/300);
  else set((x-30)/340)
 }
 stage.onpointerdown=e=>{if(e.target.closest('#tools')||mode!=='demo'||e.button!==0)return;
  stop();narr.stop();drag=e.pointerId;stage.setPointerCapture(drag);move(e)
 };
 stage.onpointermove=move;
 stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=()=>drag=null;
 demo(launch);
 addEventListener('resize',draw);addEventListener('pageshow',draw);
 if(window.ResizeObserver)new ResizeObserver(draw).observe(stage)
})();
