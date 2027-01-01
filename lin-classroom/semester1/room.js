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
const lvTag=q=>q&&q.lv?'<i class="lv lv-'+(q.lv==='基础'?'b':q.lv==='中档'?'m':'h')+'">'+q.lv+' '+Number(q.dl).toFixed(2)+'</i>':'';
const paperStat=b=>{const P=papers[b].filter(x=>x&&x.dl);const tot=P.reduce((a,x)=>a+(x.sc||0),0)||1;const sum=k=>P.filter(x=>x.lv===k).reduce((a,x)=>a+x.sc,0);const w=P.reduce((a,x)=>a+x.dl*x.sc,0)/tot;
 return {base:sum('基础'),mid:sum('中档'),hard:sum('难'),total:tot,avg:w}};

function stem(q,showFig=false){
 const words=q.stem.split('~').map(p=>'<p>'+notation(p).replace(/\[([^\]]+)\]/g,'<mark>$1</mark>')+'</p>').join('');
 const pic=showFig&&['net','compare','stacks','segment'].includes(q.fig)?'<div class="questionArt">'+fx(q.fig,0,true)+'</div>':'';
 const list=q.options.length?'<div class="choices'+(q.options.some(x=>x.length>7)?' long':'')+'">'+q.options.map((s,i)=>'<div class="choice"><b>'+'ABCD'[i]+'</b><span>'+notation(s)+'</span></div>').join('')+'</div>':'';
 return '<div class="stem">'+words+'</div>'+pic+list
}
const url=new URLSearchParams(location.search);
// Use the original question indices so the figures, narration and print numbering agree.
const geometry=url.get('unit')==='6'?[[3,7,18,19,22],[4,9,10,11,18,21,22]]:null;
const within=(v,max)=>Number.isInteger(+v)&&+v>=1&&+v<=max?+v-1:0;
const memory=(k,def='')=>{try{return localStorage.getItem('lin-semester1-'+k)||def}catch(_){return def}};
const keep=(k,v)=>{try{localStorage.setItem('lin-semester1-'+k,String(v))}catch(_){}};
let book=within(url.get('paper')||memory('volume','1'),2),
 num=within(url.get('q')||(url.has('paper')?1:memory('last'+book,'1')),23),step=0,q,mode='',readOnly=false,paused=false,finished=false,
 pace=within(memory('pace','1'),3);
