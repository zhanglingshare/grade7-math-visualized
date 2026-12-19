// 苍穹行动 06—25. Each completed sortie advances that mission's numbers.
// The computer and the flight engine consume the same manifest.
(function(root){
'use strict';
const pick=(prompt,correct,b,c,hint)=>({prompt,correct,choices:[correct,b,c],hint});
const model=(eq,hint,forms=[])=>({prompt:'用题目中的量列出方程',eq,hint,forms});
const number=(label,value,hint)=>({prompt:label,value:String(value),hint});
function build(v){
 const ops=[];
 function op(name,skill,story,problem,steps,proof,params){
   const no=6+ops.length;
   ops.push({no,code:'行动 '+String(no).padStart(2,'0'),name,skill,story,problem,steps,proof,params});
 }
 {
  const x=3+v,n=2*x+1;
  op('敌我识别','等式与方程','三组信号同时出现。筛出有效情报，确定来袭的敌机数量。',
   '敌机分成两个同样大的编队，另有一架侦察机。每队有 x 架，雷达一共发现 '+n+' 架。',
   [pick('哪条信号是方程，却不属于一元一次方程？','x² = 9','3 + 4 = 7','2x + 1','方程要含未知数和等号。还要检查未知数的次数。'),
    pick('哪条一元一次方程描述了雷达上的全部目标？','2x + 1 = '+n,'2(x + 1) = '+n,'x + 2 = '+n,'只有一架侦察机。先数两队，再加这一架。'),
    number('你负责其中一队，要击落几架？',x,'先从总数中减去侦察机，再平分。')],
   '2x + 1 = '+n+'，所以 x = ('+n+' − 1) ÷ 2 = '+x+'。友军负责另一队和侦察机。',{kills:x,pattern:'pair'});
 }
 {
  const x=4+v,a=2*x-5;
  op('密钥回传','验解与反求参数','中继站记录了正确的解。反推丢失的参数，解锁护盾。',
   '目标信号为 2x − a = 5。已知 x = '+x+' 是它的解。每个单位的 a 能恢复 10 点护盾。',
   [pick('代入已知的解，哪一行正确？','2 × '+x+' − a = 5','2a − '+x+' = 5','2 × '+x+' + a = 5','用 '+x+' 替换 x，保留 a 和原来的减号。'),
    number('求参数 a',a,'从 2 × '+x+' 中减去多少才剩下 5？'),
    number('把 a 代回原式，等号左边的值是多少？',5,'计算 2 × '+x+' − '+a+'，与右边比较。')],
   'a = '+(2*x)+' − 5 = '+a+'。代回得 '+(2*x)+' − '+a+' = 5，左右相等。',{kills:4,shield:a*10,storm:true});
 }
 {
  const x=4+v;
  op('双舱配平','等式的性质 1','两侧的能量计必须同步校正。配平后，去会合点接应两架僚机。',
   '能量计两侧相等，3x − 3 = 2x + '+(x-3)+'。每个单位的 x 能恢复 10 点护盾。',
   [pick('两边同时减去 2x，得到哪一行？','x − 3 = '+(x-3),'x − 3 = '+(x-3)+' − 2x','5x − 3 = '+(x-3),'两边都减去同一个式子。右边的 2x 被抵消。'),
    pick('怎样单独留下 x？','两边同时加 3','只给左边加 3','两边同时减 3','消去 −3 要加 3，左右必须同步。'),
    number('求 x',x,'在 '+(x-3)+' 上加 3。')],
   '同时减 2x，再同时加 3，得 x = '+x+'。代入原式，两边都是 '+(3*x-3)+'。',{kills:4,rings:1,wing:true,shield:x*10});
 }
 {
  const x=-3-v,b=-4*x;
  op('逆向脉冲','等式的性质 2','干扰信号方向相反。解出带符号的坐标，坐标的绝对值就是敌机数。',
   '逆向信号满足 −4x = '+b+'。负号表示目标位于基地西侧。',
   [pick('哪种操作能保持等式成立，并直接得到 x？','两边同除以 −4','两边同除以 0','左边除以 −4，右边除以 4','只能同除以同一个非零数。要把 −4 变成 1。'),
    number('输入带方向的坐标 x',x,'正数除以负数，结果为负。'),
    number('西侧有几架敌机？',-x,'数量不能是负数。取坐标的绝对值。')],
   'x = '+b+' ÷ (−4) = '+x+'。西侧目标数是 '+(-x)+'。',{kills:-x,storm:true,pattern:'zig'});
 }
 {
  const x=36+4*v,n=2*x+8;
  op('双频封锁','设元与等量关系','两段通信窗口相连。锁定较短的窗口，趁干扰消失前击落指挥机。',
   '两个窗口共 '+n+' 秒，长窗口比较短的多 8 秒。设短窗口为 x 秒。',
   [pick('用 x 表示长窗口','x + 8','x − 8','8x','长窗口比短窗口多 8 秒。'),
    model('x+(x+8)='+n,'短窗口加长窗口等于总时间。',['2x='+(n-8),'x='+n+'-(x+8)']),
    number('短窗口有几秒？',x,'把多出的 8 秒拿走，剩余时间平分。'),
    pick('若改设长窗口为 y 秒，怎样列式？','y + (y − 8) = '+n,'y + (y + 8) = '+n,'2y = '+n,'改设长窗口后，短窗口要用减法表示。')],
   '2x + 8 = '+n+'，解得 x = '+x+'。两段分别为 '+x+' 秒和 '+(x+8)+' 秒。',{boss:x,hp:105});
 }
 {
  const x=3+v,n=3*x+6;
  op('残影清除','移项与合并同类项','敌机释放了雷达残影。把相同的回波抵消，找出真正的目标数。',
   '雷达的两份读数相等，5x + 6 = 2x + '+n+'。x 表示敌机数。',
   [pick('把未知数放左边，常数放右边','5x − 2x = '+n+' − 6','5x + 2x = '+n+' − 6','5x − 2x = '+n+' + 6','两边都减去 2x，再减去 6。'),
    number('合并后，左边 x 的系数是多少？',3,'5 份减去 2 份。'),
    number('真实目标有几架？',x,'把 '+(n-6)+' 除以刚才得到的系数。')],
   '3x = '+(n-6)+'，所以 x = '+x+'。两份读数都为 '+(5*x+6)+'。',{kills:x,pattern:'zig',rings:2});
 }
 {
  const x=2+v,n=3*x+6;
  op('负号陷阱','去括号与符号','从运输队接回剩余箱子。敌方无人机也在抢补给。',
   '共 '+n+' 箱。两个分队各领走 (x + 3) 箱，还剩 x 箱。补给记录为 '+n+' − 2(x + 3) = x。',
   [pick('有人写成 '+n+' − 2x + 6 = x。错在哪里？','−2 乘 3 应得 −6','−2 乘 x 应得 2x','等号右边也要乘 −2','去括号时，括号里的每一项都要乘 −2。'),
    number('剩余几箱要接回？',x,'展开得 '+n+' − 2x − 6 = x。整理成 3x = '+(n-6)+'。')],
   '两个分队共领走 '+(2*x+6)+' 箱。'+n+' − '+(2*x+6)+' = '+x+'。',{kills:3,crates:x,pattern:'pair'});
 }
 {
  const x=2.5+v*.5,b=13+3*v;
  op('冷却重置','小数系数与化简','重置导弹回路。出击后，导弹按你算出的间隔重新装填。',
   '装填间隔 x 秒满足 0.6x − 0.2 = '+(b/10)+'。',
   [pick('两边同乘 10，得到哪一行？','6x − 2 = '+b,'6x − 0.2 = '+b,'6x − 2 = '+(b/10),'左边两项和右边都要扩大 10 倍。'),
    number('装填间隔是多少秒？',x,'6x = '+(b+2)+'，分数和小数都可以输入。')],
   '6x = '+(b+2)+'，x = '+x+'。代入可得 0.6 × '+x+' − 0.2 = '+(b/10)+'。',{kills:6,cd:x,storm:true,pattern:'pair'});
 }
 {
  const b=3+v,x=6*b-5;
  op('穿透屏障','去分母与漏乘','两路能量相减后才是净输出。修正错误的运算，激活护盾。',
   '护盾值 x 满足 (x + 1)/2 − (x − 1)/3 = '+b+'。',
   [number('两个分母的最小公倍数是多少？',6,'找能同时被 2 和 3 整除的最小正整数。'),
    pick('同乘 6 后，哪一行没有漏乘？','3(x + 1) − 2(x − 1) = '+(6*b),'3(x + 1) − 2(x − 1) = '+b,'3(x + 1) − 2x − 1 = '+(6*b),'右边也乘 6。第二个分子要保留括号。'),
    number('可恢复多少点护盾？',x,'3x + 3 − 2x + 2 = '+(6*b)+'。')],
   'x + 5 = '+(6*b)+'，x = '+x+'。验算得 '+((x+1)/2)+' − '+((x-1)/3)+' = '+b+'。',{kills:5,rings:1,wing:true,shield:x,pattern:'zig'});
 }
 {
  const b=10+v,x=4*b-6;
  op('双层破阵','分数系数综合求解','指挥机装有两层干扰器。还原时间窗，躲开第二轮交叉弹幕。',
   '拦截窗口 x 秒满足 3(x − 2)/4 − (x − 6)/2 = '+b+'。',
   [pick('两边同乘 4 并去括号','3x − 6 − 2x + 12 = '+(4*b),'3x − 6 − 2x − 12 = '+(4*b),'3x − 6 − x + 6 = '+(4*b),'第二项的系数是 −2，乘到 −6 上得 +12。'),
    number('左边合并成 x 加几？',6,'−6 和 +12 相加。'),
    number('拦截窗口有几秒？',x,'x + 6 = '+(4*b)+'，两边同时减 6。')],
   'x + 6 = '+(4*b)+'，所以 x = '+x+'。代回得 '+(3*(x-2)/4)+' − '+((x-6)/2)+' = '+b+'。',{boss:x,hp:128,storm:true,phase:true});
 }
 {
  const x=3+v,n=x*3;
  op('机库增援','配套生产','抢修组和挂弹组要刚好配套。每修好一架战机，就能替友军拦下一架敌机。',
   '共 '+n+' 人。每人可修 1 架战机或装 2 枚导弹，每架需 4 枚。设 x 人修机，导弹刚好用完。',
   [pick('挂弹组共有多少人？',n+' − x',n+' + x','2x','总人数减去修机人数。'),
    model('4x=2('+n+'-x)','需要的导弹数等于挂弹组能装的数量。',['2x='+n+'-x','3x='+n,'6x='+(2*n)]),
    number('能修好几架战机？',x,'4x = '+(2*n)+' − 2x。')],
   '6x = '+(2*n)+'，x = '+x+'。'+(n-x)+' 人装 '+(4*x)+' 枚，正好供 '+x+' 架使用。',{kills:x,wing:true,rings:1,pattern:'pair'});
 }
 {
  const h=3+3*v,x=8-2*h/3;
  op('联合抢修','工程与分段合作','敌方即将来袭。先算清两队共同工作的时间，接通临时护盾。',
   '修好整面护盾，甲队单独需 12 分钟，乙队需 24 分钟。甲先修 '+h+' 分钟，两队再合作 x 分钟恰好修好。每合作 1 分钟积累 10 点备用护盾。',
   [pick('把全部工作看作 1，两队每分钟共完成多少？','1/12 + 1/24','1/(12 + 24)','1/12 − 1/24','一起工作时，把每分钟各自完成的份额相加。'),
    number('合起来每分钟能修整面的几分之几？', '1/8','先通分为 2/24 + 1/24，再约分。'),
    model(h+'/12+x/12+x/24=1','先修的工作量加合作量等于 1。', ['x/8=1-'+h+'/12','3x+'+(2*h)+'=24','3x='+(24-2*h)]),
    number('还要合作几分钟？',x,'两边乘 24 得 '+(2*h)+' + 3x = 24。')],
   '甲共修 '+(h+x)+' 分钟，乙修 '+x+' 分钟。('+ (h+x) +')/12 + '+x+'/24 = 1。',{kills:5,storm:true,shield:x*10,pattern:'pair'});
 }
 {
  const x=3+v,d=2*x-4;
  op('物资转运','盈亏与总量不变','两份物资清单上的余缺相反。查清前哨数，给每个前哨接一箱急救包。',
   '同一批物资，每个前哨分 3 箱余 4 箱，每个分 5 箱缺 '+d+' 箱。设有 x 个前哨。',
   [model('3x+4=5x-'+d,'第一种分法加上剩余，第二种减去短缺，总量相同。',['2x=4+'+d,'5x-3x=4+'+d]),
    number('急救包要接几箱？',x,'每个前哨多分 2 箱，一共相差 '+(d+4)+' 箱。'),
    number('验算原来的物资共有几箱',3*x+4,'把前哨数代回第一种分法。')],
   'x = '+x+'，两种分法都得到 '+(3*x+4)+' 箱。今天只接每个前哨的 1 箱急救包。',{kills:4,crates:x,storm:true});
 }
 {
  const x=36+4*v,n=500*x+1200;
  op('交会倒计时','相遇与先后出发','两支敌军正在靠拢。趁它们会合之前，抢先击落指挥机。',
   '两队起点相距 '+n+' 米，相向飞行。甲以 200 米/秒先飞 6 秒，乙再以 300 米/秒出发。乙出发后 x 秒相遇。',
   [pick('相遇时，甲飞了几秒？','x + 6','x − 6','6x','甲起飞更早，飞行时间多 6 秒。'),
    model('200(x+6)+300x='+n,'相向飞行，两队飞过的路程之和等于初始距离。',['500x='+(n-1200),'200(x+6)='+n+'-300x','300x='+n+'-200(x+6)']),
    number('乙出发后还有几秒？',x,'扣掉先飞的 1200 米，两队每秒共接近 500 米。')],
   '500x + 1200 = '+n+'，x = '+x+'。两段路程为 '+(200*(x+6))+' 和 '+(300*x)+' 米。',{boss:x,hp:135,phase:true,guard:true});
 }
 {
  const a=180+20*v,x=a/5;
  op('逆风返航','顺逆风与等路程','去程顺风，返程逆风。测出风速，让回收装置把每 1 米/秒的风速转换为 1 点护盾。',
   '静风速度为 '+a+' 米/秒。同一路段顺风用 4 分钟，逆风用 6 分钟。设风速为 x 米/秒。',
   [pick('返程的地速是多少？',a+' − x',a+' + x','x − '+a,'逆风会抵消一部分速度。'),
    model('4('+a+'+x)=6('+a+'-x)','往返路程相等。两边相同的 60 秒换算因子可以约去。',['240('+a+'+x)=360('+a+'-x)','10x='+(2*a),'5x='+a]),
    number('风速是多少米/秒？',x,'4x + 6x = 6 × '+a+' − 4 × '+a+'。')],
   '10x = '+(2*a)+'，x = '+x+'。用秒验算，240 × '+(a+x)+' = 360 × '+(a-x)+' = '+(240*(a+x))+' 米。',{kills:6,rings:2,wing:true,storm:true,shield:x,pattern:'zig'});
 }
 {
  const c=80+v*20,x=c*1.5;
  op('燃料竞价','折扣与利润率','补给站用标价兑换燃料。标价每 1 元对应 1 升出击燃油。',
   '一箱零件的进价为 '+c+' 元，按标价 x 元打八折售出，利润率为 20%。',
   [pick('利润率的计算以什么为基数？','进价 '+c+' 元','标价 x 元','售价 0.8x 元','利润率等于利润除以进价。'),
    model('0.8x='+c+'(1+0.2)','实际售价既等于标价的八折，也等于进价加利润。',['0.8x-'+c+'=0.2*'+c,'8x='+(12*c)]),
    number('标价是多少元？',x,'售价 '+(1.2*c)+' 元，除以 0.8 才是标价。')],
   '标价 '+x+' 元，实收 '+(x*.8)+' 元，利润 '+(c*.2)+' 元。可兑换 '+x+' 升燃油。',{kills:6,rings:1,wing:true,fuel:x,pattern:'pair'});
 }
 {
  const x=6+v,n=x*4-12;
  op('战报疑云','积分与整数检验','上一队的战报混进了假记录。核实真实战果，再追平他们的击落数。',
   '共 12 架靶机。击落 1 架加 3 分，漏掉 1 架扣 1 分。记录为 '+n+' 分，设击落 x 架。',
   [model('3x-(12-x)='+n,'击落得分减去漏掉的架数，漏掉的是 12 − x。',['4x='+(12+n),'3x='+n+'+(12-x)']),
    number('实际击落几架？',x,'3x − 12 + x = '+n+'。'),
    pick('另一队同样打了 12 架，能得 '+(n+2)+' 分吗？','不能，算出 '+(x+0.5)+' 架','可以，四舍五入即可','可以，得分没超过 36','把分数增加 2 后再除以 4。架数必须是整数。')],
   '4x − 12 = '+n+'，得 x = '+x+'。再多打中 1 架会多得 4 分，不能只多 2 分。',{kills:x,wing:true,rings:1,pattern:'pair'});
 }
 {
  const x=30+v*5;
  op('临界电量','方案比较与临界值','比较两套护盾方案。在成本相等前，每经过 1 秒，备用护盾增加 1 点。',
   '甲启动耗 '+x+' 单位电量，以后每秒耗 2 单位。乙没有启动消耗，每秒耗 3 单位。设运行 x 秒时耗电相同。',
   [model(x+'+2x=3x','甲先算启动消耗，再加运行消耗。',['3x-2x='+x,'3x-'+x+'=2x']),
    number('几秒后耗电相同？',x,'乙每秒多耗 1 单位。'),
    pick('若要运行 '+(x+10)+' 秒，怎样选？','甲少耗 10 单位','乙少耗 10 单位','仍然一样多','相同以后每多运行 1 秒，乙就比甲多耗 1 单位。')],
   '运行 '+x+' 秒均耗 '+(3*x)+' 单位。再过 10 秒，甲耗 '+(3*x+20)+'，乙耗 '+(3*x+30)+'。',{kills:7,shield:x,storm:true,pattern:'zig'});
 }
 {
  const x=32+4*v,n=20+3*(x-10);
  op('过载极限','分段计费与用量','追踪雷达开启后会逐步升温。在电源耗尽前拦截敌方指挥机。',
   '雷达前 10 秒每秒耗 2 单位电量，之后每秒耗 3 单位。现有 '+n+' 单位电量，设可持续 x 秒。',
   [number('前 10 秒一共耗多少？',20,'按第一档计算 2 × 10。'),
    model('20+3(x-10)='+n,'电量超过 20，超出的时间只有 x − 10 秒。',['3(x-10)='+(n-20),'3x='+(n+10),'3x-10='+n]),
    number('总共可以追踪几秒？',x,'剩余电量除以 3，再加上前 10 秒。')],
   '20 + 3(x − 10) = '+n+'，x = '+x+'。结果大于 10 秒，符合第二档条件。',{boss:x,hp:145,storm:true,phase:true});
 }
 {
  const t=20+2*v,x=6+t*1.5;
  op('终局破晓','多步建模与条件变化','最后一艘指挥舰即将跃迁。两架僚机随队出击，掩护你突破护航机群。',
   '跃迁前有 x 秒。原计划充能用 6 秒，再用剩余时间的三分之一锁定，最后留 '+t+' 秒攻击。现在已提前充能并锁定，可以用整个窗口攻击。',
   [pick('原计划锁定用时是多少秒？','(x − 6)/3','x/3','x − 6/3','先减去 6 秒，再取剩余时间的三分之一。'),
    model('6+(x-6)/3+'+t+'=x','充能、锁定和攻击三段时间之和等于整个窗口。',['2(x-6)/3='+t,'(x-6)/3+'+t+'=x-6','2(x-6)='+(3*t),'2x='+(12+3*t)]),
    number('整个拦截窗口有几秒？',x,'剩余时间的三分之二等于 '+t+' 秒。先乘 3/2，再加 6。'),
    number('若沿用原计划，锁定会用几秒？',t/2,'用刚才的总时间减去 6，再除以 3。')],
   '6 + '+(t/2)+' + '+t+' = '+x+' 秒。提前完成准备，能把这 '+x+' 秒全用于拦截。',{boss:x,hp:190,phase:true,guard:true,wing:true});
 }
 return ops.map(m=>{
   const p=m.params, objectives=[], report=[];
   let obj={killTotal:p.kills||0,ringTotal:p.rings||0,crateTotal:p.crates||0,timer:p.boss||0};
   if(p.boss){objectives.push('在拦截窗口关闭前击落指挥机');report.push('拦截窗口 '+p.boss+' 秒')}
   if(p.wing) objectives.push(p.rings?'通过会合点，召集两架僚机':'带领两架僚机突袭');
   if(p.rings&&(!p.wing||p.rings>1))objectives.push(p.wing?'穿过最后的撤离航点':'依次穿越 '+p.rings+' 个航点');
   if(p.crates){objectives.push('接住全部指定补给箱');report.push('接回 '+p.crates+' 箱')}
   if(p.kills){objectives.push('击落指定数量的无人机');report.push('击落 '+p.kills+' 架')}
   if(p.shield)report.push('护盾 +'+p.shield);
   if(p.cd)report.push('装填 '+p.cd+' 秒');
   if(p.fuel)report.push('燃油 '+p.fuel+' 升');
   if(p.phase)objectives.push('指挥机半血时会改变弹幕');
   if(p.guard)objectives.push('注意敌方护航机从两侧切入');
   let arm=report.join('　·　');
   return {...m,op:true,variant:v,obj,objText:objectives,arm,intro:arm,
     fuel:p.boss?0:(p.fuel||150),burn:p.boss?0:1.6,par:p.boss||32,
     storm:!!p.storm,meetFirst:!!p.wing&&!!p.rings,boss:!!p.boss,
     crates:Array.from({length:p.crates||0},(_,i)=>2+i*4.4),
     drone:p.boss&&!p.guard?null:{start:p.guard?3:1.1,every:p.guard?5.5:p.pattern==='pair'?4.8:2.9,max:p.guard?2:5}};
 });
}
root.FWOperations={build};
})(globalThis);

