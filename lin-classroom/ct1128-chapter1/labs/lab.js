/* 第一章 · 有理数实验室：13 个关卡：清晨气温、水果批发电子秤、超市数卡、小区电梯、路口里程、家庭记账本、冷库记录单、水下机器人、冷冻车、两座城市的温差、死海与艾丁湖、猜数游戏、课桌纸带数轴（三要素）。
   沿用「生活里的数学」的交互与浅色暖调：拖滑杆或点选，场景、板书、易错提醒跟着一起变 */
(()=>{
'use strict';
const $=k=>document.getElementById(k);
const fmt=n=>{const v=Math.round(n*100)/100;return String(v).replace('-','−')};
const cmp=(a,b)=>{const d=Math.round((a-b)*1000)/1000;return fmt(a)+(d===0?' ＝ ':(d>0?' ＞ ':' ＜ '))+fmt(b)};
const pn=v=>v<0?'('+String(v).replace('-','−')+')':String(v);
const nd=v=>String(v).replace('-','−');
const CHNAME='第一章';
const models=[
 /* ---------- A · 1.1 正数和负数 ---------- */
 {grp:'A',kind:'1.1 正负数 · 基础',place:'清晨的惠州 · 温度计',title:'清晨的气温比中午低 8℃',
  source:'1.1 正数和负数 · 第 2 页',question:'今天中午气温 5℃，清晨比中午低 8℃。滑杆调清晨气温 x：清晨气温 ＋ 8 ＝ 中午气温。',
  label:'清晨气温',min:-10,max:10,step:1,start:0,answer:-3,
  stops:[[-8,'试 −8℃'],[-3,'试 −3℃'],[0,'试 0℃'],[3,'试 3℃']],
  toggle:['看怎么解','回到天气'],
  value:v=>'清晨 '+nd(v)+'℃',
  side(x){return [x+8,5]},
  rows(x,l){return [['清晨气温','x ＝ '+nd(x)+'℃'],['中午比清晨高 8℃',nd(x)+'＋8＝'+fmt(l)+'℃'],['比较',cmp(l,5)]]},
  bottom(x,l,r,eq){return eq?'−3＋8＝5：清晨零下 3℃，记作 −3℃。':(l>5?'按 '+nd(x)+'℃ 算，中午到 '+fmt(l)+'℃ 了，比 5℃ 高 '+fmt(l-5)+'℃，把清晨气温调低一点。':'按 '+nd(x)+'℃ 算，中午只有 '+fmt(l)+'℃，比 5℃ 低 '+fmt(5-l)+'℃，把清晨气温调高一点。')},
  solveRows:[['题意','x＋8＝5'],['两边同时减 8','x＝5−8'],['答','x＝−3（零下 3℃）']],
  solveWhy:'两边同时减 8：x＝5−8＝−3，清晨零下 3℃，用负数 −3 表示。',
  tip:'零上记正、零下记负；“比中午低 8℃”是清晨比中午少 8，别把加减方向弄反。',
  v:{q:'今天中午气温 5 摄氏度，清晨比中午低 8 摄氏度。拖一拖滑杆，调清晨气温 x，让清晨气温加 8 等于中午的 5 摄氏度。',ok:'对啦！负 3 加 8 等于 5，清晨零下 3 摄氏度，记作负 3 摄氏度。',fin:'看解法：x 加 8 等于 5，两边同时减 8，x 等于 5 减 8 等于负 3。零下的温度用负数表示。'}},

 {grp:'A',kind:'1.1 偏差 · 中等',place:'水果批发市场 · 电子秤',title:'比标准 2500 g 少 30 g，记作多少？',
  source:'1.1 正数和负数 · 第 3 页',question:'水果批发市场：一筐橘子比标准质量 2500 g 少 30 g。滑杆调“记作 x g”，让电子秤正好显示 2470 g。',
  label:'记作 x 克',min:-80,max:80,step:10,start:0,answer:-30,
  stops:[[-80,'试 −80 g'],[-30,'试 −30 g'],[0,'试 0 g'],[50,'试 ＋50 g']],
  toggle:['看怎么解','回到摊位'],
  value:v=>'记作 '+(v>0?'＋':'')+nd(v)+' g',
  side(x){return [2500+x,2470]},
  rows(x,l){return [['标准质量','2500 g'],['记作 x','2500＋'+pn(x)+'＝'+fmt(l)+' g'],['比较',cmp(l,2470)]]},
  bottom(x,l,r,eq){return eq?'2500＋(−30)＝2470：比标准少 30 g，记作 −30 g。':(l>2470?'秤上显示 '+fmt(l)+' g，比 2470 g 重 '+fmt(l-2470)+' g，把偏差调小一点。':'秤上显示 '+fmt(l)+' g，比 2470 g 轻 '+fmt(2470-l)+' g，把偏差调大一点。')},
  solveRows:[['标准','2500 g'],['比标准少 30 g','记作 −30 g'],['验算','2500＋(−30)＝2470 g']],
  solveWhy:'以标准质量为基准，超出记正，不足记负：比标准少 30 g 就记作 −30 g，验算 2500 加负 30 等于 2470。',
  tip:'“少 30 g”记作 −30 g；算实际质量是 2500＋(−30)＝2470，不是 2500＋30。',
  v:{q:'水果批发市场：一筐橘子比标准质量 2500 克少 30 克。拖一拖滑杆调“记作 x 克”，让电子秤显示 2470 克。',ok:'对啦！2500 加负 30 等于 2470，比标准少 30 克，记作负 30 克。',fin:'看解法：以 2500 克为标准，超出记正，不足记负，少 30 克记作负 30 克。验算：2500 加负 30 等于 2470。'}},

 /* ---------- B · 1.2.1 有理数 / 1.2.2 数轴 ---------- */
 {grp:'B',kind:'1.2.1 有理数 · 基础',place:'超市货架 · 数卡',title:'哪一张是负分数？',type:'pick',
  source:'1.2.1 有理数 · 第 6 页',question:'超市货架上摆着四张数卡：−6、0、3.2、−5/2。哪一张是负分数？点一点。',
  eq:'−6　0　3.2　−5/2',answer:3,
  options:[
   {t:'−6',val:'负整数',sub:'−6 是负整数',cmp:'整数，不是分数',why:'−6 是负整数，属于整数，不是分数。'},
   {t:'0',val:'整数',sub:'0 是整数',cmp:'0 既不是正数也不是负数',why:'0 既不是正数也不是负数，也不是负分数。'},
   {t:'3.2',val:'正分数',sub:'3.2＝16/5',cmp:'是正分数，不是负的',why:'3.2 是正分数，符号是正的。'},
   {t:'−5/2',val:'负分数',sub:'−5/2 是负分数',cmp:'负分数 ✓',why:'−5/2 前面有负号、又是分数，是负分数。'}],
  l0:'原题',l1:'看符号',l2:'看类型',how:'先看符号，再看它是整数还是分数',
  liveNone:'还没选，点下面一张数卡试试',liveOk:'选对了：−5/2 是负分数 ✓',liveNo:'这张不是负分数，再想想',
  okFull:true,
  toggle:['看怎么解','回到数卡'],
  solveRows:[['按符号分','正有理数 · 0 · 负有理数'],['按类型分','整数（正整数、0、负整数）和分数'],['−5/2','带负号的分数 → 负分数']],
  solveWhy:'整数和分数统称有理数。−5/2 前面有负号又是分数，所以是负分数；−6 是负整数，0 是整数，3.2 是正分数。',
  tip:'先看符号，再看类型：带负号的分数才是负分数；0 既不是正数也不是负数。',
  v:{q:'超市货架上有四张数卡：负 6、0、3.2、负二分之五。哪一张是负分数？点一点下面的一张卡片。',ok:'选对了！负二分之五是负分数，它带着负号，又是分数。',fin:'看解法：整数和分数统称有理数。负 6 是负整数，0 是整数，3.2 是正分数，只有负二分之五既是负数又是分数。'}},

 {grp:'B',kind:'1.2.2 数轴 · 基础',place:'小区电梯',title:'从 3 层下降到地下 2 层',
  source:'1.2.2 数轴 · 第 9 页',question:'电梯现在在 3 层。0 层是地面，地下用负数表示：地下 2 层记作 −2 层。滑杆调“下降了几层”x：3－x＝−2。',
  label:'下降了几层',min:0,max:8,step:1,start:1,answer:5,
  stops:[[1,'试 1 层'],[3,'试 3 层'],[5,'试 5 层'],[8,'试 8 层']],
  toggle:['看怎么解','回到电梯'],
  value:v=>'下降 '+v+' 层',
  side(x){return [3-x,-2]},
  rows(x,l){return [['起点','3 层'],['下降 x 层','3−'+x+'＝'+fmt(l)+' 层'],['比较',cmp(l,-2)]]},
  bottom(x,l,r,eq){return eq?'3−5＝−2：下降 5 层，正好到地下 2 层，记作 −2 层。':(l>-2?'降到 '+fmt(l)+' 层，还没到地下 2 层，再多降一些。':'已经到 '+fmt(l)+' 层了，降过头了，少降一点。')},
  solveRows:[['地面','0 层'],['地下','用负数：地下 2 层 → −2 层'],['列式','3−x＝−2，x＝5']],
  solveWhy:'地面是 0 层，地下用负数：地下 2 层就是 −2 层。3 减 5 等于 −2，所以下降了 5 层。',
  tip:'0 是地面，地下记作负数：地下 2 层是 −2 层，不是 2 层。',
  v:{q:'小区电梯现在在 3 层。0 层是地面，地下 2 层记作负 2 层。拖一拖滑杆，调下降了几层 x，让 3 减 x 等于负 2。',ok:'对啦！3 减 5 等于负 2，下降了 5 层，正好到地下 2 层。',fin:'看解法：地面是 0 层，地下用负数表示。3 减 x 等于负 2，x 等于 5，下降了 5 层。'}},

 {grp:'B',kind:'1.2.2 数轴与移动 · 中等',place:'马路边的里程牌',title:'从 −2 km 走到 3 km，走了多远？',
  source:'1.2.2 数轴 · 第 10 页',question:'一条笔直的马路边立着里程牌：岗亭是原点 0，往东记为正，往西记为负。小明在 −2 km 处，向东走到 3 km 的公交站。滑杆调走了 x km：−2＋x＝3。',
  label:'向东走了几 km',min:0,max:10,step:1,start:1,answer:5,
  stops:[[1,'试 1 km'],[3,'试 3 km'],[5,'试 5 km'],[8,'试 8 km']],
  toggle:['看怎么解','回到马路'],
  value:v=>'走了 '+v+' km',
  side(x){return [-2+x,3]},
  rows(x,l){return [['出发','−2 km'],['向东走 x km','−2＋x＝'+fmt(l)+' km'],['比较',cmp(l,3)]]},
  bottom(x,l,r,eq){return eq?'−2＋5＝3：从 −2 km 向东走 5 km，正好到 3 km 的公交站。':(l<3?'才到 '+fmt(l)+' km，离 3 km 还差 '+fmt(3-l)+' km，再往前走。':'走到 '+fmt(l)+' km 了，超过 3 km '+fmt(l-3)+' km，往回退一点。')},
  solveRows:[['数轴','岗亭 0，西负东正'],['移动','向右加、向左减：−2＋x＝3'],['解','x＝3−(−2)＝5']],
  solveWhy:'数轴上向右移动数变大：−2＋x＝3，x＝3＋2＝5，走了 5 km。',
  tip:'数轴上向右移用加法；两点间距离＝右边数减左边数：3−(−2)＝5。',
  v:{q:'马路边立着里程牌：岗亭是原点 0，往东为正。小明在负 2 千米处，向东走到 3 千米的公交站。拖一拖滑杆，调走了几千米 x，让负 2 加 x 等于 3。',ok:'对啦！负 2 加 5 等于 3，从负 2 千米走到 3 千米，一共走了 5 千米。',fin:'看解法：数轴上向右移动用加法，负 2 加 x 等于 3，x 等于 3 减负 2 等于 5 千米。'}},

 /* ---------- C · 1.2.3 相反数 / 1.2.4 绝对值 ---------- */
 {grp:'C',kind:'1.2.3 相反数 · 基础',place:'家庭记账本',title:'支出 x 元和 ＋4 元收入互为相反数',
  source:'1.2.3 相反数 · 第 11 页',question:'妈妈手机记账：收入 4 元记作 ＋4 元。今天有一笔支出记作 x 元，它和 ＋4 元正好互为相反数。滑杆调 x：−x＝4。',
  label:'这笔支出记作',min:-8,max:8,step:1,start:0,answer:-4,
  stops:[[-8,'试 −8'],[4,'试 ＋4'],[-4,'试 −4'],[8,'试 ＋8']],
  toggle:['看怎么解','回到账本'],
  value:v=>(v>0?'＋':'')+nd(v)+' 元',
  side(x){return [-x,4]},
  rows(x,l){return [['一笔收入','＋4 元'],['支出记作 x','它的相反数 −('+pn(x)+')＝'+fmt(l)],['比较',cmp(l,4)]]},
  bottom(x,l,r,eq){return eq?'−(−4)＝4：支出 4 元记作 −4 元，它和 ＋4 元互为相反数。':(l<4?'−('+nd(x)+')＝'+fmt(l)+'，离 ＋4 还差，换一个相反的符号再试。':'−('+nd(x)+')＝'+fmt(l)+'，不是 ＋4，把 x 换成正对面的数。')},
  solveRows:[['相反数','只有符号不同的两个数'],['题意','−x＝4'],['解','x＝−4']],
  solveWhy:'收支方向相反、金额相同，记作互为相反数：−x＝4，所以 x＝−4，这笔支出记作 −4 元。',
  tip:'相反数只有符号不同：−4 与 ＋4 互为相反数；0 的相反数是 0。',
  v:{q:'家庭记账本上，收入 4 元记作正 4 元。今天这笔支出记作 x 元，它和正 4 元互为相反数。拖一拖滑杆调 x，让负 x 等于 4。',ok:'对啦！负负 4 等于 4，支出 4 元记作负 4 元，和正 4 元互为相反数。',fin:'看解法：相反数只有符号不同。负 x 等于 4，所以 x 等于负 4，这笔支出记作负 4 元。'}},

 {grp:'C',kind:'1.2.3 多重符号 · 中等',place:'冷库门口 · 记录单',title:'记录单上写着 −(−5)℃',type:'pick',
  source:'1.2.3 多重符号 · 第 12 页',question:'冷库门口的温度记录单上写着 −(−5)℃，实际是多少摄氏度？点一点。',
  eq:'−(−5)℃ ＝ ？',answer:0,
  options:[
   {t:'5℃',val:'负负得正',sub:'−(−5)＝5',cmp:'两个负号 → 正 ✓',why:'−(−5)＝5：两个负号相遇得正，冷库实际是 5℃。'},
   {t:'−5℃',val:'',sub:'−(−5)＝−5',cmp:'少看了一个负号',why:'−(−5) 有两个负号，负负得正，结果是 5，不是 −5。'},
   {t:'0℃',val:'',sub:'',cmp:'',why:'−(−5) 表示 −5 的相反数，是 5，不是 0。'},
   {t:'−10℃',val:'',sub:'',cmp:'',why:'两个负号相互抵消，结果要变号：−(−5)＝5。'}],
  l0:'原式',l1:'数负号',l2:'定符号',how:'−(−5) 表示 −5 的相反数',
  liveNone:'还没选，点下面一个温度试试',liveOk:'选对了：−(−5)＝5℃ ✓',liveNo:'再数一数负号的个数',
  okFull:true,
  toggle:['看怎么解','回到记录单'],
  solveRows:[['数负号','−(−5) 里有两个负号'],['规律','奇数个负号为负，偶数个为正'],['答','−(−5)＝5']],
  solveWhy:'−(−5) 表示 −5 的相反数，负负得正：−(−5)＝5℃，所以实际是 5℃。',
  tip:'多重符号看负号个数：奇数个结果为负，偶数个为正。−(−5) 有 2 个负号，得正 5。',
  v:{q:'冷库门口的温度记录单上写着：负，括号，负 5，括号，摄氏度。它实际是多少摄氏度？点一点。',ok:'选对了！负负得正，负的负 5 等于 5 摄氏度。',fin:'看解法：负的负 5 表示负 5 的相反数。两个负号，偶数个，结果为正，所以等于 5 摄氏度。'}},

 {grp:'C',kind:'1.2.4 绝对值 · 基础',place:'海边 · 水下机器人',title:'从 −6 米升到海面 0 米',
  source:'1.2.4 绝对值 · 第 13 页',question:'水下遥控机器人停在 −6 米（海面下 6 米，海面是 0 米）。要回到海面 0 米，它得上升 x 米。滑杆调 x：−6＋x＝0。',
  label:'上升几米',min:0,max:10,step:1,start:1,answer:6,
  stops:[[2,'试 2 米'],[4,'试 4 米'],[6,'试 6 米'],[9,'试 9 米']],
  toggle:['看怎么解','回到海边'],
  value:v=>'上升 '+v+' 米',
  side(x){return [-6+x,0]},
  rows(x,l){return [['现在位置','−6 米'],['上升 x 米','−6＋x＝'+fmt(l)+' 米'],['比较',cmp(l,0)]]},
  bottom(x,l,r,eq){return eq?'−6＋6＝0：上升 6 米回到海面，|−6|＝6。':(l<0?'还在水下 '+fmt(-l)+' 米，再多升一些。':'已经升到海面以上 '+fmt(l)+' 米了，少升一点。')},
  solveRows:[['位置','−6 米'],['到海面 0 米','−6＋x＝0'],['距离','x＝6＝|−6|']],
  solveWhy:'−6 米到海面 0 米的距离就是 −6 的绝对值：|−6|＝6，所以要上升 6 米。',
  tip:'绝对值是数轴上的点到原点的距离，距离总是正的：|−6|＝6。',
  v:{q:'水下遥控机器人停在负 6 米，海面是 0 米。拖一拖滑杆，调上升几米 x，让负 6 加 x 等于 0。',ok:'对啦！负 6 加 6 等于 0，上升 6 米回到海面，负 6 的绝对值就是 6。',fin:'看解法：负 6 到 0 的距离就是负 6 的绝对值，等于 6。所以上升 6 米回到海面。'}},

 {grp:'C',kind:'1.2.4 绝对值的性质 · 中等',place:'冷链车 · 温度记录仪',title:'|m|＝10，且 m 是负数',type:'pick',
  source:'1.2.4 绝对值的性质 · 第 13 页',question:'冷链车的温度记录仪显示：某时刻温度记作 m℃，|m|＝10，且 m 是负数。m 是多少？点一点。',
  eq:'|m|＝10，m＜0',answer:0,
  options:[
   {t:'−10',val:'负的那个',sub:'|m|＝10 且 m＜0',cmp:'m＝−10 ✓',why:'|m|＝10 时 m 是 10 或 −10；m 是负数，所以 m＝−10。'},
   {t:'10',val:'',sub:'10 是正数',cmp:'和“m 是负数”不符',why:'10 的绝对值确实是 10，但它是正数，不符合 m 是负数的条件。'},
   {t:'±10',val:'',sub:'少了“负数”这个条件',cmp:'条件说 m＜0',why:'|m|＝10 有两个数，但题目又说 m 是负数，只能取 −10。'},
   {t:'0',val:'',sub:'|0|＝0',cmp:'|0| 不是 10',why:'0 的绝对值是 0，不是 10。'}],
  l0:'条件',l1:'先解绝对值',l2:'再用负数筛选',how:'|m|＝10 表示 m 到 0 的距离是 10',
  liveNone:'还没选，点下面一个数试试',liveOk:'选对了：m＝−10 ✓',liveNo:'别忘了 m 是负数这个条件',
  okFull:true,
  toggle:['看怎么解','回到车厢'],
  solveRows:[['绝对值','|m|＝10 → m＝10 或 −10'],['再加条件','m＜0 → 取负的那个'],['答','m＝−10']],
  solveWhy:'绝对值为 10 的数有两个：10 和 −10。m 是负数，所以 m＝−10。',
  tip:'绝对值等于 10 的数有两个（±10），还要看“m 是负数”这个条件来筛。',
  v:{q:'冷链车的温度记录仪显示：温度记作 m 摄氏度，m 的绝对值等于 10，而且 m 是负数。m 是多少？点一点。',ok:'选对了！绝对值等于 10 的数有 10 和负 10，m 是负数，所以 m 等于负 10。',fin:'看解法：m 的绝对值等于 10，说明 m 是 10 或负 10；又因为 m 小于 0，所以 m 等于负 10。'}},

 /* ---------- D · 1.2.5 大小比较 / 数学活动 ---------- */
 {grp:'D',kind:'1.2.5 大小比较 · 基础',place:'两座城市的温度牌',title:'广州比哈尔滨高多少度？',
  source:'1.2.5 有理数的大小比较 · 第 15 页',question:'同一天：哈尔滨 −7℃，广州 3℃。滑杆调温差 x：哈尔滨气温 ＋ x ＝ 广州气温。',
  label:'广州比哈尔滨高几度',min:0,max:20,step:1,start:2,answer:10,
  stops:[[4,'试 4℃'],[10,'试 10℃'],[14,'试 14℃'],[18,'试 18℃']],
  toggle:['看怎么解','回到温度牌'],
  value:v=>'高 '+v+'℃',
  side(x){return [-7+x,3]},
  rows(x,l){return [['哈尔滨','−7℃'],['升高 x℃','−7＋x＝'+fmt(l)+'℃'],['比较',cmp(l,3)]]},
  bottom(x,l,r,eq){return eq?'−7＋10＝3：广州比哈尔滨高 10℃。':(l<3?'升高 '+x+'℃ 才到 '+fmt(l)+'℃，还没到 3℃，再加一点。':'升高 '+x+'℃ 到 '+fmt(l)+'℃ 了，超过广州的温度，减一点。')},
  solveRows:[['两数','−7 与 3'],['温差','3−(−7)＝3＋7'],['答','10℃']],
  solveWhy:'哈尔滨 −7℃，广州 3℃。温差等于大数减小数：3−(−7)＝10℃，广州比哈尔滨高 10℃。',
  tip:'正数大于 0，0 大于负数；算温差用“大数减小数”：3−(−7)＝10。',
  v:{q:'同一天，哈尔滨是负 7 摄氏度，广州是 3 摄氏度。拖一拖滑杆调温差 x，让负 7 加 x 等于 3。',ok:'对啦！负 7 加 10 等于 3，广州比哈尔滨高 10 摄氏度。',fin:'看解法：负数小于正数。温差等于大数减小数：3 减负 7 等于 3 加 7 等于 10 摄氏度。'}},

 {grp:'D',kind:'1.2.5 两个负数比较 · 中等',place:'地理课 · 海拔牌',title:'艾丁湖和死海，哪个海拔高？',type:'pick',
  source:'1.2.5 两个负数比较 · 第 15 页',question:'艾丁湖是中国陆地最低点，海拔约 −154 m；死海湖面海拔约 −430 m。哪个海拔高？点一点。',
  eq:'−154 m　−430 m',answer:0,
  options:[
   {t:'−154 m',val:'更高',sub:'|−154|＝154，|−430|＝430',cmp:'154＜430 → −154＞−430 ✓',why:'|−154|＝154，|−430|＝430；绝对值小的反而大，所以 −154＞−430，艾丁湖海拔高。'},
   {t:'−430 m',val:'',sub:'|−430| 更大',cmp:'绝对值大的负数反而小',why:'−430 的绝对值 430 更大，两个负数里绝对值大的反而小，所以 −430 更低。'},
   {t:'154 m',val:'',sub:'正数',cmp:'题目给的是 −154',why:'154 m 是正海拔，不是题里的数。'},
   {t:'430 m',val:'',sub:'正数',cmp:'题目给的是 −430',why:'430 m 是正海拔，不是题里的数。'}],
  l0:'两数',l1:'先求绝对值',l2:'再比较',how:'两个负数比大小：绝对值大的反而小',
  liveNone:'还没选，点下面一张海拔牌',liveOk:'选对了：−154＞−430 ✓',liveNo:'先算两个数的绝对值再比',
  okFull:true,
  toggle:['看怎么解','回到海拔牌'],
  solveRows:[['两数','−154 与 −430'],['绝对值','|−154|＝154，|−430|＝430'],['比较','154＜430，所以 −154＞−430']],
  solveWhy:'两个负数比较，绝对值大的反而小：|−430| 比 |−154| 大，所以 −430 更小，−154 m 海拔高。',
  tip:'两个负数比较：先比绝对值，绝对值大的反而小。−154 比 −430 高。',
  v:{q:'艾丁湖是中国陆地最低点，海拔约负 154 米；死海湖面海拔约负 430 米。哪个海拔高？点一点。',ok:'选对了！负 154 的绝对值小，所以负 154 比负 430 大，艾丁湖海拔高。',fin:'看解法：两个负数比较，先算绝对值。负 154 的绝对值是 154，负 430 的绝对值是 430，154 小于 430，所以负 154 大于负 430。'}},

 {grp:'D',kind:'数学活动 · 提升',place:'教室白板 · 猜数游戏',title:'猜 0 说“小了”，再猜 25 说“大了”',type:'pick',
  source:'数学活动 · 第 20 页',question:'老师心里想了一个 −50 到 50 之间的整数。第一次猜 0，老师说“小了”；再猜 25，老师说“大了”。这个数最大可能是多少？',
  eq:'−50 ≤ 答案 ≤ 50',answer:0,
  options:[
   {t:'24',val:'最大整数',sub:'0＜答案＜25',cmp:'最大取 24 ✓',why:'比 0 大、比 25 小，最大整数是 24。'},
   {t:'25',val:'',sub:'',cmp:'25 已经“大了”',why:'猜 25 老师说“大了”，说明答案比 25 小，不能是 25。'},
   {t:'0',val:'',sub:'',cmp:'0 也“小了”',why:'猜 0 时老师说“小了”，说明答案比 0 大，不是 0。'},
   {t:'−1',val:'',sub:'',cmp:'比 0 还小',why:'−1 比 0 还小，猜“小了”说明答案在 0 的右边。'}],
  l0:'猜 0 → 小了',l1:'猜 25 → 大了',l2:'缩小范围',how:'“小了”抬高下限，“大了”压低上界',
  liveNone:'还没选，点下面一个数试试',liveOk:'选对了：最大是 24 ✓',liveNo:'把两个“小了大”翻译成大小关系',
  okFull:true,
  toggle:['看怎么解','回到白板'],
  solveRows:[['猜 0 → 小了','答案 ＞ 0'],['猜 25 → 大了','答案 ＜ 25'],['取最大整数','24']],
  solveWhy:'“小了”说明答案比 0 大，“大了”说明答案比 25 小：0＜答案＜25，最大整数是 24。',
  tip:'每次猜中间数，范围砍一半；“小了”抬高下限，“大了”压低上界。',
  v:{q:'老师心里想了一个负 50 到 50 之间的整数。第一次猜 0，老师说小了；再猜 25，老师说大了。这个数最大可能是多少？点一点。',ok:'选对了！答案比 0 大、比 25 小，最大整数是 24。',fin:'看解法：猜 0 说小了，说明答案大于 0；猜 25 说大了，说明答案小于 25。0 到 25 之间最大的整数是 24。'}},

 /* ---------- B · 1.2.2 数轴（补） ---------- */
 {grp:'B',kind:'1.2.2 数轴 · 基础',place:'课桌上的纸带 · 数轴三要素',title:'原点、正方向、单位长度，一个也不能少',
  source:'1.2.2 数轴 · 第 9 页',question:'课桌上贴着一条纸带：左端标了红刻度原点 0，右端画了箭头表示正方向，每一格一样长。点 P 从原点出发向右走 x 格。滑杆调点 P 的数 x，让它正好落在 3 上。',
  label:'点 P 从原点向右走几格',min:0,max:6,step:1,start:0,answer:3,
  stops:[[0,'试 0'],[1,'试 1'],[3,'试 3'],[6,'试 6']],
  toggle:['看怎么解','回到纸带'],
  value:v=>'点 P：'+nd(v),
  side(x){return [x,3]},
  rows(x,l){return [['原点','0（红色刻度）'],['点 P 向右走 '+nd(x)+' 格','位置 ＝ '+nd(x)],['比较',cmp(l,3)]]},
  bottom(x,l,r,eq){return eq?'0 向右数 3 格就是 3：点 P 正好落在 3 上。':(l<3?'点 P 在 '+nd(x)+'，还在 3 的左边，把 x 调大一点。':'点 P 在 '+nd(x)+'，跑到 3 的右边去了，把 x 调小一点。')},
  solveRows:[['三要素','原点 0 · 向右的正方向（箭头）· 统一的单位长度（每格一样长）'],['找 3','从原点向右数 3 格'],['答','x＝3']],
  solveWhy:'数轴三要素：原点、正方向、单位长度。从原点 0 向右数 3 格的点表示 3，所以 x＝3。',
  tip:'画数轴三要素缺一不可；向右为正，格距相等。数轴上右边的数总比左边的大。',
  v:{q:'课桌上的纸带是一条数轴：有原点 0，右边有箭头表示正方向，每一格一样长。点 P 从原点向右走 x 格。拖滑杆，让点 P 正好落在 3 上。',ok:'对啦！从原点向右数 3 格就是 3，点 P 表示 3。',fin:'看解法：数轴要有原点、正方向和单位长度。从原点 0 向右数 3 个格，这个点就表示 3，所以 x 等于 3。'}}
];

/* ---------- 状态 ---------- */
const qs=new URLSearchParams(location.search);
let i=0,extra=false,large=false,playing=false,raf=0,elapsed=0,drag=null,picked=-1;
const PFX=models.map((_,k)=>'lb'+k);
const VOICE=window.LAB_LINES||{};
const audio=new Audio(); audio.preload='none';
let solved=false,pendingFin=false,allFinPlayed=false;
const doneMap=(()=>{try{return JSON.parse(localStorage.getItem('ch1lab.done1')||'{}')||{}}catch(e){return {}}})();
function saveDone(){try{localStorage.setItem('ch1lab.done1',JSON.stringify(doneMap))}catch(e){}}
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
 if(pendingFin){pendingFin=false;voicePlay('lb.fin')}});
