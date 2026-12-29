(()=>{
'use strict';
const $=id=>document.getElementById(id),{books}=CapMath,ids=Object.keys(books),params=new URLSearchParams(location.search);
const id=ids.includes(params.get('unit'))?params.get('unit'):null;
const route=(key,part)=>'./cap-lab.html'+(key?'?unit='+key+(part?'&step='+part:''):'');
const safe=(x,l,h)=>Math.min(h,Math.max(l,Math.round(x)));
const get=(k,i)=>{try{return localStorage.getItem('lin6-cap-'+k+'-'+i+'-v1')||''}catch(_){return ''}};
const keyOf=(k,i)=>'lin6-cap-'+k+'-'+i+'-v1';
const getWork=(k,i)=>{try{return localStorage.getItem(keyOf(k,i)+'-work')||''}catch(_){return ''}};
function note(kind){
 try{
  const order=['','tried','hint','read'];
  if(order.indexOf(getWork(id,n))<order.indexOf(kind))localStorage.setItem(keyOf(id,n)+'-work',kind)
 }catch(_){}
}
const unplayed=k=>books[k].steps.findIndex((_,i)=>!get(k,i));
const total=k=>books[k].steps.filter((_,i)=>get(k,i)).length;
const button=(parent,label,handler,cls='')=>{
 const b=document.createElement('button');b.type='button';b.textContent=label;b.className=cls;b.onclick=handler;parent.append(b);return b
};
function menu(){
 $('hub').hidden=false;
 const cards=[];
 for(const [j,key] of ids.entries()){
  const book=books[key],num=String(j+1).padStart(2,'0');
  const states=book.steps.map((_,i)=>get(key,i)),pending=unplayed(key);
  const label=total(key)===5?(states.slice(3).every(x=>x==='solo')?'两道变式独立完成':'已完成 · 变式可再练'):
   getWork(key,pending)==='read'?'第 '+(pending+1)+' 问看过讲解，待作答':book.tag;
  let el=document.createElement('a');el.href=route(key);el.className='tile';
  el.innerHTML='<small>'+num+' ／ '+book.section+'<em>'+total(key)+' / 5</em></small><canvas aria-hidden="true"></canvas><b>'+book.title+'</b><span>'+label+'</span><i>'+book.steps.map((_,i)=>'<u class="'+(!get(key,i)?'':get(key,i)==='guided'?'helped':get(key,i)==='corrected'?'corrected':'ok')+'"></u>').join('')+'</i>';
  $('grid').append(el);
  const canvas=el.querySelector('canvas'),[n,v]=book.preview;
  cards.push(()=>CapView.draw(canvas,canvas.clientWidth||220,canvas.clientHeight||139,{id:key,n,q:book.steps[n],v,mini:true,reveal:false,marks:[],hands:book.steps[n].hands||[]}))
 }
 const render=()=>cards.forEach(paint=>paint());
 render();addEventListener('resize',render);
 function refresh(){
  const first=ids.find(k=>unplayed(k)>=0),done=ids.reduce((s,k)=>s+total(k),0);
  $('stat').textContent=ids.length+' 道母题　·　完成 '+done+' / '+ids.length*5+' 问';
  $('resume').textContent=first?(done?'继续 · ':'开始 · ')+books[first].title+' →':'重温第一题 →';$('resume').href=route(first||ids[0])
 }
 refresh();addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
}
if(!id){menu();return}
const book=books[id],next=ids[ids.indexOf(id)+1],voice=makeLinNarrator();
const scene=$('scene'),paper=$('paper'),range=$('range'),actions=$('actions'),marksEl=$('marks'),custom=$('custom');
const S={id,book},fmt=z=>z+(S.q.unit||'');
let n=0,q,frame=0,pointer=null,grab=null,handlers={},strokes=[],drawing=null,width=0,height=0;
$('lab').hidden=false;
$('headTitle').textContent=book.title;
$('sync').href='./index.html#train-'+book.train;
if(book.old){$('example').hidden=false;$('example').href='../ct1217-chapter6-3d/index.html?q='+book.old+'&review=1'}
$('trail').textContent=book.section;
document.title=book.title+' · 第六章压轴 · 林老师数学教室';
const spoken=t=>t.replace(/∠/g,'角').replace(/°/g,'度').replace(/≤/g,'小于等于').replace(/＝/g,'等于').replace(/＋/g,'加').replace(/−/g,'减').replace(/×/g,'乘').replace(/([A-Z])(?=[A-Z])/g,'$1 ');
const tip=(t,mode='',speak=true)=>{
 $('teacher').dataset.mode=mode;voice.line(spoken(t),[7],speak);$('speech').textContent=t;fit()
};
function save(result){
 try{
  const order=['','guided','corrected','solo'];
  if(order.indexOf(get(id,n))<order.indexOf(result))localStorage.setItem(keyOf(id,n),result);
  localStorage.removeItem(keyOf(id,n)+'-work')
 }catch(_){S.noStorage=true}
}
function steps(){
 const el=$('steps');el.replaceChildren();
 book.steps.forEach((_,i)=>{
  const v=get(id,i),b=button(el,i+1,()=>enter(i),v==='guided'?'guided':v==='corrected'?'corrected':v?'done':getWork(id,i)==='read'?'watched':'');
  const state={guided:'提示后完成',corrected:'订正完成',solo:'独立完成'}[v]||(getWork(id,i)==='read'?'看过讲解，待作答':'待完成');
  b.setAttribute('aria-label',(i<3?'母题第 '+(i+1)+' 问':'变式 '+(i-2))+'，'+state);b.title=state;
  if(i===n)b.setAttribute('aria-current','step')
 });
 $('part').textContent=n<3?'母题 · 第 '+(n+1)+' 问':'变式 '+(n-2)
}
function paint(){
 if(width<2||!q)return;
 handlers=CapView.draw(scene,width,height,S)||{};
}
function fit(){
 const w=$('viewport').clientWidth,h=$('viewport').clientHeight;
 if(!w||!h)return;width=w;height=h;paint();if(!paper.hidden)ink()
}
function ink(){
 const c=Gallery.ctx(paper,width,height);c.lineJoin=c.lineCap='round';
 for(let a of strokes)if(a.length>1)Gallery.line(c,a.map(([x,y])=>[x*width,y*height]),'#ffe3a5',2.4)
}
function pad(on){
 stop();paper.hidden=!on;$('pencils').hidden=!on;$('pad').setAttribute('aria-expanded',String(on));
 drawing=null;if(on)ink()
}
$('pad').onclick=()=>pad(paper.hidden);$('endPad').onclick=()=>pad(false);
$('erase').onclick=()=>{strokes=[];ink()};$('undo').onclick=()=>{strokes.pop();ink()};
paper.onpointerdown=e=>{
 if(drawing!==null||e.button!==0)return;
 drawing=e.pointerId;paper.setPointerCapture(drawing);strokes.push([]);paper.onpointermove(e)
};
paper.onpointermove=e=>{if(e.pointerId===drawing){const r=paper.getBoundingClientRect();strokes.at(-1).push([(e.clientX-r.left)/width,(e.clientY-r.top)/height]);ink()}};
paper.onpointerup=paper.onpointercancel=paper.onlostpointercapture=()=>drawing=null;
function stop(){if(frame)cancelAnimationFrame(frame);frame=0;if(q)$('play').textContent=q.play||'演示'}
function val(){return q.hands?S.hands.join(''):S.v}
function caption(){return q.format?q.format(S.v,S):fmt(S.v)}
function render(){
 range.value=S.v;range.style.setProperty('--p',(S.v-S.min)/(S.max-S.min)*100+'%');
 $('value').textContent=caption();range.setAttribute('aria-valuetext',caption());
 $('minus').disabled=S.v<=S.min;$('plus').disabled=S.v>=S.max;
 if(q.hands)Array.from(custom.children).forEach((b,i)=>{if(i<4)b.textContent=['前左','前右','后左','后右'][i]+' '+S.hands[i]});
 if(S.compare)Array.from(custom.children).forEach((b,i)=>b.classList.toggle('on',S.compare===[22,24,26][i]));
 paint()
}
function move(z){if(!Number.isFinite(z))return;S.v=safe(z,S.min,S.max);render()}
function manual(z){stop();move(z)}
function play(){
 if(frame){stop();return}
 if(S.v===S.max)move(S.min);
 let targets=[S.max];
 if(S.reveal&&q.target&&!q.hands)targets.push(...(S.compare?CapMath.clocks([8,24],S.compare):q.target));
 if(S.reveal&&q.stops)targets.push(...q.stops);
 if((id==='turn'&&!q.position)||q.back||q.timed)targets.push(S.max/2);
 const end=Math.min(...targets.filter(t=>t>S.v&&t<=S.max));
 if(matchMedia('(prefers-reduced-motion:reduce)').matches){move(end);return}
 const start=S.v,duration=Math.max(540,(end-start)*Math.min(410,7500/(S.max-S.min)));let zero;
 function tick(t){
  if(zero===undefined)zero=t;
  let p=Math.min(1,(t-zero)/duration);
  if(p>=1){stop();move(end);return}
  const v=Math.floor(start+p*(end-start));if(v!==S.v)move(v);
  frame=requestAnimationFrame(tick)
 }
 $('play').textContent='暂停';frame=requestAnimationFrame(tick)
}
$('play').onclick=play;$('minus').onclick=()=>manual(S.v-1);$('plus').onclick=()=>manual(S.v+1);
range.oninput=()=>manual(+range.value);
scene.onkeydown=e=>{if(e.key===' '){e.preventDefault();play()}else if(e.key.startsWith('Arrow')){e.preventDefault();manual(S.v+(['ArrowLeft','ArrowDown'].includes(e.key)?-1:1))}};
function usePointer(e,start){
 const r=scene.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
 if(start&&handlers.click&&handlers.click(x,y,cycle))return;
 if(start)grab={y,v:S.v};
 manual(handlers.drag?handlers.drag(x,y,grab):S.min+(S.max-S.min)*x/width)
}
scene.onpointerdown=e=>{
 if(pointer!==null||e.button!==0)return;
 pointer=e.pointerId;scene.setPointerCapture(pointer);stop();usePointer(e,true)
};
scene.onpointermove=e=>{if(pointer===e.pointerId&&!q.hands)usePointer(e,false)};
scene.onpointerup=scene.onpointercancel=scene.onlostpointercapture=()=>{pointer=null;grab=null};
function cycle(i){
 if(q.fixed&&i===0){tip('这一柱是题目给定的条件，保持不动。','wrong');return}
 stop();S.hands[i]=S.hands[i]%3+1;render()
}
function extra(){
 custom.replaceChildren();
 if(id==='net'){button(custom,S.flip?'转回正面':'翻面观察',e=>{S.flip=!S.flip;e.currentTarget.textContent=S.flip?'转回正面':'翻面观察';render()})}
 if(q.hands){
  S.hands.forEach((v,i)=>{let b=button(custom,String(v),()=>cycle(i));if(q.fixed&&i===0)b.disabled=true})
 }
 if(id==='turn'&&n===4&&S.reveal){
  S.compare=26;[22,24,26].forEach(z=>button(custom,'AC = '+z,()=>{S.compare=z;range.max=S.max=z;manual(0);
    $('given').textContent=q.given.replace('AC＝26','AC＝'+z);
    $('ask').textContent='比较折返点位置。往返中，何时 PA＝2PB？';
    const result='AC＝'+z+' 厘米，符合条件的时刻为 '+CapMath.clocks([8,24],z).join('、')+' 秒。';
    $('notes').textContent=result;
    tip(z===22?'到不了二十四厘米处，只有较近的位置会经过。':z===24?'到二十四厘米处就折返，去程和回程在这里相接。':'两个位置都在折返点之前，往返各经过一次。','done')}))
 }
 custom.hidden=!custom.children.length
}
function marks(){
 marksEl.replaceChildren();marksEl.hidden=S.phase!=='solve'||!q.target;
 if(marksEl.hidden)return;
 for(let a of S.marks){
  const b=button(marksEl,(q.hands?a.slice(0,2)+' / '+a.slice(2):fmt(a))+' ×',()=>{S.marks=S.marks.filter(z=>z!==a);marks();paint()});
  b.setAttribute('aria-label','移除记录 '+a)
 }
 marksEl.scrollLeft=marksEl.scrollWidth
}
function mark(){
 stop();const a=val();
 if(S.marks.includes(a)){tip('已经记下这个结果了。点记录可以撤掉。','wrong');return}
 S.marks.push(a);marks();paint();tip('已记下。确认找全后，点“提交”。','',false)
}
function fail(text,b){
 S.tried=true;note('tried');if(b)b.classList.add('bad');
 tip(text,'wrong')
}
function check(){
 stop();
 if(q.valid){
  const err=q.valid(S.hands);
  if(err){fail(err);return}accept();return
 }
 if(!S.marks.length){tip('先记下你找到的结果，再一起提交。','wrong');return}
 const bad=S.marks.filter(x=>!q.target.includes(x));
 if(bad.length){
  const x=bad[0];
  if(q.hands)S.hands=x.split('').map(Number);else S.v=x;
  render();
  const explain=q.error?q.error(x):id==='turn'?((q.position?'在这里，':'第 '+x+' 秒，')+'PA 是 '+(q.position?x:CapMath.motion(x,q.c))+'，两倍的 PB 是 '+(2*Math.abs(12-(q.position?x:CapMath.motion(x,q.c))))+'。两者不同。'):q.hints[0];
  fail(explain+' 点记录可删。');return
 }
 if(S.marks.length!==q.target.length){
  fail(q.miss||'记下的结果都成立。还有情况没考虑到，再查一下范围和边界。');return
 }
 accept()
}
function options(data,fn){
 actions.className=data.options.some(s=>s.length>10)?'long':'';
 data.options.forEach((label,j)=>{const b=button(actions,label,()=>fn(j,b))})
}
function solve(){
 S.phase='solve';actions.replaceChildren();actions.className='';marks();
 if(q.options)options(q,(i,b)=>{
   stop();if(i===q.key)accept();else fail(q.errors?.[i]||q.hints[Math.min(S.hint,2)],b)
 });
 else if(q.valid)button(actions,'提交我的搭法',check,'primary');
 else{button(actions,q.hands?'记下搭法':q.unit==='秒'?'记下时刻':'记下结果',mark);button(actions,'提交',check,'primary')}
}
function accept(){
 if(!q.proof){finish();return}
 stop();S.phase='proof';marks();actions.replaceChildren();
 $('ask').textContent=q.proof.question;$('notes').hidden=true;
 options(q.proof,(i,b)=>{if(i===q.proof.key)finish();else fail(q.proof.feedback,b)});
 tip('结果已核对。再选出能解释这个结论的理由。')
}
function complete(look=false){
 stop();S.reveal=true;S.phase=look?'watch':'done';pad(false);
 $('ask').textContent=q.ask;$('notes').hidden=false;$('notes').textContent=q.evidence;
 if(q.solution&&(!q.keep||look))S.hands=q.solution.slice();
 S.v=q.show??(q.target&&!q.hands?q.target[0]:S.v);
 if(id==='net'){S.flip=n===2}
 extra();render();marks();actions.replaceChildren();actions.className='';
 $('help').hidden=true;
 const status=look?'讲解 · 待作答':S.assisted?'提示后完成':S.tried?'订正完成':'独立完成';
 $('links').hidden=false;
 if(!look)steps();
 $('part').textContent=S.noStorage?'本次未能保存':status;
 button(actions,look?'回到题目':'再做一遍',()=>enter(n,true));
 if(look){
  button(actions,'重听讲解',()=>tip(q.why,'done'),'primary')
 }else if(n<4){
  button(actions,n===2?'换条件验证':n===3?'再换条件':'下一问',()=>enter(n+1),'primary')
 }else{
  button(actions,next?'下一题组':'返回目录',()=>location.href=route(next),'primary')
 }
 tip(q.why,'done')
}
function finish(){
 save(S.assisted?'guided':S.tried?'corrected':'solo');complete()
}
$('help').onclick=()=>{
 if(S.hint===3){note('read');steps();complete(true);return}
 stop();S.assisted=true;note('hint');const line=q.hints[S.hint++];$('help').textContent=['给点提示','再想一步','提示三','看讲解'][S.hint];render();tip(line)
};
function enter(i,retry=false){
 stop();voice.stop();pad(false);pointer=null;n=i;q=book.steps[i];
 const prior=getWork(id,i),keep=prior==='hint'||prior==='read'||(retry&&S.phase==='watch');
 strokes=[];Object.assign(S,{n,q,marks:[],hands:q.hands?.slice()||[],v:q.at,min:q.min??0,max:q.max,hint:0,assisted:!!keep,tried:prior==='tried',reveal:false,flip:false,compare:0,phase:'solve'});
 range.min=S.min;range.max=S.max;range.step=1;range.setAttribute('aria-label',q.param);
 scene.setAttribute('aria-label',q.param+'，拖动图形或用下方滑杆调整。');
 $('play').textContent=q.play||'演示';$('given').textContent=q.given;$('ask').textContent=q.ask;
 $('help').hidden=false;$('help').textContent='给点提示';$('notes').hidden=true;
 $('links').hidden=true;steps();extra();solve();render();
 const instruction=q.hands?'点柱子或下方按钮改变高度。':q.instruction||(
  q.layout!=null?'沿折痕折起，也可以翻面观察。':
  q.target?'记下每个符合条件的结果，再一起提交。':'先动手试。需要时，可以让我提示一步。');
 $('teacher').dataset.mode='';voice.line(spoken(q.given+q.ask),[7],false);$('speech').textContent=instruction;fit()
}
addEventListener('resize',fit);addEventListener('pageshow',fit);addEventListener('pagehide',()=>{stop();voice.stop()});
if(window.ResizeObserver)new ResizeObserver(fit).observe($('viewport'));
const s=+params.get('step');enter(s&&s>=1&&s<=5&&Number.isInteger(s)?s-1:Math.max(0,unplayed(id)))
})();
