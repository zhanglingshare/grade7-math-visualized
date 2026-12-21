// 军需场景的试值仅保存在当前场景。正式复盘取原题值，错误选项按题库顺序匹配。
const Market=(()=>{
 const rows=[
  [34,'盾阵换装','重盾每面 8 钱，轻盾每面 5 钱。共买 16 面，恰好花 98 钱。重盾要几面？','面',[4,6,10],10,[10,10,10],4,5.8,.69,'#a28355',[0,16,1,'重盾']],
  [60,'风帆市集','甲铺满 80 钱减 30 钱一次，乙铺打七折。试一试，什么原价能让甲铺严格更省？','钱',[79,90,100],125,[125,99,126],12,6.8,.52,'#cb9f66',[60,120,1,'原价']],
  [23,'铁甲易市','两副甲各卖 120 两。一副赚成本的 20%，另一副亏成本的 20%。合计盈亏多少？','',[-10,0,10],-8,[0,8,-15],4,6.6,.43,'#8e6950'],
  [30,'军屯榨油','每公顷产籽从 1000 增至 1200 千克，含油率从 30% 提高 10 个百分点。少种 2 公顷却多产油 1200 千克。今年种几公顷？','公顷',[8,10,12],17,[20,14,30],14,7.4,.75,'#93a44d',[3,16,1,'今年']],
  [57,'水陆分金','共投入 12000 钱。水路收益率 5%，陆路 3%。收益要相同，水路分多少？','钱',[4500,6000,7500],9000,[11000,10000,396],11,6.2,.75,'#5c9698',[0,12000,500,'水路']],
  [33,'弓刀列阵','弓兵占六成，余下都是刀兵。弓兵多 24 人，守军共多少人？','人',[100,120,140],240,[240,240,240],5,5.6,.84,'#9e995e',[60,180,5,'全军']],
  [24,'兵器竞价','刀铺按成本加价 25% 后标价，再打八折，卖了 120 两。掌柜赚了还是亏了？','',[-30,0,30],-6,[0,6,-36],7,5.7,.45,'#957361'],
  [55,'匠营验工','每人定额 x 件。甲队 3 人共做 3x＋12 件，乙队 4 人共做 5x−8 件。实际人均一样，定额是多少？','件',[20,24,28],45,[20,50,40],13,6.2,.73,'#bd935c',[8,40,4,'定额']],
  [59,'连渡军报','甲令 120 钱包 6 次，乙令 200 钱包 12 次。超额每次另付 20 钱。渡河 15 次，哪种省钱？','',[40,0,-40],150,[250,-100,0],17,7.4,.69,'#548d98'],
  [25,'补弦急令','原来卖 80 条弓弦。单价降 20% 后，要保持收入不变，需多卖多少条？','条',[16,20,25],25,[20,125,80],6,5.6,.5,'#7f8c55',[0,40,1,'多卖']],
  [56,'船坞交割','小舟成本比大舟少 15 两。小舟赚成本的 40%，大舟赚 20%，利润相同。小舟成本几两？','两',[10,15,30],20,[30,10,50],3,6.1,.62,'#457e92',[5,40,1,'小舟']],
  [62,'雪夜煮水','营地水温匀速升高。开始 12 ℃，3 分钟后 24 ℃，6 分钟后 36 ℃。几分钟后到 40 ℃？','分钟',[6,7,10],8,[34/3,3,12],8,5.8,.41,'#b5c9d0',[0,12,1,'加热']]
 ];
 const map=new Map(rows.map(r=>[r[0],r]));
 const fmt=x=>String(Math.round(x*1000)/1000);
 const delta=x=>x===0?'持平':(x>0?'赚 ':'亏 ')+fmt(Math.abs(x))+' 两';
 const saving=x=>x===0?'同价':(x>0?'乙省 ':'甲省 ')+fmt(Math.abs(x))+' 钱';
 function pricePair(price,orig){
  const min=orig?100:80,off=orig?50:30,rate=orig?.6:.7;
  const cut=price>=min?off:0;
  return {cut,rate,a:price-cut,b:Math.round(price*rate*10)/10}
 }
 function remember(d,previous){
  if(d.number!==60||d.after||d.p<.9||d.choice<0)return;
  const ledger=d.prices??=new Map(),start=previous??d.value;
  for(let x=Math.min(start,d.value);x<=Math.max(start,d.value);x++){
   const {a,b}=pricePair(x,false);ledger.set(x,a<b?1:a>b?-1:0)
  }
 }
 function showPrices(d,c,x,y,width){
  const position=v=>x+12+(v-60)*(width-24)/60;
  c.save();c.textAlign='center';c.textBaseline='middle';
  c.fillStyle='#0b161deb';c.fillRect(x,y,width,39);
  c.fillStyle='#455355';c.fillRect(x+10,y+7,width-20,5);
  const colors=['#89ccff','#ffcf78','#77e0aa'];
  for(const [price,outcome] of d.prices){
   const gap=(width-24)/60;
   c.fillStyle=colors[outcome+1];c.fillRect(position(price)-gap/2,y+6,gap+.4,7)
  }
  c.fillStyle='#fff7e4';c.fillRect(position(d.value)-1,y+2,2,15);
  c.font='12px system-ui';
  ['60','乙省','同价','甲省','120'].forEach((label,i)=>{
   c.fillStyle=colors[i-1]||'#ebdec2';
   c.fillText(label,x+18+i*(width-36)/4,y+26)
  });
  c.restore()
 }
 const choices=(n,x,u)=>n===59?saving(x):n===23||n===24?delta(x):x+' '+u;
 const plays=rows.map(([n,title,goal,unit,v,,,sound,duration])=>[n,title,goal,v.map(x=>choices(n,x,unit)),v,sound,duration]);
 const range=n=>map.get(n)?.[11];
 function sample(d){
  const n=d.number,row=map.get(n),orig=d.after,i=d.fault?.index,wait=d.choice<0;
  const pick=orig?(d.fault?row[6][i]:row[5]):d.value??row[4][0];
  const p=d.p,t=Math.min(1,p/.9),finish=p>=.9;
  const up=(a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a))),count=(x,a=0,b=1)=>Math.floor(x*up(a,b)+1e-7);
  const stops=[],pause=(...marks)=>marks.forEach(x=>{if(x>.03&&x<.97)stops.push(.9*x)});
  let a=0,b=0,ok=false,head='',line='',end='',clock='',labels=[],v={},hint='';
  switch(n){
   case 34:{
    const total=orig?18:16,heavy=orig?7:8,light=orig?4:5,target=orig?102:98;
    // 复盘保留原题的 x＝10，逐项执行被选中的算式。
    const h=i===2?total-pick:pick,l=i===0?pick:i===1?total:i===2?pick:total-pick,amount=h*heavy+l*light;
    const sent=count(h,0,.44),rest=count(l,.44,1);
    a=sent*heavy;b=rest*light;v={h,l,sent,rest,total:h+l,target};ok=amount===target;
    pause(.44);hint='重盾多一面，轻盾就少一面';
    head='重盾 '+h+' 面　·　轻盾 '+l+' 面';
    line=(d.fault?'代入 10　':'')+sent+' × '+heavy+' ＋ '+rest+' × '+light+'＝'+(a+b)+' 钱';
    end=ok?'两种盾共 '+total+' 面，正好花 '+target+' 钱':amount>target?'超支 '+(amount-target)+' 钱，试着少买重盾':'还余 '+(target-amount)+' 钱，可以换重盾';
    if(d.fault)end=['共 20 面，超出军令 2 面','共 28 面，重复算了 10 面轻盾','只算出 96 钱，重盾和轻盾对调了'][i];
    labels=['重 '+a+' 钱','轻 '+b+' 钱'];clock=sent+rest+' 面';break
   }
   case 60:{
    const min=orig?100:80,tie=orig?125:100;
    const price=orig?(t<.32?min-1:t<.55?min:t<.78?tie-1:pick):pick;
    const {cut,rate,a:priceA,b:priceB}=pricePair(price,orig);
    a=priceA;b=priceB;
    ok=orig||a<b;v={price,min,tie,cut,rate};if(orig)pause(.32,.55,.78);else pause(.42);
    hint='差一钱，能不能用满减？';head='原价 '+price+' 钱　·　'+(cut?'已满减':'未满减');
    line=t<.42&&!orig?'甲先核对门槛，乙按原价打折':'甲收 '+a+' 钱，乙收 '+fmt(b)+' 钱';
    end=orig?['125 钱时同价，不能算甲更省','99 钱不满 100，甲不能减 50','126 钱时乙少收 0.4 钱'][i]||'甲更省的整数原价为 100 至 124 钱':a===b?'两家同价，严格更省不包括这一点':saving(a-b)+(price<min?'，甲铺没过门槛':a<b?'，试试上下边界':'，折扣减得更多');
    labels=['甲 '+a+' 钱','乙 '+fmt(b)+' 钱'];clock=price+' 钱';break
   }
   case 23:{
    const price=orig?60:120,rate=orig?25:20,costA=price*100/(100+rate),costB=price*100/(100-rate),net=2*price-costA-costB;
    a=costA;b=costB;ok=pick===net;v={price,costA,costB,net};
    pause(.38,.69);hint='同样的售价，两副甲的成本一样吗？';
    head='两副甲共收 '+price*2+' 两';
    line=t<.38?'第一副成本 × '+(100+rate)+'%＝'+price+' 两':t<.69?'第二副成本 × '+(100-rate)+'%＝'+price+' 两':'成本 '+a+' ＋ '+b+'＝'+(a+b)+' 两';
    end='一赚 '+(price-a)+'，一亏 '+(b-price)+'，合计'+delta(net);
    labels=['成本 '+a+' 两','成本 '+b+' 两'];clock=t<.38?'查甲':t<.69?'查乙':'合账';break
   }
   case 30:{
    const prev=orig?2400:1000,prod=orig?2700:1200,old=orig?40:30,now=old+10,last=pick+(orig?3:2),target=orig?3750:1200;
    const A=prev*old/100,B=prod*now/100;
    a=A*last;b=B*pick;ok=b-a===target;v={last,now,old,prod,prev,target,A,B};
    pause(.35,.65);hint='含油率提高 10 个百分点，先算每公顷产油量';
    head='去年 '+last+' 公顷　·　今年 '+pick+' 公顷';
    line=t<.35?'含油率从 '+old+'% 升到 '+now+'%':t<.65?prod+' × '+now+'%＝'+B+' 千克／公顷':B+' × '+pick+' − '+A+' × '+last+'＝'+(b-a);
    end=ok?'多产 '+target+' 千克，面积和产量都吻合':(b<a?'减产 ':'增产 ')+Math.abs(b-a)+' 千克，'+(b-a>target?'超出 ':'还差 ')+Math.abs(b-a-target)+' 千克';
    labels=['去年 '+a,'今年 '+b];clock=pick+' 公顷';break
   }
   case 57:{
    const total=orig?20000:12000,water=pick,land=total-pick,r=orig?44:50,l=orig?36:30;
    a=water*r/1000;b=land*l/1000;ok=a===b;v={water,land,total,r,l};
    pause(.48);hint='调拨同一笔军费，水路增加，陆路就减少';
    head='水路 '+water+' 钱　·　陆路 '+land+' 钱';
    line=t<.48?'先分本金，两路共 '+total+' 钱':'水路 '+r/10+'%，陆路 '+l/10+'%，比较各自收益';
    end=ok?'两路各得 '+a+' 钱，水路本金较少':(a>b?'水路':'陆路')+'多得 '+fmt(Math.abs(a-b))+' 钱，重新分配本金';
    if(orig&&i===2)end='396 钱是收益，水路本金应为 9000 钱';
    labels=['水得 '+fmt(a),'陆得 '+fmt(b)];clock='分金';break
   }
   case 33:{
    const ratio=orig?55:60,arch=pick*ratio/100,sword=pick-arch;
    a=arch;b=sword;v={ratio,arch,sword};ok=arch-sword===24;
    pause(.51);hint='让两队一一配对，看哪边还有人';
    head='弓兵 '+ratio+'%　·　刀兵 '+(100-ratio)+'%';
    line=t<.51?'全军 '+pick+' 人，分列两翼':arch+' − '+sword+'＝'+(arch-sword)+' 人';
    end=ok?'弓兵恰好多 24 人，列阵完成':'弓兵多 '+(arch-sword)+' 人，军报要求多 24 人';
    if(d.fault){
     const trial=['132 − 240＝−108','132 ＋ 108＝240','108 − 132＝−24'][i];
     if(t>=.51)line='试算　'+trial;
     end=['减去全军得 −108，刀兵只有 108 人','相加得 240 人，题目问人数差','108 − 132＝−24，次序反了'][i]
    }
    labels=['弓 '+a+' 人','刀 '+b+' 人'];clock=pick+' 人';break
   }
   case 24:{
    const cost=orig?150:120,tag=orig?180:150,paid=orig?144:120;
    a=cost;b=paid;ok=pick===paid-cost;v={cost,tag,paid};
    pause(.4,.7);hint='先加价，再打折，两次按哪个数算？';
    head='成交 '+paid+' 两　·　按标价打八折';
    line=t<.4?'成交价 ÷ 0.8，先还原标价':t<.7?'标价 '+tag+' ÷ '+(orig?'1.2':'1.25')+'＝成本 '+cost:'成交 '+paid+' 两，成本 '+cost+' 两';
    end=paid===cost?'成交等于成本，这一次正好持平':'每件少收 '+(cost-paid)+' 两，亏损 '+(cost-paid)+' 两';
    labels=['成本 '+cost+' 两','实收 '+paid+' 两'];clock=t<.4?'成交':t<.7?'还原':'核账';break
   }
   case 55:{
    const m=orig?4:3,k=m+1,extra=orig?20:12,loss=orig?20:8,first=m*pick+extra,second=(k+1)*pick-loss;
    a=first/m;b=second/k;ok=a===b;v={m,k,first,second};
    pause(.48);hint='人数不同，要比较每人做了多少件';
    head='甲 '+m+' 人做 '+first+' 件　·　乙 '+k+' 人做 '+second+' 件';
    line=t<.48?'原定额每人 '+pick+' 件，先统计各队总量':first+'÷'+m+'＝'+a+'，'+second+'÷'+k+'＝'+b;
    end=ok?'人均实做 '+a+' 件，原定额是 '+pick+' 件':'实际人均相差 '+fmt(Math.abs(a-b))+' 件，定额不符';
    labels=['甲人均 '+a,'乙人均 '+b];clock=pick+' 件';break
   }
   case 59:{
    const m=orig?10:6,k=orig?20:12,baseA=orig?200:120,baseB=orig?300:200,fee=orig?25:20,total=orig?24:15,times=count(total);
    a=baseA+Math.max(0,times-m)*fee;b=baseB+Math.max(0,times-k)*fee;
    const net=baseA-baseB+(k-m)*fee;v={m,k,times,total,fee};ok=pick===net;
    pause(m/total,k/total);hint='观察哪块渡令先用完包内次数';
    head='渡河 '+times+' 次　·　超额每次 '+fee+' 钱';
    line=times<m?'两令都在包次内':times<k?'甲令已用完，乙令仍有 '+(k-times)+' 次':'两令都已用完，往后差额不变';
    end='甲 '+a+'，乙 '+b+'，'+saving(a-b);
    labels=['甲 '+a+' 钱','乙 '+b+' 钱'];clock=times+' 次';break
   }
   case 25:{
    const before=orig?100:80,after=before+pick;
    a=before*5;b=after*4;ok=a===b;v={before,after};
    pause(.38);hint='假定原价 5 钱，降价后每条 4 钱';
    head='原售 '+before+' 条　·　新售 '+after+' 条';
    line=t<.38?'按每条 5 钱算，原收入 '+a+' 钱':'新收入 4 × '+after+'＝'+b+' 钱';
    end=ok?'收入不变，新销量比原来多 '+pick+' 条':'新收入比原来'+(b>a?'多':'少')+' '+Math.abs(a-b)+' 钱';
    labels=['原收 '+a,'新收 '+b];clock='＋'+pick+' 条';break
   }
   case 56:{
    const big=pick+(orig?10:15),rate=orig?30:40;
    a=pick*rate/100;b=big*20/100;ok=a===b;v={big,rate};
    pause(.48);hint='两舟成本不同，各自先乘自己的利润率';
    head='小舟 '+pick+' 两　·　大舟 '+big+' 两';
    line=t<.48?'小舟利润 '+pick+' × '+rate+'%＝'+fmt(a)+' 两':'大舟利润 '+big+' × 20%＝'+fmt(b)+' 两';
    end=ok?'两舟各赚 '+a+' 两，小舟成本 '+pick+' 两':(a>b?'小舟':'大舟')+'多赚 '+fmt(Math.abs(a-b))+' 两，利润不同';
    labels=['小舟赚 '+fmt(a),'大舟赚 '+fmt(b)];clock=pick+' 两';break
   }
   case 62:{
    const start=orig?10:12,rate=orig?3:4,goal=orig?34:40,seconds=Math.round(pick*60);
    const now=count(seconds),temp=start+rate*now/60,final=start+rate*pick;
    a=temp;b=goal;ok=final===goal;v={temp,goal,now,start,rate};
    if(seconds)pause((orig?300:180)/seconds,(goal-start)*60/rate/seconds);
    hint='先减掉开始时已有的温度';head='起始 '+start+' ℃　·　每分钟升温 '+rate+' ℃';
    line='已升温 '+fmt(Math.round((temp-start)*10)/10)+' ℃，目标 '+goal+' ℃';
    end=ok?'只需升高 '+(goal-start)+' ℃，正好用 '+pick+' 分钟':final>goal?'已经超过目标 '+fmt(final-goal)+' ℃':'还差 '+fmt(goal-final)+' ℃';
    labels=['当前 '+fmt(Math.round(temp*10)/10)+' ℃','目标 '+goal+' ℃'];clock=Math.floor(now/60)+'∶'+String(now%60).padStart(2,'0');break
   }
  }
  if(d.fault)ok=false;
  const top=Math.max(1,a,b);
  const prediction=!orig&&!row[11]&&finish?'你判断'+choices(n,pick,row[3])+'　·　实际结算':null;
  const title=wait?'换数演练　·　'+(row[11]&&d.adjustable?'左右滑动画面调数':'任选一种判断'):d.fault?'查错　·　你选了 '+d.fault.text:orig?'战果　·　'+head:prediction||head;
  const msg=wait?hint:finish?end:line;
  return {n,v,p,t,pick,orig,ok,wait,finish,title,msg,labels,bars:[a/top,b/top],clock,stops,lines:[title,msg,...labels],a,b}
 }
 return {range,sample,plays,remember,showPrices,has:n=>map.has(n),style:n=>map.get(n).slice(9,11)}
})();