if(geometry){
 const home=document.querySelector('.home');
 home.href='../ct1212-chapter6/?mode=exam';
 home.setAttribute('aria-label','回到第六章期末考试');
 home.querySelector('span').textContent='第六章';
 document.querySelector('.top h1').textContent='期末考试 · 几何讲题';
 $('whole').hidden=true;$('whole').style.display='none';
 if(!url.has('paper'))book=0;
 if(!url.has('q')||!geometry[book].includes(num))num=geometry[book][0]
}
const lastInSet=()=>geometry?num===geometry[book].at(-1):num===22;
const reader=createLinReader(s=>{$('speakstate').textContent=s;$('speakstate').title=s==='字幕跟读'?'设备未提供可用的普通话朗读，正在按语速播放板书和字幕。':''});
const board=window.LinBoard,cases=window.LinCases;
const second=()=>!!cases?.has(q.coach);
function stopMotion(){board?.stop();cases?.stop()}
const follow=['why','easy','pitfall'],names=['为什么这样想？','换个简单的讲法','这里容易错在哪？'];
let branch=null,part=0,resumeKind='',demoValue=0,perSet=6;
const sandbox=()=>branch?.slot===3;
const coach=()=>second()||!!(Number.isInteger(q.coach)&&board);
function emphasize(){
 if(!coach())return;
 const raw=q.stem.replace(/[\[\]]/g,'');
 const spot=sandbox()&&second()?cases.focus(q.coach):sandbox()&&q.coach===22?'1 副球拍和 '+perSet+' 个球':q.focus[step];
 const i=raw.lastIndexOf(spot);
 const focus=raw.slice(0,i)+'['+spot+']'+raw.slice(i+spot.length);
 $('question').innerHTML=stem({...q,stem:readOnly?q.stem:focus})
}
function buttons(){
 const lab=sandbox(),aside=!!branch;
 const caption=paused?'继续讲':finished?'从头听':lab?'听变化':aside?'继续原题':'听林老师讲';
 $('listen').innerHTML=mode?svg('pause')+'暂停':svg('play')+caption;
 $('read').innerHTML=svg(readOnly&&mode?'pause':'voice')+'<span>'+(readOnly&&mode?'停止':'读题干')+'</span>';
 $('read').setAttribute('aria-label',readOnly&&mode?'停止朗读':'朗读题干');
 $('prev').disabled=step===0&&!readOnly;
 $('after').innerHTML=(step===q.steps.length-1&&!readOnly?(lastInSet()?'本卷选题':'下一题'):'下一步')+svg('next');
 $('speed').textContent=['慢速','常速','更慢'][pace];
 $('speed').setAttribute('aria-label','语速'+$('speed').textContent+'，点击切换');
 $('room').classList.toggle('playing',!!mode);
 $('room').classList.toggle('reading',readOnly);
 $('room').classList.toggle('mentored',coach());
 $('ask').hidden=!coach();
 for(const [k,id] of follow.entries())$(id).setAttribute('aria-pressed',String(k===branch?.slot));
 const canDemo=coach()&&(second()||q.coach===23||q.coach===22||q.coach===17&&[1,2,3,4].includes(step));
 $('workbench').hidden=(!canDemo&&!aside)||readOnly;
 $('tools').hidden=!lab;
 $('demo').hidden=aside||!canDemo;
 $('demo').textContent=second()?cases.label(q.coach):q.coach===22?'挪一个人看看':q.coach===23?'拖动时间轴':'重放推导';
 $('homeStep').hidden=!aside;
 $('homeStep').innerHTML=svg('back')+'回到第 '+(step+1)+' 步';
}
function halt(label=''){
 reader.stop();stopMotion();mode='';$('speakstate').textContent=label;buttons()
}
function pause(){
 if(!mode)return;
 resumeKind=mode;paused=true;halt('已暂停')
}
function scenario(){
 if(second())return cases.scenario($);
 $('slider').hidden=false;$('slider').step=1;$('ratio').disabled=false;
 const el=$('slider'),time=q.coach===23;
 const max=time?6:17,min=time?0:1;
 el.min=min;el.max=max;el.value=demoValue;
 el.setAttribute('aria-label',time?'时间，单位秒':'球拍组人数');
 el.setAttribute('aria-valuetext',demoValue+(time?' 秒':' 人'));
 $('less').disabled=demoValue<=min;$('more').disabled=demoValue>=max;
 $('less').textContent=time?'−1 秒':'−1 人';$('more').textContent=time?'＋1 秒':'＋1 人';
 $('less').setAttribute('aria-label',time?'退回一秒':'球拍组少一人');
 $('more').setAttribute('aria-label',time?'前进一秒':'球拍组多一人');
 $('ratio').hidden=time;$('ratio').textContent=perSet===6?'换配 3 个':'换配 6 个';
 if(time){
  const t=demoValue,{p,q:other,d,m}=board.pos(t);
  const title=t===4?'两点相遇':t<4?'相遇以前':'相遇以后';
  const sign=n=>String(n).replace('-','负');
  const message=t===4?'两点在六碰到。先别停，往后再看一秒。':d===4?(t<4?'还没碰到，距离是四格。再去第五秒看看。':'已经擦肩而过，又隔了四格。和第三秒比，左右换了。'):'蓝点在'+m+'，离原点有'+m+'格。';
  return ['演示',title,'距离 '+d+' 格　　中点在 '+m,'第'+t+'秒，P 在'+sign(p)+'，Q 在'+sign(other)+'。'+message,board.track(t,true)]
 }
 const {x,y,r,need,have,extra}=board.pack(demoValue,perSet);
 const diff=extra>0?'多 '+extra+' 个球':extra<0?'缺 '+(-extra)+' 个球':'一个不多，一个不少';
 const math=r+' 副 × '+perSet+' ＝ '+need+' 个球~'+diff;
 const delta=4*perSet;
 const result=extra>0?'剩'+extra+'个球。':extra<0?'缺'+(-extra)+'个球。':'正好配齐。';
 const text=Math.abs(extra)===delta+12?
   (extra<0?'从球组调一人去包球拍，多了四副，要多配'+delta+'个球。球组又少包十二个，所以'+result
            :'从球拍组调一人去包球，少了四副，少用'+delta+'个球。球组又多包十二个，所以'+result):
   '每副配'+perSet+'个球。球拍组'+x+'人，包了'+r+'副。球组'+y+'人，包了'+have+'个球。'+result;
 return ['演示','每副球拍配 '+perSet+' 个球',math,text,board.crew(demoValue,perSet)]
}
function content(){
 if(sandbox())return scenario();
 if(branch)return [names[branch.slot],...q.replies[step][branch.slot],''];
 return [...q.steps[step],second()?cases.picture(q.coach,step):coach()?board.picture(q.coach,step):fx(q.fig,step)]
}
function renderStep(anim=true){
 const [phase,title,math,talk,fig]=content();
 emphasize();
 $('steps').querySelectorAll('button').forEach((b,i)=>{
  if(i===step)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')
 });
 const mistake=branch?.slot===2;
 $('panel').className=[phase==='避坑'||mistake?'pit':'',branch&&!sandbox()?'answer':'',sandbox()?'manual':''].join(' ').trim();
 const lines=math.split('~');
 const large=lines.some(v=>v.replace(/[^\x00-\xff]/g,'xx').length>23)||fig&&lines.length>2;
 const note=branch&&!sandbox()?'<div class="point">'+names[branch.slot]+'</div>':'';
 const formula=lines.map(v=>'<div'+(/^误写|^误算/.test(v)?' class="incorrect"':'')+'>'+notation(v)+'</div>').join('');
 $('panel').innerHTML=note+'<h2>'+esc(title)+'</h2>'+(fig?'<div id="scene" class="fig">'+fig+'</div>':'')+'<div class="math'+(large?' tight':'')+'">'+formula+'</div>';
 $('caption').textContent=readOnly?q.read:talk;
 $('speakstate').textContent=readOnly?'读题干':branch?(sandbox()?'看变化':'答疑'):(step+1)+' / '+q.steps.length+' 步';
 buttons();
 if(anim&&window.requestAnimationFrame&&second()&&!branch&&!readOnly)cases.animate(q.coach,step,$('scene'));
 if(anim&&coach()&&q.coach===23&&!branch&&!readOnly&&window.requestAnimationFrame)board.glide(step,$('scene'))
}
function cue(index,parts){
 part=index;
 if(coach()&&!readOnly&&parts.length>1)$('caption').innerHTML=parts.map((t,i)=>i===index?'<strong>'+esc(t)+'</strong>':esc(t)).join('')
}
function play(kind='flow',from=0){
 reader.stop();stopMotion();mode=kind;paused=false;finished=false;part=from;resumeKind='';
 readOnly=kind==='read';renderStep(from===0);
 const line=$('caption').textContent;
 reader.speak(line,pace,()=>{
  if(mode!==kind)return;
  part=0;$('caption').textContent=line;
  if(kind==='flow'&&!branch&&step<q.steps.length-1){step++;play(kind);return}
  if(kind==='read'){readOnly=false;halt();renderStep(false);return}
  finished=kind==='flow'&&!branch;
  halt(finished?'本题讲完':branch?'可返回':'可重听')
 },{from,cue})
}
function selectStep(i,go=false){
 halt();branch=null;part=0;resumeKind='';step=Math.max(0,Math.min(i,q.steps.length-1));
 finished=false;paused=false;readOnly=false;
 if(go)play();else renderStep()
}
function ask(slot){
 if(!coach())return;
 if(branch?.slot===slot){play('single');return}
 const saved=branch?.saved||{mode,part,readOnly,paused,resumeKind,finished};
 halt();branch={slot,saved};readOnly=paused=finished=false;part=0;resumeKind='';
 if(sandbox()){
  if(second()){cases.begin(q.coach,step);renderStep();return}
  perSet=step===5?3:6;
  demoValue=q.coach===23?board.stops[step][1]:perSet===6?6:9;
  renderStep()
 }else play('single')
}
function returnToStep(speak=false){
 if(!branch)return;
 const saved=branch.saved;halt();branch=null;
 part=saved.part;readOnly=saved.readOnly;resumeKind=saved.resumeKind;paused=saved.paused;finished=saved.finished;
 if(speak||saved.mode){
  play(saved.mode||saved.resumeKind||(readOnly?'read':'flow'),part)
 }else{
  renderStep(false);
  if(paused)$('speakstate').textContent='已暂停';
  else if(finished)$('speakstate').textContent='本题讲完'
 }
}
function changeDemo(){
 halt();part=0;paused=finished=false;resumeKind='';renderStep(false)
}
function adjust(v){
 if(!sandbox())return;
 if(second()){cases.adjust(v);changeDemo();return}
 const time=q.coach===23;
 demoValue=Math.max(time?0:1,Math.min(time?6:17,Math.round(v)));
 changeDemo()
}
function moveDemo(d){
 if(!sandbox())return;
 if(second()){cases.move(d);changeDemo();return}
 adjust(demoValue+d)
}
follow.forEach((id,i)=>$(id).onclick=()=>ask(i));
$('homeStep').onclick=()=>returnToStep();
$('demo').onclick=()=>{
 if(q.coach===17)play('single');else ask(3)
};
$('slider').oninput=e=>adjust(Number(e.target.value));
$('less').onclick=()=>moveDemo(-1);
$('more').onclick=()=>moveDemo(1);
$('ratio').onclick=()=>{
 if(!sandbox())return;
 if(second()){cases.extra();changeDemo();return}
 if(q.coach===22){perSet=perSet===6?3:6;adjust(demoValue)}
};

