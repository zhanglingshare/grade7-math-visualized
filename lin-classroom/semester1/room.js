(()=>{
'use strict';
const $=id=>document.getElementById(id),papers=[window.paperA,window.paperB],titles=['卷一','卷二'];
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const svg=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const type=i=>i<10?'选择题':i<15?'填空题':i<17?'计算题':'解答题';
function notation(s){
 return esc(s).replace(/(3πa²b|3π|[0-9]+|a|\([^()]+?\))\/(a|[0-9]+)/g,(_,a,b)=>{
   const t=a[0]==='('?a.slice(1,-1):a;
   return '<span class="frac" aria-label="'+a+' 除以 '+b+'"><span>'+t+'</span><span>'+b+'</span></span>'
 })
}
const display=s=>notation(s).replaceAll('~','<br>');
const fx=(key,i,print=false)=>window.drawLessonFigure(key,i,print);
const qnum=i=>String(i+1).padStart(2,'0');
function stem(q,showFig=false){
 const words=q.stem.split('~').map(p=>'<p>'+notation(p).replace(/\[([^\]]+)\]/g,'<mark>$1</mark>')+'</p>').join('');
 const pic=showFig&&['net','compare','stacks','segment'].includes(q.fig)?'<div class="questionArt">'+fx(q.fig,0,true)+'</div>':'';
 const list=q.options.length?'<div class="choices'+(q.options.some(x=>x.length>7)?' long':'')+'">'+q.options.map((s,i)=>'<div class="choice"><b>'+'ABCD'[i]+'</b><span>'+notation(s)+'</span></div>').join('')+'</div>':'';
 return '<div class="stem">'+words+'</div>'+pic+list
}
const url=new URLSearchParams(location.search);
const within=(v,max)=>Number.isInteger(+v)&&+v>=1&&+v<=max?+v-1:0;
const memory=(k,def='')=>{try{return localStorage.getItem('lin-semester1-'+k)||def}catch(_){return def}};
const keep=(k,v)=>{try{localStorage.setItem('lin-semester1-'+k,String(v))}catch(_){}};
let book=within(url.get('paper')||memory('volume','1'),2),
 num=within(url.get('q')||(url.has('paper')?1:memory('last'+book,'1')),23),step=0,q,mode='',readOnly=false,paused=false,finished=false,
 pace=within(memory('pace','1'),3);
const reader=createLinReader(s=>{$('speakstate').textContent=s;$('speakstate').title=s==='字幕跟读'?'设备未提供可用的普通话朗读，正在按语速播放板书和字幕。':''});
function buttons(){
 $('listen').innerHTML=mode?svg('pause')+'暂停':svg('play')+(paused?'继续讲':finished?'从头听':'听林老师讲');
 $('read').innerHTML=svg(readOnly&&mode?'pause':'voice')+'<span>'+(readOnly&&mode?'停止':'读题干')+'</span>';
 $('read').setAttribute('aria-label',readOnly&&mode?'停止朗读':'朗读题干');
 $('prev').disabled=step===0&&!readOnly;
 $('after').innerHTML=(step===q.steps.length-1&&!readOnly?(num===22?'本卷选题':'下一题'):'下一步')+svg('next');
 $('speed').textContent=['慢速','常速','更慢'][pace];
 $('speed').setAttribute('aria-label','语速'+$('speed').textContent+'，点击切换');
 $('room').classList.toggle('playing',!!mode);
 $('room').classList.toggle('reading',readOnly);
}
function halt(label=''){
 reader.stop();mode='';$('speakstate').textContent=label;buttons()
}
function renderStep(){
 const [phase,title,math,talk]=q.steps[step],fig=fx(q.fig,step);
 $('steps').querySelectorAll('button').forEach((b,i)=>{
  if(i===step)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')
 });
 $('panel').className=phase==='避坑'?'pit':'';
 const lines=math.split('~');
 const large=lines.some(v=>v.replace(/[^\x00-\xff]/g,'xx').length>23)||fig&&lines.length>2;
 $('panel').innerHTML='<h2>'+esc(title)+'</h2>'+(fig?'<div class="fig">'+fig+'</div>':'')+'<div class="math'+(large?' tight':'')+'">'+lines.map(v=>'<div>'+notation(v)+'</div>').join('')+'</div>';
 $('caption').textContent=readOnly?q.read:talk;
 $('speakstate').textContent=readOnly?'读题干':(step+1)+' / '+q.steps.length+' 步';
 buttons()
}
function play(kind='flow'){
 reader.stop();mode=kind;paused=false;finished=false;
 readOnly=kind==='read';renderStep();
 reader.speak(readOnly?q.read:q.steps[step][3],pace,()=>{
  if(mode!==kind)return;
  if(kind==='flow'&&step<q.steps.length-1){step++;play(kind);return}
  if(kind==='read'){readOnly=false;halt();renderStep();return}
  finished=kind==='flow';halt(finished?'本题讲完':'可重听')
 })
}
function selectStep(i,go=false){
 halt();step=Math.max(0,Math.min(i,q.steps.length-1));
 finished=false;paused=false;readOnly=false;
 if(go)play();else renderStep()
}
function openQuestion(b,i){
 reader.stop();mode='';book=b;num=i;q=papers[b][i];step=0;
 paused=readOnly=finished=false;
 $('one').setAttribute('aria-pressed',String(b===0));$('two').setAttribute('aria-pressed',String(b===1));
 $('qid').textContent=type(i)+' · '+qnum(i);
 $('question').innerHTML=stem(q);
 $('prevQ').disabled=!i;
 $('nextQ').innerHTML=(i===22?'本卷选题':'下一题')+svg('next');
 $('steps').innerHTML=q.steps.map(([phase,title],k)=>'<button aria-label="第'+(k+1)+'步 '+esc(title)+'" title="'+esc(title)+'"><small>'+(k+1)+'</small>'+phase+'</button>').join('');
 $('steps').querySelectorAll('button').forEach((node,k)=>node.onclick=()=>selectStep(k,!!mode));
 document.title=titles[b]+'第'+(i+1)+'题 · 七年级第一学期模拟题 · 林老师数学教室';
 renderStep();
 keep('volume',b+1);keep('last'+b,i+1);
 try{history.replaceState(null,'',location.pathname+'?paper='+(b+1)+'&q='+(i+1))}catch(_){}
 if(window.scrollY>0)window.scrollTo(0,0);
 document.querySelector('.sheet').scrollTop=0
}
const next=()=>{if(num===22)show('list');else openQuestion(book,num+1)};
$('one').onclick=()=>{if(book!==0)openQuestion(0,within(memory('last0','1'),23))};
$('two').onclick=()=>{if(book!==1)openQuestion(1,within(memory('last1','1'),23))};
$('prevQ').onclick=()=>{if(num)openQuestion(book,num-1)};
$('nextQ').onclick=next;
$('prev').onclick=()=>selectStep(readOnly?step:step-1,!!mode&&!readOnly);
$('after').onclick=()=>{
 if(readOnly){selectStep(step,!!mode);return}
 if(step===q.steps.length-1){next();return}
 selectStep(step+1,!!mode)
};
$('listen').onclick=()=>{
 if(mode){paused=true;halt('已暂停');return}
 if(paused&&readOnly){play('read');return}
 if(finished)step=0;
 play('flow')
};
$('replay').onclick=()=>play('single');
$('read').onclick=()=>{if(readOnly&&mode){selectStep(step);return}play('read')};
$('speed').onclick=()=>{pace=(pace+1)%3;keep('pace',pace+1);if(mode)play(mode);else buttons()};
const modal=$('drawer');
function filters(b){
 return '<div class="filters">'+[0,1].map((v)=>'<button data-paper="'+v+'" class="'+(v===b?'active':'')+'">'+titles[v]+' · 23 题</button>').join('')+'</div>'
}
function picker(b){
 return filters(b)+papers[b].map((p,i)=>([0,10,15,17].includes(i)?'<h3>'+type(i)+'</h3>':'')+
 '<button class="topic '+(b===book&&num===i?'active':'')+'" data-jump="'+i+'"><b>'+qnum(i)+'</b><span>'+esc(p.title)+'</span><small>'+p.steps.length+' 步讲解</small>'+svg('next')+'</button>').join('')
}
function packet(b){
 const cuts=[0,5,10,15,19,21,23];
 return filters(b)+'<p class="qline">七年级上册 · 原创模拟卷　 选择题、填空题、计算题、解答题</p>'+
 cuts.slice(0,-1).map((start,k)=>{
  const part=papers[b].slice(start,cuts[k+1]);
  return '<section class="printpage"><div class="ph"><b>七年级第一学期模拟题 · '+titles[b]+'</b><span>'+(k+1)+' / 6</span></div>'+
   part.map((p,j)=>{
    const i=start+j;
    return (i===start||i===17?'<h3>'+type(i)+'</h3>':'')+'<article class="'+(i>=19?'final':i>=15?'calc':'')+'"><div class="qhead"><b>'+(i+1)+'．</b><button data-jump="'+i+'">听这道题 '+svg('next')+'</button></div>'+stem(p,true)+'</article>'
   }).join('')+'</section>'
 }).join('')
}
function script(){
 return '<div class="transcript">'+stem(q,true)+'</div>'+q.steps.map(([tag,heading,m,t],i)=>'<section class="detail"><button data-step="'+i+'">'+svg('voice')+(i+1)+' · '+tag+'　'+esc(heading)+'</button><p class="eq">'+display(m)+'</p><p>'+esc(t)+'</p></section>').join('')
}
function show(view,b=book){
 if(mode){paused=true;halt('已暂停')}
 if(view==='all')visiblePaper=b;
 $('modalTitle').textContent=view==='list'?'选一道听林老师讲':view==='all'?'整卷浏览':titles[book]+' · 第 '+(num+1)+' 题讲解';
 $('print').hidden=view!=='all';
 $('inside').innerHTML=view==='all'?packet(b):view==='list'?picker(b):script();
 $('inside').querySelectorAll('[data-paper]').forEach(el=>el.onclick=()=>show(view,+el.dataset.paper));
 $('inside').querySelectorAll('[data-jump]').forEach(el=>el.onclick=()=>{modal.close();openQuestion(b,+el.dataset.jump);play()});
 $('inside').querySelectorAll('[data-step]').forEach(el=>el.onclick=()=>{modal.close();selectStep(+el.dataset.step);play('single')});
 if(!modal.open)modal.showModal();modal.scrollTop=0
}
$('pick').onclick=()=>show('list');$('whole').onclick=()=>show('all');
$('notes').onclick=()=>show('notes');$('close').onclick=()=>modal.close();
let visiblePaper=book;
window.addEventListener('beforeprint',()=>{
 const deck=$('printDeck');
 deck.innerHTML=packet(modal.open&&!$('print').hidden?visiblePaper:book)
});
window.addEventListener('afterprint',()=>{$('printDeck').textContent=''});
$('print').onclick=()=>window.print();
modal.onclick=e=>{if(e.target===modal){let b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)modal.close()}};
document.addEventListener('keydown',e=>{
 if(modal.open||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='ArrowLeft')$('prev').click();
 if(e.key==='ArrowRight')$('after').click();
 if(e.key==='Escape'&&mode)$('listen').click()
});
function quiet(){if(mode){paused=true;halt('已暂停')}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)quiet()});
window.addEventListener('pagehide',quiet);
openQuestion(book,num);
if(url.has('all'))show('all');
})();
