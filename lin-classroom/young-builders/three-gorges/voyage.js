'use strict';
(() => {
const {create,measure,result,pair,ready,fmt,signed,clamp,BASE,RISE,ORDER,DRAIN}=LiftModel;
const $=id=>document.getElementById(id);
const river=makeRiver();
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const panel=$('panel'),prompt=$('prompt'),actions=$('actions'),tuner=$('tuner');
const storage='yangtze.lift.done.v1';
const saveKey='yangtze.lift.state.v1';
const text=(tag,v)=>{if(tag.textContent!==v)tag.textContent=v};
const svg=id=>'<svg class="icon" aria-hidden="true"><use href="#'+id+'"/></svg>';
const button=(id,label,icon='',style='')=>'<button type="button" class="action '+style+'" data-act="'+id+'">'+(icon?svg(icon):'')+label+'</button>';
const main=(id,label,icon)=>button(id,label,icon,'primary');
const other=(id,label,icon)=>button(id,label,icon);
const line=(x,title='')=>'<div class="math">'+x+(title?'<small>'+title+'</small>':'')+'</div>';
const note=(label,body,warm=false)=>'<div class="callout'+(warm?' warm':'')+'"><b>'+label+'</b><br>'+body+'</div>';
const physics=note('超纲 · 浮力，直接用结论','船浮着时，排开水的质量等于船和货的总质量。厢门开着，水可以流回河里。门关着，水仍被排开，却只能留在厢里，水面会升高。',true);
const slider=(id,name,min,max,step,val,label)=>'<div class="line"><label for="'+id+'">'+name+'</label><b id="'+id+'Read">'+label+'</b></div><div class="slide"><button type="button" data-adjust="-1" aria-label="减少'+name+'">−</button><input type="range" id="'+id+'" aria-label="'+name+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'"><button type="button" data-adjust="1" aria-label="增加'+name+'">＋</button></div>';
const boatAndLoad=(m,c)=>fmt(m)+' 吨船，'+fmt(c)+' 吨货';
const read=(key,defaultVal)=>{try{return JSON.parse(localStorage.getItem(key))??defaultVal}catch(e){return defaultVal}};
const write=(key,data)=>{try{localStorage.setItem(key,JSON.stringify(data))}catch(e){}};
const valid=(j)=>j&&Number.isInteger(j.ship)&&j.ship>=500&&j.ship<=2800&&Number.isInteger(j.box)&&j.box>=1&&j.box<=60;
let history=read(storage,[]);history=Array.isArray(history)?history.filter(j=>valid(j)&&['open','closed','split'].includes(j.order)&&Number.isInteger(j.early)&&Number.isInteger(j.late)&&j.early+j.late===j.box&&j.late>=0&&j.early>=0&&j.pump===j.late&&j.delta===j.late&&j.water===-j.ship-j.early).slice(0,30):[];
let state=create();
let stored=read(saveKey,null);
if(valid(stored)&&['start','design','choose','loaded','sealed','pump','lift','top','finish','failed'].includes(stored.phase)&&!stored.running&&['height','on','entry','late','gate','pump','exit','split'].every(k=>Number.isFinite(stored[k]))&&stored.height<=113&&stored.height>=0&&stored.late<=stored.box&&stored.split<=24)state=stored;
let clock=0,then=0,frame=0,task=null;
const ease=v=>v*v*(3-2*v);
const easeOut=v=>1-(1-v)**3;
function syncCounter(fraction){
  const m=measure(state,fraction);
  text($('vShip'),fmt(m.mass));text($('vWater'),signed(m.water));text($('vDelta'),signed(m.delta));text($('vTotal'),fmt(m.total));
  $('vDelta').closest('.counter').classList.toggle('off',!!m.delta);
}
function paint(){
  syncCounter(river.paint(state,clock));
  if(state.running==='lift'&&$('lever')){
    const v=Math.round(state.height);
    if(+$('lever').value!==v){$('lever').value=v;setSlider($('lever'))}
    text($('leverRead'),v+' 米');
  }
}
function run(now){
  const dt=then?Math.min(1200,Math.max(0,now-then)):0;then=now;
  if(!panel.open&&!state.paused&&!document.hidden){
    if(!reduced.matches)clock+=dt/1000;
    const hasTask=!!task;
    if(task){
      task.ms+=dt;
      const progress=clamp(task.ms/task.duration);
      state.progress=progress;task.update(progress);
      if(progress>=1)complete();
    }
    if((!reduced.matches||hasTask)&&now-frame>(task?15:53)){paint();frame=now}
  }
  requestAnimationFrame(run);
}
function complete(){
  if(!task)return;
  const prev=task;task=null;
  state.progress=1;prev.update(1);
  state.running='';state.paused=false;state.progress=0;prev.after();if(!task)render();
}
function animate(kind,ms,update,after){
  state.running=kind;state.paused=false;state.progress=0;
  task={duration:reduced.matches?Math.min(300,ms):ms,ms:0,update,after};
  update(0);render();
}
document.addEventListener('visibilitychange',()=>{then=0});
function enter(){
  if(!['start','design'].includes(state.phase))return;
  animate('enter',3400,x=>state.entry=ease(x),()=>{
    if(state.plan){state.order='split';if(state.split)loadBox(state.split,()=>seal(planSecond));else seal(planSecond)}
    else state.phase='choose';
  })
}
function planSecond(){
  const rest=state.box-state.split;
  if(rest>0)loadBox(rest,autoDrain);else autoDrain()
}
function autoDrain(){
  animate('draw',1850,x=>state.pump=Math.round(ease(x)*DRAIN),()=>{state.phase=ready(state)?'lift':'failed'})
}
function loadBox(mass,finish){
  const old=state.on,late=state.late,shut=state.gate===1;
  state.parcel=mass;
  animate('cargo',2450,p=>{
    const down=ease(clamp(p/.44)),up=ease(clamp((p-.64)/.36));
    state.hook=down-up;
    state.liftCable=p>=.46?1:0;
    const add=p>=.46?mass:0;
    state.on=old+add;state.late=late+(shut?add:0);
  },()=>{state.hook=state.liftCable=0;state.parcel=state.box-state.on;finish()})
}
function seal(finish){animate('seal',1200,p=>state.gate=ease(p),finish)}
function loadNormal(){
  if(state.plan||!['choose','sealed'].includes(state.phase))return;
  if(!state.order)state.order='open';
  loadBox(state.box,()=>{state.phase=state.gate?'pump':'loaded'})
}
function sealNormal(){
  if(state.plan||!['choose','loaded'].includes(state.phase))return;
  if(!state.order)state.order='closed';
  seal(()=>{state.phase=state.on?'lift':'sealed'})
}
function lift(){
  if(!ready(state))return;
  animate('lift',6100,p=>state.height=RISE*ease(p),()=>{
    state.phase='top';state.height=RISE;
    history.unshift(result(state));history=history.slice(0,30);write(storage,history);
  })
}
function leave(){
  if(state.phase!=='top'||state.height!==RISE)return;
  animate('leave',3700,p=>{state.upgate=ease(clamp(p/.23));state.exit=ease(clamp((p-.23)/.77))},()=>state.phase='finish')
}
function next(ship,box,plan=false,split=12){
  task=null;state=create(ship,box,plan,split);render()
}
function reset(){next(state.ship,state.box,state.plan,state.split)}
function save(){if(!state.running)write(saveKey,state)}
function open(title,html){
  $('dialogName').textContent=title;$('panelBody').innerHTML=html;
  if(!panel.open)panel.showModal();
  panel.scrollTop=0;
}
function shut(){if(panel.open)panel.close()}
function setSlider(el){
  el.style.setProperty('--pc',100*(el.valueAsNumber-Number(el.min))/(Number(el.max)-Number(el.min))+'%');
  el.setAttribute('aria-valuetext',fmt(el.valueAsNumber)+' 吨');
}
function pumpPrompt(){
  const d=measure(state).delta;
  if(d>0)return state.pump===0?'厢里多了 '+fmt(d)+' 吨。抽走多少水能调平？':'还重 '+fmt(d)+' 吨。再抽一点水试试。';
  if(d<0)return '多抽了 '+fmt(-d)+' 吨，把滑块往回拉。';
  return '正好平衡！船和水可以一起升了。'
}
function tunePump(){
  const now=measure(state).delta===0;
  text(prompt,pumpPrompt());text($('pumpRead'),fmt(state.pump)+' 吨');
  text($('phase'),now?'配平完成':'调节水泵');
  if(!actions.firstChild||actions.firstChild.dataset.act!==(now?'lift':'helpPump'))actions.innerHTML=now?main('lift','启动升船','play'):other('helpPump','看怎么算','idea');
}
function tunePlan(){text($('splitRead'),fmt(state.split)+' 吨');text(prompt,'共 24 吨货，关门后还要装 '+(ORDER-state.split)+' 吨。水泵固定抽 9 吨，能平衡吗？')}
function render(){
  const s=state,p=s.phase,m=s.running;
  const done=pair(history,s).every(Boolean);
  let heading='',word='',buttons='',slide='';
  const set=(a,b,c)=>{heading=a;word=b;buttons=c};
  const trip=(p==='top'||p==='finish')?'已爬升 <b>113</b> 米':s.plan?'分两批送 <b>24</b> 吨货过坝':'把船送到高出 <b>113</b> 米的上游';
  $('mission').innerHTML=trip;
  if(m){
    const phase={
      enter:['正在进厢','看船头下方，水往哪儿去了？'],
      cargo:[s.plan?(s.gate?'第二批装货':'第一批装货'):'岸吊装货',s.gate?'厢门关着。货放上去，还有水能出去吗？':'货从岸上落到船上。盯住厢门口的水。'],
      seal:['正在关门','厢门合上，厢里的水和外面的江水就分开了。'],
      draw:['水泵工作中','两批货都已装好。现在抽出 9 吨水。'],
      lift:['正在升船','看两座塔里的橙色配重。船厢向上，它们往哪走？'],
      leave:['上游出厢','船开走了，看看谁补上了它空出来的位置。']
    }[m];
    set(s.paused?'动作已暂停':phase[0],phase[1],other('skip','看结果','step')+main('pause',s.paused?'继续':'暂停',s.paused?'play':'pause'));
    if(m==='lift')slide=slider('lever','手动升降',0,RISE,1,Math.round(s.height),Math.round(s.height)+' 米');
  }else if(p==='start'){
    set('下游接船','船开进船厢，总重会增加 '+fmt(s.ship)+' 吨吗？',other('setup','换船调货','switches')+main('enter','让船进厢','boat'));
  }else if(p==='design'){
    set('分批装货 · 先定方案','',other('ordinary','单批装货','box')+main('enter','执行方案','play'));
    slide=slider('split','关门前装',0,ORDER,1,s.split,fmt(s.split)+' 吨');
  }else if(p==='choose'){
    set('总重没变 · 选下一步','船进来，等重的水流出去。这 '+fmt(s.box)+' 吨货，你想什么时候装？',
      button('load','先装货','box','aqua')+main('seal','先关门','gate'));
  }else if(p==='loaded'){
    set('先装货 · 门还开着','又流出 '+fmt(s.box)+' 吨水，总重依然没变。现在把水留在厢里。',other('undo','换个顺序','reset')+main('seal','关上厢门','gate'));
  }else if(p==='sealed'){
    set('先关门 · 水出不去','货箱落到船上，会让总重变多少？',other('undo','换个顺序','reset')+main('load','放下货箱','box'));
  }else if(p==='pump'){
    set('调节水泵',pumpPrompt(),'');
    slide=slider('pump','抽走水量',0,2*s.box,1,s.pump,fmt(s.pump)+' 吨');
  }else if(p==='failed'){
    const d=measure(s).delta;
    set('方案试完 · 看差值',d>0?'还重 '+d+' 吨。把一部分货提前到关门前装。':'轻了 '+(-d)+' 吨。让一些货晚点上船试试。',other('helpPump','看怎么算','idea')+main('redesign','调整方案','switches'));
  }else if(p==='lift'){
    set(s.plan?'两批货已配平':'关门完成 · 总重不变',s.plan?'关门后装 '+s.late+' 吨，抽走 '+DRAIN+' 吨水。刚好抵消！':'15,500 吨对 15,500 吨。配重会跟船厢一起上升吗？',
      other('math','看算式','book')+main('lift','启动升船','play'));
  }else if(p==='top'){
    set('抵达上游 · 113 米','船厢上升，配重下降。现在开另一端的门，让船驶出去。',other('math','看算式','book')+main('leave','驶出船厢','boat'));
  }else if(p==='finish'){
    if(s.plan)set('运输完成','船重没用上！只要关门后装的货和抽出的水一样重，就能调平。',other('log','航行记录','history')+main('new','自由实验','switches'));
    else if(done)set('两次都过坝了','同一艘船和同一批货，为什么有一次要抽水？',other('compare','对照两次','history')+main('design','分批装货','box'));
    else set('货船过坝了',s.order==='open'?'如果先关门再放货箱，还会有水流出去吗？':'如果先装货再关门，能省掉抽水这一步吗？',other('log','航行记录','history')+main('reverse','换个顺序','reset'));
  }
  text($('phase'),heading);text(prompt,word);
  tuner.innerHTML=slide;actions.innerHTML=buttons;
  $('console').classList.toggle('tuning',!!slide);
  if(slide){
    setSlider(tuner.querySelector('input'));if(p==='pump'&&!m)tunePump();else if(p==='design'&&!m)tunePlan();
  }
  save();paint();
}
function showSetup(){
  const s=state;
  open('换船调货','<p>先选船，再给岸边的吊机配一箱货。换个重量，看看规律还在不在。</p>'+
    '<div class="setting">'+slider('aShip','船和原有货物',500,2800,100,s.ship,fmt(s.ship)+' 吨')+'</div>'+
    '<div class="setting">'+slider('aBox','岸上的货箱',1,60,1,s.box,fmt(s.box)+' 吨')+'</div>'+
    '<div class="chips"><button data-preset="500,1">轻船小箱</button><button data-preset="2000,1">原来的船</button><button data-preset="2800,60">重船大箱</button></div>'+
    note('思想实验','真实的升船机用来运船。岸吊和水泵是我们给模型添的工具。')+
    main('apply','用这组重量','tick')+other('design','试试分批装货','box'));
  ['aShip','aBox'].forEach(k=>setSlider($(k)));
}
function compare(){
  const s=state,[a,b]=pair(history,s);
  if(!a||!b){showLog();return}
  open('那 '+s.box+' 吨水去哪儿了？','<p>'+boatAndLoad(s.ship,s.box)+'。对比关门、装货都做完，水泵还没动的那一刻。</p>'+
    '<table class="table"><thead><tr><th>单位 · 吨</th><th>先装货</th><th>先关门</th></tr></thead><tbody>'+
    [['船和货',fmt(a.ship+a.box),fmt(b.ship+b.box)],['水量变化',signed(a.water),signed(b.water)],['总重变化',signed(a.delta),signed(b.delta)],['后来抽水',a.pump,b.pump]].map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>'+
    note('区别就在厢门','先装货，多出来的 '+s.box+' 吨货让同样重的水流出去了。先关门，水没法流出去。')+
    '<h3>把船重擦掉也能算</h3><p>用 <b>x</b> 表示进厢前的船重。先关门时，船和流出去的水互相抵消。</p>'+
    line('x ＋ '+s.box+' − x ＝ '+s.box+'（吨）','换一艘更重的船，答案也一样。船必须能进厢并保持漂浮。')+
    main('back','明白了','tick'));
}
function showLog(){
 const s=state,p=pair(history,s);
 let str=history.length?'<small>仅保存在本机，最多 30 趟。总重变化按抽水前记录。</small>':'<p>第一艘船到达上游后，这里会留下装货顺序和重量。试着让同一艘船按两个顺序各走一趟。</p>';
 if(p.every(Boolean))str+=main('compare','对照相同重量的两趟','history');
 for(const j of history){
   const route=j.plan?'分批装货':j.order==='open'?'先装货':'先关门';
   str+='<div class="item"><div class="line"><b>'+route+'</b><em class="'+(j.delta?'off':'')+'">总重变化 '+signed(j.delta)+' 吨</em></div><small>'+boatAndLoad(j.ship,j.box)+'。流出 '+fmt(-j.water)+' 吨水，另抽 '+fmt(j.pump)+' 吨水。</small>'+(j.plan?'<small>关门前装 '+j.early+' 吨，关门后装 '+j.late+' 吨。</small>':'')+'</div>'
 }
 open('航行记录',str+main('back','回到船上','boat'))
}
function math(s=state){
 const m=measure(s),cargo=s.on||s.box;
 if(s.plan){
   return '<p>关门前装的货能挤走等重的水。只有关门后装上去的货，才会让总重增加。</p>'+
     line('24 − '+s.split+' − 9 ＝ '+signed(ORDER-s.split-DRAIN)+'（吨）','全部货物 − 门开时流出的水 − 抽走的水。船本身和它排走的水已抵消。')+
     '<details><summary>用一个方程设计方案</summary><p>设关门前装 x 吨，关门后就要装 24 − x 吨。想让总重不变，第二批货正好得和抽出的水一样重。</p>'+line('24 − x ＝ 9<br>x ＝ 24 − 9 ＝ 15（吨）','检验一下，15 吨先装，9 吨后装。水泵抽走 9 吨，正好。')+'</details>';
 }
 if(s.order==='closed'&&s.on){
   return '<p>船进厢时，船重和流出的水重抵消了。关门后装的货，没有水替它腾出重量。</p>'+
     line(fmt(s.ship)+' ＋ '+fmt(cargo)+' − '+fmt(s.ship)+' ＝ '+fmt(cargo)+'（吨）','加上岸边的货箱后，船厢多了 '+fmt(cargo)+' 吨。')+
     line(fmt(cargo)+' − '+fmt(s.pump)+' ＝ '+signed(m.delta)+'（吨）','新增货物 − 抽水量 ＝ 还差多少。负数表示抽多了。');
 }
 if(!s.on)return line('＋'+fmt(s.ship)+' ＋ (−'+fmt(s.ship)+') ＝ 0','进来记正号，出去记负号。船的增加量和水的减少量互为相反数。');
 return '<p>开着门装货。船重加货重，等于刚才流出去的水重。</p>'+line('('+fmt(s.ship)+' ＋ '+fmt(cargo)+') − '+fmt(s.ship+cargo)+' ＝ 0','所以船厢保持在 15,500 吨。')+
   note('如果不知道船有多重呢？','让 x 表示船重。即使不知道 x 是多少，(x ＋ '+cargo+') − (x ＋ '+cargo+') 也总是 0。')
}
function hint(proof=false){
 const s=state,p=s.phase;
 if(proof){
   open('林老师的草稿纸',math()+((p==='pump'&&measure(s).delta!==0)?main('balance','按算式调平','water'):main('back','回去试试','tick')));return;
 }
 let phrase='',extra='';
 if(s.running==='lift'||(p==='top'&&s.running!=='leave')||p==='lift'){
   phrase='看塔柱里的橙色块。它们通过绳子连着船厢，船厢向上时，配重向下。';
   extra=note('超纲 · 省力原理','两边重量接近，电机可以省很多力。还要克服摩擦等阻力，平衡了也要用电。',true)
 }else if(p==='finish'||s.running==='leave'){
   phrase='船从另一头开走时，空出来的地方被上游的水填满了。水面跟外面一样高，总重又回到起点。';extra=physics
 }else if(s.plan){
   phrase='倒着想。水泵只抽一次，抽走 9 吨。哪一批货必须正好是 9 吨？';
   extra=math(s)
 }else if(p==='start'||s.running==='enter'){
   phrase='把它想成一座装着水的大电梯。先别盯着船，盯住船厢左下方的入口，那里有什么东西出来？';
   extra=physics;
 }else if(p==='pump'){
   phrase='想把船厢调回 15,500 吨。先看总重变化，再拖滑块。变成负数就是抽多了。';
   extra=math(s)
 }else if(p==='loaded'){
   phrase='开着门装货，船往下沉了一点，又挤出去一些水。试着把这两笔重量写在一起。';extra=math(s)
 }else{
   phrase='想象有一吨水要让出位置。门开着，它能流出去。门关了，它去哪儿？别把“排开水”和“水流出船厢”混在一起。';extra=physics;
 }
 open('林老师提示','<p>'+phrase+'</p>'+extra+main('back','回去看看','tick'))
}
function handbook(){
 open('三峡升船机 · 工程手册',
   '<p>大坝上下游的水面有高低差。工程师让大船开进一个装水的钢箱，把箱子、水和船一起升到上游。</p>'+
   note('真实工程','最大提升高度 113 米。标准运行水深 3.5 米时，承船厢连设备和水总重约 15,500 吨。两边塔里的配重加起来也约 15,500 吨。')+
   physics+
   '<details><summary>四个读数怎样看？</summary><p>把门开着、装好水、还没进船的那一刻作为起点。水重减少记负数，船和货进来记正数。</p>'+
   line('入厢船和货 ＋ 水量变化 ＝ 总重变化<br>15,500 ＋ 总重变化 ＝ 船厢总重')+
   '<p>例如，+500 与 −500 是一对相反数。总重变化是零，船厢本身仍有 15,500 吨。看读数要等动作停稳。</p></details>'+
   '<details><summary>模型做了哪些简化？</summary><p>把标准总重取为 15,500 吨，把最大行程作为本次行程。船一直漂浮，开门时河水维持水位，关门后没有水溢出或漏走。岸吊、调水泵、装货先后和精确配平才放行，都为实验设定，不是现场规程。</p>'+
   '<p>剖面示意简化了两端闸门、塔柱、齿轮和配重。货箱、吃水深度和水位变化为方便观察做了夸张处理。移动途中显示的是按进度拆分的数值，不代表传感器读数。</p></details>'+
   '<details><summary>两个工程师的小发现</summary><p>船再重，只要能在标准水位漂进来，就有等重的水出去。设船重为 x 吨，你甚至不需要知道 x。</p>'+line('x ＋ (−x) ＝ 0')+'<p>平衡能省力，电机仍要带着齿轮沿齿条爬升，克服运动阻力。留意两座塔里上下移动的橙色配重。</p></details>'+
   '<details><summary>查原始资料</summary><p><a href="https://www.ctg.com.cn/sxjt/kjkp/kpsx/ztsx/2024081104052559713/index.html" target="_blank" rel="noopener noreferrer">中国三峡集团《三峡升船机主体结构及功能》</a></p><p><a href="https://www.ctg.com.cn/sxjt/xwzx55/ttxw15/2024081103391150816/index.html" target="_blank" rel="noopener noreferrer">中国三峡集团《世界最大升船机三峡升船机开始试通航》</a></p><p><a href="https://www.ctg.com.cn/sxjt/xwzx55/jtyw44/2024081105061469128/index.html" target="_blank" rel="noopener noreferrer">中国三峡集团《三峡升船机平衡重系统安装全面展开》</a></p></details>'+
   main('back','回到现场','boat'))
}
function askReset(){
 open('本航次重来？','<p>船会回到下游。已到过上游的航行记录会保留。</p>'+main('reset','本航次重来','reset')+other('home','回到第一艘船','boat')+other('back','继续刚才的操作'))
}
function trigger(id){
 const s=state;
 if(id==='back'){shut();return}
 if(id==='reset'){shut();reset();return}
 if(id==='home'){shut();next(2000,1);return}
 if(id==='skip'){complete();return}
 if(id==='pause'){if(task){s.paused=!s.paused;render()}return}
 if(id==='log'){showLog();return}
 if(id==='compare'){compare();return}
 if(task)return;
 switch(id){
   case 'apply':{
     const a=$('aShip').valueAsNumber,b=$('aBox').valueAsNumber;shut();next(a,b);break;
   }
   case 'setup':showSetup();break;
   case 'new':next(s.ship,s.box);showSetup();break;
   case 'enter':enter();break;
   case 'load':loadNormal();break;
   case 'seal':sealNormal();break;
   case 'lift':lift();break;
   case 'leave':leave();break;
   case 'math':case 'helpPump':hint(true);break;
   case 'balance':shut();s.pump=s.late;render();break;
   case 'undo':s.gate=s.late=s.on=s.pump=0;s.parcel=s.box;s.order='';s.phase='choose';render();break;
   case 'design':shut();next(s.ship,ORDER,true);break;
   case 'redesign':reset();break;
   case 'ordinary':next(s.ship,1);break;
   case 'reverse':{
     const first=s.order;next(s.ship,s.box);
     animate('enter',2300,p=>state.entry=ease(p),()=>{state.phase='choose';if(first==='open')sealNormal();else loadNormal()});break;
   }
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.act)return trigger(b.dataset.act);
 if(b.dataset.preset){
   const v=b.dataset.preset.split(',');
   ['aShip','aBox'].forEach((k,i)=>{$(k).value=v[i];$(k).dispatchEvent(new Event('input',{bubbles:true}))});return;
 }
 if(b.dataset.adjust){
   const r=b.closest('.slide').querySelector('input');
   if(+b.dataset.adjust>0)r.stepUp();else r.stepDown();r.dispatchEvent(new Event('input',{bubbles:true}));return;
 }
 if(b.classList.contains('close'))shut()
});
document.addEventListener('input',e=>{
 let r=e.target;if(r.type!=='range')return;setSlider(r);
 if(r.id==='lever'&&task&&state.running==='lift'){
    state.paused=true;state.height=r.valueAsNumber;
    let a=0,b=1;
    for(let n=0;n<20;n++){const mid=(a+b)/2;if(ease(mid)*RISE<state.height)a=mid;else b=mid}
    task.ms=task.duration*(a+b)/2;
    if(state.height===RISE){complete();return}
    text($('phase'),'手动升降');
    text(prompt,'船厢升了 '+state.height+' 米，配重就降了 '+state.height+' 米。还差 '+(RISE-state.height)+' 米。');
    const p=actions.querySelector('[data-act="pause"]');
    if(p.textContent!=='继续')p.innerHTML=svg('play')+'继续';
    paint()
  }
  else if(r.id==='pump'){state.pump=r.valueAsNumber;tunePump();save();paint()}
 else if(r.id==='split'){state.split=state.parcel=r.valueAsNumber;tunePlan();save();paint()}
 else text($(r.id+'Read'),fmt(r.valueAsNumber)+' 吨')
});
$('hint').onclick=()=>hint(false);$('restart').onclick=askReset;$('log').onclick=showLog;$('bookBtn').onclick=handbook;
panel.addEventListener('click',e=>{if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)shut()}});
new ResizeObserver(()=>paint()).observe($('stage'));
window.addEventListener('pageshow',paint);
render();requestAnimationFrame(run);
})();