function openQuestion(b,i){
 if(geometry&&!geometry[b].includes(i))i=geometry[b][0];
 reader.stop();stopMotion();mode='';branch=null;resumeKind='';part=0;book=b;num=i;q=papers[b][i];step=0;
 paused=readOnly=finished=false;
 $('one').setAttribute('aria-pressed',String(b===0));$('two').setAttribute('aria-pressed',String(b===1));
 $('qid').innerHTML=type(i)+' · '+qnum(i)+(q.lv?'<i class="lv lv-'+(q.lv==='基础'?'b':q.lv==='中档'?'m':'h')+'">'+q.lv+' '+Number(q.dl).toFixed(2)+'</i>':'');
 $('question').innerHTML=stem(q);
 $('prevQ').disabled=geometry?i===geometry[b][0]:!i;
 $('nextQ').innerHTML=(lastInSet()?'本卷选题':'下一题')+svg('next');
 $('steps').innerHTML=q.steps.map(([phase,title],k)=>'<button aria-label="第'+(k+1)+'步 '+esc(title)+'" title="'+esc(title)+'"><small>'+(k+1)+'</small>'+phase+'</button>').join('');
 $('steps').querySelectorAll('button').forEach((node,k)=>node.onclick=()=>selectStep(k,!!mode));
 document.title=titles[b]+'第'+(i+1)+'题 · 七年级第一学期模拟题 · 林老师数学教室';
 renderStep();
 if(geometry){
  try{
   const seen=JSON.parse(localStorage.getItem('lin6-seen-v3')||'{}');
   seen['e-'+(b+1)+'-'+(i+1)]=Date.now();localStorage.setItem('lin6-seen-v3',JSON.stringify(seen))
  }catch{}
 }else{keep('volume',b+1);keep('last'+b,i+1)}
 try{history.replaceState(null,'',location.pathname+'?paper='+(b+1)+'&q='+(i+1)+(geometry?'&unit=6':''))}catch(_){}
 if(window.scrollY>0)window.scrollTo(0,0);
 document.querySelector('.sheet').scrollTop=0
}
function adjacent(delta){
 const i=geometry?geometry[book][geometry[book].indexOf(num)+delta]:num+delta;
 if(i!=null&&i>=0&&i<papers[book].length)openQuestion(book,i);else if(delta>0)show('list')
}
const next=()=>adjacent(1);
$('one').onclick=()=>{if(book!==0)openQuestion(0,geometry?geometry[0][0]:within(memory('last0','1'),23))};
$('two').onclick=()=>{if(book!==1)openQuestion(1,geometry?geometry[1][0]:within(memory('last1','1'),23))};
$('prevQ').onclick=()=>adjacent(-1);
$('nextQ').onclick=next;
$('prev').onclick=()=>selectStep(readOnly?step:step-1,!!mode&&!readOnly);
$('after').onclick=()=>{
 if(readOnly){selectStep(step,!!mode);return}
 if(step===q.steps.length-1){next();return}
 selectStep(step+1,!!mode)
};
$('listen').onclick=()=>{
 if(mode){pause();return}
 if(paused){play(resumeKind||'flow',part);return}
 if(sandbox()){play('single');return}
 if(branch){returnToStep(true);return}
 if(finished)step=0;
 play('flow')
};
$('replay').onclick=()=>play('single');
$('read').onclick=()=>{if(readOnly&&mode){selectStep(step);return}branch=null;play('read')};
$('speed').onclick=()=>{pace=(pace+1)%3;keep('pace',pace+1);if(mode)play(mode,part);else buttons()};
const modal=$('drawer');
function filters(b){
 return '<div class="filters">'+[0,1].map((v)=>'<button data-paper="'+v+'" class="'+(v===b?'active':'')+'">'+titles[v]+' · '+(geometry?geometry[v].length:23)+' 题</button>').join('')+'</div>'
}
function picker(b){
 return filters(b)+papers[b].map((p,i)=>geometry&&!geometry[b].includes(i)?'':((geometry?!geometry[b].some(j=>j<i&&type(j)===type(i)):[0,10,15,17].includes(i))?'<h3>'+type(i)+'</h3>':'')+
 '<button class="topic '+(b===book&&num===i?'active':'')+'" data-jump="'+i+'"><b>'+qnum(i)+'</b><span>'+esc(p.title)+(p.coach?'<i>精讲</i>':'')+'</span><small>'+(p.lv?p.lv+' '+Number(p.dl).toFixed(2)+' · ':'')+p.steps.length+' 步讲解</small>'+svg('next')+'</button>').join('')
}
function packet(b){
 const cuts=[0,5,10,15,19,21,23];
 const st=paperStat(b);
 const sumLine=st.total?('　满分 '+st.total+' 分 · 基础 '+st.base+' 分 / 中档 '+st.mid+' 分 / 难题 '+st.hard+' 分 · 整卷预计难度系数 '+st.avg.toFixed(2)):'';
 return filters(b)+'<p class="qline">七年级上册 · 原创模拟卷　 选择题、填空题、计算题、解答题'+sumLine+'</p>'+
 cuts.slice(0,-1).map((start,k)=>{
  const part=papers[b].slice(start,cuts[k+1]);
  if(geometry&&!geometry[b].some(n=>n>=start&&n<cuts[k+1]))return '';
  return '<section class="printpage"><div class="ph"><b>七年级第一学期模拟题 · '+titles[b]+'</b><span>'+(k+1)+' / 6</span></div>'+
   part.map((p,j)=>{
    const i=start+j;
    if(geometry&&!geometry[b].includes(i))return '';
    return (i===start||i===17?'<h3>'+type(i)+'</h3>':'')+'<article class="'+(i>=19?'final':i>=15?'calc':'')+'"><div class="qhead"><b>'+(i+1)+'．</b><button data-jump="'+i+'">听这道题 '+svg('next')+'</button></div>'+stem(p,true)+'</article>'
   }).join('')+'</section>'
 }).join('')
}
function script(){
 return '<div class="transcript">'+stem(q,true)+'</div>'+q.steps.map(([tag,heading,m,t],i)=>'<section class="detail"><button data-step="'+i+'">'+svg('voice')+(i+1)+' · '+tag+'　'+esc(heading)+'</button><p class="eq">'+display(m)+'</p><p>'+esc(t)+'</p></section>').join('')
}
function show(view,b=book){
 pause();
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
 deck.innerHTML=geometry?'<h2>第六章 · 期末考试 · '+titles[book]+'</h2>'+geometry[book].map(i=>'<article><b>'+(i+1)+'．</b>'+stem(papers[book][i],true)+'</article>').join(''):packet(modal.open&&!$('print').hidden?visiblePaper:book)
});
window.addEventListener('afterprint',()=>{$('printDeck').textContent=''});
$('print').onclick=()=>window.print();
modal.onclick=e=>{if(e.target===modal){let b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)modal.close()}};
document.addEventListener('keydown',e=>{
 if(e.target===$('slider')&&e.key!=='Escape')return;
 if(modal.open||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='ArrowLeft')$('prev').click();
 if(e.key==='ArrowRight')$('after').click();
 if(e.key==='Escape'){if(mode)pause();else if(branch)returnToStep()}
});
function quiet(){pause();stopMotion();if(branch?.saved.mode){branch.saved.resumeKind=branch.saved.mode;branch.saved.mode='';branch.saved.paused=true}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)quiet()});
window.addEventListener('pagehide',quiet);
openQuestion(book,num);
if(url.has('all'))show(geometry?'list':'all');
})();
