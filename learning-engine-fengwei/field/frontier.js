// 战场应用题。演练用同构新题，正式复盘只使用原题数据。
// 编号、场景、任务、选项单位、三个试值、原题值、原题干扰值、音色、时长、视角、地表。
const Frontier=(()=>{
 const rows=[
  [50,'峡谷相逢','两队从两营相向出发，18 分钟相遇。快骑再走 6 分钟到对方营地。慢队相遇后还要多久？','分钟',[36,54,72],96,[120,6,72],0,7.8,.81,'#869269'],
  [13,'风雪筑城','城墙需 26 工时。先修 2 小时，再增援 2 人修 4 小时。起初派几人？','人',[2,3,4],2,[3,4,1],5,6.5,.54,'#bac6c5'],
  [58,'双船竞价','甲船前 10 箱每箱 15 钱，超出部分每箱 8 钱。乙船每箱 10 钱。几箱同价？','箱',[25,35,45],60,[20,24,80],17,6.4,.67,'#407e8a'],
  [5,'环城巡骑','周长 480 米，两骑同时反向出发，每分钟走 100 米和 140 米。何时第二次相遇？','分钟',[2,4,6],3,[1.5,30,4.5],15,7.3,1.05,'#7c8863'],
  [21,'辎车工坊','18 名工匠，每人一天造 1 个车身或 4 个轮子。每车装 4 轮，派几人造车身？','人',[6,9,12],15,[12,18,9],9,5.9,.48,'#a77c55'],
  [11,'开仓点粮','每营 2 袋余 9 袋，每营 3 袋差 6 袋。两份粮册记的是同一批粮，共有几营？','营',[12,15,18],45,[45,45,45],13,5.6,.79,'#ac9057'],
  [3,'石阶争峰','甲每分钟登高 8 米，提前 15 分钟动身。乙每分钟登高 12 米。两队同时登顶，甲共走多久？','分钟',[30,45,60],90,[90,90,90],10,6.7,.54,'#74836b'],
  [28,'渡口通行','甲道先付 60 钱，每次再付 12 钱。乙道每次 18 钱。第几次起甲道更便宜？','次',[9,10,11],25,[24,23,8],7,6.2,.67,'#578c95'],
  [63,'移营布防','营地长 8 丈，长减 2 丈，宽加 2 丈，面积不变。原宽几丈？','丈',[4,6,8],4,[2,6,8],12,6.1,.99,'#809957'],
  [47,'烽驿报时','骑兵 8 时出发，10 时距关还有 40 里，12 时越关 60 里。全程匀速，关口离营多远？','里',[100,140,200],230,[180,300,130],0,6.4,.72,'#bd8353'],
  [20,'三段漕运','前 80 石每石 3 钱，接着 40 石每石 5 钱，超出每石 7 钱。付了 580 钱，装了多少石？','石',[100,120,140],260,[155,240,200],3,7.2,.66,'#4f8995'],
  [48,'雨林驰援','快队每小时 60 里，慢队每小时 45 里，同时出发，快队早到 1 小时。哨所距营多远？','里',[90,180,270],420,[420,420,420],1,6.6,.8,'#5f835e']
 ];
 const table=new Map(rows.map(r=>[r[0],r]));
 const plays=rows.map(([n,title,goal,unit,v,,,sound,duration])=>[n,title,goal,v.map(x=>x+' '+unit),v,sound,duration]);
 // 画面连续移动，读数按同一时刻截取，避免逐项四舍五入出现假等式。
 const read=(x,step=1)=>Math.floor(x/step+1e-7)*step;
 const cap=(x,h=1)=>Math.max(0,Math.min(h,x)),fmt=x=>String(Math.round(x*100)/100);
 function sample(d){
  if(Outlands.has(d.number))return Outlands.sample(d);
  if(Siege.has(d.number))return Siege.sample(d);
  if(Market.has(d.number))return Market.sample(d);
  const n=d.number,row=table.get(n),orig=d.after,wrong=d.fault?.index,wait=d.choice<0;
  const pick=orig?(d.fault?row[6][wrong]:row[5]):(d.value??row[4][0]);
  const p=d.p, t=cap(p/.9), A=orig?1:0;
  let ok=false,head='',line='',verdict='',labels=[],bars=[],clock='',stops=[],v={};
  const pause=q=>{if(q>.04&&q<.97)stops.push(q*.9)};
  const coins=(a,b)=>a===b?'两边同价':(a<b?'甲省 ':'乙省 ')+Math.abs(a-b)+' 钱';
  switch(n){
   case 50:{
    const meet=A?24:18,ratio=meet/6,need=ratio*meet;
    // 相遇前、快骑抵达、慢队独行分镜。每段里两支队伍共用同一时钟。
    const now=t<=.36?meet*t/.36:t<=.57?meet+6*(t-.36)/.21:meet+6+(pick-6)*(t-.57)/.43;
    const full=meet+need,fast=cap(now/(meet+6)),slow=cap(now/full);
    pause(.36);if(pick>6)pause(.57);
    ok=pick===need;v={fast,slow,meet:need/full,now};
    head=now<meet?'两队已走 '+read(now)+' 分钟':'相遇后 '+(read(now)-meet)+' 分钟　·　总计 '+read(now)+' 分钟';
    line=t<.36?'两队同时出发，向对方营地行进':t<.57-1e-6?'接下来，快骑走慢队走过的路':meet+' ÷ 6＝'+ratio+'，快骑速度是慢队的 '+ratio+' 倍';
    verdict=ok?meet+' × '+ratio+'＝'+need+' 分钟，只算相遇后':pick<need?'慢队还差 '+(need-pick)+' 分钟才到营地':'慢队已到，多算了 '+(pick-need)+' 分钟';
    labels=['快骑 '+read(Math.min(now,meet+6))+' 分','慢队 '+read(Math.min(now,full))+' 分'];
    bars=[fast,slow];clock=read(now)+' 分';break
   }
   case 13:{
    const h=A?4:2,k=A?8:4,total=A?40:26,now=t*(h+k),people=pick+(now>=h-1e-6?2:0);
    const first=pick*h,plan=first+(pick+2)*k,done=pick*Math.min(h,now)+(pick+2)*Math.max(0,now-h);
    pause(h/(h+k));ok=plan===total;v={people,first,total,done,now,h};
    const stamp=read(now,.25),work=pick*Math.min(stamp,h)+(pick+2)*Math.max(0,stamp-h);
    head=fmt(stamp)+' 小时　·　'+people+' 人在场';
    line=now<h-1e-6?pick+' 人先修，援军还在路上':stamp===h?pick+' × '+h+'＝'+first+' 工时，援军刚到':first+' ＋ '+(pick+2)+' × '+fmt(Math.max(0,stamp-h))+'＝'+fmt(work)+' 工时';
    verdict=ok?first+' ＋ '+(pick+2)*k+'＝'+total+'，刚好完工':plan>total?'安排了 '+plan+' 工时，多出 '+(plan-total)+' 工时':'只完成 '+plan+' 工时，还差 '+(total-plan);
    labels=['已修 '+fmt(Math.min(total,work)),'目标 '+total+' 工时'];bars=[cap(done/total),1];clock=fmt(stamp)+' 时';break
   }
   case 58:case 28:{
    const pass=n===28,limit=pass?0:A?20:10,up=pass?(A?120:60):0;
    const first=A?12:15,rate=pass?(A?15:12):(A?9:8),other=pass?(A?20:18):10;
    const threshold=pass?up/(other-rate):limit*(first-rate)/(other-rate);
    const units=Math.min(pick,Math.floor(t*pick+1e-6)),a=up+Math.min(limit,units)*first+Math.max(0,units-limit)*rate,b=other*units;
    pause((pass?threshold:limit)/pick);if(!pass&&pick>threshold)pause(threshold/pick);
    ok=pick===threshold+(pass?1:0);v={units,limit,a,b,threshold,pass};
    head=pass?'累计通关 '+units+' 次':'累计装船 '+units+' 箱';
    line=pass?(units===threshold?'此刻打平，甲道还没有省钱':up+' ＋ '+rate+' × '+units+'＝'+a+' 钱'):units<limit?'甲船前 '+limit+' 箱按每箱 '+first+' 钱计费':limit*first+' ＋ '+rate+' × '+(units-limit)+'＝'+a+' 钱';
    verdict=ok?(pass?'首次省下 '+(b-a)+' 钱，上一次刚好打平':'甲乙各收 '+a+' 钱，恰好同价'):a===b?'刚好打平，再过一次才省钱':coins(a,b)+(pass?'，甲道尚未更省':'，两船收费不同');
    labels=['甲 '+a+' 钱','乙 '+b+' 钱'];const top=Math.max(a,b,1);bars=[a/top,b/top];clock=units+(pass?' 次':' 箱');break
   }
   case 5:{
    const circ=A?600:480,red=A?190:100,blue=A?210:140,lap=circ/(red+blue);
    const duration=Math.min(pick,lap*3),motion=duration*t,now=read(motion,.1),met=Math.floor((now+1e-6)/lap);
    pause(lap/duration);pause(2*lap/duration);
    v={red:motion*red/circ,blue:motion*blue/circ,met,circ};ok=pick===2*lap;
    head='相遇 '+met+' 次　·　合走 '+fmt(now*(red+blue))+' 米';
    line=met&&Math.abs(now-met*lap)<.001?'第 '+met+' 次碰面，合走 '+met+' 圈':'相反方向，每分钟合走 '+(red+blue)+' 米';
    verdict=pick>duration?'只演前三次，30 分钟将相遇 20 次':ok?'合走两圈，用时 '+pick+' 分钟':'这是第 '+met+' 次相遇，目标是第二次';
    bars=[cap(v.red/2),cap(v.blue/2)];labels=['赤骑 '+fmt(red*now)+' 米','青骑 '+fmt(blue*now)+' 米'];clock=fmt(now)+' 分';break
   }
   case 21:{
    const people=A?27:18,rate=A?5:4,need=pick*4,give=(people-pick)*rate;
    const made=Math.floor(give*cap(t/.72)),fitted=Math.min(made,Math.floor(need*t+1e-6));
    pause(.72);ok=need===give;v={made,fitted,need,give,people};
    head=pick+' 人造车身　·　'+(people-pick)+' 人制轮';
    line=t<.72?pick+' 辆车需要 '+need+' 个轮子':(people-pick)+' × '+rate+'＝'+give+' 个轮子';
    verdict=ok?need+' 轮全部装完，一轮不剩':give<need?'缺 '+(need-give)+' 轮，只有 '+Math.floor(give/4)+' 辆能出营':'多造了 '+(give-need)+' 个轮子';
    labels=['需 '+need+' 轮','已造 '+made+' 轮'];bars=[need/Math.max(need,give),made/Math.max(need,give)];clock=Math.floor(fitted/4)+' 辆';break
   }
   case 11:{
    const a=A?3:2,b=a+1,r=A?20:9,s=A?25:6;
    const stock1=a*pick+r,stock2=b*pick-s;ok=stock1===stock2;
    const u=cap((t-.42)/.58),left=wrong===0||wrong===2?-r:r,right=wrong===0||wrong===1?s:-s;
    const one=Math.round(a*pick*cap(t/.42))+Math.round(left*u),two=Math.round(b*pick*cap(t/.42))+Math.round(right*u);
    pause(.42);v={a,b,one,two,r,s,stock1,stock2,u,left,right};
    head=pick+' 营　·　比对两份粮册';
    line=t<.42?'先算两种分法各需几袋':(d.fault?'试算　':'')+a*pick+(left>0?'＋':'−')+r+'＝'+(a*pick+left)+'，'+b*pick+(right>0?'＋':'−')+s+'＝'+(b*pick+right);
    verdict=ok?'余粮加回，缺粮扣去，共 '+stock1+' 袋':'同一仓粮，相差 '+Math.abs(stock1-stock2)+' 袋，营数不对';
    labels=['甲册 '+one+' 袋','乙册 '+two+' 袋'];const maxStock=Math.max(b*pick,stock1,b*pick+right);bars=[one/maxStock,two/maxStock];clock=pick+' 营';break
   }
   case 3:case 48:{
    const climb=n===3,a=climb?(A?10:8):(A?60:45),b=climb?(A?15:12):(A?70:60);
    const waitTime=climb?(A?30:15):0,span=climb?pick:pick/a,now=span*t;
    const x=a*now,y=b*Math.max(0,now-waitTime),top=climb?Math.max(a*span,b*(span-waitTime)):pick;
    pause(climb?waitTime/span:a/b);
    const diff=span-pick/b,delta=a*span-b*(span-waitTime);
    ok=climb?Math.abs(delta)<1e-6:Math.abs(diff-1)<1e-6;
    v={x:x/top,y:cap(y/top),top,now,waitTime};bars=[v.x,v.y];
    const stamp=read(now,climb?1:.1),elapsed=Math.max(0,stamp-waitTime);
    head=climb?'甲走 '+fmt(stamp)+' 分，乙走 '+fmt(elapsed)+' 分':'哨所距营 '+pick+' 里　·　已走 '+fmt(stamp)+' 小时';
    line=climb?(now<waitTime?'甲先出发，乙还在山脚':a+' × '+fmt(stamp)+' 与 '+b+' × '+fmt(elapsed)):(y<pick-.0001?'两队同地出发，比较到达时刻':'快队已到，慢队还差 '+fmt(pick-stamp*a)+' 里');
    verdict=climb?(ok?'登高都是 '+top+' 米，乙少走 '+waitTime+' 分钟':(delta>0?'甲':'乙')+'高出 '+Math.abs(delta)+' 米，未能同时登顶'):fmt(span)+' − '+fmt(pick/b)+'＝'+fmt(diff)+' 小时'+(ok?'，符合军报':'，时间差不符');
    labels=climb?['甲 '+fmt(a*stamp)+' 米','乙 '+fmt(b*elapsed)+' 米']:['慢 '+fmt(a*stamp)+' 里','快 '+fmt(Math.min(b*stamp,pick))+' 里'];clock=fmt(stamp)+(climb?' 分':' 时');break
   }
   case 63:{
    const len=A?6:8,a=len*pick,b=(len-2)*(pick+2);
    pause(.45);v={len,a,b,removed:2*pick,added:2*(len-2),t};ok=a===b;
    head='原营地 '+len+' × '+pick+'＝'+a+' 平方丈';
    line=t<.45?'右边撤去 2 × '+pick+'＝'+2*pick+' 格':'下方要补 '+(len-2)+' × 2＝'+2*(len-2)+' 格';
    verdict=ok?'撤下的地块刚好填满，面积仍为 '+a:'新面积 '+b+'，比原来'+(b>a?'多 ':'少 ')+Math.abs(b-a)+' 平方丈';
    labels=['原 '+a+' 格','新 '+b+' 格'];bars=[a/Math.max(a,b),b/Math.max(a,b)];clock=t<.45?'撤营':'扩营';break
   }
   case 47:{
    const start=A?10:8,pre=A?50:40,post=A?70:60,span=A?5:4,rate=(pre+post)/2;
    const dist=rate*span,gate=dist-post,now=t*span,where=rate*now;
    pause((span-2)/span);pause(gate/dist);
    ok=pick===gate;v={gate,dist,where,pre,post,rate};
    const mins=read(now*60),at=mins*rate/60;
    head=fmt(at)+' 里　·　'+(at===gate?'抵达关口':(at<gate?'离关 ':'越关 ')+fmt(Math.abs(at-gate))+' 里');
    line=now<span-2-.001?'先看骑兵何时抵达第一座驿站':'两次报时相隔 2 小时，共走 '+(pre+post)+' 里';
    verdict=ok?rate*(span-2)+' ＋ '+pre+'＝'+gate+' 里，正是关口':(pick<gate?'还差 ':'已越关 ')+Math.abs(gate-pick)+' 里，关口不在此处';
    labels=['骑兵 '+fmt(at)+' 里','标旗 '+pick+' 里'];bars=[where/dist,pick/dist];
    clock=(start+Math.floor(mins/60))+'∶'+String(mins%60).padStart(2,'0');break
   }
   case 20:{
    const cap1=A?180:80,cap2=A?240:120,r=A?[4,6,8]:[3,5,7],target=A?1240:580;
    const load=Math.floor(t*pick+1e-6),parts=[Math.min(cap1,load),cap(load-cap1,cap2-cap1),Math.max(0,load-cap2)];
    const fees=parts.map((x,i)=>x*r[i]),sum=fees[0]+fees[1]+fees[2];
    ok=pick===(A?260:140);pause(cap1/pick);pause(cap2/pick);v={parts,fees,r,target,sum,load,cap1,cap2};
    head=load+' 石　·　运费 '+sum+' / '+target+' 钱';
    line=fees.join(' ＋ ')+'＝'+sum+' 钱';
    verdict=ok?'三档分别计费，最后 '+parts[2]+' 石按 '+r[2]+' 钱算':'还剩 '+(target-sum)+' 钱，装得不够';
    labels=['运费 '+sum+' 钱','预算 '+target+' 钱'];bars=[sum/target,1];clock=load+' 石';break
   }
  }
  if(d.fault){
   ok=false;
   if(n===11)verdict=['余粮应加，缺粮应减','缺 25 袋，实有量是 180−25','还有 20 袋，实有量是 135＋20'][wrong];
   if(n===3)verdict=['乙只走 60 分钟，不能加上 30','甲走 90 分钟，扣时间的是乙','30 分钟对应乙的 450 米'][wrong];
   if(n===48)verdict=['快减慢得到 −1 小时','相加为 13 小时，题目问时间差','420 里除以速度才是时间'][wrong];
  }
  const finish=d.p>=.9;
  const title=wait?'换数演练　·　任选一种方案':d.fault?'查错　·　你选了 '+d.fault.text:orig?'战果　·　'+head:head;
  const msg=wait?({50:'盯住相遇点，分清两段路',13:'增援到达前，谁在修墙？',58:'两船同时计费，留意第 10 箱',5:'看两匹马在哪一刻再次碰面',21:'四轮齐全，一辆车才能出营',11:'库存要算上余粮，扣掉缺口',3:'两队的计时从不同时间开始',28:'先看哪次打平，再往后走一次',63:'移动营地，核对撤下和补上的地块',47:'两次报时之间，骑兵穿过关口',20:'只给超过门槛的粮食换单价',48:'快队到站时，慢队还差多少里？'})[n]:finish?verdict:line;
  return {v,n,p,t,pick,orig,ok,wait,finish,title,msg,labels,bars,clock,stops,lines:[title,msg,...labels]}
 }
 function draw(f,c,w,h,y){
  const d=f.drill,s=sample(d),small=h<540,H=small?45:62,width=Math.min(w-22,502),x=(w-width)/2;
  const color=s.finish?(s.ok?'#83ecc2':'#ffac7b'):'#ffe0a0';
  c.save();c.textAlign='center';c.textBaseline='middle';
  function text(txt,X,Y,fs,col,max=width-14){
   c.fillStyle=col;c.font='600 '+fs+'px system-ui';c.fillText(txt,X,Y,max)
  }
  c.fillStyle='#08191fed';c.fillRect(x,y,width,H);
  text(s.title,w/2,y+H*.25,small?12:14,'#eac78c');
  text(s.msg,w/2,y+H*.66,small?15:Math.min(20,Math.max(15,(width-22)/s.msg.length)),s.finish?color:d.fault?'#ffba8f':'#fff8ea');
  c.fillStyle=color;c.fillRect(x,y+H-2,width*d.p,2);
  const ruler=!!(d.prices?.size&&s.finish&&h>=550);
  if(ruler)Market.showPrices(d,c,x,y+H+1,width);
  const extra=ruler?40:0;
  if(world){
   const seen=[];
   for(const mark of d.tags||[]){
    c.font='600 14px system-ui';
    const m=c.measureText(mark.text).width+15,X=Math.max(m/2+3,Math.min(w-m/2-3,mark.x));let Y=Math.max(y+H+16+extra,mark.y);
    for(const tag of seen)if(Math.abs(tag.x-X)<(tag.w+m)/2+3&&Math.abs(tag.y-Y)<26)Y=tag.y+27;
    if(Y+12>=h)continue;
    seen.push({x:X,y:Y,w:m});
    c.fillStyle='#07151def';c.fillRect(X-m/2,Y-12,m,24);
    text(mark.text,X,Y,14,mark.tone||color)
   }
  }else{
   const bottom=(f.city?$('townDeck'):$('panel')).getBoundingClientRect().top;
   const mid=(Math.min(bottom,h)+y+H+extra)/2;
   if(bottom-y-H-extra>82){
    c.fillStyle='#0b1821e8';c.fillRect(x,mid-40,width,80);
    s.bars.forEach((value,j)=>{
     const Y=mid-16+j*34,col=j?'#88cfff':'#ffbe83';
     text(s.labels[j],x+61,Y,13,col,108);
     c.fillStyle='#404448';c.fillRect(x+120,Y-4,width-133,8);
     c.fillStyle=col;c.fillRect(x+120,Y-4,(width-133)*value,8)
    })
   }
  }
  c.restore()
 }
 return {plays:[...plays,...Market.plays,...Siege.plays,...Outlands.plays],sample,draw,has:n=>table.has(n)||Market.has(n)||Siege.has(n)||Outlands.has(n),style:n=>Outlands.has(n)?Outlands.style(n):Siege.has(n)?Siege.style(n):Market.has(n)?Market.style(n):table.get(n).slice(9)}
})();
