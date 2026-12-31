/* 第五章 · 5.3 应用题实验室：数据模型 + 控制器（沿用「生活里的数学」的交互：滑杆/拖画面 → 场景 + 板书 + 易错提醒同步） */
(()=>{
'use strict';
const $=k=>document.getElementById(k);
const fmt=n=>String(Math.round(n*100)/100).replace('-','−');

const models=[
 {kind:'配套问题',place:'猫屋工厂',title:'21 人分工，正好配齐吗？',
  source:'5.3 配套问题 · 第 133 页',
  question:'21 人做猫屋，每人每天做 4 个屋顶或 6 块墙板。1 个屋顶要配 2 块墙板。安排几人做屋顶，正好配套？',
  label:'做屋顶的人数',min:0,max:21,step:1,start:7,route:[9],
  stops:[[4,'试 4'],[7,'试 7'],[12,'试 12'],[16,'试 16']],
  toggle:['看方程怎么解','回到分工'],value:v=>'屋顶 '+v+' 人',
  calc(x,extra){
   const roofs=4*x,boards=6*(21-x),need=2*roofs,diff=boards-need,eq=diff===0;
   return {x,roofs,boards,need,diff,eq,live:eq?'正好配齐 ✓':(diff>0?'墙板多 '+diff+' 块':'墙板差 '+(-diff)+' 块'),
    rows:extra?[['配套关系','2×4x＝6(21−x)'],['展开','8x＝126−6x'],['解出','14x＝126，x＝9']]:
     [['屋顶','4×'+x+'＝'+roofs+' 个'],['墙板','6×('+(21-x)+')＝'+boards+' 块'],['要配齐','2×'+roofs+'＝'+need+' 块']],
    bottom:extra?'设做屋顶 x 人，做墙板 (21−x) 人。屋顶数的 2 倍等于墙板数：8x＝126−6x，解得 x＝9。':
     eq?'屋顶 36 个，墙板 72 块，1 个屋顶配 2 块墙板，正好配成 36 套。':
     '屋顶 '+roofs+' 个，只要 '+need+' 块墙板；现在做了 '+boards+' 块。'+(diff>0?'墙板多了，调几个人去做屋顶。':'墙板不够，调几个人去做墙板。'),
    tip:'做屋顶和做墙板的人合起来总是 21 人。一边多一个，另一边就少一个。配上对的是「2 块墙板配 1 个屋顶」。'}
  }},
 {kind:'工程问题',place:'图书馆整理室',title:'前后两段加起来，正好 40 人时？',
  source:'5.3 工程问题 · 第 133–134 页',
  question:'整理一批图书，一人单独做要 40 小时。先安排一些人做 4 小时，再增加 2 人一起做 8 小时，正好完成。原来安排了几人？',
  label:'原来安排的人数',min:0,max:8,step:1,start:1,route:[2],
  stops:[[0,'试 0'],[1,'试 1'],[4,'试 4'],[6,'试 6']],
  toggle:['看方程怎么解','回到分工'],value:v=>v+' 人',
  calc(x,extra){
   const p1=4*x,p2=8*(x+2),total=p1+p2,gap=total-40,eq=gap===0;
   return {x,p1,p2,total,gap,eq,live:eq?'正好 40 人时 ✓':(gap>0?'多做 '+gap+' 人时':'还差 '+(-gap)+' 人时'),
    rows:extra?[['相等关系','4x＋8(x＋2)＝40'],['展开','4x＋8x＋16＝40'],['解出','12x＝24，x＝2']]:
     [['前 4 小时','4×'+x+'＝'+p1+' 人时'],['后 8 小时','8×('+(x+2)+')＝'+p2+' 人时'],['合起来',p1+'＋'+p2+'＝'+total+' 人时']],
    bottom:extra?'设原来 x 人，后来是 (x＋2) 人。两段工作量相加等于总量：4x＋8x＋16＝40，12x＝24，x＝2。':
     eq?'前段 2 人做 4 小时，得 8 人时；后段 4 人做 8 小时，得 32 人时。合起来正好 40 人时。':
     '一人独做 40 小时，就是 40 人时。现在合起来 '+total+' 人时，'+(gap>0?'已经超过了，原来的人要减少。':'还没到，原来的人要增加。'),
    tip:'第二阶段多了 2 个人，人数是 (x＋2)，别写成 x。人时＝人数×小时数。'}
  }},
 {kind:'销售盈亏',place:'校门口服装店',title:'都卖 60 元，合起来是赚还是亏？',
  source:'5.3 销售盈亏 · 第 135–136 页',
  question:'两件衣服都卖 60 元。一件盈利 25%，另一件亏损 25%。总利润是多少元？（亏损用负数表示）',
  label:'盈利那件的进价',min:0,max:80,step:4,start:40,route:[48],
  stops:[[40,'试 40'],[44,'试 44'],[52,'试 52'],[56,'试 56']],
  toggle:['看方程怎么解','回到进价'],value:v=>'进价 '+v+' 元',
  calc(x,extra){
   const s=Math.round(x*1.25*100)/100,eq=Math.abs(s-60)<.001;
   return {x,s,eq,live:eq?'售价正好 60 元 ✓':'按这进价卖 '+fmt(s)+' 元',
    rows:extra?[['盈利那件','1.25x＝60，x＝48'],['亏损那件','0.75y＝60，y＝80'],['总利润','120−128＝−8 元']]:
     [['盈利 25%','售价＝x＋0.25x＝1.25x'],['按 '+x+' 算','1.25×'+x+'＝'+fmt(s)+' 元'],['对照','售价 60 元'+(eq?' ✓':'，差 '+fmt(60-s)+' 元')]],
    bottom:extra?'盈利那件进价 48 元，亏损那件进价 80 元。两件都卖 60 元，收 120 元，进价却花了 128 元，总利润 −8 元。':
     eq?'进价 48 元，加价 25% 正好卖 60 元。另一件亏 25%，进价是 80 元——两件合起来反而亏 8 元。':
     '盈利 25% 是把进价看作 100%，售价就是进价的 1.25 倍。把进价调到让 1.25x 正好等于 60。',
    tip:'利润率的基数是进价，不是售价。盈利 25% 乘 1.25，亏损 25% 乘 0.75。都卖 60 元，进价并不相同。'}
  }},
 {kind:'球赛积分',place:'校园篮球馆',title:'胜、负一场各积几分？',
  source:'5.3 球赛积分表 · 第 136–138 页',
  question:'篮球联赛共 14 场。飞鹰队 10 胜 4 负积 24 分，新星队 0 胜 14 负积 14 分。胜一场、负一场各积几分？',
  label:'负一场积几分',min:0,max:5,step:1,start:3,route:[1],
  alt:{label:'胜一场积几分',min:0,max:5,step:1,start:3,route:[2]},
  stops:[[0,'0 分'],[1,'1 分'],[2,'2 分'],[3,'3 分']],
  toggle:['去求胜一场积几分','回到负一场'],value:(v,e)=>e?'胜一场 '+v+' 分':'负一场 '+v+' 分',
  calc(v,extra){
   if(!extra){
    const sc=14*v,eq=sc===14;
    return {v,sc,eq,live:'全负队得 '+sc+' 分'+(eq?' ✓':'（要 14 分）'),
     rows:[['全负队','0 胜 14 负，共 14 分'],['按 '+v+' 分算','14×'+v+'＝'+sc+' 分'],['对照','目标 14 分'+(eq?' ✓':'')]],
     bottom:eq?'14 场全负正好 14 分，负一场就积 1 分。接着去看 10 胜 4 负的飞鹰队。':
      '一场没赢的队，14 分全都来自 14 场负。把负一场的分数，调到能让 14 场刚好得 14 分。',
     tip:'先找一场都没赢的队：只有负场，积分最好算。求出负一场，再代进另一队求胜一场。'}
   }
   const sc=10*v+4,eq=sc===24;
   return {v,sc,eq,live:'飞鹰队得 '+sc+' 分'+(eq?' ✓':'（要 24 分）'),
    rows:[['飞鹰队','10 胜 4 负，共 24 分'],['按 '+v+' 分算','10×'+v+'＋4×1＝'+sc+' 分'],['对照','目标 24 分'+(eq?' ✓':'')]],
    bottom:eq?'10 场胜得 20 分，4 场负得 4 分，合起来正好 24 分。胜一场积 2 分。':
     '负一场已经知道是 1 分。4 场负固定得 4 分，剩下的 20 分全来自 10 场胜。',
    tip:'负一场是 1 分（上一环节求的）。4 场负的分数不会跟着胜场变，是固定的 4 分。'}
  }},
 {kind:'方案选择',place:'家电卖场',title:'甲贵 400 元却省电，用几年追平？',
  source:'5.3 方案选择 · 第 138–139 页',
  question:'甲空调售价 3000 元，每年电费 320 元；乙空调售价 2600 元，每年电费 400 元。使用多少年，两台空调的总费用相同？',
  label:'使用的年数',min:0,max:8,step:1,start:1,route:[5],
  stops:[[1,'试 1 年'],[3,'试 3 年'],[6,'试 6 年'],[8,'试 8 年']],
  toggle:['看方程怎么解','回到年数'],value:v=>v+' 年',
  calc(t,extra){
   const a=3000+320*t,b=2600+400*t,d=a-b,eq=d===0;
   return {t,a,b,d,eq,live:eq?'两台一样贵 ✓':(d>0?'甲贵 '+d+' 元':'乙贵 '+(-d)+' 元'),
    rows:extra?[['相等关系','3000＋320t＝2600＋400t'],['移项','3000−2600＝(400−320)t'],['解出','400＝80t，t＝5']]:
     [['甲空调','3000＋320×'+t+'＝'+a],['乙空调','2600＋400×'+t+'＝'+b],['比较',a+(eq?'＝':d>0?'＞':'＜')+b]],
    bottom:extra?'总费用相等：3000＋320t＝2600＋400t。甲买价贵 400 元，每年电费省 80 元，400÷80＝5 年追平。':
     eq?'用满 5 年，两台都要 4600 元。5 年以后甲每年少花 80 元，越用越省。':
     d>0?'甲买价贵 400 元，但每年电费省 80 元。每年追回 80 元，'+t+' 年还没追平。':
     '乙买价便宜，可每年电费多花 80 元。用到第 5 年，才会被甲追上。',
    tip:'总费用＝买价＋每年电费×年数。不要只看买的那一下，要比「用到第几年总共花了多少」。'}
  }}
];

/* ---------- 状态 ---------- */
const qs=new URLSearchParams(location.search);
let i=0,value=0,extra=false,large=false,playing=false,raf=0,elapsed=0,drag=null;
/* ---------- 晓晓配音（预录 mp3，读题 / 命中 / 看方程） ---------- */
const PFX=['fac','stg','prf','lea','air'];
const VOICE=window.WORD_LINES||{};
const audio=new Audio(); audio.preload='none';
let solved=false,pendingFin=false,allFinPlayed=false;
const doneMap=(()=>{try{return JSON.parse(localStorage.getItem('ch5word.done')||'{}')||{}}catch(e){return {}}})();
function saveDone(){try{localStorage.setItem('ch5word.done',JSON.stringify(doneMap))}catch(e){}}
function voiceStop(){try{audio.pause();audio.currentTime=0}catch(e){}const b=$('say');if(b)b.classList.remove('on')}
function voicePlay(id){
 const L=VOICE[id]; if(!L||!L.f) return;
 const b=$('say');
 try{audio.pause();audio.src='audio/'+L.f;audio.dataset.id=id;
  const pr=audio.play();
  if(pr&&pr.catch)pr.catch(()=>{b.classList.add('nudge')});
  b.classList.remove('nudge');b.classList.add('on');
 }catch(e){}
}
audio.addEventListener('ended',()=>{const b=$('say');if(b){b.classList.remove('on');b.classList.remove('nudge')}
 if(pendingFin){pendingFin=false;voicePlay('wd.fin')}});
audio.addEventListener('error',()=>{const b=$('say');if(b)b.classList.remove('on')});
const KEY='ch5word.last';
try{const s=Number(localStorage.getItem(KEY));if(Number.isInteger(s)&&s>=0&&s<models.length)i=s}catch(e){}
const qm=qs.get('m');if(qm!==null&&Number.isInteger(+qm)&&+qm>=0&&+qm<models.length)i=+qm;

const scene=$('draw'),slider=$('drag');
const cur=()=>models[i];
const range=()=>{const t=cur();return extra&&t.alt?t.alt:t};

function buildChoices(){
 const t=cur(),box=$('choices');box.innerHTML='';
 t.stops.forEach(([v,label])=>{
  const b=document.createElement('button');b.type='button';b.textContent=label;
  b.onclick=()=>{set(v,true)};
  box.appendChild(b);
 });
}
function stage(){
 const t=cur(),r=range(),c=t.calc(value,extra);
 scene.innerHTML=window.WordArt.art(i,c,extra);
 scene.setAttribute('aria-label',t.place+'。'+r.label+' '+t.value(value,extra)+'。'+c.live+'。'+c.bottom);
 $('now').textContent=c.live;
 $('work').innerHTML=c.rows.map(rw=>'<div class="working"><span>'+rw[0]+'</span><b>'+rw[1]+'</b></div>').join('');
 $('conclusion').textContent=c.bottom;
 $('hint').textContent=c.tip;
 $('switch').textContent=t.toggle[extra?1:0];
 $('switch').setAttribute('aria-pressed',String(extra));
 slider.min=r.min;slider.max=r.max;slider.step=r.step;slider.value=value;
 slider.style.setProperty('--pos',100*(value-r.min)/(r.max-r.min)+'%');
 slider.setAttribute('aria-valuetext',t.value(value,extra));
 $('value').textContent=t.value(value,extra);
 $('sliderTitle').textContent=r.label;
 [...$('choices').children].forEach((el,j)=>el.setAttribute('aria-pressed',String(t.stops[j][0]===value)));
 if(c.eq&&(!extra||i===3)&&!solved){solved=true;onSolved()}
}
function set(v,manual){
 const r=range(),num=Math.max(r.min,Math.min(r.max,r.min+Math.round((v-r.min)/r.step)*r.step));
 if(!Number.isFinite(num))return;
 if(value!==num||manual){value=num;if(!cur().calc(value,extra).eq)solved=false;stage()}
}
function onSolved(){
 doneMap[i]=1;saveDone();
 const px=PFX[i];
 const line=(i===3&&extra)?'wd.lea.ok2':'wd.'+px+'.ok';
 if(Object.keys(doneMap).length>=5&&!allFinPlayed&&i!==3){allFinPlayed=true;pendingFin=true}
 else if(Object.keys(doneMap).length>=5&&!allFinPlayed&&i===3&&!extra){allFinPlayed=true;pendingFin=true}
 voicePlay(line);
}
function applyModel(k){
 stop();voiceStop();i=(k+models.length)%models.length;extra=false;solved=false;pendingFin=false;
 const r=range();value=r.start;
 const t=cur();
 $('kind').textContent=t.kind+' · 第五章 5.3';$('title').textContent=t.title;
 $('source').textContent=t.source;$('question').textContent=t.question;
 buildChoices();$('play').innerHTML='<svg><use href="#resume"/></svg>演示';
 stage();try{localStorage.setItem(KEY,String(i))}catch(e){}
 $('say').classList.remove('nudge');
 setTimeout(function(){const L=VOICE['wd.'+PFX[i]+'.q'];if(L&&L.f&&!solved)voicePlay('wd.'+PFX[i]+'.q')},320);
}
function playLabel(){$('play').innerHTML='<svg><use href="'+(playing?'#pause':'#resume')+'"/></svg>'+(playing?'暂停':elapsed?'继续':'演示')}
function stop(reset=true){
 if(raf)cancelAnimationFrame(raf);raf=0;
 if(playing||raf){playing=false}
 if(reset)elapsed=0;
 playLabel();
}
function run(){
 if(playing){playing=false;if(raf)cancelAnimationFrame(raf);raf=0;playLabel();return}
 const r=range(),span=r.max-r.min;
 if(span<=0)return;
 const startT=performance.now()-elapsed,t0=value>=r.max?r.min:value;
 playing=true;playLabel();
 const secs=Math.min(5.4,1.8+span*0.24)*1000;
 function step(t){
  if(!playing)return;
  const dt=performance.now()-startT;
  const prog=Math.min(1,dt/secs);
  const v=Math.round((r.min+(r.max-r.min)*prog-r.min)/r.step)*r.step+r.min;
  if(v!==value){value=Math.max(r.min,Math.min(r.max,v));stage()}
  elapsed=dt;
  if(prog>=1){playing=false;elapsed=0;playLabel();return}
  raf=requestAnimationFrame(step);
 }
 raf=requestAnimationFrame(step);
}

/* ---------- 事件 ---------- */
slider.addEventListener('input',()=>{stop();set(+slider.value,true)});
$('restore').onclick=()=>{stop();set(range().start,true)};
$('play').onclick=run;
$('switch').onclick=()=>{stop();voiceStop();extra=!extra;solved=false;if(cur().alt)value=range().start;stage();
 const px=PFX[i];
 setTimeout(function(){voicePlay(i===3?(extra?'wd.lea.q2':'wd.lea.q'):(extra?'wd.'+px+'.fin':'wd.'+px+'.q'))},60);
};
$('say').onclick=()=>{
 const b=$('say');b.classList.remove('nudge');
 const px=PFX[i],c=cur().calc(value,extra);
 let id;
 if(i===3&&extra) id=c.eq?'wd.lea.ok2':'wd.lea.q2';
 else if(extra&&i!==3) id='wd.'+px+'.fin';
 else if(c.eq) id='wd.'+px+'.ok';
 else id='wd.'+px+'.q';
 voicePlay(id);
};
$('prev').onclick=()=>applyModel(i-1);
$('next').onclick=()=>applyModel(i+1);
$('choose').onclick=()=>{buildMenu();$('menu').showModal()};
$('close').onclick=()=>$('menu').close();
$('menu').addEventListener('click',e=>{if(e.target===$('menu'))$('menu').close()});
$('zoom').onclick=()=>{large=!large;$('experiment').classList.toggle('large',large);$('zoom').setAttribute('aria-pressed',String(large))};

/* 拖动画面：左右拖 = 调滑杆 */
scene.addEventListener('pointerdown',e=>{
 stop();
 const rect=scene.getBoundingClientRect();
 drag={x:e.clientX,v:value,w:rect.width,r:range()};
 try{scene.setPointerCapture(e.pointerId)}catch(err){}
});
scene.addEventListener('pointermove',e=>{
 if(!drag)return;
 const dv=Math.round((e.clientX-drag.x)/Math.max(60,drag.w)*(drag.r.max-drag.r.min));
 set(drag.v+dv,true);
});
const endDrag=e=>{drag=null};
scene.addEventListener('pointerup',endDrag);
scene.addEventListener('pointercancel',endDrag);
window.addEventListener('keydown',e=>{
 if(e.key==='ArrowLeft'){stop();set(value-range().step,true)}
 else if(e.key==='ArrowRight'){stop();set(value+range().step,true)}
});

function buildMenu(){
 const box=$('lessons');box.innerHTML='';
 models.forEach((m,k)=>{
  const b=document.createElement('button');b.type='button';
  b.innerHTML=m.place+'<span>'+m.kind+' · '+m.title+'</span>';
  if(k===i)b.setAttribute('aria-current','true');
  b.onclick=()=>{$('menu').close();applyModel(k)};
  box.appendChild(b);
 });
 const a=document.createElement('a');a.href='../../everyday/?c=5';
 a.className='to-life';a.textContent='生活里的数学 · 第五章：江上往返（顺水逆水）→';
 box.appendChild(a);
}

applyModel(i);
})();
