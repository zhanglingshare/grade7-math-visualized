/* 第二章 · 运算实验室：17 个关卡：冷库出库、文具店四笔账、冰箱冷冻室、手机零钱账单、超市冷库、裁布条、物流仓库、水库放水、冷库降温速度、自驾油箱、折纸、游戏厅计分、光速、快递电子秤、三阶幻方、生鲜台秤（精确到 0.01）、文具店成套买（乘法分配律）。
   沿用「生活里的数学」的交互与浅色暖调：拖滑杆或点选，场景、板书、易错提醒跟着一起变 */
(()=>{
'use strict';
const $=k=>document.getElementById(k);
const fmt=n=>{const v=Math.round(n*100)/100;return String(v).replace('-','−')};
const cmp=(a,b)=>{const d=Math.round((a-b)*1000)/1000;return fmt(a)+(d===0?' ＝ ':(d>0?' ＞ ':' ＜ '))+fmt(b)};
const pn=v=>v<0?'('+String(v).replace('-','−')+')':String(v);
const nd=v=>String(v).replace('-','−');
const CHNAME='第二章';
const models=[
 /* ---------- A · 2.1 加减法 ---------- */
 {grp:'A',kind:'2.1.1 加法法则 · 基础',place:'超市冷库 · 出库单',title:'上午出库 5 箱，下午又出库 x 箱',
  source:'2.1.1 有理数的加法 · 第 25 页',question:'超市冷库上午出库 5 箱（记作 −5 箱），下午的变动记作 x 箱。两天库存一共变化 −8 箱。滑杆调下午的变动 x：−5＋x＝−8。',
  label:'下午的变动',min:-8,max:8,step:1,start:2,answer:-3,
  stops:[[-6,'试 −6 箱'],[-3,'试 −3 箱'],[0,'试 0 箱'],[3,'试 ＋3 箱']],
  toggle:['看怎么解','回到冷库'],
  value:v=>'下午 '+((v>0)?'＋':'')+nd(v)+' 箱',
  side(x){return [-5+x,-8]},
  rows(x,l){return [['上午出库 5 箱','记作 −5'],['下午变化 x','−5＋'+pn(x)+'＝'+fmt(l)],['两天合计 −8','比较 '+cmp(l,-8)]]},
  bottom(x,l,r,eq){return eq?'−5＋(−3)＝−8：下午又出库 3 箱，两天一共出库 8 箱。':('−5＋('+nd(x)+')＝'+fmt(l)+'，'+(l>-8?'还差 '+fmt(l+8)+' 箱到 −8，把下午的变动调小一点。':'比 −8 还少 '+fmt(-8-l)+' 箱，调大一点。'))},
  solveRows:[['原式','−5＋x＝−8'],['两边同时加 5','x＝−8＋5'],['答','x＝−3（下午出库 3 箱）']],
  solveWhy:'−5＋x＝−8，两边同时加 5：x＝−8＋5＝−3。下午又出库 3 箱，同号相加结果取负号。',
  tip:'同号相加取相同符号：两次都是出库，结果还是负数，−5＋(−3)＝−8。',
  v:{q:'超市冷库上午出库 5 箱，记作负 5 箱。下午的变动记作 x 箱，两天库存一共变化负 8 箱。拖一拖滑杆调 x，让负 5 加 x 等于负 8。',ok:'对啦！负 5 加负 3 等于负 8，下午又出库 3 箱。',fin:'看解法：负 5 加 x 等于负 8，两边同时加 5，x 等于负 8 加 5 等于负 3。同号相加取相同符号。'}},

 {grp:'A',kind:'2.1.1 加法运算律 · 中等',place:'校门口文具店 · 收款记录',title:'四笔账，怎样算最快？',type:'pick',
  source:'2.1.1 加法交换律、结合律 · 第 28 页',question:'校门口文具店今天四笔账：收入 16 元、支出 25 元、收入 24 元、支出 35 元，合计多少元？点一点。',
  eq:'16＋(−25)＋24＋(−35)＝？',answer:0,
  options:[
   {t:'−20 元',val:'同号凑整',sub:'(16＋24)＋(−25−35)＝40−60',cmp:'＝−20 元 ✓',why:'把收入凑一起、支出凑一起：(16＋24)＋[(−25)＋(−35)]＝40＋(−60)＝−20 元。'},
   {t:'−40 元',val:'',sub:'',cmp:'25＋35 算成 80 了吗',why:'(−25)＋(−35)＝−60，不是 −80；40−60＝−20。'},
   {t:'20 元',val:'',sub:'',cmp:'漏了负号',why:'支出比收入多 20 元，结果应为负数 −20 元。'},
   {t:'−16 元',val:'',sub:'',cmp:'',why:'收入 16＋24＝40，支出 25＋35＝60，40＋(−60)＝−20。'}],
  l0:'四个数',l1:'同号先凑整',l2:'再相加',how:'交换律、结合律把同号的数凑在一起',
  liveNone:'还没选，点下面一个结果试试',liveOk:'选对了：−20 元 ✓',liveNo:'把同号的数先凑在一起',
  okFull:true,toggle:['看怎么解','回到收款记录'],
  solveRows:[['凑整','(16＋24)＋[(−25)＋(−35)]'],['算','40＋(−60)'],['答','−20 元']],
  solveWhy:'用加法交换律、结合律把同号的数凑在一起：(16＋24)＋[(−25)＋(−35)]＝40＋(−60)＝−20 元。',
  tip:'同号先凑整、异号再抵消，比从左往右硬算不容易错。',
  v:{q:'校门口文具店今天四笔账：收入 16 元，支出 25 元，收入 24 元，支出 35 元，合计多少元？点一点。',ok:'选对了！同号凑整，16 加 24 得 40，负 25 加负 35 得负 60，40 减 60 等于负 20 元。',fin:'看解法：用加法交换律和结合律，把收入凑一起、支出凑一起，16 加 24 得 40，负 25 加负 35 得负 60，40 加负 60 等于负 20 元。'}},

 {grp:'A',kind:'2.1.2 减法法则 · 基础',place:'厨房 · 冰箱温度',title:'冷藏 3℃、冷冻 −3℃，温差多少？',
  source:'2.1.2 有理数的减法 · 第 31 页',question:'厨房冰箱：冷藏室 3℃，冷冻室 −3℃。滑杆调温差 x：3−x＝−3。',
  label:'冷藏室比冷冻室高几度',min:0,max:12,step:1,start:1,answer:6,
  stops:[[2,'试 2℃'],[6,'试 6℃'],[9,'试 9℃'],[12,'试 12℃']],
  toggle:['看怎么解','回到厨房'],
  value:v=>'高 '+v+'℃',
  side(x){return [3-x,-3]},
  rows(x,l){return [['冷藏室','3℃'],['减去温差 x','3−'+x+'＝'+fmt(l)+'℃'],['比较',cmp(l,-3)]]},
  bottom(x,l,r,eq){return eq?'3−6＝−3：冷藏室比冷冻室高 6℃，3−6 变成负数。':('3−'+x+'＝'+fmt(l)+'℃，'+(l>-3?'还没到 −3℃，把温差调大一点。':'比 −3℃ 还低，调小一点。'))},
  solveRows:[['原式','3−x＝−3'],['移项变加','x＝3−(−3)'],['答','x＝6（℃）']],
  solveWhy:'3 减 x 等于 −3，x＝3−(−3)＝6。减去一个负数，等于加上它的相反数。',
  tip:'减去一个数等于加上它的相反数：3−(−3)＝3＋3＝6。',
  v:{q:'厨房冰箱里，冷藏室是 3 摄氏度，冷冻室是负 3 摄氏度。拖一拖滑杆调温差 x，让 3 减 x 等于负 3。',ok:'对啦！3 减 6 等于负 3，冰箱冷藏室比冷冻室高 6 摄氏度。',fin:'看解法：3 减 x 等于负 3，x 等于 3 减负 3。减去一个负数等于加上它的相反数，3 加 3 等于 6 摄氏度。'}},

 {grp:'A',kind:'2.1.2 加减混合 · 中等',place:'手机 · 零钱账单',title:'前三笔对上了，最后一笔扣多少？',
  source:'2.1.2 加减混合运算 · 第 32 页',question:'妈妈手机零钱账单：先扣 20 元，再收到 3 元，又退回 5 元，最后还扣了一笔 x 元，一共变化 −19 元。滑杆调最后一笔扣款 x：−20＋3＋5−x＝−19。',
  label:'最后一笔扣款',min:0,max:15,step:1,start:0,answer:7,
  stops:[[0,'试 0 元'],[7,'试 7 元'],[10,'试 10 元'],[15,'试 15 元']],
  toggle:['看怎么解','回到账单'],
  value:v=>'最后扣 '+v+' 元',
  side(x){return [-20+3+5-x,-19]},
  rows(x,l){return [['前三笔','−20＋3＋5＝−12'],['再扣 x 元','−12−'+x+'＝'+fmt(l)],['比较',cmp(l,-19)]]},
  bottom(x,l,r,eq){return eq?'−20＋3＋5−7＝−19，最后一笔扣了 7 元。':('前三笔共 −12 元，再扣 '+x+' 元变成 '+fmt(l)+' 元，'+(l>-19?'还不够 −19，多扣一点。':'扣多了，少扣一点。'))},
  solveRows:[['前三笔','−20＋3＋5＝−12'],['列式','−12−x＝−19'],['解','x＝7']],
  solveWhy:'先把前三笔合并：−20＋3＋5＝−12；再算 −12−x＝−19，x＝7。最后一笔扣了 7 元。',
  tip:'加减混合先统一成加法（减负数变加法），同号的数先合起来再算。',
  v:{q:'手机零钱账单：先扣 20 元，再收到 3 元，又退回 5 元，最后还扣了一笔 x 元，一共变化负 19 元。拖一拖滑杆调最后一笔扣款 x。',ok:'对啦！负 20 加 3 加 5 再减 7 等于负 19，最后一笔扣了 7 元。',fin:'看解法：先把前三笔合起来，负 20 加 3 加 5 等于负 12；再列式负 12 减 x 等于负 19，x 等于 7。'}},

 /* ---------- B · 2.2 乘除法 ---------- */
 {grp:'B',kind:'2.2.1 乘法法则 · 基础',place:'超市冷库 · 温度表',title:'每天降 9℃，几天降了 54℃？',
  source:'2.2.1 有理数的乘法 · 第 38 页',question:'超市冷库每天温度下降 9℃（记作 −9℃）。过了 x 天，累计降温 −54℃。滑杆调天数 x：(−9)×x＝−54。',
  label:'过了几天',min:1,max:12,step:1,start:2,answer:6,
  stops:[[2,'试 2 天'],[4,'试 4 天'],[6,'试 6 天'],[9,'试 9 天']],
  toggle:['看怎么解','回到冷库'],
  value:v=>v+' 天',
  side(x){return [-9*x,-54]},
  rows(x,l){return [['每天','−9℃'],['x 天','(−9)×'+x+'＝'+fmt(l)+'℃'],['比较',cmp(l,-54)]]},
  bottom(x,l,r,eq){return eq?'(−9)×6＝−54：6 天一共降温 54℃。':('x 天只降了 '+fmt(l)+'℃、'+(l>-54?'还不够 −54℃,天数再加。':'已超过 −54℃，天数减一点。'))},
  solveRows:[['原式','(−9)×x＝−54'],['异号得负','9x＝54'],['答','x＝6（天）']],
  solveWhy:'异号相乘得负：(−9)×x＝−54，9x＝54，x＝6，过了 6 天。',
  tip:'异号两数相乘得负，积的绝对值等于两数绝对值的积：9×6＝54 → −54。',
  v:{q:'超市冷库每天温度下降 9 摄氏度，记作负 9 摄氏度。过了 x 天，累计降温负 54 摄氏度。拖一拖滑杆调天数 x。',ok:'对啦！负 9 乘 6 等于负 54，过了 6 天。',fin:'看解法：负 9 乘 x 等于负 54。异号相乘得负，9 乘 6 等于 54，所以 x 等于 6 天。'}},

 {grp:'B',kind:'2.2.1 倒数 · 基础',place:'裁缝铺 · 长方形布条',title:'长 5 分米，面积正好 1 平方分米',
  source:'2.2.1 倒数 · 第 40 页',question:'裁缝铺有一块长 5 分米的长方形布条，面积要正好 1 平方分米。滑杆调宽 x 分米：5×x＝1。',
  label:'宽是多少分米',min:0,max:1,step:0.05,start:0.5,answer:0.2,
  stops:[[0.1,'试 0.1'],[0.2,'试 0.2'],[0.5,'试 0.5'],[1,'试 1']],
  toggle:['看怎么解','回到裁缝铺'],
  value:v=>'宽 '+fmt(v)+' 分米',
  side(x){return [5*x,1]},
  rows(x,l){return [['长','5 分米'],['宽 x','5×'+fmt(x)+'＝'+fmt(l)+' 平方分米'],['比较',cmp(l,1)]]},
  bottom(x,l,r,eq){return eq?'5×0.2＝1：宽 0.2 分米＝1/5 分米，0.2 和 5 互为倒数。':('5×'+fmt(x)+'＝'+fmt(l)+' 平方分米，'+(l>1?'面积大了，宽调小一点。':'面积还不够 1，宽调大一点。'))},
  solveRows:[['公式','长×宽＝面积'],['列式','5x＝1'],['答','x＝1/5＝0.2（分米）']],
  solveWhy:'5x＝1，x＝1÷5＝1/5＝0.2 分米。乘积是 1 的两个数互为倒数，5 的倒数是 1/5。',
  tip:'乘积是 1 的两个数互为倒数：5 的倒数是 1/5（0.2），不是 5，也不是 0。',
  v:{q:'裁缝铺有一块长 5 分米的长方形布条，面积要正好 1 平方分米。拖一拖滑杆调宽 x 分米，让 5 乘 x 等于 1。',ok:'对啦！5 乘 0.2 等于 1，宽是 0.2 分米，也就是五分之一分米，0.2 和 5 互为倒数。',fin:'看解法：长乘宽等于面积，5 乘 x 等于 1，x 等于 1 除以 5 等于五分之一，也就是 0.2 分米。'}},

 {grp:'B',kind:'2.2.1 多个数相乘 · 中等',place:'物流仓库 · 四张单据',title:'四张单据的积，符号怎么定？',type:'pick',
  source:'2.2.1 多个有理数相乘 · 第 41 页',question:'物流仓库四张单据分别记作 −2、3、−4、−5，它们的积是多少？点一点。',
  eq:'(−2)×3×(−4)×(−5)＝？',answer:0,
  options:[
   {t:'−120',val:'3 个负因数',sub:'负因数有 3 个（奇数个）',cmp:'积为负，2×3×4×5＝120 ✓',why:'负因数有 −2、−4、−5 共 3 个，奇数个，积为负；2×3×4×5＝120，所以是 −120。'},
   {t:'120',val:'',sub:'',cmp:'奇数个负号应该为负',why:'有 3 个负因数，负号个数是奇数，积应该是负数 −120。'},
   {t:'−60',val:'',sub:'',cmp:'数值算错了',why:'2×3×4×5＝120，不是 60。'},
   {t:'60',val:'',sub:'',cmp:'符号和数值都不对',why:'符号为负，数值是 120，结果是 −120。'}],
  l0:'四个因数',l1:'数负因数个数',l2:'定符号再算',how:'负因数的个数是奇数，积为负',
  liveNone:'还没选，点下面一个结果试试',liveOk:'选对了：−120 ✓',liveNo:'先数有几个负因数',
  okFull:true,toggle:['看怎么解','回到仓库'],
  solveRows:[['数负因数','−2、−4、−5 共 3 个'],['定符号','奇数个负因数 → 积为负'],['算数值','2×3×4×5＝120 → −120']],
  solveWhy:'几个不是 0 的数相乘，负因数的个数是奇数时积为负。这里有 3 个负因数，2×3×4×5＝120，所以积是 −120。',
  tip:'先数负因数的个数定符号，再把绝对值相乘。',
  v:{q:'物流仓库四张单据分别记作负 2、3、负 4、负 5，它们的积是多少？点一点。',ok:'选对了！三个负因数，奇数个，积为负，2 乘 3 乘 4 乘 5 等于 120，所以积是负 120。',fin:'看解法：几个不是 0 的数相乘，负因数有奇数个时积为负。这里有三个负因数，绝对值相乘 2 乘 3 乘 4 乘 5 等于 120，所以结果是负 120。'}},

 {grp:'B',kind:'2.2.2 除法法则 · 基础',place:'水库 · 水位标尺',title:'每天降 0.13 米，几天降 6.5 米？',
  source:'2.2.2 有理数的除法 · 第 43 页',question:'水库放水，水位每天下降 0.13 米。滑杆调放水天数 x：0.13×x＝6.5。',
  label:'放了几天',min:0,max:60,step:5,start:10,answer:50,
  stops:[[10,'试 10 天'],[30,'试 30 天'],[50,'试 50 天'],[60,'试 60 天']],
  toggle:['看怎么解','回到水库'],
  value:v=>v+' 天',
  side(x){return [0.13*x,6.5]},
  rows(x,l){return [['每天下降','0.13 米'],['x 天','0.13×'+x+'＝'+fmt(l)+' 米'],['比较',cmp(l,6.5)]]},
  bottom(x,l,r,eq){return eq?'0.13×50＝6.5：放了 50 天，水位降了 6.5 米（6.5÷0.13＝50）。':('放 '+x+' 天水位只降 '+fmt(l)+' 米，'+(l<6.5?'还不够 6.5 米，天数加一点。':'超过了 6.5 米，天数减一点。'))},
  solveRows:[['关系','每天×天数＝总量'],['列式','0.13x＝6.5'],['解','x＝6.5÷0.13＝50']],
  solveWhy:'除以 0.13 先把除数化整：6.5÷0.13＝650÷13＝50，放了 50 天。',
  tip:'除数是小数时，被除数和除数同时扩大相同倍数：6.5÷0.13＝650÷13＝50。',
  v:{q:'水库放水，水位每天下降 0.13 米。拖一拖滑杆调放水天数 x，让 0.13 乘 x 等于 6.5。',ok:'对啦！0.13 乘 50 等于 6.5，放了 50 天，水位降了 6.5 米。',fin:'看解法：0.13 乘 x 等于 6.5，x 等于 6.5 除以 0.13。除数是小数，同时扩大 100 倍，650 除以 13 等于 50 天。'}},

 {grp:'B',kind:'2.2.2 分数的化简 · 中等',place:'冷库 · 温度曲线',title:'12 小时降 45℃，每小时降多少？',type:'pick',
  source:'2.2.2 分数的化简 · 第 44 页',question:'冷库温度 12 小时下降了 45℃，平均每小时下降多少摄氏度？点一点。',
  eq:'45 ÷ 12 ＝ ？',answer:0,
  options:[
   {t:'15/4 ℃',val:'',sub:'45/12 约分',cmp:'分子分母同除以 3 ✓',why:'45÷12＝45/12，分子分母同除以 3 得 15/4（℃/时）。'},
   {t:'5/4 ℃',val:'',sub:'',cmp:'约分约错了',why:'45÷12＝45/12，同除以 3 得 15/4，不是 5/4。'},
   {t:'4/15 ℃',val:'',sub:'',cmp:'被除数和除数写反了',why:'45÷12 应写成 45 在上、12 在下，是 45/12。'},
   {t:'45/4 ℃',val:'',sub:'',cmp:'分母应是 12',why:'45÷12＝45/12，约分后是 15/4，不是 45/4。'}],
  l0:'写成分数',l1:'找公因数',l2:'约分',how:'分子分母同除以最大公因数 3',
  liveNone:'还没选，点下面一个分数试试',liveOk:'选对了：15/4 ℃/时 ✓',liveNo:'先写成分数再约分',
  okFull:true,toggle:['看怎么解','回到冷库'],
  solveRows:[['写成分数','45/12'],['分子分母同除以 3','15/4'],['答','每小时下降 15/4 ℃']],
  solveWhy:'45÷12＝45/12，分子分母同除以 3 得 15/4，所以每小时平均下降 15/4 摄氏度。',
  tip:'分数化简：分子分母同除以最大公因数。45 和 12 的最大公因数是 3。',
  v:{q:'冷库温度 12 小时下降了 45 摄氏度，平均每小时下降多少摄氏度？点一点。',ok:'选对了！45 除以 12 等于 12 分之 45，分子分母同除以 3，等于四分之十五摄氏度。',fin:'看解法：45 除以 12 写成分数 12 分之 45，分子分母同除以最大公因数 3，得到四分之十五，所以每小时下降四分之十五摄氏度。'}},

 {grp:'B',kind:'2.2.2 混合运算 · 基础',place:'加油站 · 自驾出发',title:'45 L 油，开几小时剩 27 L？',
  source:'2.2.2 加减乘除混合运算 · 第 46 页',question:'汽车油箱里有 45 L 油，每小时耗油 6 L。滑杆调行驶时间 x 小时：45−6×x＝27。',
  label:'开了几小时',min:0,max:6,step:1,start:0,answer:3,
  stops:[[1,'试 1 小时'],[3,'试 3 小时'],[4,'试 4 小时'],[6,'试 6 小时']],
  toggle:['看怎么解','回到车上'],
  value:v=>'开了 '+v+' 小时',
  side(x){return [45-6*x,27]},
  rows(x,l){return [['油箱','45 L'],['耗油 6x','45−6×'+x+'＝'+fmt(l)+' L'],['比较',cmp(l,27)]]},
  bottom(x,l,r,eq){return eq?'45−6×3＝27：开了 3 小时，用掉 18 L，还剩 27 L。':('开了 '+x+' 小时，油箱剩 '+fmt(l)+' L，'+(l>27?'还够多，多开一会儿。':'不够了，少开一会儿。'))},
  solveRows:[['先算乘法','6×3＝18'],['再算减法','45−18＝27'],['解方程','45−6x＝27 → 6x＝18 → x＝3']],
  solveWhy:'先乘后减：45−6x＝27，6x＝45−27＝18，x＝3，开了 3 小时。',
  tip:'混合运算先乘除后加减：45−6x 里要先算 6x，再让 45 减它。',
  v:{q:'汽车油箱里有 45 升油，每小时耗油 6 升。拖一拖滑杆调行驶时间 x 小时，让 45 减 6 乘 x 等于 27。',ok:'对啦！45 减 6 乘 3 等于 27，开了 3 小时，用掉 18 升，还剩 27 升。',fin:'看解法：45 减 6x 等于 27，先算乘法 6 乘 3 等于 18，再算 45 减 18 等于 27，所以 x 等于 3 小时。'}},

 /* ---------- C · 2.3 乘方、科学记数法、近似数、数学活动 ---------- */
 {grp:'C',kind:'2.3.1 乘方 · 基础',place:'教室 · 折纸实验',title:'对折几次，层数到 64 层？',
  source:'2.3.1 乘方 · 第 51 页',question:'一张纸每次对折，层数翻倍：对折 1 次 2 层，对折 x 次是 2 的 x 次方层。滑杆调对折次数 x：2 的 x 次方＝64。',
  label:'对折几次',min:0,max:8,step:1,start:1,answer:6,
  stops:[[2,'试 2 次'],[4,'试 4 次'],[6,'试 6 次'],[8,'试 8 次']],
  toggle:['看怎么解','回到折纸'],
  value:v=>'对折 '+v+' 次',
  side(x){return [Math.pow(2,x),64]},
  rows(x,l){return [['对折 1 次','2 层'],['对折 x 次','2^x＝x 个 2 相乘＝'+fmt(l)+' 层'],['比较',cmp(l,64)]]},
  bottom(x,l,r,eq){return eq?'2 的 6 次方＝64：对折 6 次得到 64 层。':('对折 '+x+' 次是 '+fmt(l)+' 层，'+(l<64?'还没到 64 层，再多折一次。':'超过 64 层了，少折一次。'))},
  solveRows:[['乘方','2⁶＝2×2×2×2×2×2'],['算一算','2⁴＝16，2⁵＝32，2⁶＝64'],['答','x＝6']],
  solveWhy:'2 的 x 次方等于 64。2 连乘 6 次：2×2×2×2×2×2＝64，所以 x＝6。',
  tip:'乘方是相同因数相乘：2⁶＝64，不是 2×6＝12；负数的奇次幂是负，偶次幂是正。',
  v:{q:'一张纸每次对折，层数翻倍：对折 1 次 2 层，对折 x 次是 2 的 x 次方层。拖一拖滑杆调对折次数 x，让 2 的 x 次方等于 64。',ok:'对啦！2 的 6 次方等于 64，对折 6 次得到 64 层。',fin:'看解法：2 的 x 次方等于 64。2 连乘 6 次，2 乘 2 乘 2 乘 2 乘 2 乘 2 等于 64，所以 x 等于 6。'}},

 {grp:'C',kind:'2.3.1 含乘方的混合运算 · 中等',place:'游戏厅 · 闯关计分',title:'这一局最后得多少分？',type:'pick',
  source:'2.3.1 含乘方的混合运算 · 第 52 页',question:'闯关游戏计分规则：先算乘方，再算乘除，最后算加减。这一局得分 (−1)¹⁰×2＋(−2)³÷4，最后得多少分？点一点。',
  eq:'(−1)¹⁰×2＋(−2)³÷4＝？',answer:0,
  options:[
   {t:'0 分',val:'',sub:'1×2＋(−8)÷4＝2−2',cmp:'＝0 ✓',why:'(−1)¹⁰＝1，(−2)³＝−8；1×2＋(−8)÷4＝2＋(−2)＝0。'},
   {t:'4 分',val:'',sub:'',cmp:'(−8)÷4 算成 +2 了',why:'(−2)³＝−8 是负的，(−8)÷4＝−2，2＋(−2)＝0。'},
   {t:'−4 分',val:'',sub:'',cmp:'',why:'(−1)¹⁰＝1（偶次幂为正），2−2＝0。'},
   {t:'2 分',val:'',sub:'',cmp:'漏了后面的除法',why:'(−2)³÷4＝−8÷4＝−2，2＋(−2)＝0。'}],
  l0:'算式',l1:'先乘方',l2:'再乘除、加减',how:'(−1)¹⁰＝1，(−2)³＝−8',
  liveNone:'还没选，点下面一个分数试试',liveOk:'选对了：0 分 ✓',liveNo:'按顺序一步步算',
  okFull:true,toggle:['看怎么解','回到游戏厅'],
  solveRows:[['乘方','(−1)¹⁰＝1，(−2)³＝−8'],['乘除','1×2＝2，(−8)÷4＝−2'],['加减','2＋(−2)＝0']],
  solveWhy:'先算乘方：(−1)¹⁰＝1，(−2)³＝−8；再算乘除：1×2＝2，(−8)÷4＝−2；最后 2＋(−2)＝0。',
  tip:'先乘方，再乘除，最后加减；(−1) 的偶次幂是 1，奇次幂是 −1。',
  v:{q:'闯关游戏的计分规则是先算乘方，再算乘除，最后算加减。这一局得分：负 1 的 10 次方乘 2，加上负 2 的 3 次方除以 4。最后得多少分？点一点。',ok:'选对了！负 1 的 10 次方等于 1，负 2 的 3 次方等于负 8，1 乘 2 加负 8 除以 4，等于 2 减 2 等于 0 分。',fin:'看解法：先算乘方，负 1 的 10 次方等于 1，负 2 的 3 次方等于负 8。再算乘除，1 乘 2 等于 2，负 8 除以 4 等于负 2。最后 2 加负 2 等于 0。'}},

 {grp:'C',kind:'2.3.2 科学记数法 · 基础',place:'天文馆 · 光速屏',title:'光每秒走 3 亿米，写成 3×10ⁿ',
  source:'2.3.2 科学记数法 · 第 54 页',question:'光在真空中每秒大约走 300 000 000 米。把它写成 3×10 的 n 次方米，滑杆调 n。',
  label:'10 的指数 n',min:0,max:9,step:1,start:3,answer:8,
  stops:[[4,'试 n＝4'],[6,'试 n＝6'],[8,'试 n＝8'],[9,'试 n＝9']],
  toggle:['看怎么解','回到天文馆'],
  value:v=>'n ＝ '+v,
  side(x){return [3*Math.pow(10,x),300000000]},
  rows(x,l){return [['光速','300 000 000 米'],['写成 3×10ⁿ','n＝'+x+' → '+fmt(l)+' 米'],['比较',cmp(l,300000000)]]},
  bottom(x,l,r,eq){return eq?'3×10⁸＝300 000 000：n＝8。':('3×10^'+x+'＝'+fmt(l)+' 米，'+(l<300000000?'位数还不够，n 再大一点。':'位数太多了，n 小一点。'))},
  solveRows:[['数位数','300 000 000 是 9 位整数'],['定指数','n＝9−1＝8'],['答','3×10⁸ 米']],
  solveWhy:'300 000 000 一共有 9 位整数，写成 a×10ⁿ 时 1≤a＜10，n＝9−1＝8。',
  tip:'科学记数法 a×10ⁿ 中 1≤|a|＜10，n 等于整数位数减 1。',
  v:{q:'光在真空中每秒大约走 300 000 000 米。把它写成 3 乘 10 的 n 次方米，拖一拖滑杆调 n。',ok:'对啦！3 乘 10 的 8 次方等于 300 000 000，n 等于 8。',fin:'看解法：300 000 000 是 9 位整数，写成 a 乘 10 的 n 次方时，n 等于整数位数减 1，等于 8。'}},

 {grp:'C',kind:'2.3.3 近似数 · 基础',place:'快递驿站 · 电子秤',title:'1.804 千克精确到 0.1 千克',type:'pick',
  source:'2.3.3 近似数 · 第 55 页',question:'快递驿站的电子秤显示包裹重 1.804 千克，快递单要求精确到 0.1 千克（十分位），应填多少？点一点。',
  eq:'1.804 ≈ ？（精确到 0.1）',answer:0,
  options:[
   {t:'1.8 千克',val:'',sub:'看百分位：是 0',cmp:'0＜5 舍去 → 1.8 ✓',why:'精确到 0.1 看百分位：1.804 的百分位是 0，小于 5 舍去，1.804≈1.8。'},
   {t:'1.80 千克',val:'',sub:'',cmp:'1.80 精确到 0.01',why:'1.80 精确到百分位（0.01），不是精确到 0.1。'},
   {t:'1.81 千克',val:'',sub:'',cmp:'',why:'精确到 0.1 只看百分位，百分位是 0，不进位。'},
   {t:'2.0 千克',val:'',sub:'',cmp:'',why:'十分位是 8，百分位是 0，舍去后仍是 1.8。'}],
  l0:'原数',l1:'看百分位',l2:'四舍五入',how:'1.8 0 4，百分位是 0',
  liveNone:'还没选，点下面一个数试试',liveOk:'选对了：1.8 千克 ✓',liveNo:'精确到 0.1 要看百分位',
  okFull:true,toggle:['看怎么解','回到驿站'],
  solveRows:[['精确到谁','0.1 → 看百分位'],['看百分位','1.8 0 4，百分位是 0'],['四舍五入','0＜5 舍去 → 1.8']],
  solveWhy:'精确到 0.1 千克就看百分位：1.804 的百分位是 0，小于 5 舍去，约等于 1.8 千克。',
  tip:'精确到 0.1 看百分位，精确到 0.01 看千分位，四舍五入。',
  v:{q:'快递驿站的电子秤显示包裹重 1.804 千克，快递单要求精确到 0.1 千克，应填多少？点一点。',ok:'选对了！精确到 0.1 看百分位，百分位是 0，小于 5 舍去，约等于 1.8 千克。',fin:'看解法：精确到十分位就看百分位。1.804 的百分位是 0，小于 5，舍去，约等于 1.8 千克。'}},

 {grp:'C',kind:'数学活动 · 提升',place:'数学活动室 · 九宫格',title:'1～9 填三阶幻方，每行和是多少？',
  source:'数学活动 · 第 58 页',question:'把 1～9 填进 3×3 九宫格，每行、每列、每条对角线上的三个数之和都相等，叫三阶幻方。滑杆调每行的和 x：三行加起来正好是 45。',
  label:'每行的和 x',min:9,max:21,step:1,start:10,answer:15,
  stops:[[9,'试 9'],[12,'试 12'],[15,'试 15'],[18,'试 18']],
  toggle:['看怎么解','回到九宫格'],
  value:v=>'每行和 '+v,
  side(x){return [3*x,45]},
  rows(x,l){return [['九个数的和','1＋2＋…＋9＝45'],['三行一样','3×x＝'+fmt(l)],['比较',cmp(l,45)]]},
  bottom(x,l,r,eq){return eq?'3×15＝45：每行和是 15，中心数是 5。':('每行和 '+x+'，三行共 '+fmt(l)+'，'+(l<45?'还不够 45，x 大一点。':'超过 45 了，x 小一点。'))},
  solveRows:[['九个数的和','1＋2＋…＋9＝45'],['三行一样多','3x＝45'],['答','x＝15']],
  solveWhy:'1 到 9 九个数总和是 45，分成相等的三行：3x＝45，x＝15，每行的和是 15。',
  tip:'九个数平均分到三行：先求总和 45 再除以 3；中心数是九个数中居中的 5。',
  v:{q:'把 1 到 9 填进三行三列的九宫格，每行三个数加起来都相等。拖一拖滑杆调每行的和 x，让三行加起来等于 45。',ok:'对啦！3 乘 15 等于 45，每行和是 15，三阶幻方的中心数是 5。',fin:'看解法：1 到 9 九个数加起来是 45，分成相等的三行，3x 等于 45，x 等于 15，每行和是 15。'}},

 /* ---------- C · 2.3.3 近似数（补） ---------- */
 {grp:'C',kind:'2.3.3 近似数 · 基础',place:'超市生鲜台秤 · 精确到哪一位',title:'称出 2.45 千克，它精确到哪一位？',type:'pick',
  source:'2.3.3 近似数 · 第 56 页',question:'超市生鲜台的电子秤称出一筐苹果 2.45 千克（四舍五入到 0.01 千克得到）。2.45 这个近似数精确到哪一位？点一点。',
  eq:'2.45 精确到哪一位？',answer:0,
  options:[
   {t:'百分位（0.01）',val:'',sub:'',cmp:'✓ 精确到 0.01',why:'2.45 最末一位 5 在百分位（小数点后第 2 位），所以精确到百分位，也就是 0.01 千克。'},
   {t:'十分位（0.1）',val:'',sub:'',cmp:'十分位是 4',why:'十分位是小数点后第 1 位，2.45 的十分位是 4；5 在第二位，是百分位。'},
   {t:'个位（1）',val:'',sub:'',cmp:'个位是 2',why:'个位是整数部分最后一位 2；近似数 2.45 的最末位在百分位。'},
   {t:'千分位（0.001）',val:'',sub:'',cmp:'只有两位小数',why:'2.45 只有两位小数，最末位是百分位，还没到千分位。'}],
  l0:'看最末一位',l1:'2.45 末尾的 5',l2:'在百分位',how:'最末一位在哪一位，就精确到那一位',
  liveNone:'还没选，点下面一张卡片',liveOk:'选对了：精确到百分位（0.01）✓',liveNo:'看最末一位在什么位置',
  okFull:true,toggle:['看怎么解','回到台秤'],
  solveRows:[['读近似数','2.45 千克'],['看最末一位','5 在小数点后第 2 位（百分位）'],['精确度','精确到 0.01 千克']],
  solveWhy:'近似数精确到哪一位，看它最末一位数字在什么位置。2.45 的末位 5 在百分位，所以它精确到 0.01 千克。',
  tip:'精确度看最末一位，不看前面的数。1.804 精确到 0.1 是 1.8；2.45 精确到 0.01 就是 2.45 本身。',
  v:{q:'超市生鲜台的电子秤称出一筐苹果 2.45 千克，这是四舍五入到 0.01 千克的结果。2.45 精确到哪一位？点一点。',ok:'选对了！2.45 的最末一位 5 在百分位，它精确到 0.01 千克。',fin:'看解法：近似数精确到哪一位，看它最末一位在什么位。2.45 的末位 5 在小数点后第二位，是百分位，所以精确到 0.01 千克。'}},

 /* ---------- B · 2.2.1 乘法分配律（补） ---------- */
 {grp:'B',kind:'2.2 乘法分配律 · 中等',place:'文具店柜台 · 买 x 套文具',title:'一套 3 元＋2 元，买 x 套一共 60 元',
  source:'2.2.1 有理数的乘法 · 第 40 页',question:'文具店：每套文具含 1 本笔记本 3 元、1 支中性笔 2 元。学校买了 x 套，一共付 60 元。滑杆调套数 x：x×(3＋2) 与 x×3＋x×2 结果一样，都等于 60。',
  label:'买了几套',min:1,max:12,step:1,start:4,answer:12,
  stops:[[1,'试 1 套'],[6,'试 6 套'],[10,'试 10 套'],[12,'试 12 套']],
  toggle:['看怎么解','回到柜台'],
  value:v=>'买了 '+nd(v)+' 套',
  side(x){return [x*(3+2),60]},
  rows(x,l){return [['合起来算（每套 3＋2 元）',nd(x)+'×(3＋2)＝'+nd(x)+'×5＝'+fmt(l)+' 元'],['分开算',nd(x)+'×3＋'+nd(x)+'×2＝'+fmt(x*3)+'＋'+fmt(x*2)+'＝'+fmt(x*3+x*2)+' 元'],['比较',cmp(l,60)]]},
  bottom(x,l,r,eq){return eq?'12×3＋12×2＝36＋24＝60，和 12×(3＋2) 一样：a(b＋c)＝ab＋ac。':(l<60?'买了 '+nd(x)+' 套只要 '+fmt(l)+' 元，还差 '+fmt(60-l)+' 元，把套数调大。':'买了 '+nd(x)+' 套要 '+fmt(l)+' 元，超了 '+fmt(l-60)+' 元，把套数调小。')},
  solveRows:[['每套','3＋2＝5 元'],['列式','x×(3＋2)＝60，即 5x＝60'],['答','x＝12 套；也可以分开算 3x＋2x＝60']],
  solveWhy:'合起来算：每套 3＋2＝5 元，x 套就是 5x＝60，x＝12。分开算：3x＋2x＝60 也得 x＝12，两种算法结果相同，这就是乘法分配律。',
  tip:'乘法分配律 a(b＋c)＝ab＋ac：括号外的数要乘括号里每一项。合起来算、分开算，结果一定相等。',
  v:{q:'文具店每套文具含一本 3 元的笔记本和一支 2 元的中性笔。学校买了 x 套，一共付 60 元。拖滑杆调套数 x。',ok:'对啦！每套 5 元，12 套正好 60 元，和 12 乘 3 加 12 乘 2 的结果一样。',fin:'看解法：每套 3 加 2 等于 5 元，x 套就是 5x 元，5x 等于 60，x 等于 12。用乘法分配律分开算 3x 加 2x 也是 60，结果相同。'}}
];

/* ---------- 状态 ---------- */
const qs=new URLSearchParams(location.search);
let i=0,extra=false,large=false,playing=false,raf=0,elapsed=0,drag=null,picked=-1;
const PFX=models.map((_,k)=>'lb'+k);
const VOICE=window.LAB_LINES||{};
const audio=new Audio(); audio.preload='none';
let solved=false,pendingFin=false,allFinPlayed=false;
const doneMap=(()=>{try{return JSON.parse(localStorage.getItem('ch2lab.done1')||'{}')||{}}catch(e){return {}}})();
function saveDone(){try{localStorage.setItem('ch2lab.done1',JSON.stringify(doneMap))}catch(e){}}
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
const KEY='ch2lab.last1';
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
 const GROUPS=[['A','加减法 · 2.1'],['B','乘除与运算律 · 2.2'],['C','乘方、科学记数法、近似数 · 2.3'],['D','数学活动']];
 let g='';
 models.forEach((m,k)=>{
  if(m.grp!==g){g=m.grp;const h=document.createElement('div');h.className='grp';h.textContent=GROUPS.find(x=>x[0]===g)[1];box.appendChild(h)}
  const b=document.createElement('button');b.type='button';
  b.innerHTML=m.title+'<span>'+m.kind+(doneMap[k]?' · 已试对':'')+'</span>';
  if(k===i)b.setAttribute('aria-current','true');
  b.onclick=()=>{$('menu').close();applyModel(k)};
  box.appendChild(b);
 });
 const a=document.createElement('a');a.href='../../everyday/?c=2';
 a.className='to-life';a.textContent='去生活里的数学（第二章）→';
 box.appendChild(a);
}

window.addEventListener('pagehide',()=>{clearTimeout(promptTimer);stop();voiceStop()});
applyModel(i);
})();