audio.addEventListener('error',()=>{const b=$('say');if(b)b.classList.remove('on')});
const KEY='ch1lab.last1';
try{const s=Number(localStorage.getItem(KEY));if(Number.isInteger(s)&&s>=0&&s<models.length)i=s}catch(e){}
const qm=qs.get('m');if(qm!==null&&Number.isInteger(+qm)&&+qm>=0&&+qm<models.length)i=+qm;

const scene=$('draw'),slider=$('drag');
const cur=()=>models[i];
const valueOf=v=>+v;

function calc(x,e){
 const t=cur();
 if(t.type==='pick'){
  const p=picked,ok=(p===t.answer),o=p>=0?t.options[p]:null;
  return {x,p,l:0,r:0,d:0,eq:ok,
   live:p<0?(t.liveNone||'还没选，点下面一个数试试'):(ok?(t.liveOk||'选对了，它就是方程的解 ✓'):(t.liveNo||'左边不等于右边，还不是解')),
   rows:e?t.solveRows:(p<0?[[t.l0||'原方程',t.eq],[t.l1||'怎么检验',t.how||'把数代进去，算出左边，再和右边比']]:[[t.l0||'原方程',t.eq],[t.l1||'代进去',o.sub],[t.l2||'比一比',o.cmp]]),
   bottom:e?t.solveWhy:(p<0?t.tip:(ok?(t.okFull?o.why:('对啦！'+o.sub+'，左边等于右边，'+o.t+' 是方程的解。')):o.why)),
   tip:t.tip};
 }
 const [l,r]=t.side(x),d=Math.round((l-r)*1000)/1000,eq=Math.abs(d)<1e-6;
 return {x,l,r,d,eq,
  live:eq?'两边相等 ✓':(d>0?'左边多 '+fmt(d):'右边多 '+fmt(-d)),
  rows:e?t.solveRows:t.rows(x,l,r),
  bottom:e?t.solveWhy:t.bottom(x,l,r,eq),
  tip:t.tip};
}
let value=0;
function buildChoices(){
 const t=cur(),box=$('choices');box.innerHTML='';
 if(t.type==='pick'){
  t.options.forEach((o,k)=>{
   const b=document.createElement('button');b.type='button';b.textContent=o.t;
   b.onclick=()=>{stop();picked=k;stage();if(k===t.answer&&!extra)onSolved();else voicePlay(PFX[i]+(extra?'.fin':'.q'))};
   box.appendChild(b);
  });
  return;
 }
 t.stops.forEach(([v,label])=>{
  const b=document.createElement('button');b.type='button';b.textContent=label;
  b.onclick=()=>{stop();set(v,true)};
  box.appendChild(b);
 });
}
function stage(){
 const t=cur(),c=calc(value,extra);
 scene.innerHTML=window.LabArt.art(i,t,c,extra);
 scene.setAttribute('aria-label',t.place+'。'+(t.value?t.value(value):t.title)+'。'+c.live);
 $('now').textContent=c.live;
 $('work').innerHTML=c.rows.map(rw=>'<div class="working"><span>'+rw[0]+'</span><b>'+rw[1]+'</b></div>').join('');
 $('conclusion').textContent=c.bottom;
 $('hint').textContent=c.tip;
 $('switch').textContent=t.toggle[extra?1:0];
 $('switch').setAttribute('aria-pressed',String(extra));
 if(t.type==='pick'){
  [...$('choices').children].forEach((el,j)=>{el.setAttribute('aria-pressed',String(j===c.p));el.textContent=t.options[j].t+(j===c.p?'　'+t.options[j].val:'');});
  $('now').textContent=c.live;

  return;
 }
 slider.min=t.min;slider.max=t.max;slider.step=t.step;slider.value=value;
 slider.style.setProperty('--pos',100*(value-t.min)/(t.max-t.min)+'%');
 slider.setAttribute('aria-valuetext',t.value(value));
 $('value').textContent=t.value(value);
 $('sliderTitle').textContent=t.label;
 [...$('choices').children].forEach((el,j)=>el.setAttribute('aria-pressed',String(t.stops[j][0]===value)));

}
function set(v,manual){
 const t=cur();if(t.type==='pick')return;
 const num=Math.max(t.min,Math.min(t.max,t.min+Math.round((v-t.min)/t.step)*t.step));
 if(!Number.isFinite(num))return;
 if(value!==num||manual){value=num;stage()}
 if(manual)checkAttempt()
}
function checkAttempt(){
 if(cur().type!=='pick'&&!extra&&calc(value,false).eq)onSolved()
}
function onSolved(){
 solved=true;
 doneMap[i]=1;saveDone();
 if(Object.keys(doneMap).length>=models.length&&!allFinPlayed){allFinPlayed=true;pendingFin=true}
 voicePlay(PFX[i]+'.ok');
}
let promptTimer;
function applyModel(k){
 clearTimeout(promptTimer);
 stop();voiceStop();i=(k+models.length)%models.length;extra=false;solved=false;pendingFin=false;picked=-1;
 const t=cur();
 try{history.replaceState(null,'','?m='+i)}catch{}
 document.body.setAttribute('data-grp',t.grp);
 document.body.setAttribute('data-type',t.type==='pick'?'pick':'slide');
 value=t.start;
 $('kind').textContent=t.kind;$('title').textContent=t.title;
 $('source').textContent=t.source;$('question').textContent=t.question;
 buildChoices();$('play').innerHTML='<svg><use href="#resume"/></svg>演示';
 stage();try{localStorage.setItem(KEY,String(i))}catch(e){}
 $('say').classList.remove('nudge');
 promptTimer=setTimeout(function(){const L=VOICE[PFX[i]+'.q'];if(L&&L.f&&!solved&&!playing&&!extra&&audio.paused&&!$('menu').open)voicePlay(PFX[i]+'.q')},320);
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
 const t=cur(),span=t.max-t.min;
 if(span<=0)return;
 const startT=performance.now()-elapsed,t0=value>=t.max?t.min:value;
 playing=true;playLabel();
 const secs=Math.min(5.4,1.8+span*0.24)*1000;
 function step(now){
  if(!playing)return;
  const dt=performance.now()-startT;
  const prog=Math.min(1,dt/secs);
  const v=Math.round((t.min+(t.max-t.min)*prog-t.min)/t.step)*t.step+t.min;
  if(v!==value){value=Math.max(t.min,Math.min(t.max,v));stage()}
  elapsed=dt;
  if(prog>=1){playing=false;elapsed=0;playLabel();return}
  raf=requestAnimationFrame(step);
 }
 raf=requestAnimationFrame(step);
}

