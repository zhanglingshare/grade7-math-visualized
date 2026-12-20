// Recon and combat share the same live targets. The only way to earn an
// equation check mark is to solve it. Shooting never writes a correct answer.
const fx=$('fx'), battleRoot=$('game'), stage=$('stage');
let world=null,marked=new Set(),targets=[],shot=null,drag=null,steer=0,dest=0,aimOffset=0,
    flashes=[],pending=0,roundTime=0,paused=false,won=false,hitCount=0,goal=2,focusName='',lastBeat=0,slow=0;
const objectives=['点中红方斥候，截获两份军报','锁定巡逻兵手中的火把，截取密令','瞄准推进中的攻城车，掩护守军','标记两艘红帆船，查看江面情报','点选运输车，核查两批军械','点中敌方战旗，核实战报'];
const actions=['放响箭','探查','射弩','抛钩','查验','齐射'];
// 目标、操作、决战名、侦察任务。编号与战役图一致。
const missions=[,,,,,,
 ['烽炉','点火','烽火传关','点燃两座烽炉，让雪岭守军看见信号'],
 ['秤盘','校衡','四盘校衡','校准两只秤盘，稳住横梁'],
 ['战鼓','击鼓','击鼓聚兵','敲响两面战鼓，传达进军令'],
 ['粮车','接应','护粮过栈','为栈道上的两辆粮车插上护送旗'],
 ['令旗','接旗','破门驰援','接应两名举旗的援军'],
 ['吊箱','起吊','粮饷入库','起吊两箱军饷，核对装船清单'],
 ['密卷','启封','军机启封','解开两卷军书的封印'],
 ['界桩','定界','合围立营','标出两根界桩，拉紧营绳'],
 ['信灯','放灯','飞灯传信','放飞两盏信灯，送出密令'],
 ['骑队','调兵','三军合围','向两支骑队下达变阵令'],
 ['绞盘','提升','城垛合龙','转动两处绞盘，把石料升上城墙'],
 ['货箱','验货','清点渡资','清点渡口的两只浮箱'],
 ['机锁','解锁','吊桥开关','松开两道机锁，放下吊桥'],
 ['星符','归位','星盘归阵','点亮两枚星符，开启古卷']
];
const reports=[
 ['三十分钟后　相距 9 里','六十分钟后　又相距 9 里'],
 ['慢马先走 12 天','慢马日行 150 里，快马 240 里'],
 ['甲队先走 30 分钟','快慢两队同时登顶'],
 ['整队经过灯下用 10 秒','通过 300 米关道用 20 秒'],
 ['沿城墙反向巡逻','两次相遇间合走一圈'],
 ['四张通行符，只有一张正确','只含一个未知数，次数为一的整式方程'],
 ['口令上写着 3x−a＝5','内应确认，x＝−2 是解'],
 ['原坐标满足 −4x＝12','两边乘零后只剩 0＝0'],
 ['密道坐标满足 (k−2)x＋6＝0','要求坐标唯一'],
 ['两位数，个位是 1','交换数位后少了 18'],
 ['每营 3 袋，还余 20 袋','每营 4 袋，还缺 25 袋'],
 ['箭库原有 20 箱','两座箭楼各领 x−3 箱'],
 ['全程需 40 工时，先修 4 小时','增援 2 人，再修 8 小时完工'],
 ['总计 80 工时，先挖 2 小时','增援 5 人再挖 8 小时，共完成 ¾'],
 ['绞盘左侧 (x＋1)/2 − (x−1)/3','右侧是 3，两侧都要乘 6'],
 ['顺流 2 小时，水速每小时 3 里','原路逆流返回用了 2.5 小时'],
 ['静水船速每小时 18 里','顺流 2 小时与逆流 4 小时等程'],
 ['相距 84 里，相向半小时相遇','两船每小时相差 20 里'],
 ['上游潮位 0.5x−0.7','下游潮位 6.5−1.3x'],
 ['前 180 石单价 4 钱，再 60 石单价 6 钱','其余单价 8 钱，共付 1240 钱'],
 ['27 名工匠，每车要配 4 轮','一人一天造 1 个车身或 5 个轮子'],
 ['右边 1 枚，距支点 60 厘米','左边 3 枚同重砝码挂在一起'],
 ['甲胄一，售价 60 两，赚 25%','甲胄二，售价 60 两，亏 25%'],
 ['先按成本加价 20%','再打八折，实收 144 两'],
 ['原来卖出 100 条弓弦','降价 20%，总收入保持不变'],
 ['共 14 场，无平局，胜负各记 2 分、1 分','军报称胜场、负场得分相同'],
 ['20 发全中得 100 分，中 19 发得 94 分','军报记载得了 80 分'],
 ['甲道办令 120 钱，每次另付 15 钱','乙道每次 20 钱，免办令费'],
 ['机关第二项是 −(x＋2)/6','副将把减去整组写成了 −x＋2'],
 ['每公顷从 2400 千克增至 2700 千克','含油率由 40% 增加 10 个百分点']
];
reports.push(...records.slice(reports.length).map(r=>r.intel));
function initWorld(){
 try{world=window.FHWorld.init(stage)}catch(e){world=null}
 if(!world)stage.hidden=true;
}
stage.addEventListener('webglcontextlost',e=>{e.preventDefault();world=null;stage.hidden=true});
function phase(m){
 if(paused)pause();mode=m;$('graph').removeAttribute('aria-label');battleRoot.dataset.phase=m;
 $('sim').hidden=m!=='replay';$('name').hidden=m==='replay'||m==='fight'||m==='scout';
 $('impact').textContent='';shot=null;pending=0;drag=null;focusName='';spent=0
}
function ready(i,rev=false){
 idx=i;area=terrain(i);task=records[i];review=rev;resume(i,rev);
 data.last=i;save();dest=steer=0;roundTime=0;hitCount=0;marked.clear();targets=[];flashes=[];won=false;
 if(rev){load(i);return}
 patrol(false)
}
function battle(){patrol(true)}
function patrol(boss){
 const order=missions[route(idx)];phase(boss?'fight':'scout');paintHeader();goal=boss?3:2;hitCount=0;marked.clear();won=false;
 $('label').textContent='第 '+(route(idx)+1)+' 战　／　'+(boss?'决战':'军令 '+(idx%5+1));
 $('body').innerHTML='<h1>'+(boss?(order?.[2]||stageNames[area]):campaigns[route(idx)])+'</h1><p id="goal"></p><div class="attack"><button id="skip" class="back">'+(boss?'返回战役':'查看军报')+'</button><button id="fire" class="go">'+(order?.[1]||actions[area])+'　<span id="count"></span></button></div>';
 $('goal').textContent=boss?(order?'依次'+order[1]+'三次，完成破阵':'点中三个移动目标，完成破阵'):order?order[3]:area===0&&idx%5===3?'点选两辆粮车，收集车队情报':objectives[area];
 if(!boss&&task.intel)$('label').textContent=fronts[route(idx)][1]+'　／　'+task.skill+'　'+(idx%5+1)+'/5';
 if(!boss&&multi())$('label').textContent='五步军令　／　'+task.skill+(turn?' · 续'+commands[turn]:'');
 $('count').textContent='0 / '+goal;
 $('skip').onclick=()=>boss?openMenu('regions'):load(idx);
 $('fire').onclick=()=>shoot(null);
 window.scrollTo(0,0)
}
function victory(){
 data['hit'+route(idx)]=true;save();won=true;FieldAudio.fx('victory');
 const end=5*(route(idx)+1);
 let next=records.findIndex((r,j)=>j>=end&&!data[j]?.done);
 if(next<0)next=records.findIndex((r,j)=>!data[j]?.done);
 $('body').innerHTML='<h1>'+campaigns[route(idx)]+' · 破阵</h1><p>军令核准 '+nDone()+' / '+records.length+'　·　待复核 '+records.filter((v,j)=>data[j]?.review).length+' 道</p><div class="btns"><button class="back" id="return">战役图</button><button class="go" id="next">'+(next===-1?'查看错题':'下一战 · '+campaigns[route(next)])+'</button></div>';
 $('return').onclick=()=>openMenu('regions');$('next').onclick=()=>{if(next<0)openMenu('mistakes');else jump(next)}
}
function hot(){return (mode==='scout'||mode==='fight')&&!won&&!pending&&!paused&&!$('menu').open}
function shoot(p){
 if(!hot()||shot)return;
 let hit=targets[0],x=p?.x??hit?.x,y=p?.y??hit?.y;
 if(p){
  let gap=1.7;hit=null;
  for(let v of targets){
   const d=Math.hypot(v.x-p.x,v.y-p.y)/Math.max(31,v.r);
   if(d<gap){gap=d;hit=v}
  }
 }
 if(!p&&!hit){notice('等目标进入射程',false);return}
 shot={x,y,target:hit?.name,age:0,x0:fx.clientWidth*(area===0?.32:.48),y0:fx.clientHeight*.76};
 FieldAudio.fx('cast',route(idx),2*x/fx.clientWidth-1)
}
function notice(msg,good){
 $('impact').textContent=msg;$('impact').className=good?'confirm':'';
 lastBeat=elapsed
}
function strike(x,y,hit){
 const ok=!!hit;
 flashes.push({x,y,life:0,ok});
 if(!ok){notice('再瞄准金色标记',false);FieldAudio.fx('miss',route(idx),2*x/fx.clientWidth-1);return}
 if(marked.has(hit))return;
 marked.add(hit);targets=targets.filter(v=>v.name!==hit);hitCount++;
 $('count').textContent=hitCount+' / '+goal;
 FieldAudio.fx('hit',route(idx),2*x/fx.clientWidth-1);
 const msg=mode==='fight'?(hitCount===goal?'破阵成功':'命中　'+hitCount+' / '+goal):reports[idx][hitCount-1];
 notice(msg,true);
 if(hitCount>=goal)pending=mode==='scout'?2.1:1.22;
}
function aimPoint(e){let b=fx.getBoundingClientRect();return {x:e.clientX-b.x,y:e.clientY-b.y}}
fx.onpointerdown=e=>{
 if(!hot())return;
 fx.setPointerCapture(e.pointerId);
 drag={...aimPoint(e),id:e.pointerId,start:dest,moved:false};
};
fx.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId||!hot())return;
 const dx=aimPoint(e).x-drag.x;
 if(Math.abs(dx)>8)drag.moved=true;
 if(drag.moved)dest=clamp(drag.start+dx/fx.clientWidth*3,-.82,.83)
};
fx.onpointerup=e=>{if(drag&&drag.id===e.pointerId){if(!drag.moved)shoot(drag);drag=null}};
fx.onpointercancel=()=>drag=null;
function pause(){paused=!paused;FieldAudio.hush(paused);$('freeze').toggleAttribute('data-stop',paused);$('freeze').textContent=paused?'继续':'暂停';drag=null}
$('freeze').onclick=pause;
document.onkeydown=e=>{
 if($('menu').open)return;
 if(e.key==='Escape')openMenu('regions');
 if(e.code==='KeyP')pause();
 if(mode==='choose'&&/^[1234]$/.test(e.key))$('options').children[+e.key-1].click();
 if(hot()&&['ArrowLeft','ArrowRight',' '].includes(e.key)){
 e.preventDefault();if(e.key===' ')shoot(null);else dest=clamp(dest+(e.key==='ArrowLeft'?-.18:.18),-.82,.83)
 }
};
function cursor(c,p,j){
 const {x,y}=p,r=p.r+2+2*Math.sin(elapsed*5);
 c.save();c.translate(x,y);
 for(let i=0;i<4;i++){
  c.rotate(Math.PI/2);c.beginPath();c.arc(0,0,r,.19,1.37);
  c.strokeStyle='#21151299';c.lineWidth=5;c.stroke();
  c.strokeStyle=j?'#ffcd83':'#ffeca0';c.lineWidth=2.65;c.stroke()
 }
 if(!j){
 c.fillStyle='#ffda78';c.beginPath();c.moveTo(-6,-r-10);c.lineTo(6,-r-10);c.lineTo(0,-r-4);c.fill();
 c.fillStyle='#19120dd9';c.fillRect(-25,-r-34,50,21);print(c,p.info,0,-r-24,'#ffe3a0',12)
 }
 c.restore()
}
function overlay(c,w,h,dt,visible){
 const live=mode==='scout'||mode==='fight';
 const available=visible.filter(p=>p.x>p.r*.65&&p.x<w-.65*p.r&&p.y>h*.14&&p.y<h*.71&&!marked.has(p.name));
 targets=[];
 const primary=available.find(v=>v.name===focusName&&v.r>=22);
 if(primary)targets.push(primary);
 for(let v of available)if(targets.every(p=>Math.hypot(p.x-v.x,p.y-v.y)>p.r+v.r+15))targets.push(v);
 focusName=targets[0]?.name||'';
 targets.length=Math.min(targets.length,2);
 if(live&&!won&&!pending)targets.forEach((v,j)=>cursor(c,v,j));
 if(shot){
  const b=shot,tar=visible.find(v=>v.name===b.target);
  if(tar){b.x=tar.x;b.y=tar.y}
  b.age+=dt;let f=clamp(b.age/.318);
  const r=route(idx),signal=[7,8,12,13,16,17,18,19].includes(r);
  if(signal){
   c.save();c.globalAlpha=.94-f*.35;
   c.beginPath();c.arc(b.x,b.y,9+(1-f)*84,0,Math.PI*2);c.strokeStyle=r===19?'#acffed':gold;c.lineWidth=3;c.stroke();c.restore()
  }else {for(let i=0;i<12;i++){
   let u=Math.max(0,f-i*.022),x=b.x0+(b.x-b.x0)*u,y=b.y0+(b.y-b.y0)*u-105*u*(1-u);
   if(!i){c.save();c.shadowBlur=14;c.shadowColor='#ff9d32'}
   c.fillStyle='rgba(255,219,130,'+(1-i/12)+')';c.beginPath();c.arc(x,y,i?2.55:5,0,7);c.fill();
  }c.restore()}
  if(f===1){shot=null;strike(b.x,b.y,b.target);if(!targets.length&&!pending)targets=available.filter(v=>!marked.has(v.name)).slice(0,1)}
 }
 for(let v of flashes){
  v.life+=dt;
  const f=v.life/.94,rid=route(idx),water=[3,11,17,18].includes(rid),flame=rid===6||rid===14;
  const ink=rid===12||rid===13,signal=rid===8||rid===19;
  c.save();c.translate(v.x,v.y);c.globalCompositeOperation='lighter';c.globalAlpha=clamp(1-f);
  if(!v.ok){
   c.strokeStyle='#b0a392';c.lineWidth=1.5;c.beginPath();c.arc(0,0,13+33*f,0,7);c.stroke();c.restore();continue
  }
  if(water||signal){
   c.strokeStyle=water?'#8de6ff':rid===19?'#91ffd3':'#ffcb85';
   for(let i=0;i<3;i++){
    const radius=8+Math.max(0,f-.14*i)*137;
    c.lineWidth=1+i;c.beginPath();c.ellipse(0,0,radius,radius*(water?.29:1),0,0,7);c.stroke()
   }
   if(water)for(let j=0;j<30;j++){
    const x=Math.cos(j*2.4)*113*f,y=(170*f-154-48*Math.sin(j))*f;
    path(c,x,y,x+1,y+6,'#b3efff',2.4)
   }
   c.restore();continue
  }
  if(ink){
   c.rotate(-.2);const size=44+53*Math.exp(-f*17);
   c.strokeStyle='#ffd683';c.lineWidth=4;c.strokeRect(-size,-size,2*size,2*size);
   print(c,rid===12?'启':'定',0,0,'#ffe5af',32);c.restore();continue
  }
  let glow=c.createRadialGradient(0,0,0,0,0,90);
  glow.addColorStop(0,'#ffc664');glow.addColorStop(.22,'#e2792788');glow.addColorStop(1,'#a9370000');c.fillStyle=glow;c.fillRect(-100,-100,200,200);
  c.strokeStyle=gold;c.lineWidth=3;c.beginPath();c.arc(0,0,Math.sqrt(f)*82,0,7);c.stroke();
  for(let j=0;j<33;j++){
   let a=2.4*j,r=(j%8+2)*17*f;
   path(c,r*Math.sin(a),r*Math.cos(a)+(flame?-137*f:f*f*58),(r+8)*Math.sin(a),(r+8)*Math.cos(a)+(flame?-137*f:f*f*58),'#ffab53',2)
  }
  c.restore()
 }
 flashes=flashes.filter(x=>x.life<.94);
 if(elapsed-lastBeat>2.1&&$('impact').textContent)$('impact').textContent='';
 if(pending&&live){
  pending=Math.max(0,pending-dt);
  if(!pending){if(mode==='fight')victory();else load(idx)}
 }
}
function loop(ms){
 requestAnimationFrame(loop);
 if(document.hidden||$('menu').open||paused){last=0;return}
 FieldAudio.hush(false);
 if(ms-last<16&&last)return;
 const dt=last?clamp((ms-last)/1000,0,.12):.016;last=ms;
 elapsed+=dt;spent+=dt;
 const active=mode==='scout'||mode==='fight';
 roundTime+=dt*(active?(shot ? .54 : 1):mode==='replay'?.34:.55);
 if(mode==='choose'&&task.turns)drawGraph();
 if(mode==='replay'&&running){t=clamp(t+dt/(task.intel?7.2:idx<5||idx===28?6:3.5));if(t>=1)running=false;drawGraph()}
 const [c,w,h]=surface(fx);
 if(!w||!h)return;
 steer+=(dest-steer)*clamp(dt*6);
 aimOffset=(dest-steer)*1.52;
 let visible;
 if(world){
  if(dt>.066)slow++;else slow=Math.max(0,slow-1);
  if(slow>12)world.reduced();
  try{visible=world.draw(roundTime,mode,area,idx,w,h,steer,aimOffset,marked)}
  catch(e){console.warn('切换到轻量战场',e);stage.hidden=true;world=null}
 }
 if(!world)visible=lightField(c,w,h,area,roundTime,steer);
 for(let i=0;i<52;i++){
  const r=route(idx),rain=r===1||r===18,snow=r===6||r===9,leaf=r===14||r===15,xx=(i*137.41+Math.sin(elapsed*.56+i)*23+w)%w,yy=(i*47.82+elapsed*(rain?520:14+i%25))%h;
  let y=rain||snow||leaf?yy:h-yy;
  if(snow||leaf||r===19){
   path(c,xx,y,xx+(leaf?6:1.5),y+(leaf?4*Math.cos(i+elapsed):1.2),snow?'#f3fdffcf':leaf?'#eed573ae':'#fff1c4cf',snow?2.4:1.8);continue
  }
  path(c,xx,y,xx+(rain?3:1),y+(rain?-15:1.6),rain?'#b7d9ff57':area===3?'#d4f7ff8a':'#ffca779c',1.6)
 }
 overlay(c,w,h,dt,visible);
 FieldAudio.tick(route(idx),active&&!won,roundTime);
}
let last=0;
initWorld();
jump(Number.isInteger(direct)&&direct>=1&&direct<=records.length?direct-1:records[data.last]?data.last:0);
if(location.hash==='#orders')openMenu('regions');
if(location.hash==='#book')openMenu('book');
if(location.hash==='#review')openMenu('mistakes');
requestAnimationFrame(loop);


