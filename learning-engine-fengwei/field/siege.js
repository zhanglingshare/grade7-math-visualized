// 五步军令。沙场试演独立换数，正式战况使用原题与当前答案。这里只读进度。
const Siege=(()=>{
 const rows=[
  [80,'雁阵点兵','三军共 48 人，前锋比中军多 5 人，后卫比中军少 2 人。中军派几人？',[14,15,16],'人',10,.82,'#9c975d'],
  [95,'飞梁渡险','梯形桥面两底 6 米、10 米，高 4 米。两底各加几米，面积能达到 44 平方米？',[2,3,6],'米',17,.88,'#397c88'],
  [70,'依山扎营','长边靠山，不设栅。其余三边共 42 丈，长比宽多 6 丈。试调营宽。',[10,12,14],'丈',13,.74,'#819653'],
  [85,'铁壁出征','9 方木料，每方做 10 块板或 80 根杆。每车一板四杆，几方做板才能配齐？',[3,6,7],'方',4,.52,'#b08a64'],
  [75,'夜闯锁关','原密钥减 4 取一半，再减原数的三分之一，得到 2。开门前，先求原密钥。',[12,24,48],'',7,.41,'#494961'],
  [90,'战船换防','甲购价 1200 钱，每年养护 80 钱。乙购价 800 钱，每年养护 160 钱。满几年甲首次更省？',[4,5,6],'年',3,.63,'#46838d'],
  [100,'六碑寻年','六段依次占全程的 1/4、1/8、1/8，接着 6 年，再过全程的 1/4，最后 4 年。全程多少年？',[32,40,48],'年',19,.59,'#74655b']
 ];
 const table=new Map(rows.map(r=>[r[0],r]));
 const plays=rows.map(([n,title,goal,values,unit,sound])=>[n,title,goal,values.map(x=>x+' '+unit),values,sound,7.6]);
 // 每行第一项为正确行动。其余三项依题库原顺序对应三个干扰项，与屏幕洗牌顺序无关。
 const detail={
  70:[
   ['沿山定向，长边比宽边多 8 丈','宽 16 时只得到 8 丈，长短颠倒','按 8 倍算，宽 16 时长达 128 丈','减掉一条宽，余下还有一长一宽'],
   ['靠山一边空着，只围两宽一长','绕了四边，白用 24 丈栅栏','多算一长少算一宽，多出 8 丈','漏掉一条宽，还缺 16 丈'],
   ['扣掉 8 丈，余 48 丈平分成三份','宽 24 要 80 丈，多用 24 丈','宽 18 要 62 丈，多用 6 丈','48 是三条宽的总量，要除以 3'],
   ['总长 56 丈，长宽差 8 丈，两项都对','40 丈只算了一长一宽','80 丈含靠山边，还没验长宽差','384 平方丈是面积，不能核对栅栏'],
   ['两翼用去 32 丈，再送 24 丈合围','短了 8 丈，营门留缺口','多出 8 丈，这是两条宽的用量','前两边已经用去 32 丈']
  ],
  75:[
   ['先减 2，再把剩余量平分','只除掉了 2，整个差才要平分','先除再减，减掉的量加倍了','把一半写成两倍，转轮转过头了'],
   ['第二道锁要减去原数的三分之一','第二道锁用原数，不用减过 2 的数','方向反了，第二道要减','少了 x，应扣原密钥的三分之一'],
   ['同乘 6，得到 3(x−2)−2x＝24','代回得 10/3，达不到 4','代回得 2/3，达不到 4','代回得 9，超过了 4'],
   ['第一轮得 14，再减 10，恰好是 4','这样第一轮得 13，最后只剩 3','扣了 28/3，结果为 14/3','只做减法，没验两道机关'],
   ['原密钥翻倍，输入 60 开关','30 是原密钥，开门要再翻倍','14 是第一轮读数','4 是校验值，并非开门口令']
  ],
  80:[
   ['中军作参照，前锋加 7，后卫减 4','后卫比中军少 4 人，排反了','前锋应最多，后卫应最少','11 是前锋与后卫之差'],
   ['三军都入册，合计 3x＋3 人','中军整队漏登，少算了 x 人','两项修正合起来是 7−4，不是 11','三队各有一份 x，漏了两份'],
   ['先保留 62/3，下一步验人数','中军 20 人，三军只有 63 人','中军 21 人，三军变成 66 人','移项要减 3，不能加 3'],
   ['62 不能三等分，军报退回复核','取 21 人要 66 人，超过军报 1 人','取 20 人只有 63 人，少 2 人','前锋是 83/3，问题在于人数有分数'],
   ['复核 66 人，28、21、17，三军出发','人数虽够，前后差变为 6 和 3','人数虽够，前后差变为 8 和 5','人数虽够，前后差变为 6 和 6']
  ],
  85:[
   ['先划出 x 方，剩下 12−x 方做杆','4 是每辆车的杆数，不是用料倍数','只用 x 方做板，多扣了 3x 方','两堆相加不一定是 12 方'],
   ['每块板配四杆，用杆数对齐','只给一块板配了一根杆','方向反了，应把板数乘 4','做板的是 x 方，做杆的是剩料'],
   ['480x＝4800，十方做板，两方做杆','只做出 40 块板，余杆 3840 根','160 块板，余杆 960 根','120 块板，余杆 1920 根'],
   ['200 块盾板，800 根支杆，全能配齐','少记 400 根杆，只够装 100 辆','板与杆的产量倒置，只够 50 辆','200 根杆只够 50 辆，少记 600 根'],
   ['每辆用四杆，800 ÷ 4＝200 辆','把 800 根杆当成 800 辆车','把不同配件相加，不能得到车数','每车只用一板，板数不用再除以 4']
  ],
  90:[
   ['购价只付一次，养护每年增加','把购价重复付了 x 年','每年重买一次，购价被重复计算','漏掉了第一笔 1500 钱购价'],
   ['比较同一年，两船累计费用相等','养护费装反了，甲每年只需 120 钱','养护是支出，应加在购价上','只比较养护，漏掉两笔购价'],
   ['多付 600，每年省 100，六年打平','五年时甲还多花 100 钱','七年甲已省 100 钱，错过打平点','十年甲已省 400 钱'],
   ['甲乙各付 2220 钱，核账相符','600 只是两船购价差','1320 只是乙船六年的养护费','乙船 900＋220×6＝2220 钱'],
   ['第七年甲少付 100 钱，首次更省','第六年只是打平，还没省钱','第五年是乙船省 100 钱','第八年已省 200，前一年就更省了']
  ],
  95:[
   ['两条底分别加 x，合计增加 2x','只延长了一条底，漏了另一条','两底是加长，不是把总长乘 x','只有两条底，多算两份 x'],
   ['两底之和乘高，再除以 2','漏除以 2，算成了双倍面积','只加长一条底，新面积不足','24 是新增面积，式子算的是总面积'],
   ['底和增 8 米，分给两底各 4 米','各加 8 米，面积变成 108 平方米','各加 2 米，面积只有 72 平方米','各加 14 米，面积达到 144 平方米'],
   ['两底各加 4 米，面积 84 平方米','面积够，但两底分别增加 2 米、6 米','面积够，但两底分别增加 6 米、2 米','两底只增加 4 米、2 米，面积为 78'],
   ['仅补 24 平方米，铺上 72 块板','把原有桥面也重铺了，多算 180 块','24 是新增面积，每平方米需 3 块','180 块对应旧桥面，不必重铺']
  ],
  100:[
   ['六座碑上的分数，都以一生为整体','儿子出生前的时间只是一部分','儿子的寿命仅占父亲一生的一半','婚前的三段没有覆盖全程'],
   ['六段首尾相接，合计等于一生','最后四年没有入册','半生应当加在其余五段一侧','5 年和 4 年是固定年数'],
   ['余下的 9/84 对应 9 年，一共 84 年','75 是分数项通分后的分子','42 年对应儿子的一生','代入 80 后，六段比 80 多 3/7 年'],
   ['14＋7＋12＋5＋42＋4＝84','第二、三段的 7 年与 12 年调反','第四、六段的 5 年与 4 年调反','少记了两年，总长只有 82 年'],
   ['生子时 38 岁，儿子离世时 80 岁','把结婚当作生子，少算 5 年','84 岁是父亲离世时的年龄','42 年是儿子的寿命，不是父亲当时的年龄']
  ]
 };
 const names={70:'测宽 立桩 合围 验栅 入营',75:'拆封 分轮 还原 验锁 开关',80:'列队 点名 均分 复核 出征',85:'分料 制件 配套 核料 发车',90:'购船 养护 比价 对账 换防',95:'测底 展桥 加长 验收 铺板',100:'定年 拼碑 还原 校序 刻年'};
 const unit=(n,k)=>names[n].split(' ')[k];
 function sample(d){
  const n=d.number,defs=table.get(n),live=d.order,orig=d.after||!!live,wait=!live&&d.choice<0;
  const pick=d.value??defs[3][0],p=live?live.progress:d.p,t=Math.min(1,p/.91);
  const k=live?live.step:Math.min(4,Math.max(0,Math.ceil(t*5-1e-8)-1));
  const u=live?t:Math.max(0,Math.min(1,t*5-k));
  const fault=live?.wrong||0,attempt=!!fault&&!live.compare;
  const bad=attempt?fault:0,step=k+u;
  let a=0,b=0,ok=false,v={},summary='',line='',labels=[],head='';
  switch(n){
   case 70:{
    const add=orig?8:6,stock=orig?56:42;
    const w=orig?(k===2&&bad?[16,24,18,48][bad]:16):pick;
    const len=orig&&k===0&&bad?[24,8,128,40][bad]:w+add;
    const delivery=k===4&&bad?[len,16,32,56][bad]:len;
    a=w*2+delivery;b=stock;ok=a===b;v={w,len,stock,delivery,add};
    head='宽 '+w+' 丈　·　长 '+len+' 丈';
    line=['先认清哪一条边贴着山','两边各需 '+w+' 丈栅栏','最后一边长 '+len+' 丈','合计要用 '+a+' 丈栅栏'][k];
    summary=ok?'三边正好用完 '+stock+' 丈，营门合拢':a>b?'还缺 '+(a-b)+' 丈栅栏':'剩下 '+(b-a)+' 丈，长度不符';
    labels=['两宽 '+2*w,'一长 '+len];break
   }
   case 75:{
    const x=orig?(k===2?[30,26,10,60][bad]:30):pick,minus=orig?2:4,target=orig?4:2;
    const left=(x-minus)/2,right=x/3,code=k===4?[2*x,30,14,4][bad]:x*2;
    a=left;b=right+target;ok=Math.abs(a-b)<.001;v={x,left,right,target,code,minus};
    head='密钥 '+x+'　·　校验目标 '+target;
    line=['先减 '+minus+'，余下 '+(x-minus),'平分后得到 '+left,'原密钥的三分之一为 '+right,'校验值 '+(left-right)+'，目标 '+target][k];
    summary=ok?'核验通过，输入两倍密钥 '+code+' 开门':'校验值为 '+(left-right)+'，机关未开';
    labels=['首轮 '+left,'次轮 '+Number(right.toFixed(2))];break
   }
   case 80:{
    const plus=orig?7:5,less=orig?4:2,total=orig?(k===4?66:65):48;
    let mid=orig?(k===4?21:20):pick;
    if(orig&&bad&&(k===2||k===3))mid=k===2?[20,20,21,20][bad]:[20,21,20,20][bad];
    let groups=[mid+plus,mid,mid-less];
    if(k===0&&bad)groups=[groups,[mid+7,mid,mid+4],[mid-7,mid,mid+4],[mid+11,mid,mid-4]][bad];
    if(k===1&&bad)groups=[groups,[mid+7,0,mid-4],[mid+7,mid,mid+4],[7,mid,0]][bad];
    if(orig&&bad&&k===4)groups=[[28,21,17],[27,21,18],[29,21,16],[28,22,16]][bad];
    a=groups.reduce((x,y)=>x+y,0);b=total;ok=a===total;v={groups,total,mid,plus,less};
    head='中军 '+mid+' 人　·　军报 '+total+' 人';
    line=['先让中军入列','前锋多 '+plus+' 人，后卫少 '+less+' 人','三队总计 '+a+' 人','逐个核对前后两次人数差'][k];
    summary=ok?groups.join(' ＋ ')+'＝'+total+'，三军开拔':a>b?'需要 '+a+' 人，超出 '+(a-b)+' 人':'只排了 '+a+' 人，还有 '+(b-a)+' 人';
    labels=['已排 '+a,'军报 '+b];break
   }
   case 85:{
    const total=orig?12:9,plank=orig?20:10,rod=orig?400:80;
    const x=orig?(k===2?[10,2,8,6][bad]:10):pick;
    const board=k===3&&bad===2?800:plank*x,sticks=k===3&&bad?[800,400,200,200][bad]:rod*(total-x);
    a=4*board;b=sticks;ok=a===b;v={x,total,board,sticks,cars:Math.min(board,Math.floor(sticks/4))};
    head='做板 '+x+' 方　·　做杆 '+(total-x)+' 方';
    line=['先分木料，共 '+total+' 方','做成 '+board+' 块板、'+sticks+' 根杆','每块板需 4 根杆，共需 '+a+' 根','实际最多装 '+v.cars+' 辆'][k];
    summary=ok?v.cars+' 辆盾车整装出营':a>b?'缺 '+(a-b)+' 根杆，只能装 '+v.cars+' 辆':'还余 '+(b-a)+' 根杆，没有配齐';
    labels=[board+' 块板',sticks+' 根杆'];break
   }
   case 90:{
    const priceA=orig?1500:1200,priceB=orig?900:800,rA=orig?120:80,rB=orig?220:160,tie=orig?6:5;
    const goal=orig?(k===4?[7,6,5,8][bad]:k===2?[6,5,7,10][bad]:6):pick;
    const year=orig?(k<2?k:k===2?Math.round(1+(goal-1)*u):k===3?6:Math.round(6+(goal-6)*u)):Math.min(goal,Math.floor(goal*Math.min(1,step/4)+.00001));
    a=priceA+rA*year;b=priceB+rB*year;ok=goal===tie+1;v={year,tie,goal,rA,rB};
    head='用满 '+year+' 年　·　比较累计花费';
    line=['先付购价，以后只付养护费','甲每年少花 '+(rB-rA)+' 钱','累计费用逐年靠近','核对打平年份与首次省钱年份'][k];
    summary=ok?'首次省下 '+(b-a)+' 钱，甲船出港':a===b?'只打平，还没有省钱':a>b?'甲还多花 '+(a-b)+' 钱':'甲已省 '+(b-a)+' 钱，但还能更早';
    labels=['甲 '+a,'乙 '+b];break
   }
   case 95:{
    const top=orig?8:6,base=orig?12:10,h=orig?6:4,target=orig?84:44;
    const ext=orig?(k===2?[4,8,2,14][bad]:4):pick;
    const [A,B]=k===3&&bad?[[12,16],[10,18],[14,14],[12,14]][bad]:[top+ext,base+ext];
    a=(A+B)*h/2;b=target;ok=a===b;const old=(base+top)*h/2;
    v={A,B,h,top,base,ext,old,boards:(a-old)*(orig?3:2)};
    head='两底各加 '+ext+' 米　·　高 '+h+' 米';
    line=['原桥面积 '+old+' 平方米','两底合计多出 '+ext*2+' 米','新底和 '+(A+B)+' 米','新面积 '+a+' 平方米'][k];
    summary=ok?'扩建 '+(a-old)+' 平方米，达到目标':'比目标'+(a>b?'多 ':'少 ')+Math.abs(a-b)+' 平方米';
    labels=['上底 '+A,'下底 '+B];break
   }
   case 100:{
    const life=orig?(k===2?[84,75,42,80][bad]:84):pick;
    const spans=orig?[life/6,life/12,life/7,5,life/2,4]:[life/4,life/8,life/8,6,life/4,4];
    if(k===3&&bad===1)[spans[1],spans[2]]=[spans[2],spans[1]];
    if(k===3&&bad===2)[spans[3],spans[5]]=[spans[5],spans[3]];
    if(k===3&&bad===3)spans[4]=40;
    a=spans.reduce((x,y)=>x+y,0);b=life;ok=Math.abs(a-b)<.001;v={life,spans};
    head='假设全程 '+life+' 年';
    line=['所有分数都以全程为整体','前三段共 '+(spans[0]+spans[1]+spans[2])+' 年','两段固定年数是 6 年和 4 年','六段共计 '+a+' 年'][k];
    summary=ok?'首尾吻合，六碑合计 '+life+' 年':'六段比假设'+(a>b?'多 ':'少 ')+Math.abs(a-b)+' 年';
    labels=['六段 '+Number(a.toFixed(2)),'全程 '+b];break
   }
  }
  if(orig){ok=!attempt;line=detail[n][k][bad];summary=line;head=defs[1]+'　·　'+unit(n,k)}
  const max=Math.max(a,b,1),title=wait?'换数演练　·　选一项试演':head,msg=wait?'观察五步战况，再接正式军令':k===4?summary:line;
  return {n,k,u,step,a,b,bad,ok,orig,v,p,t,wait,finish:live?p>.74:p>.91,title,msg,labels,bars:[a/max,b/max],clock:(k+1)+'/5 '+unit(n,k),stops:[.364,.728],lines:[title,msg,...labels]}
 }
 const has=n=>table.has(n);

 function prepare(){
  const panel=$('sim');
  panel.classList.remove('orderView','equations');
  $('proofSwitch').hidden=true;
  if(!has(idx+1))return;
  const f=Watch.scene();
  Drill.attach(f,Drill.find(idx));
  f.drill.order={step:turn,progress:0,wrong:0,compare:false,choosing:true,hold:0};
  f.near=false;f.full=false
 }
 function resolve(choice){
  if(!has(idx+1))return;
  const d=Watch.state.drill,order=d.order;
  order.choosing=false;
  order.wrong=choice.ok?0:task.choices.filter(c=>!c.ok).findIndex(c=>c.text===choice.text)+1;
  order.duration=[3.35,3.85,4.25,4.55,4.2][turn];
  if(world){
   $('sim').classList.add('orderView');
   const sw=$('proofSwitch');sw.hidden=false;sw.textContent='看推导';
   sw.onclick=()=>{
    const on=$('sim').classList.toggle('equations');
    sw.textContent=on?'看战场':'看推导';drawGraph()
   };
   if(order.wrong){
    const b=document.createElement('button');b.id='counter';b.className='back';b.textContent='看正解';
    b.onclick=()=>{
     if(paused)return;
     order.compare=!order.compare;order.hold=0;order.progress=t=0;running=true;
     b.textContent=order.compare?'看错招':'看正解';
     $('sim').classList.remove('equations');sw.textContent='看推导';
     FieldAudio.fx('tick',d.number);drawGraph()
    };
    $('again').after(b)
   }
  }
 }
 function advance(dt){
  const d=Watch.state?.drill,o=d?.order;
  if(!o||o.choosing||!world)return false;
  if(t===0)o.hold=0;
  if(o.hold>0){o.hold-=dt;return true}
  const prev=t;
  t=Math.min(1,t+dt/o.duration);
  if(prev<.54&&t>=.54){
   t=.54;o.hold=turn===3?1.1:.76;
   FieldAudio.fx('drill',d.number)
  }
  if(prev<.82&&t>=.82)FieldAudio.fx(o.wrong&&!o.compare?'slip':'seal',d.number);
  return true
 }
 function sync(){
  const d=Watch.state?.drill;
  if(!d?.order||mode!=='replay')return;
  d.order.progress=t;
  if(!world){$('sim').classList.remove('orderView');$('proofSwitch').hidden=true}
 }
 function paint(c,w,h){
  const d=Watch.state?.drill;
  if(!world||mode!=='replay'||!d?.order||$('sim').classList.contains('equations'))return;
  const s=sample(d),o=d.order,col=s.bad?'#ffaf85':'#a6f0cc';
  const y=document.querySelector('header').offsetTop+document.querySelector('header').offsetHeight+5;
  const W=Math.min(w-14,520),x=(w-W)/2,small=h<330,H=small?39:52;
  c.save();c.textAlign='center';c.textBaseline='middle';
  c.fillStyle='#0a151cde';c.fillRect(x,y,W,H);
  c.fillStyle='#f5d298';c.font='600 12px system-ui';
  const state=o.compare?'正解对照':o.wrong?'错招推演':'军令生效';
  c.fillText(state+'　·　'+s.title,w/2,y+H*.25,W-10);
  c.fillStyle=col;c.font='600 '+(small?14:16)+'px system-ui';
  c.fillText(s.msg,w/2,y+H*.69,W-10);
  for(let i=0;i<5;i++){
   c.fillStyle=i<s.k?'#89ccb0':i===s.k?col:'#46545b';
   c.fillRect(x+W*i/5,y+H-2,W/5-2,2)
  }
  const bottom=$('sim').offsetTop;
  if(bottom-y-H>94){
   const seen=[];
   for(const p of d.tags||[]){
    c.font='600 13px system-ui';const tw=c.measureText(p.text).width+14;
    const X=Math.min(w-5-tw/2,Math.max(tw/2+5,p.x));
    let Y=Math.min(bottom-17,Math.max(p.y,y+H+17));
    if(seen.some(v=>Math.abs(Y-v.y)<25&&Math.abs(X-v.x)<(v.w+tw)/2+3))continue;
    seen.push({x:X,y:Y,w:tw});c.fillStyle='#0e151ceb';c.fillRect(X-tw/2,Y-11,tw,22);
    c.fillStyle=p.tone||col;c.fillText(p.text,X,Y)
   }
  }
  c.restore()
 }
 return {plays,sample,has,prepare,resolve,advance,sync,paint,style:n=>table.get(n).slice(6)}
})();