/* ---------- 事件 ---------- */
slider.addEventListener('input',()=>{stop();set(+slider.value,false)});
slider.addEventListener('change',checkAttempt);
$('restore').onclick=()=>{stop();set(cur().start,false)};
$('play').onclick=run;
$('switch').onclick=()=>{stop();voiceStop();extra=!extra;solved=false;stage();
 setTimeout(function(){voicePlay(extra?PFX[i]+'.fin':PFX[i]+'.q')},60);
};
$('say').onclick=()=>{
 if(!audio.paused){voiceStop();return}
 const b=$('say');b.classList.remove('nudge');
 const c=calc(value,extra);
 let id;
 if(extra) id=PFX[i]+'.fin';
 else if(c.eq) id=PFX[i]+'.ok';
 else id=PFX[i]+'.q';
 voicePlay(id);
};
$('prev').onclick=()=>applyModel(i-1);
$('next').onclick=()=>applyModel(i+1);
$('choose').onclick=()=>{stop();voiceStop();buildMenu();$('menu').showModal()};
$('close').onclick=()=>$('menu').close();
$('menu').addEventListener('click',e=>{if(e.target===$('menu'))$('menu').close()});
$('zoom').onclick=()=>{large=!large;$('experiment').classList.toggle('large',large);$('zoom').setAttribute('aria-pressed',String(large))};