// 同一张触控画布也可以独立承载战场，供禁用 WebGL 的浏览器使用。
function lightField(c,w,h,a,s,offset){
 const sky=['#465e77','#071627','#653b43','#1b5470','#522d29','#534451'][a],
 sea=a===3,night=a===1,land=sea?'#185368':night?'#202a3e':'#7c5134',
 {sin,cos,PI}=Math, out=[],cx=w*.49-offset*w*.06,hz=h*.32;
 const grad=c.createLinearGradient(0,0,0,h);
 for(let [t,color] of [[0,sky],[.31,night?'#7d9cbc':sea?'#ffe6bd':'#ffbf75'],[.48,land],[1,'#121724']])grad.addColorStop(t,color);
 c.fillStyle=grad;c.fillRect(0,0,w,h);
 const oval=(x,y,u,v,color)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,u,v,0,0,7);c.fill()};
 const poly=(color,...p)=>{c.beginPath();c.fillStyle=color;for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()};
 oval(.71*w,h*.18,h*.034,h*.034,'#fff5ca');
 for(let j=0;j<3;j++){
  c.beginPath();c.moveTo(-1,hz+2);
  for(let x=0;x<w+8;x+=6)c.lineTo(x,hz-h*(.09-.024*j+.041*sin(x*.024+j+s*.09)+.014*cos(x*.09-j)));
  c.lineTo(w,hz+3);c.fillStyle=night?'#141b30a0':'#34303866';c.fill();
 }
 for(let i=0;i<6;i++){
  c.save();c.translate((i+.5)*w/6,hz);c.scale(.57,.57);
  c.fillStyle='#34282c';c.fillRect(-12,-38,24,38);
  poly('#201e2c',-28,-31,-9,-40,0,-52,12,-40,27,-31);
  c.fillStyle='#ffb652';c.fillRect(-4,-31,7,10);c.restore()
 }
 if(!sea)poly('#f9ba6e36',cx-12,hz,cx+12,hz,w*1.35,h,-w*.46,h);
 for(let j=0;j<95;j++){
  const u=((j*.173+s*.27)%1)**2,x=cx+(w*1.7*u+42)*sin(j*12.37),y=hz+u*h*.69;
  path(c,x,y,x+(sea?50:9)*u,y+(sea?0:u*4),sea?'#ddffff60':'#ffe4ac57',u*3)
 }
 function unit(x,y,z,kind,ally,i,hit){
  const color=ally?'#1183b9':'#cc3822',v=s*12+i,metal='#172030',coat='#33313b',edge='#d39748';
  oval(x,y,30*z,6*z,'#110d1866');c.save();c.translate(x,y);c.scale(z,z);c.rotate(hit?.26:.02*sin(v));
  if(kind==='船'){
    poly('#321f1c',-39,-24,0,-12,37,-24,22,0,-26,0);
    path(c,0,0,0,-86,'#563820',4);
    poly(color,-24,-74,23,-74,29+4*sin(s*5),-30,-26,-30);
    for(let j=-1;j<=1;j+=2)for(let k=0;k<3;k++)path(c,j*10,-14+k*4,j*(38+9*sin(s*4)),3-9*cos(s*4)+k*4,edge,2)
  }else if(kind==='车'){
    c.fillStyle='#613a20';c.fillRect(-26,-42,52,32);poly('#252935',-34,-38,0,-61,34,-38);
    c.fillStyle=edge;c.fillRect(-27,-23,54,4);
    for(let j of [-24,24]){oval(j,-11,9,13,'#241920');path(c,j-8*sin(v),-11+10*cos(v),j+8*sin(v),-11-10*cos(v),edge,2)}
    if(hit&&a===2)for(let j=0;j<8;j++)poly(j%2?edge:'#ff5620',j*6-25,-38,j*6-19,-62+19*sin(v+j),j*6-14,-38);
  }else{
    const horse=kind==='骑';
    for(let j=0;j<(horse?4:2);j++){
      const side=j%2?1:-1,dx=side*(horse?10:6),dy=sin(v+PI*j+.65*(j>1));
      path(c,dx,-31,dx+dy*3,-16+dy*5,metal,7);
      path(c,dx+dy*3,-16+dy*5,dx-dy*4,-5+dy*5,metal,5)
    }
    c.translate(0,cos(2*v)*2);
    if(horse){oval(0,-33,17,15,'#45271f');oval(10,-46,9,14,'#634334');c.translate(0,-18)}
    path(c,17,-25,17,-79,edge,2);
    if(night)oval(17,-79,6,9+sin(v)*4,'#ffd660');
    else poly(color,17,-77,43+sin(v)*4,-74,39,-57,17,-61);
    poly(color,-10,-47,10,-47,18,-22,-17,-22);
    poly(coat,-14,-46,12,-46,9,-31,-8,-31);
    path(c,-11,-43,16,-43,edge,3);
    oval(0,-54,9,10,metal);poly('#323645',-12,-53,0,-70,12,-53);
    path(c,-8,-53,8,-53,edge,2)
  }
  c.restore()
 }
 if(missions[route(idx)])return relief(c,w,h,s,offset);
 const kind=a===3?'船':a===2||a===4||(a===0&&idx%5===3)?'车':a===1?'兵':'骑';
 const scale=Math.min(w/282,h/503), actors=[];
 for(let j=0;j<14;j++){
  const d=j/14+s*[.235,.166,.11,.137,.14,.16][a],u=d%1;
  const ally=j%3===0,name='u'+j+'-'+Math.floor(d),hit=marked.has(name);
  const x=cx+(.025+.7*u)*(ally?-.47:j%2?.15:.54)*w+sin(s+j)*8+(hit?30:0),y=hz+u*u*h*.59,z=scale*(.24+1.5*u**2);
  actors.push({x,y,z,ally,j,hit});
  if(!ally&&u>.34)out.push({name,x,y:y-z*(kind==='车'?31:51),r:clamp(22*z,18,42),info:[kind==='车'?'粮车':'斥候','巡灯','攻城车','战船','车轴','战旗'][a]})
 }
 actors.sort((b,d)=>b.y-d.y).forEach(v=>unit(v.x,v.y,v.z,kind,v.ally,v.j,v.hit));
 unit(w*(.32+offset*.21),h*.72,scale*1.57,sea?'船':a===0?'骑':'兵',true,2,false);
 return out.sort((b,d)=>d.r-b.r)
}

