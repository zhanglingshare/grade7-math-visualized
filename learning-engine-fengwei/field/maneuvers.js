// 战场指令只负责获取军报。题目、验算和存档仍由原来的答题流程负责。
const Maneuvers=(()=>{
 'use strict';
 const {sin,cos,PI,abs,atan2,hypot,min,max,round,floor}=Math,TAU=2*PI;
 // 每一行按军令编排，末尾三项是同一战役的决战连招。
 const plans=[
 'ABHIF BIA','BGFHA FBG','DAHCE DAC','IBCAH IBA','DEHCA ECA',
 'GABFD BGD','GAHDB GHA','EFCHA CEA','GDFAB FGA','IBHDF HIB',
 'HCDFE DCH','EDHCI HIE','FBEGD BFG','FEHDI FDE','BFGAC GCF',
 'DIGHF IDG','HCADE HCD','DEGHI IGD','ECFHD CFE','CFDEG GFC'
 ].map(s=>s.replace(' ',''));
 const names={A:'蓄力',B:'追踪',C:'绞盘',D:'分兵',E:'配重',F:'布线',G:'鼓令',H:'运送',I:'穿阵'};
 
 const titles=[
 '响箭牵制 追踪快马 前锋递令 护粮过隘 环道设伏',
 '尾随巡灯 暗鼓接头 串联岗哨 飞递密符 破门一击',
 '调派守军 强弩阻敌 前线输粮 绞索筑城 配重投石',
 '逆流避礁 锁定航向 收紧缆绳 点火截江 接舷运粮',
 '两坊分工 秤杆校验 交付甲胄 绞索淬火 落锤铸造',
 '传鼓列阵 强弓试射 捕捉战旗 沙盘布阵 分派粮草',
 '击鼓传令 引燃火种 运柴登台 留兵守关 追索烽烟',
 '悬锤校衡 连接两端 转动轴轮 递送砝码 开炉鼓风',
 '合鼓破阵 两翼配兵 转移阵线 引弓出击 锁定主旗',
 '栈道快行 追踪前队 运送粮草 两营调拨 规划接应',
 '运送城砖 转动吊机 支援分兵 连通工地 校验粮秤',
 '银两过秤 调配本金 挂钩装船 收缆离港 避礁入江',
 '连缀日历 追索密印 校准镇纸 密鼓回令 分派信使',
 '沿墙定线 军粮称重 送达地契 分派绳索 巡营穿隘',
 '追踪信灯 串联暗线 敲鼓解码 张弓破障 旋盘开锁',
 '左右分军 骑兵穿隘 击鼓换阵 传送虎符 三军合围',
 '传递石料 牵引绞车 落锤开石 分拨工匠 砝码验料',
 '两岸分货 称货验重 击鼓记功 运送账册 渡船避险',
 '杠杆试重 卷索起桥 跨岸布索 起运木料 调工扩桥',
 '旋转星盘 连星成阵 调派守卫 校准铜衡 鸣鼓开卷'
 ].map(s=>s.split(' '));
 const inks=['#46bdcd','#f2ba58','#f47851'],symbols=['青','金','赤'],black='#10171ef2',mint='#8cf5cf';
 let s=null,ptr=null,ahead=false;
 const current=()=>s&&hot()&&!won&&!shot&&!ahead&&s.key===idx;
 const active=()=>s&&s.key===idx&&(mode==='scout'||mode==='fight')&&!won;
 function cancel(){ptr=null;if(s){s.held=false;s.hook=false;s.prev=null;s.carry=null}}
 function reset(){cancel();ahead=false;s=null}
 function begin(){
  reset();
  const r=route(idx),boss=mode==='fight',j=hitCount,k=idx%5,v=idx*17+j*11+(boss?41:0);
  const kind=plans[r][boss?5+j:k];
  const need=2+v%4,diff=1+(v%3),base=4+(v%5),total=base*2+diff;
  const count=boss||j?4:3,seq=Array.from({length:count},(_,i)=>(v+[0,1,2,1][i]*(v%2?1:2))%3);
  // 杠杆的两端用相同单位，调整左端挂点；分兵始终守恒。
  const left=1+v%3,right=left*need,more=v%2===0;
  const points=[[0,0],[2,0],[1,1],[0,1],[2,1]];
  const order=[[0,2,1,4],[3,0,1,2],[4,1,2,3],[1,4,3,0],[2,0,3,4]][v%5].slice(0,count);
  const side=v%2?1:-1;
  s={ranks:[],kind,r,j,k,key:idx,boss,t:0,v,seq,points,order,side,more,base,total,diff,left,right,need,
     power:0,mid:.37+(v%5)*.104,tol:boss?.122:j?.145:.17,
     aim:.5,lock:0,rate:0,turn:0,step:0,slot:need>3?1:6,num:more?base-1:base+diff+1,
     lane:1,gap:side+1,run:0,started:false,blink:-5,held:false,pick:0,cargo:.5,hook:false};
  const title=boss?(missions[r]?.[2]||stageNames[area]):campaigns[r];
  const op=boss?names[kind]:titles[r][k];
  $('body').querySelector('h1').innerHTML=title+' <small>'+op+'</small>';
  const [tip,label]={
   A:['按住蓄力，金针进入青色区域时松手','按住蓄力'],
   B:['左右滑动，让准星跟住金圈，直至蓄满','居中校准'],
   C:[side===1?'顺时针转动轮盘，或按住下方按钮':'逆时针转动轮盘，或按住下方按钮',side===1?'按住顺转':'按住逆转'],
   D:[(more?'左':'右')+'营比'+(more?'右':'左')+'营多 '+diff+' 人，拖动分界旗调兵','下令'],
   E:['拖动左侧挂点，使两侧的重量 × 距离相等','验秤'],
   F:['从一号桩开始，按顺序划线或逐个点桩','重新布线'],
   G:['记住鼓令，按顺序敲鼓。忘了可以重听','重听鼓令'],
   H:['把下方的'+parcel()+'拖进金圈，松手交付','换个目标'],
   I:['在三条道上左右滑动，连过两排拒马','切换路线']
  }[kind];
  $('goal').textContent=tip;
  const b=$('fire');b.innerHTML='<span>'+label+'</span><span id="count">'+j+' / '+goal+'</span>';
  b.setAttribute('aria-label',label+'，已完成 '+j+' 次，共 '+goal+' 次');
  b.classList.toggle('hold',kind==='A'||kind==='C');
  b.onpointerdown=e=>press(e,true);
  b.onpointerup=e=>release(e,true);
  b.onpointercancel=b.onlostpointercapture=e=>{if(ptr?.id===e.pointerId)cancel()};
  b.onclick=e=>{if(e.detail===0&&current())command()};
  if(kind==='G')s.play=-1;
 }
 function parcel(){return ['军令','密符','粮袋','粮袋','甲胄','军令','柴捆','砝码','军令','粮袋','城砖','货箱','密卷','地契','密符','虎符','石料','账册','木料','古卷'][s.r]}
 function cue(key,n=0){FieldAudio.fx(key,s.r,n)}
 function warn(msg){notice(msg,false);cue('miss');s.blink=s.t}
 function resolve(){
  if(!current())return;
  cancel();ahead=true;
  if(targets.length)fire();else notice('军令就绪，等待目标进入战场',true)
 }
 function fire(){
  if(!ahead||!targets.length||shot||!hot())return;
  ahead=false;
  const target=targets[0];shoot(target);
 }
 function advance(){if(hitCount<goal)begin();else reset()}
 function layout(w,h){
  const bottom=max(h*.48,h-$('panel').offsetHeight+14);
  const top=headerBottom()+6,room=max(95,bottom-top);
  const unit=min(1.28,(w-18)/346,room/182);
  return {x:w/2,y:bottom-87*unit,z:unit,top,bottom,w,h}
 }
 function headerBottom(){return document.querySelector('header').getBoundingClientRect().bottom}
 function local(e){
  const p=aimPoint(e),l=layout(fx.clientWidth,fx.clientHeight);
  return {x:(p.x-l.x)/l.z,y:(p.y-l.y)/l.z,px:p.x,py:p.y}
 }
 function node(i){const [x,y]=s.points[s.order[i]];return [(x-1)*116,(y-.5)*82]}
 function turn(a){
  const old=floor(s.turn*12);
  s.turn=clamp(s.turn+a/(PI*(s.boss?1.45:1.04)));
  if(floor(s.turn*12)!==old)cue('tick');
  if(s.turn>=1)resolve()
 }
 function track(n){
  if(n<0||n>=s.seq.length)return;
  if(n===s.step){s.step++;cue('tick');if(s.step===s.seq.length)resolve()}
  else if(n>s.step){warn('先接第 '+(s.step+1)+' 号桩')}
 }
 function drum(n){
  if(n<0||n>2)return;
  const ok=s.seq[s.step]===n;
  s.play=s.seq.length;s.lit=n;s.beat=s.t;cue('beat',n-1);
  if(ok){s.step++;if(s.step===s.seq.length)resolve()}
  else{s.step=0;warn('鼓令不合，从第一声重来');s.play=-1;s.t=-.35}
 }
 function aisle(n){
  s.started=true;
  s.lane=clamp(n,0,2);dest=(s.lane-1)*.72
 }
 function arrange(p,down){
  if(!current())return;
  const {x,y,px,py}=p;
  switch(s.kind){
   case 'B':
    if(down)s.rail=abs(y-39)<24&&abs(x)<167;
    s.aim=s.rail?clamp(x/280+.5):clamp(px/fx.clientWidth,.012,.988);s.started=true;break;
   case 'C':{
    if(hypot(x,y)<17){s.prev=null;break}
    const a=atan2(y,x);
    if(s.prev!=null){const d=a-s.prev;turn(s.side*atan2(sin(d),cos(d)))}
    s.prev=a;break
   }
   case 'D':{
    const num=clamp(round((x+140)*s.total/280),0,s.total);
    if(num!==s.num)cue('tick');s.num=num;break
   }
   case 'E':{
    if(x>8)break;
    const n=clamp(round(-x/24),1,6);if(n!==s.slot)cue('tick');s.slot=n;break
   }
   case 'F':{
    for(let i=0;i<s.order.length;i++){
     const [a,b]=node(i);
     if(hypot(x-a,y-b)<32){if(down||i===s.step)track(i);break}
    }
    break
   }
   case 'G':if(down&&abs(y-23)<49&&abs(x)<160)drum(round(x/110)+1);break;
   case 'H':if(down&&hypot(x,y-23)<61){s.hook=true;cue('tick')}
    if(s.hook)s.carry={px,py};break;
   case 'I':aisle(1+round(x/98));break
  }
 }
 function startHold(){
  if(s.kind==='A'){s.t0=s.t;s.power=0;s.held=true;cue('string')}
  if(s.kind==='C')s.held=true
 }
 function endHold(){
  if(s.kind==='A'&&s.held){
   s.held=false;
   if(abs(s.mid-s.power)<=s.tol)resolve();
   else warn(s.power<s.mid?'力道不足，等金针进入青段':'用力过猛，提前松开')
  }else s.held=false
 }
 function command(){
  if(!current())return;
  switch(s.kind){
   case 'A':case 'C':if(s.held)endHold();else startHold();break;
   case 'B':s.aim=.5;s.lock=0;s.started=true;break;
   case 'D':{
    const d=(2*s.num-s.total)*(s.more?1:-1);
    if(d===s.diff)resolve();
    else warn(d<0?'两营方向反了，调换强弱':d>s.diff?'两营相差太多，再调一调':'两营相差还不够');break
   }
   case 'E':if(s.slot*s.left===s.right)resolve();else warn(s.slot<s.need?'左端偏轻，把挂点向左移':'左端偏重，向支点移近');break;
   case 'F':s.step=0;cue('tick');break;
   case 'G':s.step=0;s.play=-1;s.t=0;break;
   case 'H':if(targets.length>1){focusName=targets[1].name;targets.reverse()}else notice('金圈已锁定，拖入物资',true);break;
   case 'I':aisle((s.lane+1)%3);break
  }
 }
 function press(e,button=false){
  if(!current()||ptr||e.button>0)return;
  e.preventDefault();ptr={id:e.pointerId,button};
  e.currentTarget.setPointerCapture(e.pointerId);
  if(s.kind==='A'||button&&s.kind==='C')startHold();
  else if(!button)arrange(local(e),true);
 }
 function move(e){
  if(!ptr||ptr.button||e.pointerId!==ptr.id||!current())return;
  arrange(local(e),false)
 }
 function release(e,button=false){
  if(!ptr||ptr.id!==e.pointerId||!current())return;
  const p=local(e);ptr=null;
  if(s.kind==='A'||button&&s.kind==='C')endHold();
  else if(button)command();
  else if(s.kind==='H'){
   const q=targets.find(v=>hypot(v.x-p.px,v.y-p.py)<max(46,v.r*1.7));
   if(s.hook&&q){targets=[q];resolve()}else warn('从下方拿起'+parcel()+'，拖到金圈内松手');
   s.hook=false;s.carry=null
  }else s.prev=null
 }
 function key(e,up=false){
  if(!current())return;
  const k=e.key;
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','Enter','1','2','3','4'].includes(k))return;
  if(e.target.closest?.('button')&&e.target.id!=='fire'&&(k==='Enter'||k===' '))return;
  e.preventDefault();
  if(k===' '||k==='Enter'){
   if(s.kind==='A'||s.kind==='C'){if(up)endHold();else if(!e.repeat)startHold()}
   else if(!up&&!e.repeat){
    if(s.kind==='F')track(s.pick);
    else if(s.kind==='G')drum(s.pick);
    else if(s.kind==='H')dropByKey();
    else command()
   }return
  }
  if(up)return;
  if(/^[1234]$/.test(k)){
   if(s.kind==='G')drum(+k-1);if(s.kind==='F')track(+k-1);if(s.kind==='I')aisle(+k-1);return
  }
  const d=k==='ArrowLeft'||k==='ArrowUp'?-1:1;
  switch(s.kind){
   case 'C':turn(d*s.side*.49);break;
   case 'D':s.num=clamp(s.num+d,0,s.total);break;
   case 'E':s.slot=clamp(s.slot-d,1,6);break;
   case 'G':case 'F':s.pick=clamp(s.pick+d,0,s.kind==='F'?s.order.length-1:2);s.keyboard=true;break;
   case 'I':aisle(s.lane+d);break;
   case 'B':s.aim=clamp(s.aim+d*.05);s.started=true;break;
   case 'H':{
    const l=layout(fx.clientWidth,fx.clientHeight);
    s.carry??={px:l.x,py:l.y+23*l.z};s.hook=true;
    if(k==='ArrowLeft'||k==='ArrowRight')s.carry.px=clamp(s.carry.px+d*21,0,l.w);
    else s.carry.py=clamp(s.carry.py+d*21,0,l.h);
    break
   }
  }
 }
 function dropByKey(){
  const q=targets.find(v=>s.carry&&hypot(v.x-s.carry.px,v.y-s.carry.py)<max(56,v.r*1.8));
  if(q){targets=[q];resolve()}else notice('方向键移动物资，空格交付',false)
 }
 function tick(dt,w){
  s.t+=dt;
  if(ahead){fire();return}
  if(!current())return;
  if(s.kind==='A'&&s.held)s.power=1-abs(1-((s.t-s.t0)*.86)%2);
  if(s.kind==='C'&&s.held)turn(dt*2.84);
  if(s.kind==='B'&&targets.length&&s.started){
   const dx=abs(s.aim*w-targets[0].x);
   s.lock=clamp(s.lock+dt*(dx<max(35,targets[0].r*1.3)?1.73:-.65));
   if(s.lock>=1)resolve()
  }
  if(s.kind==='G'&&s.play<s.seq.length&&s.t>=0){
   const i=min(s.seq.length,floor(s.t/.48));
   if(i!==s.play){s.play=i;if(i<s.seq.length){s.lit=s.seq[i];s.beat=s.t;cue('beat',s.lit-1)}}
  }
  if(s.kind==='I'&&s.started){
   s.run+=dt*(s.boss?.72:.59);
   if(s.run>=1){
    if(s.gap===s.lane){
     s.step++;cue('tick');
     if(s.step===2){resolve();return}
     s.gap=(s.gap+1+s.v%2)%3
    }else warn('撞上拒马，换到空道再冲');
    s.run=0
   }
  }
 }

 function paint(c,w,h,dt){
  if(!active()||pending||shot)return;
  tick(dt,w);
  if(shot||ahead)return;
  const l=layout(w,h),kind=s.kind;
  const line=(x,y,a,b,ink=gold,r=2)=>path(c,x,y,a,b,ink,r);
  const text=(txt,x,y,ink=white,size=16)=>print(c,txt,x,y,ink,size);
  function disc(x,y,r,col,border=gold,thick=1.5){
   c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill();
   if(border){c.strokeStyle=border;c.lineWidth=thick;c.stroke()}
  }
  function slab(x,y,width,height,color=black,border='#d7ae6f96'){
   const a=width/2,b=height/2;
   c.beginPath();c.moveTo(x-a+7,y-b);c.lineTo(x+a-7,y-b);c.lineTo(x+a,y-b+7);c.lineTo(x+a,y+b-7);
   c.lineTo(x+a-7,y+b);c.lineTo(x-a+7,y+b);c.lineTo(x-a,y+b-7);c.lineTo(x-a,y-b+7);c.closePath();
   c.fillStyle=color;c.fill();if(border){c.strokeStyle=border;c.lineWidth=1.3;c.stroke()}
  }
  function arc(x,y,r,a,b,col,thick=4){
   c.beginPath();c.arc(x,y,r,a,b);c.lineWidth=thick;c.strokeStyle=col;c.stroke()
  }
  function crate(x,y){
   slab(x,y,78,52,'#472517',gold);
   for(let j of [-1,1]){line(x+j*29,y-25,x+j*29,y+25,'#daa659',4);line(x-36,y+j*19,x+36,y+j*19,'#ad7139')}
   text(parcel(),x,y,white,17)
  }
  c.save();c.lineCap='round';c.lineJoin='round';
  if(kind==='B'||kind==='H'||kind==='A'){
   const p=targets[0];
   if(p){
    const R=p.r+6;
    disc(p.x,p.y,R,'#ffc74314','#181420c9',5);arc(p.x,p.y,R,0,TAU,gold,2);
    for(let j=0;j<4;j++){const a=j*PI/2;line(p.x+R*cos(a),p.y+R*sin(a),p.x+(R+8)*cos(a),p.y+(R+8)*sin(a),gold,3)}
    if(kind==='B'){
     const x=s.aim*w;
     line(x,p.y+27,x,l.y+31*l.z,'#8ee7daaa',2);disc(x,p.y,24,'#11182877',mint,2.5);
     arc(x,p.y,32,-PI/2,-PI/2+TAU*s.lock,mint,6);
     line(x-14,p.y,x+14,p.y,mint);line(x,p.y-14,x,p.y+14,mint)
    }
   }
  }
  if(kind==='H'&&s.carry){
   const {px,py}=s.carry;
   line(l.x,l.y+23*l.z,px,py,'#f6bf65',2);
   c.save();c.translate(px,py-28);c.scale(l.z,l.z);crate(0,0);c.restore()
  }
  c.translate(l.x,l.y);c.scale(l.z,l.z);
  c.shadowColor='#000a';c.shadowBlur=5;c.shadowOffsetY=2;
  if(kind==='A'){
   const v=s.power,x=-142+284*v;
   slab(0,42,330,50);line(-142,42,142,42,'#504938',13);
   line(-142+284*(s.mid-s.tol),42,-142+284*(s.mid+s.tol),42,'#358578',14);
   for(let i=-5;i<=5;i++)line(i*28.4,39,i*28.4,45,'#e7daba82',1);
   line(x,28,x,56,gold,4);disc(x,42,5,white,gold);
   const bend=v*39;
   for(let d of [-1,1]){
    c.beginPath();c.moveTo(0,-44);c.quadraticCurveTo(d*63,-46,d*(111-v*19),-20+v*12);
    c.strokeStyle='#6e3218';c.lineWidth=8;c.stroke();c.strokeStyle=gold;c.lineWidth=2;c.stroke();
    line(d*(111-v*19),-20+v*12,0,-30+bend,white,1.6)
   }
   line(0,-30+bend,0,-86+bend,white,3);line(-6,-72+bend,0,-86+bend,gold,3);line(6,-72+bend,0,-86+bend,gold,3)
  }else if(kind==='B'){
   slab(0,39,326,48);
   for(let i=-7;i<=7;i++)line(i*20,36,i*20,i%2?43:48,'#bf9b68');
   line(0,27,0,48,gold);disc((s.aim-.5)*280,39,10,mint,black);
   if(targets.length)disc((targets[0].x/w-.5)*280,24,5,gold);
  }else if(kind==='C'){
   disc(0,0,76,'#0b1521d9','#c59d64',2);
   arc(0,0,70,-PI/2,-PI/2+TAU*s.turn,mint,6);
   c.save();c.rotate(s.side*s.turn*PI*(s.boss?1.45:1.04));
   for(let i=0;i<8;i++){
    c.rotate(PI/4);line(0,0,0,57,'#914e27',10);line(-2,31,-2,57,'#ffc267');
    disc(0,55,6,'#774620',gold)
   }
   arc(0,0,47,0,TAU,'#c68e4a',6);disc(0,-54,8,mint,black);c.restore();
   disc(0,0,30,'#172028',gold,2);text(s.side===1?'↻':'↺',0,-7,white,24);text(round(s.turn*100)+'%',0,13,mint,13);
   for(let d of [-1,1]){line(d*78,-12,d*134,-12,'#bf8a48',4);line(d*78,12,d*134,12,'#976a37',4)}
  }else if(kind==='D'){
   slab(0,5,330,120);
   const x=-140+280*s.num/s.total;
   text('左营  '+s.num+' 人',-81,-28,inks[0]);text('右营  '+(s.total-s.num)+' 人',81,-28,inks[2]);
   for(let i=0;i<s.total;i++){
    const u=-140+(i+.5)*280/s.total,team=i<s.num?inks[0]:inks[2];
    disc(u,2,4.8,team,null);line(u,10,u,22,team,8);line(u-4,23,u+4,23,team,3)
   }
   line(-140,43,x,43,inks[0],5);line(x,43,140,43,inks[2],5);
   line(x,-4,x,42,gold,3);disc(x,42,12,gold,black);text('↔',x,42,black,15)
  }else if(kind==='E'){
   slab(0,0,332,137);
   const a=clamp((s.right-s.slot*s.left)*.026,-.141,.141);
   text(s.left+' 斤 × '+s.slot+' 格',-81,-48,gold,15);text(s.right+' 斤 × 1 格',81,-48,white,15);
   c.save();c.rotate(a);line(-148,0,148,0,'#ad7336',10);line(-148,-4,148,-4,gold,1);
   for(let i=-6;i<=6;i++)line(i*24,-4,i*24,6,white,1.5);
   for(const [x,wt,col] of [[-24*s.slot,s.left,'#167771'],[24,s.right,'#703820']]){
    disc(x,0,7,col,gold);c.save();c.translate(x,0);c.rotate(-a);line(0,0,0,21,gold);
    slab(0,27,35,25,col,gold);text(wt,0,27);c.restore()
   }
   c.restore();disc(0,0,7,black,gold);line(-7,24,0,7,gold);line(7,24,0,7,gold);
   if(!a)text('平衡',103,37,mint,15)
  }else if(kind==='F'){
   slab(0,0,326,151,'#18211acb');
   for(let i=-6;i<=6;i++)line(i*23,-71,i*23,71,'#d8b67c2b',1);
   for(let i=-3;i<=3;i++)line(-152,i*21,152,i*21,'#d8b67c2b',1);
   for(let i=1;i<s.step;i++)line(...node(i-1),...node(i),mint,4);
   for(let i=0;i<s.order.length;i++){
    const [x,y]=node(i),done=i<s.step;
    disc(x,y,22,done?'#15535a':'#5c2a1d',done?mint:gold,2);
    if(i===s.step||s.keyboard&&s.pick===i)disc(x,y,29+2*sin(s.t*5),'#0000',s.keyboard&&s.pick===i?white:gold);
    text(done?'✓':i+1,x,y,done?mint:white,19)
   }
  }else if(kind==='G'){
   slab(0,-45,217,40);
   for(let i=0;i<s.seq.length;i++){
    const x=(i-(s.seq.length-1)/2)*43;
    const hidden=(s.boss||s.j>0)&&s.t>s.seq.length*.48+1.6&&i>=s.step;
    text(i<s.step?'✓':hidden?'·':symbols[s.seq[i]],x,-45,i<s.step?mint:hidden?gold:inks[s.seq[i]],18);
    if(s.play===i)line(x-10,-30,x+10,-30,white)
   }
   for(let i=0;i<3;i++){
    const x=(i-1)*110,y=22,lit=i===s.lit&&s.t-s.beat<.22;
    disc(x,y,lit?44:38,'#562719',lit?white:gold,3);
    disc(x,y,32,inks[i],black,3);
    for(let j=0;j<12;j++)disc(x+35*cos(j*PI/6),y+35*sin(j*PI/6),2,gold,null);
    text(symbols[i],x,y,'#251a11',22);
    if(s.keyboard&&s.pick===i)disc(x,y,45,'#0000',white)
   }
  }else if(kind==='H'){
   slab(0,23,160,80,'#161b1fd9');
   for(let i of [-1,1]){line(i*58,30,i*58,10,gold);line(i*63,16,i*58,10,gold);line(i*53,16,i*58,10,gold)}
   if(!s.carry)crate(0,23)
  }else if(kind==='I'){
   slab(0,-1,319,153,'#11181acc');
   for(let i of [-1,1])line(49*i,-68,49*i,62,'#c4a1698a',2);
   const y=-40+85*s.run;
   for(let i=0;i<3;i++){
    const x=(i-1)*98;
    if(s.gap!==i){
     for(let k=-1;k<=1;k++){line(x-9+k*23,y-11,x+9+k*23,y+11,'#eb8254',5);line(x-9+k*23,y+11,x+9+k*23,y-11,'#f4c28c',5)}
    }else{line(x-32,y,x-22,y,mint,4);line(x+22,y,x+32,y,mint,4)}
    if(s.lane===i){disc(x,45,20,'#125665',mint);text('军',x,45,white,17)}
   }
   for(let j=0;j<2;j++)disc(18*j-9,-64,4,j<s.step?mint:black,white,1)
  }
  c.restore()
 }
 const bind=canvas=>{
  canvas.onpointerdown=e=>press(e);
  canvas.onpointermove=move;
  canvas.onpointerup=e=>release(e);
  canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(ptr?.id===e.pointerId)cancel()};
  window.addEventListener('blur',cancel);
  document.addEventListener('visibilitychange',cancel);
  document.addEventListener('keyup',e=>key(e,true));
  canvas.oncontextmenu=e=>{if(active())e.preventDefault()}
 };
 return {begin,reset,cancel,advance,paint,key,bind,
  get motion(){return active()?s:null},
  get speed(){return s&&['H','B','A'].includes(s.kind)&&active()&&!shot?(s.hook?.18:s.started||s.held?.42:.73):1}
 }
})();
