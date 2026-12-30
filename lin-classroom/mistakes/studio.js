(()=>{
'use strict';
const $=id=>document.getElementById(id),items=window.reviewItems,scenes=window.FloatLab;
const names=['有理数','有理数的运算','代数式','整式的加减','一元一次方程','几何图形初步'];
const chapter=i=>'第'+'一二三四五六'[i-1]+'章 · '+names[i-1];
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const pad=n=>String(n).padStart(2,'0');
const fmt=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 .replace(/\((x[＋−]\d)\)\/(\d)|(\d)\/(\d)/g,(_,a,b,c,d)=>'<span class="frac"><span>'+(a||c)+'</span><span>'+(b||d)+'</span></span>')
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
const src=q=>'卷'+(q.paper===1?'一':'二')+'第 '+q.number+' 题'+(q.part?'（'+q.part+'）':'');
const read=(key,alt)=>{try{return JSON.parse(localStorage.getItem('lin-mistakes-1-'+key))??alt}catch{return alt}};
const write=(key,v)=>{try{localStorage.setItem('lin-mistakes-1-'+key,JSON.stringify(v))}catch{}};
const raw=read('marked',[]),marked=new Set(items.map(q=>q.id).filter(key=>Array.isArray(raw)&&raw.includes(key)));
const index=()=>{const n=Number(new URLSearchParams(location.search).get('q')||read('last',1));return Number.isInteger(n)&&n>0&&n<=items.length?n-1:0};
const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)');
const stops=[.235,.575,1],duration=15600;
let live='',i=0,q,t=0,phase=-1,playing=false,id=0,beg=0,lastFrame=-1,mode=false,big=false;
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
  $('drawing').setAttribute('aria-label',scenes.place(q.id)+'。'+q.frames[k].join('。'))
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
 if(playing||drawer.open)return;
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
 write('marked',[...marked]);markLabel()
};
function board(expand){
 $('allsteps').setAttribute('aria-expanded',String(expand));$('allsteps').textContent=expand?'只看这步':'展开三步';
 $('explain').classList.toggle('open',expand)
}
$('allsteps').onclick=()=>board(!$('explain').classList.contains('open'));
function question(n){
 stop();drag=null;phase=-1;i=(n+items.length)%items.length;q=items[i];
 document.title=q.title+' · 易错题复习 · 七年级上册';
 $('origin').href='../semester1/?paper='+q.paper+'&q='+q.number;
 $('origin').innerHTML='模拟'+src(q)+icon('out');$('origin').setAttribute('aria-label','查看模拟'+src(q)+'原题');
 $('chapter').textContent=chapter(q.ch);
 $('setting').textContent=scenes.place(q.id);
 $('topic').textContent=q.title;
 const club=scenes.club(q.id);
 $('stage').classList.toggle('club',club);
 $('drawing').title=q.id==='b20'?'左右拖动画面，比较两张账单':q.id==='a4'?'左右拖动画面，慢慢折纸盒':'轻点暂停，左右拖动画面';
 $('flat').textContent=club?'回到开头':'放回纸上';
 const questionText=q.id==='a16.1'?q.stem.replace('− (−12)','[− (−12)]'):q.stem;
 $('stem').innerHTML=(q.id==='a4'?diagram(q.id):'')+fmt(questionText)+(q.id==='b19.2'?diagram(q.id):'');
 $('choices').className=q.choices.some(c=>c.length>5)?'wide':'';
 $('choices').innerHTML=q.choices.map((c,i)=>'<span><b>'+'ABCD'[i]+'</b>'+fmt(c)+'</span>').join('');
 $('warn').textContent=q.warn;
 $('stops').innerHTML=q.frames.map(([word],j)=>'<button aria-label="第'+(j+1)+'步 '+word+'"><small>0'+(j+1)+'</small>'+word+'</button>').join('');
 $('explain').innerHTML=q.frames.map(([word,math,why],j)=>'<div class="line"><i>0'+(j+1)+'</i><b>'+stepText(math)+'</b><p>'+stepText(why)+'</p></div>').join('');
 [...$('stops').children].forEach((el,j)=>el.onclick=()=>seek(stops[j]));
 $('counter').innerHTML='<b>'+pad(i+1)+'</b> / '+pad(items.length);
 markLabel();board(false);
 write('last',i+1);
 try{history.replaceState(null,'',location.pathname+'?q='+(i+1))}catch{}
 if(window.scrollY>0)window.scrollTo(0,0);
 if(reduce?.matches){seek(stops[0])}else{render(0);if(!document.hidden)play();else sync()}
}
$('nextQ').onclick=()=>question(i+1);$('prev').onclick=()=>question(i-1);
function list(flag){
 mode=flag;
 $('every').setAttribute('aria-pressed',String(!flag));$('marked').setAttribute('aria-pressed',String(flag));
 $('marked').textContent='标记再看 '+marked.size;
 const rows=names.map((_,h)=>{
  let links='';
  items.forEach((a,j)=>{
   if(h+1!==a.ch||flag&&!marked.has(a.id))return;
   links+='<button data-i="'+j+'"'+(i===j?' aria-current="true"':'')+'><small>'+pad(j+1)+'</small>'+a.title+(marked.has(a.id)?icon('bookmark'):'')+'</button>'
  });
  return links?'<section class="unit"><h3>'+chapter(h+1)+'</h3>'+links+'</section>':''
 });
 $('catalog').innerHTML=rows.join('')||'<p class="empty">还没标记题目。想再看哪一道，点题目上方的书签就能留在这里。</p>';
 $('catalog').querySelectorAll('button').forEach(b=>b.onclick=()=>{drawer.close();question(+b.dataset.i)})
}
$('every').onclick=()=>list(false);$('marked').onclick=()=>list(true);
$('choose').onclick=()=>{stop();list(false);drawer.showModal();drawer.scrollTop=0};
$('hide').onclick=()=>drawer.close();
drawer.onclick=e=>{if(e.target!==drawer)return;const b=drawer.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)drawer.close()};
function zoom(){
 big=!big;$('stage').classList.toggle('big',big);
 const words=big?'退出放大':'放大演示';
 $('zoom').title=words;$('zoom').setAttribute('aria-label',words);$('zoom').innerHTML=icon(big?'close':'expand');
 $('zoom').focus({preventScroll:true})
}
$('zoom').onclick=zoom;
document.addEventListener('keydown',e=>{
 if(drawer.open||e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.key==='Escape'){if(big)zoom();else stop();return}
 if(e.target===$('scrub'))return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();seek(stops[Math.min(2,Math.max(0,phase+(e.key==='ArrowRight'?1:-1)))])}
 if(e.code==='Space'&&e.target===document.body){e.preventDefault();toggle()}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
window.addEventListener('pagehide',stop);
question(index())
})();