// One checkpoint at a time. A sortie never pauses combat for a worksheet.
FWOperations.computer=function(m,back,launch,sound){
 const root=document.getElementById('opRoom'),wrap=root.querySelector('.g-wrap'),F=window.FWLinear;
 const by=id=>root.querySelector('#'+id);
 let pos=0,assists=0,guided=0,answers=[],order=[];
 function note(text,kind){by('opNote').textContent=text;by('opNote').className=kind}
 function miss(text){assists++;note(text,'bad');sound('err')}
 function correct(step,val){
   sound('tap');answers.push(val);
   pos++;guided=0;paint();
 }
 function submit(){
   const s=m.steps[pos],input=by('opInput');
   if(!s||!input)return;
   const raw=input.value.trim();
   if(!raw){note('先输入这一步的结果。','');return}
   try{
     if(s.eq)F.check({eq:s.eq,forms:s.forms,tip:s.hint},'model',raw,[]);
     else if(!F.eq(F.number(raw),F.number(s.value)))return miss(s.hint);
     correct(s,raw);
   }catch(err){miss(err.message)}
 }
 function hint(){
   const s=m.steps[pos];assists++;guided++;
   note(guided>1?s.hint+'　这一步可写成 '+(s.eq||s.correct||s.value)+'。':s.hint,'help');
   by('opHint').textContent='看这一步';
 }
 function paint(){
   const s=m.steps[pos];root.scrollTop=0;
   const line=document.createElement('span');
   line.textContent=answers.at(-1)||'';
   wrap.innerHTML='<div class="op-head"><button class="gbtn ghost" id="opBack">‹ 战场</button><span>'+m.code+'　'+m.name+'</span></div>'+
     '<div class="op-track">'+m.steps.map((_,i)=>'<i class="'+(i<pos?'done':i===pos?'current':'')+'"></i>').join('')+'</div>'+
     '<div class="op-columns"><div><h2>'+m.skill+'</h2><p class="op-problem">'+m.problem+'</p>'+
     (s&&answers.length?'<div class="op-prev">✓　'+line.innerHTML+'</div>':'')+'</div><div id="opWork"></div></div>';
   by('opBack').onclick=back;
   const box=by('opWork');
   if(!s){
     box.innerHTML='<div class="op-proof">'+m.proof+'</div><div class="op-arm">'+m.arm+'</div><button class="op-go" id="opLaunch">继续出击　▸</button>';
     by('opLaunch').onclick=()=>launch(assists);sound('unlock');return;
   }
   box.innerHTML='<h3>'+s.prompt+'</h3><div id="opNote" role="status"></div>'+
     (s.choices?'<div id="opPicks"></div>':'<input id="opInput" inputmode="none" autocomplete="off" maxlength="68" spellcheck="false" aria-label="'+s.prompt+'" placeholder="'+(s.eq?'写一个含 x 的等式':'输入结果，可用小数或分数')+'"><div id="opKeys"></div>')+
     '<div class="op-actions"><button class="gbtn ghost" id="opHint">提示</button>'+(s.choices?'':'<button id="opCheck" class="op-go">确认　›</button>')+'</div>';
   by('opHint').onclick=hint;
   if(s.choices){
     order=s.choices.slice();
     for(let i=order.length-1;i>0;i--){let k=Math.floor(Math.random()*(i+1));[order[i],order[k]]=[order[k],order[i]]}
     order.forEach((label,i)=>{
       const b=document.createElement('button');b.textContent=label;b.dataset.index='ABC'[i];
       b.onclick=()=>{if(label===s.correct)correct(s,label);else{b.classList.add('wrong');miss(s.hint)}};
       by('opPicks').append(b);
     });
     return;
   }
   let input=by('opInput');
   const keys=s.eq?'7 8 9 + − ⌫ 4 5 6 × / 清空 1 2 3 ( ) x 0 . =':'7 8 9 ⌫ 4 5 6 − 1 2 3 / 0 . 清空';
   by('opKeys').className=s.eq?'equation':'number';
   keys.split(' ').forEach(k=>{
     const b=document.createElement('button');b.textContent=k;
     if('x+−/×()='.includes(k))b.className='symbol';
     b.onpointerdown=e=>e.preventDefault();
     b.onclick=()=>{
       const start=input.selectionStart,end=input.selectionEnd;input.focus({preventScroll:true});
       if(k==='清空')input.value='';
       else if(k==='⌫')input.setRangeText('',start===end?Math.max(0,start-1):start,end,'end');
       else if(input.value.length<input.maxLength)input.setRangeText(k,start,end,'end');
     };
     by('opKeys').append(b);
   });
   by('opCheck').onclick=submit;
   if(matchMedia('(pointer:fine)').matches)input.focus({preventScroll:true});
 }
 paint();
 return function(e){
   if(e.key==='Escape'){e.preventDefault();back()}
   if(e.key==='Enter'&&by('opInput')&&e.target.tagName!=='BUTTON'){e.preventDefault();submit()}
 };
};