// 无 WebGL 的设备用同一战役实景作底图，叠加实时运动的目标。
const terrainSheet=new Image();
terrainSheet.src='atlas.webp?v=war20';
function relief(c,w,h,s,offset){
 const r=route(idx),out=[],name=missions[r][0],{sin,cos,PI}=Math;
 if(terrainSheet.naturalWidth){
  const a=terrainSheet.width/5,b=terrainSheet.height/4;
  c.drawImage(terrainSheet,(r%5)*a,Math.floor(r/5)*b,a,b,-w*.07-offset*w*.04,0,w*1.14,h);
  c.fillStyle='#130e1991';c.fillRect(0,0,w,h)
 }
 const scale=Math.min(w/360,h/540);
 for(let j=0;j<5;j++){
  const angle=j*PI*.4+s*.57,spin=r===8||r===19;
  const x=w*(.49-.04*offset+(spin?.31*cos(angle):(j-2)*.168+.037*sin(s+j)));
  const y=h*(.42+(spin?.17*sin(angle):(j%2?-.09:.085)+.049*sin(j+s*1.4)));
  const key='seal'+j,on=marked.has(key);
  c.save();c.translate(x,y);c.scale(scale,scale);
  c.fillStyle=on?'#166d77':'#962d19';c.strokeStyle='#f0ba67';c.lineWidth=3;
  if([8,16,18,19].includes(r)){
   c.beginPath();c.arc(0,0,25,0,PI*2);c.fill();c.stroke();
   for(let i=0;i<10;i++){let b=s+i*PI*.2;path(c,18*cos(b),18*sin(b),25*cos(b),25*sin(b),gold,2)}
  }else if([6,14].includes(r)){
   c.fillStyle=on?'#ffc74c':'#c43522';c.beginPath();c.ellipse(0,0,20,28,0,0,7);c.fill();c.stroke();
   path(c,0,27,0,45,gold,3)
  }else if([10,13,15].includes(r)){
   path(c,-22,-24,-22,67,gold,4);
   c.beginPath();c.moveTo(-21,-21);c.lineTo(24,-17+6*sin(s*3+j));c.lineTo(19,20);c.lineTo(-21,16);c.fill();c.stroke()
  }else{
   if(r===7||r===11)path(c,0,-16,0,-h,gold,2);
   c.fillRect(-22,-18,44,36);c.strokeRect(-22,-18,44,36);
   for(let d of [-17,17])path(c,d,-18,d,18,gold,2)
  }
  print(c,on?'令':name[0],0,0,'#fff4c6',17);c.restore();
  if(!on)out.push({x,y,name:key,r:clamp(24*scale,18,39),info:name})
 }
 return out
}
