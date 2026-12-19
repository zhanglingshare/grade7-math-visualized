'use strict';
const $=id=>document.getElementById(id),key='fw_fenghuo_1',clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b));
const loc=i=>['0%','50%','100%'][i%3]+' '+(i<3?'0%':'100%');
let data={},storage=true;
try{data=JSON.parse(localStorage.getItem(key))||{}}catch(e){storage=false}
const save=()=>{try{localStorage.setItem(key,JSON.stringify(data))}catch(e){storage=false}};
let idx=0,area=0,task,mode,elapsed=0,t=0,running=false,spent=0,tab,review=false;
const url=new URL(location.href),direct=Number(url.searchParams.get('q'));
const nDone=()=>records.filter((r,j)=>data[j]?.done).length;
let sound=false,ac;
function tone(f,d=.12,end=f,kind='sine',volume=.075){
 if(!sound)return;
 try{ac??=new (window.AudioContext||window.webkitAudioContext)();ac.resume();
 const o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime;
 o.type=kind;o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(end,s+d);g.gain.value=volume;g.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(g);g.connect(ac.destination);o.start();o.stop(s+d)}catch(e){}
}
function mute(){ $('sound').textContent=sound?'声音 开':'声音 关'}
$('sound').onclick=()=>{sound=!sound;mute();tone(550)};mute();
const stageNames=['截住信使','锁定巡灯','弩箭破阵','截断航道','校准机弩','封锁关隘'];
function paintHeader(){
 $('progress').textContent='第五章　'+nDone()+' / 30';
 $('dots').innerHTML=Array.from({length:5},(_,i)=>'<i class="'+(data[5*area+i]?.done?'won ':'')+(idx%5===i?'here':'')+'"></i>').join('');
}
function load(i,retry=false){
 idx=i;area=Math.floor(i/5);task=records[i];mode='choose';spent=0;running=false;
 if(!retry){data.last=idx;save()}
 $('land').style.setProperty('--loc',loc(area));$('name').hidden=false;$('sim').hidden=true;$('impact').textContent='';
 $('ch').textContent='烽火山河　/　第 '+(area+1)+' 战';$('title').textContent=campaigns[area];
 $('label').textContent=(review?'重战':'军令')+'　'+(i%5+1)+' / 5';
 paintHeader();
 $('body').innerHTML='<p>'+task.story+'</p><h2>'+task.ask+'</h2><div id="options"></div>';
 const list=[...task.choices],w=Math.max(...list.map(c=>c.text.length));
 $('options').className=w>14?'long extra':w>7?'long':'';
 for(let j=3;j>0;j--){let k=Math.floor(Math.random()*(j+1));[list[k],list[j]]=[list[j],list[k]]}
 list.forEach(c=>{let b=document.createElement('button');b.textContent=c.text;b.onclick=()=>answer(c);$('options').append(b)});
 window.scrollTo(0,0);
}
function answer(c){
 if(mode!=='choose')return;
 selected=c.text;let s=data[idx]??={};
 if(s.first===undefined)s.first=c.ok;
 if(!c.ok){s.review=true;s.wrong=c.text;s.count=(s.count||0)+1;s.corrected=false}
 else{s.done=true;if(s.review&&!s.corrected)s.corrected=true;else if(s.review&&clean)s.review=false}
 if(!c.ok)clean=false;
 save();paintHeader();tone(c.ok?490:190,.38,c.ok?840:95);
 mode='replay';spent=0;running=true;t=0;
 $('label').textContent=c.ok?'军令核准　·　推演':'军报有误　·　复查';
 $('sim').hidden=false;$('name').hidden=true;
 const missing=records.findIndex((v,j)=>Math.floor(j/5)===area&&!data[j]?.done),last=missing<0;
 $('body').innerHTML='<h2 class="'+(c.ok?'ok':'bad')+'">'+(c.ok?'✓　':'×　')+c.text+'</h2><p>'+c.why+'</p><p class="note">课本第 '+task.page.split(' · ')[0]+' 页'+(task.page.includes(' · ')?' 第 '+task.page.split(' · ')[1]+' 题':'')+'　·　'+task.skill+(storage?'':'　·　本机未能存档')+'</p><div class="btns"><button class="back" id="again">看原题</button><button class="go" id="continue">'+(!c.ok?'重新下令':review?'下一道错题':last?'进入决战 ▸':'下一道军令 ▸')+'</button></div>';
 $('again').onclick=()=>load(idx,true);
 $('continue').onclick=()=>{if(!c.ok)load(idx,true);else if(review){const next=records.findIndex((v,j)=>j!==idx&&data[j]?.review);if(next<0)openMenu('mistakes');else jump(next,true)}else if(last)battle();else jump(idx%5===4||data[idx+1]?.done?missing:idx+1)};
 window.scrollTo(0,0);drawGraph();
}
let clean=true,selected;
function jump(n,rev=false){review=rev;clean=true;load(n)}
function openMenu(page){
 $('menu').showModal();showList(page);
}
function showList(page){
 tab=page;document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.id===page));
 let html='<p>'+(page==='regions'?'每战五道军令，最后亲自出手。战场可自由选择。':page==='mistakes'?'答错后先改正，再从这里独立答对一次才能移出。':'按教材方法改编。点选题目可直接进入对应战场。')+'</p>';
 if(page==='regions')campaigns.forEach((name,i)=>{
 const ids=[0,1,2,3,4].map(k=>5*i+k),next=ids.find(j=>!data[j]?.done);
 html+='<button class="row" data-j="'+(next??i*5)+'"><i class="thumb" style="--loc:'+loc(i)+'"></i><span>'+name+'<small>'+['追及、交错与过关','验解、系数与数位','余缺、工程与去分母','速度、移项与分段计费','配套、杠杆与盈亏','整数检验与综合建模'][i]+'</small></span><em>'+ids.filter(k=>data[k]?.done).length+' / 5　›</em></button>';
 if(next===undefined)html+='<button class="row" data-fight="'+i+'">↳ '+stageNames[i]+'　'+(data['hit'+i]?'已破阵':'待破阵')+'</button>'
 });
 else records.forEach((v,j)=>{
 const s=data[j];
 if(page==='mistakes'&&!s?.review)return;
 html+='<button class="row" data-j="'+j+'"><span>'+(j+1)+'　'+v.skill+'<small>第 '+v.page.replace(' · ',' 页 · 第 ') +(v.page.includes(' · ')?' 题':' 页')+'　'+campaigns[Math.floor(j/5)]+(s?.wrong?'　曾选 '+s.wrong:'')+'</small></span><em>'+(s?.review?'待复核':s?.done?s.first?'首次正确':'已复核':'进入')+' ›</em></button>'
 });
 if(page==='mistakes'&&!records.some((v,j)=>data[j]?.review))html+='<p>暂时没有待复核的军令。</p>';
 $('list').innerHTML=html;$('menu').scrollTop=0;
}
$('map').onclick=()=>openMenu('regions');$('close').onclick=()=>$('menu').close();
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>showList(b.id));
$('list').onclick=e=>{
 let b=e.target.closest('button');if(!b)return;
 $('menu').close();if(b.dataset.fight!==undefined){jump(+b.dataset.fight*5+4);battle()}else jump(+b.dataset.j,tab==='mistakes');
};
$('play').onclick=()=>{if(t>=1)t=0;running=!running;drawGraph()};
document.querySelector('#sim input').oninput=e=>{running=false;t=+e.target.value/1000;drawGraph()};
const gold='#ffd695',blue='#8ed8fa',red='#ff9679',white='#fff1d2';
function surface(canvas){
 let w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio,2);
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
 const c=canvas.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);return [c,w,h]
}
function print(c,s,x,y,col=white,size=14,align='center'){
 c.textAlign=align;c.textBaseline='middle';c.font='600 '+size+'px system-ui,sans-serif';c.fillStyle=col;c.fillText(s,x,y)
}
function path(c,x,y,a,b,col,width=1){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=col;c.lineWidth=width;c.stroke()}
function flag(c,x,y,col,side=1){
 path(c,x,y,x,y-26,col,1.6);c.fillStyle=col;c.beginPath();c.moveTo(x,y-26);c.lineTo(x+side*16,y-23);c.lineTo(x+side*12,y-16);c.lineTo(x,y-17);c.fill();c.beginPath();c.arc(x,y,3.5,0,Math.PI*2);c.fill()
}
function drawGraph(){
 const [c,w,h]=surface($('graph')),v=task.trace,x=a=>19+(w-38)*a;
 const pct=clamp(t*1.6),fmt=n=>+n.toFixed(1);
 $('play').textContent=t>=1?'重播':running?'暂停':'继续';
 document.querySelector('#sim input').value=Math.round(t*1000);
 $('clock').textContent='拖动推演';
 if(lesson(c,w,h))return;
 if(v==='cross'||v==='chase'){
 const chase=v==='chase',time=chase?20*t:t<.37?t/.37*.5:t<.48?.5:t<.68?.5+(t-.48)*1.25:t<.78?.75:.75+(t-.78)/.22*.25;
 const a=chase?time*240:time*36,b=chase?1800+time*150:27,dist=Math.abs(a-b);
 const p=x(chase?a/4800:(time*20)/27),z=x(chase?b/4800:1-time*16/27);
 $('clock').textContent=chase?fmt(time)+' 天':fmt(time*60)+' 分钟';
 print(c,dist<.001?'两队相遇':'相距 '+fmt(dist)+' 里',w/2,13,gold,17);
 const y=h*.56;path(c,x(0),y,x(1),y,'#445762',4);
 path(c,x(0),y-3,p,y-3,blue,2);path(c,chase?x(.375):x(1),y+3,z,y+3,red,2);
 flag(c,p,y-3,blue,-1);flag(c,z,y+3,red);
 print(c,chase?'快马 · 日行 240 里':'示例 · 蓝队 20 里/时',6,y+19,blue,12,'left');
 print(c,chase?'慢马 · 日行 150 里':'红队 16 里/时',w-6,y+19,red,12,'right');
 print(c,chase?'先行 1800 里　·　每天追回 90 里':'0 分出发　30 分距 9　45 分相遇　60 分距 9',w/2,h-10,white,Math.min(13,w/24));
 }else if(v==='gate'){
 const time=t*20,l=x(t*2/3),r=x(1/3+2*t/3);
 c.fillStyle='#a7814655';c.fillRect(x(1/3),h*.28,x(1/3)-19,h*.46);
 print(c,'关道 300 米',w/2,14,gold);
 for(let i=0;i<8;i++){let xx=l+(r-l)*(i+.5)/8;c.fillStyle=blue;c.fillRect(xx-4,h*.55,8,6)}
 path(c,l,h*.48,r,h*.48,blue,3);path(c,x(1/3),h*.25,x(1/3),h*.8,gold,2);path(c,x(2/3),h*.25,x(2/3),h*.8,gold,2);
 print(c,'10 秒队首出关　·　20 秒队尾出关',w/2,h-15);$('clock').textContent=fmt(time)+' 秒';
 }else if(v==='ring'){
 let r=h*.31,y=h*.48;
 c.beginPath();c.arc(w/2,y,r,0,Math.PI*2);c.strokeStyle='#967958';c.lineWidth=5;c.stroke();
 [190,-210].forEach((speed,i)=>{let a=speed/600*t*6*Math.PI-Math.PI/2;flag(c,w/2+Math.cos(a)*r,y+Math.sin(a)*r,i?red:blue,i?1:-1)});
 print(c,'合走 '+Math.round(1200*t)+' 米',w/2,h-10);$('clock').textContent=fmt(3*t)+' 分钟'
 }else{
 const [a,b,l,r,e]=v,m=Math.max(a,b,1);
 print(c,e,w/2,14,gold,Math.min(17,w/(e.length+2)));
 [a,b].forEach((value,i)=>{
 const y=h*(.44+.35*i),co=i?red:blue;
 print(c,i?r:l,6,y-4,co,13,'left');print(c,''+fmt(value*pct),w-5,y-4,co,16,'right');
 path(c,6,y+11,w-6,y+11,'#41505a',6);path(c,6,y+11,6+(w-12)*pct*value/m,y+11,co,6)
 });
 }
}
// Aiming drill at each chapter checkpoint. Positions are fractions of the live viewport.
let gun=0.5,mark=0.2,fire=null,won=false;
const actions=['放响箭','点亮信灯','发射弩箭','投出缆钩','试射机弩','发出火令'];
function battle(){
 mode='fight';running=false;won=false;fire=null;spent=0;gun=.5;mark=.2;
 $('sim').hidden=true;$('name').hidden=false;$('title').textContent=stageNames[area];$('ch').textContent=campaigns[area]+'　/　决战';
 $('label').textContent='亲自出手';$('impact').textContent='';
 $('body').innerHTML='<h2>'+['用响箭标记移动的信使','灯火交叠时发出暗号','瞄准移动的攻城车','钩住顺流而下的粮船','命中机动箭靶','点燃山道上的传令烽火'][area]+'</h2><p>拖动金色准星，预判红标的位置。弹道有延迟，提前一点出手。</p><div class="btns"><button class="back" id="skip">返回战役</button><button class="go" id="fire">'+actions[area]+'　›</button></div>';
 $('skip').onclick=()=>openMenu('regions');$('fire').onclick=launch;
}
function launch(){
 if(mode!=='fight'||won||fire)return;
 fire={x:gun,start:spent};tone(280,.24,1050,'triangle');$('impact').textContent='';
}
const fx=$('fx');fx.style.touchAction='none';
function aim(e){if(mode!=='fight'||fire||won)return;const b=fx.getBoundingClientRect();gun=clamp((e.clientX-b.left)/b.width,.04,.96)}
fx.onpointerdown=e=>{fx.setPointerCapture(e.pointerId);aim(e)};fx.onpointermove=e=>{if(e.buttons||e.pointerType==='mouse')aim(e)};
function victory(){
 data['hit'+area]=true;save();won=true;tone(110,.65,42,'triangle',.25);$('impact').textContent='一击命中';
 const next=records.findIndex((r,j)=>!data[j]?.done);
 $('body').innerHTML='<h2>'+campaigns[area]+' · 破阵</h2><p>军令核准 '+nDone()+' / 30　·　待复核 '+records.filter((v,j)=>data[j]?.review).length+' 道</p><div class="btns"><button class="back" id="return">战役图</button><button class="go" id="next">'+(next===-1?'查看错题':area===5?'继续战役':'下一战 · '+campaigns[area+1])+'</button></div>';
 $('return').onclick=()=>openMenu('regions');$('next').onclick=()=>{if(next<0)openMenu('mistakes');else jump(area===5?next:idx+1)};
}
function fight(c,w,h){
 const y=h*.46,r=clamp(w*.067,24,42);
 if(!fire||!won)mark=.5+.32*Math.sin(spent*(.87+area*.07)-1.2);
 const xx=mark*w,gx=gun*w;
 path(c,0,y,w,y,'#ffde9544',1);
 if(!won){
 c.beginPath();c.arc(xx,y,r,0,Math.PI*2);c.fillStyle='#7e271bbe';c.fill();c.lineWidth=2;c.strokeStyle='#ffa785';c.stroke();
 c.fillStyle='#ffd299';c.fillRect(xx-4,y-4,8,8);
 path(c,w/2,h*.91,gx,y,'#fff0b589',1.5);
 for(let i=0;i<4;i++){c.beginPath();c.arc(gx,y,r*.74,i*Math.PI/2+.17,(i+1)*Math.PI/2-.17);c.strokeStyle='#ffdf76';c.lineWidth=3;c.stroke()}
 path(c,gx-8,y,gx+8,y,gold,2);path(c,gx,y-8,gx,y+8,gold,2)
 }
 if(fire){
 let a=(spent-fire.start)/.28,u=clamp(a);
 let px=w*(.5+(fire.x-.5)*u),py=h*.91+(y-h*.91)*u-h*.11*Math.sin(Math.PI*u);
 c.save();c.shadowColor='#ffb235';c.shadowBlur=14;
 if(a<1){path(c,px,py,px-16*(fire.x-.5),py+24,'#ffe293',5)}
 else if(!won){if(Math.abs(xx-px)<r+4)victory();else{fire=null;$('impact').textContent='偏离目标　再试一次';tone(190,.18,70)}}
 if(won&&a<6){let k=a-1;c.globalCompositeOperation='lighter';for(let j=0;j<56;j++){
 const rad=(20+j%9*6)*k,x=xx+rad*Math.cos(j*5),v=y+rad*Math.sin(j*5)+k*k*12;
 path(c,x,v,x+6*Math.cos(j*5),v+6*Math.sin(j*5),'#ffaf40',2)}
 c.beginPath();c.arc(xx,y,k*64,0,2*Math.PI);c.strokeStyle='#ffce78';c.lineWidth=3;c.stroke()}
 c.restore()
 }
}
document.onkeydown=e=>{
 if($('menu').open)return;
 if(e.key==='Escape')openMenu('regions');
 if(mode==='choose'&&/^[1234]$/.test(e.key))$('options').children[+e.key-1].click();
 if(mode==='fight'&&['ArrowLeft','ArrowRight',' '].includes(e.key)){
 e.preventDefault();if(e.key===' ')launch();else gun=clamp(gun+(e.key==='ArrowLeft'?-.035:.035))
 }
};
let last=0;
function loop(ms){
 const dt=clamp((ms-last)/1000,0,.065);last=ms;
 requestAnimationFrame(loop);if($('menu').open||document.hidden)return;
 elapsed+=dt;spent+=dt;
 if(mode==='replay'&&running){t=clamp(t+dt/(idx<5||idx===28?6:3.5));if(t>=1)running=false;drawGraph()}
 const [c,w,h]=surface(fx);
 for(let i=0;i<40;i++){
 const rain=area===1,xx=(i*137.41+Math.sin(elapsed*.56+i)*23+w)%w,yy=(i*47.82+elapsed*(rain?520:14+i%25))%h;
 let y=rain?yy:h-yy;
 path(c,xx,y,xx+(rain?3:1),y+(rain?-15:1.6),rain?'#b7d9ff57':area===3?'#d4f7ff8a':'#ffca779c',1.6)
 }
 if(mode==='fight')fight(c,w,h)
}
window.onresize=()=>{if(mode==='replay')drawGraph()};
jump(Number.isInteger(direct)&&direct>=1&&direct<=30?direct-1:records[data.last]?data.last:0);
if(location.hash==='#book')openMenu('book');
if(location.hash==='#review')openMenu('mistakes');
requestAnimationFrame(loop);
// 根据军令改变推演，拖动时重新计算实际工时、距离、配套数及代价。
function lesson(c,w,h){
 const n=idx+1,p=clamp(t*1.2),f=k=>Math.round(k*10)/10;
 const line=(a,b,v,y,col)=>{path(c,9,y,w-9,y,'#33444b',6);path(c,9,y,9+v*(w-18),y,col,6);print(c,a,8,y-17,col,13,'left');print(c,b,w-8,y-17,col,14,'right')};
 const cap=s=>print(c,s,w/2,13,gold,15);
 const foot=s=>print(c,s,w/2,h-9,white,13);
 const clock=s=>$('clock').textContent=s;
 const pick=parseFloat(selected);
 if(n===3||n===16||n===17||n===18){
  let z=[0,0],text,terms,unit;
  if(n===3){let m=p*90;z=[m*10,Math.max(0,m-30)*15];terms=['甲队','乙队'];unit='米';text='乙晚出发 30 分钟';clock(f(m)+' 分钟')}
  else if(n===18){z=[74*.5*p,94*.5*p];terms=['慢船','快船'];unit='里';text='合走 '+f(z[0]+z[1])+' 里';clock(f(p*30)+' 分钟')}
  else{let d=n===16?2.5:4,m=p*d;z=[Math.min(2,m)*(n===16?30:24),m*(n===16?24:12)];terms=['顺流','逆流'];unit='里';text='两次航程从同一时刻开始对比';clock(f(m)+' 小时')}
  cap(text);let max=n===3?900:n===18?84:n===16?60:48;
  z.forEach((a,j)=>line(terms[j],f(a)+' '+unit,a/max,h*(.52+j*.35),j?red:blue));return true
 }
 if(n===13||n===14){
  const a=n===13?4:2,m=(a+8)*p,d=n===13?2:5,goal=n===13?40:60;
  const done=pick*m+d*Math.max(0,m-a);
  cap(m<=a?'先派 '+pick+' 人':'增援后 '+(pick+d)+' 人');
  line('累计工时',f(done)+' / '+goal,Math.min(1,done/goal),h*.58,blue);
  foot(done<goal?'还差 '+f(goal-done)+' 工时':done>goal?'多出 '+f(done-goal)+' 工时':'按时完成');clock(f(m)+' 小时');return true
 }
 if(n===21){
  const wheel=(27-pick)*5,need=pick*4,finished=Math.min(pick,Math.floor(wheel/4));
  cap('可组装 '+finished+' 辆战车');
  let k=Math.round(p*wheel),r=Math.min(5,w/205);
  for(let i=0;i<Math.max(wheel,need);i++){
   let x=10+(i%20)*(w-20)/19,y=h*.28+Math.floor(i/20)*h*.12;
   c.beginPath();c.arc(x,y,r*2.15,0,Math.PI*2);c.strokeStyle=i>=k?'#485b62':i>=need?red:blue;c.lineWidth=2;c.stroke()
  }
  foot('已造 '+k+' 轮　需要 '+need+' 轮　'+(k>need?'余 '+(k-need):k===need?'正好':'缺 '+(need-k)));return true
 }
 if(n===22){
  const u=60+(pick-60)*p,angle=Math.atan((60-3*u)/170)*.46,y=h*.51,r=Math.min(w*.28,h*.56);
  cap('左 '+f(u*3)+'　／　右 60');
  c.save();c.translate(w/2,y);c.rotate(angle);path(c,-r,0,r,0,gold,4);
  for(let i=0;i<2;i++){const x=i?r:-r*Math.min(1,u/60);path(c,x,0,x,13,white);c.fillStyle=i?red:blue;c.fillRect(x-(i?6:16),12,i?12:32,10)}
  c.restore();path(c,w/2,y,w/2,y+23,white,4);
  foot(u>60?'挂点超出横木':Math.abs(3*u-60)<.01?'横木平衡':'左边下沉');clock(f(u)+' 厘米');return true
 }
 if(n===26||n===27||n===28){
  const v=n===26?Math.round(p*14):n===27?Math.round(p*20):Math.round(20+8*p);
  if(n===26){cap('胜 '+v+' 场　负 '+(14-v)+' 场');line('胜场得分',v*2,v/14,h*.53,blue);line('负场得分',14-v,(14-v)/28,h*.88,red);clock('拖动场数')}
  if(n===27){cap('失 '+v+' 靶　得 '+(100-6*v)+' 分');for(let i=0;i<=20;i++){let x=12+i*(w-24)/20;path(c,x,h*.5,x,h*.64,i===v?gold:i<4?blue:red,i===v?5:2)}
   foot('失 3 靶得 82　失 4 靶得 76');clock('拖动失靶数')}
  if(n===28){const a=120+15*v,b=20*v;cap(a===b?'两道打平':(a<b?'甲':'乙')+'道省 '+Math.abs(a-b)+' 钱');line('甲道',a,a/560,h*.53,blue);line('乙道',b,b/560,h*.88,red);clock('第 '+v+' 次')}return true
 }
 if(n===29){
  let steps=['2(2x−1) − (x＋2)＝6','4x−2−x−2＝6','4x−x＝6＋2＋2','3x＝10','x＝10/3'],i=Math.min(4,Math.floor(t*5));
  cap(['去分母','去括号','移项','合并同类项','系数化为 1'][i]);print(c,steps[i],w/2,h*.51,blue,19);
  foot(['右边的 1 也要乘 6','−(x＋2) 展开成 −x−2','两个 −2 移到右边都变成 ＋2','只合并同类项','两边同时除以 3'][i]);clock((i+1)+' / 5');return true
 }
 return false
}