/* 拖动画面：左右拖 = 调滑杆 */
scene.addEventListener('pointerdown',e=>{
 if(cur().type==='pick')return;
 stop();
 const t=cur(),rect=scene.getBoundingClientRect();
 drag={x:e.clientX,v:value,w:rect.width,t};
 try{scene.setPointerCapture(e.pointerId)}catch(err){}
});
scene.addEventListener('pointermove',e=>{
 if(!drag)return;
 const dv=Math.round((e.clientX-drag.x)/Math.max(60,drag.w)*(drag.t.max-drag.t.min));
 if(dv)drag.moved=true;set(drag.v+dv,false);
});
const endDrag=e=>{if(drag?.moved&&e.type==='pointerup')checkAttempt();drag=null};
scene.addEventListener('pointerup',endDrag);
scene.addEventListener('pointercancel',endDrag);
window.addEventListener('keydown',e=>{
 if(e.target===slider||$('menu').open)return;
 if(e.key==='ArrowLeft'){stop();set(value-cur().step,true)}
 else if(e.key==='ArrowRight'){stop();set(value+cur().step,true)}
});

function buildMenu(){
 const box=$('lessons');box.innerHTML='';
 const GROUPS=[['A','1.1 正数和负数'],['B','有理数与数轴 · 1.2.1–1.2.2'],['C','相反数与绝对值 · 1.2.3–1.2.4'],['D','大小比较与数学活动 · 1.2.5']];
 let g='';
 models.forEach((m,k)=>{
  if(m.grp!==g){g=m.grp;const h=document.createElement('div');h.className='grp';h.textContent=GROUPS.find(x=>x[0]===g)[1];box.appendChild(h)}
  const b=document.createElement('button');b.type='button';
  b.innerHTML=m.title+'<span>'+m.kind+(doneMap[k]?' · 已试对':'')+'</span>';
  if(k===i)b.setAttribute('aria-current','true');
  b.onclick=()=>{$('menu').close();applyModel(k)};
  box.appendChild(b);
 });
 const a=document.createElement('a');a.href='../../everyday/?c=1';
 a.className='to-life';a.textContent='去生活里的数学（第一章）→';
 box.appendChild(a);
}

window.addEventListener('pagehide',()=>{clearTimeout(promptTimer);stop();voiceStop()});
applyModel(i);
})();
