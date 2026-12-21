// 两个试值与核准值经过同一套计算。位置、统计和低配图共用归一化坐标。
const Routes=(()=>{
 const plays=[
 [16,'落霞回舟','顺水 2 小时，逆水 2.5 小时。水速 3 里/时，试试哪种静水船速能回到原点。',['船速 21 里/时','船速 33 里/时'],[21,33,27],3,7.2],
 [1,'晨雾会师','两队相向而行，交会后继续走。30 分和 60 分时都相距 9 里。试设两城的距离。',['相距 24 里','相距 30 里'],[24,30,27],0,6.4],
 [4,'长关车阵','关道长 300 米。全队过一盏灯用 10 秒，从队首进关到队尾出关用 20 秒。',['车队长 200 米','车队长 400 米'],[200,400,300],9,6.8],
 [51,'两军筑垒','东队独修需 12 天，西队独修需 24 天。把城墙分成 24 段，两队从两头同时开工。',['合修 4 天','合修 6 天'],[4,6,8],16,5.6],
 [46,'雪岭追踪','甲从第 1 里处出发，乙从第 3 里处出发。同向前行，时速分别为 1.2 里、0.8 里。',['前进 3 小时','前进 6 小时'],[3,6,5],6,6.4],
 [18,'水寨交锋','两船相距 84 里，相向行驶 30 分钟后相遇。快船每小时比慢船多走 20 里。',['慢船 60 里/时','慢船 80 里/时'],[60,80,74],11,5.8],
 [14,'岩谷掘道','挖通需 80 工时。先挖 2 小时，再增派 5 人挖 8 小时，目标挖完四分之三。',['先派 1 人','先派 3 人'],[1,3,2],4,6.2],
 [2,'大漠驿骑','慢马日行 150 里，先走 12 天。快马从同处出发，日行 240 里，何时追上？',['快马走 12 天','快马走 18 天'],[12,18,20],0,6.5],
 [52,'风雨栈道','甲独修需 7.5 小时，乙独修需 5 小时。合修 1 小时后，甲撤走，乙接着修。',['共修 2 小时','共修 4 小时'],[120,240,260],13,6.3],
 [17,'潮门测流','静水船速 18 里/时。顺流 2 小时、逆流 4 小时，怎样的水速能让两段航程相等？',['水速 4 里/时','水速 8 里/时'],[4,8,6],17,6.6]
 ];
 const tidy=x=>String(Math.round(x*100)/100);
 const near=x=>Math.abs(x)<.0001;
 function sample(d){
  const n=d.number,v=d.value??d.values[0],p=d.p;
  let a=0,b=0,stats,clock,cue='',stop=0,limit=1,base=0,elapsed=0;
  if(n===16){
   elapsed=p*270;stop=120/270;clock=tidy(elapsed)+' 分';
   const out=(v+3)*Math.min(120,elapsed)/60,back=(v-3)*Math.max(0,elapsed-120)/60;
   a=out-back;b=out;limit=72;
   stats=['顺 '+tidy(out)+' 里','逆 '+tidy(back)+' 里',p===1&&near(a)?'回到起点':(a<0?'越过 ':'距起点 ')+tidy(Math.abs(a))+' 里'];
   cue=p===1?stats[2]:p<stop?'顺水　船速加水速':near(p-stop)?'到渡口，转向':'逆水　船速减水速'
  }else if(n===1){
   // 题目只约束速度和。用对称的两骑保留距离关系。
   elapsed=60*p;clock=tidy(elapsed)+' 分';stop=.5;
   a=(v-9)*p;b=v-a;limit=30;
   stats=['已合走 '+tidy(2*a)+' 里','间距 '+tidy(Math.abs(b-a))+' 里',near(b-a)?'交会':b>a?'尚未相遇':'已交错'];
   cue=near(a-b)?'两队交会，间距为零':near(p-.5)?'首次报距　9 里':p===1?'再次报距　'+tidy(Math.abs(b-a))+' 里':'示意两队等速，观察间距'
  }else if(n===4){
   elapsed=20*p;clock=tidy(elapsed)+' 秒';stop=.5;
   a=v*p*2;b=a-v;limit=1200;base=-400;
   stats=['队首 '+tidy(a)+' 米','队尾 '+tidy(b)+' 米','出口 300 米'];
   cue=near(b)?'队尾刚过入口灯':b<0?'队尾还在关外':near(b-300)?'队尾刚出关':b<300?'还差 '+tidy(300-b)+' 米':'已多走 '+tidy(b-300)+' 米'
  }else if(n===51){
   elapsed=v*p;clock=tidy(elapsed)+' 天';a=2*elapsed;b=elapsed;limit=24;
   stats=['东队 '+tidy(a)+' 段','西队 '+tidy(b)+' 段','还差 '+tidy(24-a-b)+' 段'];
   cue=near(24-a-b)?'城墙合龙':'同一天，两队各修了几段？'
  }else if(n===46||n===2){
   elapsed=v*p;clock=tidy(elapsed)+(n===46?' 小时':' 天');
   a=n===46?1+1.2*elapsed:240*elapsed;b=n===46?3+.8*elapsed:150*(12+elapsed);limit=n===46?8.5:5000;
   stats=[(n===46?'甲 ':'快马 ')+tidy(a)+' 里',(n===46?'乙 ':'慢马 ')+tidy(b)+' 里','相差 '+tidy(Math.abs(a-b))+' 里'];
   if(n===46&&v>5)stop=5/v;
   cue=near(a-b)?'两队位置相同':a>b?'甲已超越乙':n===2?'从快马出发时开始计时':'看位置，别只看走过的路'
  }else if(n===18){
   elapsed=p*30;clock=tidy(elapsed)+' 分';
   a=v*.5*p;b=84-(v+20)*.5*p;limit=84;if(v>74)stop=84/(v+10);
   stats=['慢 '+tidy(a)+' 里','快 '+tidy(84-b)+' 里',near(a-b)?'相遇':(b>a?'间隔 ':'错开 ')+tidy(Math.abs(a-b))+' 里'];
   cue=near(a-b)&&p<1?'还没到半小时，两船已相遇':'总航程 '+tidy(a+84-b)+' 里　目标 84 里'
  }else if(n===14){
   elapsed=10*p;clock=tidy(elapsed)+' 小时';stop=.2;
   a=v*elapsed+5*Math.max(0,elapsed-2);b=60;limit=80;
   stats=[(elapsed>=2?v+5:v)+' 人开挖',tidy(a)+' 工时','已挖 '+tidy(a/80*100)+'%'];
   cue=near(p-.2)?'援兵到，增加 5 人':near(a-60)?'到达目标线':'金线在全长的四分之三处'
  }else if(n===52){
   elapsed=p*v;clock=tidy(elapsed)+' 分';stop=60/v;
   a=Math.min(elapsed,60)/450;b=elapsed/300;
   stats=['甲 '+tidy(a*100)+'%','乙 '+tidy(b*100)+'%','合计 '+tidy((a+b)*100)+'%'];
   cue=near(p-stop)?'甲撤走，已修完三分之一':elapsed<60?'两队合修':near(1-a-b)?'栈道贯通':'只剩乙队，仍从开工计时'
  }else if(n===17){
   elapsed=p*4;clock=tidy(elapsed)+' 小时';stop=.5;
   a=(18+v)*Math.min(elapsed,2);b=(18-v)*elapsed;limit=56;
   stats=['顺 '+tidy(a)+' 里','逆 '+tidy(b)+' 里','差 '+tidy(Math.abs(a-b))+' 里'];
   cue=near(p-stop)?'顺流船停航，逆流船继续':'从中间出发，比较两段航程'
  }
  const marks=n===1?[.5,v/(2*(v-9))]:stop?[stop]:[];
  return {n,a,b,stats,clock,cue,stop,marks,elapsed,limit,base,v}
 }
 function diagram(s,c){
  const {n,a,b,limit,base}=s;
  const gold='#f1c36c',green='#64cfc3',dark='#46575a',x=v=>-128+(v-base)*256/limit;
  let A=x(a),B=x(b);
  const marker=(x,y,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,6,0,Math.PI*2);c.fill()};
  for(const y of [-25,25])path(c,-144,y,144,y,dark,4);
  if(n===51||n===52){path(c,-128,0,A,0,gold,17);path(c,128,0,128-b*256/limit,0,green,17);return}
  if(n===4){path(c,x(0),-40,x(0),40,green,2);path(c,x(300),-40,x(300),40,gold,2);path(c,B,0,A,0,gold,12);return}
  if(n===14){path(c,-128,0,A,0,green,14);path(c,B,-32,B,32,gold,3);return}
  if(n===16){path(c,-128,-25,B,-25,gold,5);path(c,B,25,A,25,green,5);marker(A,s.elapsed<120?-25:25,green);return}
  if(n===17){A=(A+128)*.5;B=-(B+128)*.5;path(c,0,-25,A,-25,gold,6);path(c,0,25,B,25,green,6)}
  marker(A,-25,gold);marker(B,25,green);
  path(c,A,-25,A,0,gold,1);path(c,B,25,B,0,green,1);
  path(c,A,0,B,0,'#fff3ce',2)
 }
 return {plays,sample,diagram}
})();
