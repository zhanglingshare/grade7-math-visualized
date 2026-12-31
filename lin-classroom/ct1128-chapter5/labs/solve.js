/* 第五章 · 解方程实验室：12 个真实场景（奶茶店 / 图书角 / 植树 / 果篮 / 花坛 / 食堂 / 菜地 / 上学路 / 修路工地…）
   沿用「生活里的数学」的交互：拖滑杆或拖画面改 x，场景、板书、易错提醒跟着一起变 */
(()=>{
'use strict';
const $=k=>document.getElementById(k);
const fmt=n=>{const v=Math.round(n*100)/100;return String(v).replace('-','−')};
const cmp=(a,b)=>{const d=Math.round((a-b)*1000)/1000;return fmt(a)+(d===0?' ＝ ':(d>0?' ＞ ':' ＜ '))+fmt(b)};
const pn=v=>v<0?'('+String(v).replace('-','−')+')':String(v);
const nd=v=>String(v).replace('-','−');

const models=[
 /* ---------- A · 等式性质（5.1.2） ---------- */
 {grp:'A',kind:'等式性质 · 5.1.2',place:'奶茶店',title:'2 杯奶茶＋3 元配送＝11 元',
  source:'5.1.2 等式性质 · 第 115 页',question:'2 杯一样的奶茶，加上 3 元配送费，一共 11 元。每杯奶茶多少元？',
  label:'每杯奶茶几元',min:0,max:8,step:1,start:1,answer:4,
  stops:[[1,'试 1 元'],[4,'试 4 元'],[6,'试 6 元'],[8,'试 8 元']],
  toggle:['看怎么解','回到点单'],value:v=>'x ＝ '+v+' 元',
  side(x){return [2*x+3,11]},
  rows(x,l){return [['2 杯','2×'+x+'＝'+2*x+' 元'],['加配送费','2×'+x+'＋3＝'+l+' 元'],['比较',cmp(l,11)]]},
  bottom(x,l,r,eq){return eq?'2×4＋3＝11，正好 11 元。每杯奶茶 4 元。':'现在一共 '+l+' 元，'+(l>11?'比 11 元多 '+(l-11)+' 元，把 x 调小一点。':'比 11 元少 '+(11-l)+' 元，把 x 调大一点。')},
  solveRows:[['原方程','2x＋3＝11'],['两边同时减 3','2x＝8'],['两边同时除以 2','x＝4']],
  solveWhy:'两边同时减 3（去掉配送费），再同时除以 2（去掉 2 杯），x＝4。',
  tip:'2 杯奶茶是 2x，配送费不是奶茶钱：两边同时减 3 把它去掉。'},

 {grp:'A',kind:'等式性质 · 5.1.2',place:'水果店后仓',title:'3 箱苹果吃掉 4 个，还剩 8 个',
  source:'5.1.2 等式性质 · 第 115 页',question:'店里 3 箱苹果一样多。打开吃掉 4 个后，还剩 8 个。每箱有多少个苹果？',
  label:'每箱苹果几个',min:0,max:8,step:1,start:1,answer:4,
  stops:[[1,'试 1 个'],[4,'试 4 个'],[6,'试 6 个'],[8,'试 8 个']],
  toggle:['看怎么解','回到仓库'],value:v=>'x ＝ '+v+' 个',
  side(x){return [3*x-4,8]},
  rows(x,l){return [['3 箱','3×'+x+'＝'+3*x+' 个'],['吃掉 4 个','3×'+x+'−4＝'+l+' 个'],['比较',cmp(l,8)]]},
  bottom(x,l,r,eq){return eq?'3×4−4＝8：3 箱 12 个，吃掉 4 个正好剩 8 个。每箱 4 个。':'还剩 '+l+' 个，'+(l>8?'比 8 个多 '+(l-8)+' 个，把 x 调小一点。':'比 8 个少 '+(8-l)+' 个，把 x 调大一点。')},
  solveRows:[['原方程','3x−4＝8'],['两边同时加 4','3x＝12'],['两边同时除以 3','x＝4']],
  solveWhy:'少掉的 4 个，两边同时加 4 补回来；再同时除以 3，x＝4。',
  tip:'先去掉“减 4”的影响（两边同加 4），最后再除以 3。'},

 {grp:'A',kind:'等式性质 · 5.1.2',place:'仓库大秤',title:'4 箱货物＝2 箱＋6 千克',
  source:'5.1.2 等式性质 · 第 115 页',question:'仓库大秤：左边放 4 箱一样的货物，右边放 2 箱同样的货物和 6 千克砝码，秤正好平衡。每箱货物重多少千克？',
  label:'每箱重几千克',min:0,max:8,step:1,start:1,answer:3,
  stops:[[1,'试 1 千克'],[3,'试 3 千克'],[5,'试 5 千克'],[6,'试 6 千克']],
  toggle:['看怎么解','回到大秤'],value:v=>'x ＝ '+v+' 千克',
  side(x){return [4*x,2*x+6]},
  rows(x,l,r){return [['左边 4 箱','4×'+x+'＝'+l+' 千克'],['右边 2 箱＋6','2×'+x+'＋6＝'+r+' 千克'],['比较',cmp(l,r)]]},
  bottom(x,l,r,eq){return eq?'4×3＝12，2×3＋6＝12，两边都是 12 千克。每箱货物重 3 千克。':'左边 '+l+' 千克，右边 '+r+' 千克，'+(l>r?'左边重了，把 x 调小一点。':'右边重了，把 x 调大一点。')},
  solveRows:[['原方程','4x＝2x＋6'],['两边同时减 2x','2x＝6'],['两边同时除以 2','x＝3']],
  solveWhy:'两边同时减去 2 箱（2x），左边只剩 2x；再两边同时除以 2，x＝3。',
  tip:'两边都有 x，两边同时减去较小的那个 x 项，x 就集中到一边了。'},

 /* ---------- B · 移项（5.2） ---------- */
 {grp:'B',kind:'移项 · 5.2',place:'教室图书角',title:'每人 3 本余 20 本，每人 4 本缺 25 本',
  source:'5.2 移项 · 第 122 页',question:'老师把一批图书分给同学们：每人分 3 本，还剩 20 本；每人分 4 本，还缺 25 本。一共有多少名同学？',
  label:'同学人数',min:30,max:60,step:1,start:35,answer:45,
  stops:[[35,'试 35 人'],[40,'试 40 人'],[45,'试 45 人'],[50,'试 50 人'],[55,'试 55 人']],
  toggle:['看怎么解','回到分书'],value:v=>v+' 名同学',
  side(x){return [3*x+20,4*x-25]},
  rows(x,l,r){return [['每人 3 本','3×'+x+'＋20＝'+l+' 本'],['每人 4 本','4×'+x+'−25＝'+r+' 本'],['比较',cmp(l,r)]]},
  bottom(x,l,r,eq){return eq?'3×45＋20＝155，4×45−25＝155，同一批书 155 本。所以有 45 名同学。':'每人 3 本算出 '+l+' 本，每人 4 本算出 '+r+' 本。同一批书应该一样多：'+(l>r?'人数调小一点。':'人数调大一点。')},
  solveRows:[['原方程','3x＋20＝4x−25'],['移项','3x−4x＝−25−20'],['合并','−x＝−45'],['系数化 1','x＝45']],
  solveWhy:'4x 移到左边变 −4x，20 移到右边变 −20：−x＝−45，所以 x＝45。',
  tip:'“每人 4 本缺 25 本”要写 4x−25，不是 4x＋25；两种分法书的总数一样。'},

 {grp:'B',kind:'移项 · 5.2',place:'植树的山坡',title:'每人 4 棵差 3 棵，每人 2 棵多 5 棵',
  source:'5.2 移项 · 第 124 页',question:'春天植树：如果每人种 4 棵，还差 3 棵才够；如果每人种 2 棵，还多 5 棵树苗。一共有多少人参加？',
  label:'参加人数',min:0,max:10,step:1,start:1,answer:4,
  stops:[[1,'试 1 人'],[2,'试 2 人'],[4,'试 4 人'],[6,'试 6 人'],[8,'试 8 人']],
  toggle:['看怎么解','回到山坡'],value:v=>v+' 人',
  side(x){return [4*x-3,2*x+5]},
  rows(x,l,r){return [['每人 4 棵','4×'+x+'−3＝'+l+' 棵'],['每人 2 棵','2×'+x+'＋5＝'+r+' 棵'],['比较',cmp(l,r)]]},
  bottom(x,l,r,eq){return eq?'4×4−3＝13，2×4＋5＝13，树苗一共 13 棵。所以有 4 人。':'两种分法算出 '+l+' 棵和 '+r+' 棵，树苗总数只有一个：'+(l>r?'人数调小一点。':'人数调大一点。')},
  solveRows:[['原方程','4x−3＝2x＋5'],['移项','4x−2x＝5＋3'],['合并','2x＝8'],['系数化 1','x＝4']],
  solveWhy:'2x 移过去变 −2x，−3 移过去变 ＋3：2x＝8，所以 x＝4。',
  tip:'差 3 棵写成 4x−3，多 5 棵写成 2x＋5；两种分法用的是同一批树苗。'},

 {grp:'B',kind:'移项 · 5.2',place:'文具店',title:'买 7 本差 1 元，买 4 本剩 8 元',
  source:'5.2 移项 · 第 124 页',question:'小红带了一些钱去买同一种笔记本：买 7 本还差 1 元，买 4 本还剩 8 元。每本笔记本多少元？',
  label:'每本笔记本几元',min:0,max:8,step:1,start:1,answer:3,
  stops:[[1,'试 1 元'],[2,'试 2 元'],[3,'试 3 元'],[4,'试 4 元'],[6,'试 6 元']],
  toggle:['看怎么解','回到文具店'],value:v=>'x ＝ '+v+' 元',
  side(x){return [7*x-1,4*x+8]},
  rows(x,l,r){return [['买 7 本','7×'+x+'−1＝'+l+' 元'],['买 4 本','4×'+x+'＋8＝'+r+' 元'],['比较',cmp(l,r)]]},
  bottom(x,l,r,eq){return eq?'7×3−1＝20，4×3＋8＝20，小红带了 20 元。每本 3 元。':'按 7 本算她带了 '+l+' 元，按 4 本算带了 '+r+' 元，带的钱只有一个数：'+(l>r?'单价调小一点。':'单价调大一点。')},
  solveRows:[['原方程','7x−1＝4x＋8'],['移项','7x−4x＝8＋1'],['合并','3x＝9'],['系数化 1','x＝3']],
  solveWhy:'4x 移过去变 −4x，−1 移过去变 ＋1：3x＝9，所以 x＝3。',
  tip:'“差 1 元”是 7x−1，“剩 8 元”是 4x＋8，它们都等于小红带的钱。'},

 /* ---------- C · 去括号（5.2） ---------- */
 {grp:'C',kind:'去括号 · 5.2',place:'水果店果篮',title:'3 个果篮一共 15 千克',
  source:'5.2 去括号 · 第 126 页',question:'3 个一样的果篮，每个篮里有 1 个哈密瓜和 2 个各 1 千克的香瓜，3 篮一共 15 千克。每个哈密瓜多少千克？',
  label:'每个哈密瓜几千克',min:0,max:8,step:1,start:1,answer:3,
  stops:[[1,'试 1 千克'],[2,'试 2 千克'],[3,'试 3 千克'],[5,'试 5 千克']],
  toggle:['看怎么去括号','回到果篮'],value:v=>'x ＝ '+v+' 千克',
  side(x){return [3*(x+2),15]},
  rows(x,l){return [['每篮','x＋2＝'+(x+2)+' 千克'],['3 篮','3×'+pn(x+2)+'＝'+l+' 千克'],['比较',cmp(l,15)]]},
  bottom(x,l,r,eq){return eq?'每篮 3＋2＝5 千克，3×5＝15 千克。每个哈密瓜 3 千克。':'3 篮一共 '+l+' 千克，'+(l>15?'比 15 千克重，把 x 调小一点。':'比 15 千克轻，把 x 调大一点。')},
  solveRows:[['原方程','3(x＋2)＝15'],['去括号','3x＋6＝15'],['移项','3x＝15−6＝9'],['系数化 1','x＝3']],
  solveWhy:'3 个篮都有“哈密瓜＋2 千克香瓜”，括号里每一项都要乘 3：3x＋6＝15，x＝3。',
  tip:'3 要乘括号里每一项：3×x＝3x，3×2＝6，不能只乘 x。'},

 {grp:'C',kind:'去括号 · 5.2',place:'学校花坛',title:'长比宽多 3 米，周长 18 米',
  source:'5.2 去括号 · 第 126 页',question:'学校要围一个长方形花坛，长比宽多 3 米，围一圈正好用 18 米围栏。花坛的宽是多少米？',
  label:'花坛的宽（米）',min:0,max:8,step:1,start:1,answer:3,
  stops:[[1,'试 1 米'],[2,'试 2 米'],[3,'试 3 米'],[5,'试 5 米']],
  toggle:['看怎么去括号','回到花坛'],value:v=>'宽 x ＝ '+v+' 米',
  side(x){return [2*(x+(x+3)),18]},
  rows(x,l){return [['宽','x＝'+x+' 米'],['长','x＋3＝'+(x+3)+' 米'],['周长','2×('+x+'＋'+(x+3)+')＝'+l+' 米']]},
  bottom(x,l,r,eq){return eq?'宽 3 米，长 6 米，周长 2×(3＋6)＝18 米。所以宽是 3 米。':'现在周长是 '+l+' 米，'+(l>18?'超过 18 米，把 x 调小一点。':'不到 18 米，把 x 调大一点。')},
  solveRows:[['原方程','2(x＋x＋3)＝18'],['去括号','4x＋6＝18'],['移项','4x＝12'],['系数化 1','x＝3']],
  solveWhy:'括号里是“宽＋长”＝2x＋3，乘 2 得 4x＋6＝18，解得 x＝3。',
  tip:'长方形周长＝(长＋宽)×2。长是 x＋3，别忘了外面还要乘 2。'},

 {grp:'C',kind:'去括号 · 5.2',place:'学校食堂',title:'2 份甲套餐＋1 份乙套餐＝21 元',
  source:'5.2 去括号 · 第 126 页',question:'食堂甲套餐每份 x 元，乙套餐每份比甲便宜 3 元。小明买 2 份甲套餐和 1 份乙套餐，一共 21 元。甲套餐每份多少元？',
  label:'甲套餐每份几元',min:0,max:12,step:1,start:2,answer:8,
  stops:[[4,'试 4 元'],[6,'试 6 元'],[8,'试 8 元'],[10,'试 10 元']],
  toggle:['看怎么去括号','回到食堂'],value:v=>'甲 x ＝ '+v+' 元',
  side(x){return [2*x+(x-3),21]},
  rows(x,l){return [['2 份甲','2×'+x+'＝'+2*x+' 元'],['1 份乙','x−3＝'+nd(x-3)+' 元'],['合起来',2*x+'＋('+nd(x-3)+')＝'+l+' 元']]},
  bottom(x,l,r,eq){return eq?'甲 8 元，乙 5 元，2×8＋5＝21 元。甲套餐每份 8 元。':'一共 '+l+' 元，'+(l>21?'比 21 元多，把 x 调小一点。':'比 21 元少，把 x 调大一点。')},
  solveRows:[['原方程','2x＋(x−3)＝21'],['去括号','3x−3＝21'],['移项','3x＝24'],['系数化 1','x＝8']],
  solveWhy:'乙套餐是 x−3，括号前是加号不变号：2x＋x−3＝21，3x＝24，x＝8。',
  tip:'括号前是加号，去括号里面不变号；乙比甲便宜 3 元，写成 x−3。'},

 /* ---------- D · 去分母（5.2） ---------- */
 {grp:'D',kind:'去分母 · 5.2',place:'河边的菜地',title:'一半种番茄，三分之一种黄瓜，剩 5 亩玉米',
  source:'5.2 去分母 · 第 128 页',question:'一块菜地，一半种番茄，三分之一种黄瓜，剩下的 5 亩种玉米。这块菜地一共有多少亩？',
  label:'菜地总亩数',min:6,max:42,step:2,start:12,answer:30,
  stops:[[12,'试 12 亩'],[18,'试 18 亩'],[24,'试 24 亩'],[30,'试 30 亩'],[36,'试 36 亩']],
  toggle:['看怎么去分母','回到菜地'],value:v=>'共 '+v+' 亩',
  side(x){return [x/2+x/3+5,x]},
  rows(x,l){return [['番茄 1/2','x÷2＝'+fmt(x/2)+' 亩'],['黄瓜 1/3','x÷3＝'+fmt(x/3)+' 亩'],['加玉米 5 亩',fmt(x/2)+'＋'+fmt(x/3)+'＋5＝'+fmt(l)+' 亩']]},
  bottom(x,l,r,eq){return eq?'番茄 15 亩，黄瓜 10 亩，玉米 5 亩，15＋10＋5＝30 亩。这块地一共 30 亩。':'三种作物合起来 '+fmt(l)+' 亩，总数是 '+x+' 亩：'+(Math.round((l-x)*100)>0?'作物比地还多，总亩数调小一点。':'还有地没分完，总亩数调大一点。')},
  solveRows:[['原方程','x/2＋x/3＋5＝x'],['两边同乘 6','3x＋2x＋30＝6x'],['合并','5x＋30＝6x'],['移项','x＝30']],
  solveWhy:'分母 2 和 3 的最小公倍数是 6，两边每一项都乘 6：3x＋2x＋30＝6x，所以 x＝30。',
  tip:'两边同乘 6 时，单独的 5 亩也要乘，变成 30，一项都不能漏。'},

 {grp:'D',kind:'去分母 · 5.2',place:'上学路',title:'骑车比步行少用 1 小时',
  source:'5.2 去分母 · 第 128 页',question:'小明家到学校 x 千米。步行每小时 4 千米，骑车每小时 12 千米，骑车比步行少用 1 小时。家到学校有多少千米？',
  label:'家到学校几千米',min:0,max:12,step:1,start:1,answer:6,
  stops:[[3,'试 3 千米'],[6,'试 6 千米'],[9,'试 9 千米'],[12,'试 12 千米']],
  toggle:['看怎么去分母','回到上学路'],value:v=>v+' 千米',
  side(x){return [x/4-x/12,1]},
  rows(x,l){return [['步行时间','x÷4＝'+fmt(x/4)+' 小时'],['骑车时间','x÷12＝'+fmt(x/12)+' 小时'],['相差','相差 '+fmt(l)+' 小时，要 1 小时']]},
  bottom(x,l,r,eq){return eq?'步行 6÷4＝1.5 小时，骑车 6÷12＝0.5 小时，正好少 1 小时。家到学校 6 千米。':'骑车比步行少用 '+fmt(l)+' 小时，'+(l>1?'比 1 小时多，把路程调小一点。':'不到 1 小时，把路程调大一点。')},
  solveRows:[['原方程','x/4−x/12＝1'],['两边同乘 12','3x−x＝12'],['合并','2x＝12'],['系数化 1','x＝6']],
  solveWhy:'4 和 12 的最小公倍数是 12，两边每一项都乘 12：3x−x＝12，x＝6。',
  tip:'时间＝路程÷速度。“少用 1 小时”＝步行时间−骑车时间＝1。'},

 {grp:'D',kind:'去分母 · 5.2',place:'修路工地',title:'甲队 12 天，乙队 x 天，合做 4 天修完',
  source:'5.2 去分母 · 第 128 页',question:'修一段路，甲队单独做要 12 天，乙队单独做要 x 天。两队一起做，4 天正好修完。乙队单独做要几天？',
  label:'乙队单独做要几天',min:2,max:14,step:1,start:2,answer:6,
  stops:[[2,'试 2 天'],[3,'试 3 天'],[6,'试 6 天'],[9,'试 9 天'],[12,'试 12 天']],
  toggle:['看怎么去分母','回到工地'],value:v=>'乙 x ＝ '+v+' 天',
  side(x){return [4/12+4/x,1]},
  rows(x,l){return [['甲做 4 天','4÷12＝'+fmt(4/12)+' 条'],['乙做 4 天','4÷'+x+'＝'+fmt(4/x)+' 条'],['合起来','合起来 '+fmt(l)+' 条，要 1 条']]},
  bottom(x,l,r,eq){return eq?'甲 4 天做 4/12＝1/3，乙 4 天做 4/6＝2/3，合起来正好 1 条路。乙队单独做要 6 天。':'两队 4 天合起来做了 '+fmt(l)+' 条路，'+(l>1?'超过 1 条——乙队慢一点，天数调大。':'不到 1 条——乙队快一点，天数调小。')},
  solveRows:[['原方程','4/12＋4/x＝1'],['两边同乘 12x','4x＋48＝12x'],['移项','48＝8x'],['系数化 1','x＝6']],
  solveWhy:'把整条路看成 1，甲每天做 1/12，乙每天做 1/x。4 天合做就是 4/12＋4/x＝1，两边乘 12x 得 4x＋48＝12x，x＝6。',
  tip:'把总工作量看成 1，甲每天做 1/12。两边同乘 12x 去分母。'},
 /* ---------- E · 综合与提升（概念 / 合并同类项 / 小数分母 / 分段方案） ---------- */
 {grp:'E',type:'pick',kind:'方程的解 · 5.1.1',place:'验算台',title:'哪个是方程 3x−1＝8 的解？',eq:'3x−1＝8',
  source:'5.1.1 方程的解 · 第 110 页',question:'把下面每个数代进 3x−1，算一算左边是多少。哪个数能让左边正好等于右边的 8？',
  options:[{t:'x＝2',val:'5',sub:'3×2−1＝5',cmp:'左边 5 ≠ 右边 8',why:'x＝2 时左边算出来是 5，不等于 8，它不是解。'},
   {t:'x＝3',val:'8',sub:'3×3−1＝8',cmp:'左边 8 ＝ 右边 8',why:'x＝3 时左边正好 8，左边＝右边，x＝3 就是方程的解。'},
   {t:'x＝5',val:'14',sub:'3×5−1＝14',cmp:'左边 14 ≠ 右边 8',why:'x＝5 时左边是 14，比 8 大，它不是解。'},
   {t:'x＝6',val:'17',sub:'3×6−1＝17',cmp:'左边 17 ≠ 右边 8',why:'x＝6 时左边是 17，更大了，它不是解。'}],
  answer:1,toggle:['看怎么解','回到验算台'],
  solveRows:[['原方程','3x−1＝8'],['移项','3x＝9'],['系数化 1','x＝3'],['检验','3×3−1＝8 ✓']],
  solveWhy:'方程的解就是让等号两边相等的那个数。解出 x＝3，再代回去检验：3×3−1＝8，左右相等。',
  tip:'“是方程的解”要代回去检验：左边算出来必须等于右边，不是随便猜一个。'},

 {grp:'E',kind:'合并同类项 · 5.2',place:'文具店礼盒',title:'5 盒卖出 2 盒，再加 4 支散的＝16 支',
  source:'5.2 合并同类项 · 第 120 页',question:'文具店进了 5 盒一样的铅笔，卖出 2 盒，把剩下的盒子打开，再加上 4 支散装，一共 16 支。每盒有多少支？',
  label:'每盒铅笔几支',min:0,max:8,step:1,start:1,answer:4,
  stops:[[1,'试 1 支'],[4,'试 4 支'],[6,'试 6 支'],[8,'试 8 支']],
  toggle:['看怎么解','回到货架'],value:v=>'x ＝ '+v+' 支',
  side(x){return [5*x-2*x+4,16]},
  rows(x,l){return [['5 盒铅笔','5×'+x+'＝'+5*x+' 支'],['卖出 2 盒','5×'+x+'−2×'+x+'＝'+3*x+' 支'],['再加 4 支散的','3×'+x+'＋4＝'+l+' 支'],['比较',cmp(l,16)]]},
  bottom(x,l,r,eq){return eq?'5 盒卖出 2 盒剩 3 盒，3×4＋4＝16，每盒 4 支。':'剩下 '+l+' 支，'+(l>16?'比 16 支多 '+(l-16)+' 支，把 x 调小一点。':'比 16 支少 '+(16-l)+' 支，把 x 调大一点。')},
  solveRows:[['原方程','5x−2x＋4＝16'],['合并同类项','3x＋4＝16'],['移项','3x＝12'],['系数化 1','x＝4']],
  solveWhy:'5 个 x 减 2 个 x，合并成 3x；两边同减 4 得 3x＝12，两边同除以 3，x＝4。',
  tip:'先合并同类项：5x−2x＝3x，再移项，比一项一项算快得多。'},

 {grp:'E',kind:'小数分母 · 5.2',place:'水果摊',title:'0.8 千克苹果＋0.5 千克橙子＝4.7 元',
  source:'5.2 去分母（小数）· 第 128 页',question:'水果摊上苹果每千克 x 元，橙子每千克比苹果便宜 1 元。妈妈买了 0.8 千克苹果和 0.5 千克橙子，一共 4.7 元。苹果每千克多少元？',
  label:'苹果每千克几元',min:0,max:8,step:1,start:1,answer:4,
  stops:[[1,'x＝1'],[2,'x＝2'],[4,'x＝4'],[6,'x＝6']],
  toggle:['看怎么化小数','回到水果摊'],value:v=>'x ＝ '+v+' 元',
  side(x){return [(8*x+5*(x-1))/10,4.7]},
  rows(x,l){return [['0.8 千克苹果','0.8×'+x+'＝'+fmt(0.8*x)+' 元'],['0.5 千克橙子','0.5×（'+x+'−1）＝'+fmt(0.5*(x-1))+' 元'],['合起来','0.8×'+x+'＋0.5×（'+x+'−1）＝'+l+' 元'],['比较',cmp(l,4.7)]]},
  bottom(x,l,r,eq){return eq?'苹果 0.8×4＝3.2 元，橙子 0.5×3＝1.5 元，3.2＋1.5＝4.7 元。苹果每千克 4 元。':'两样合起来 '+l+' 元，'+(l>4.7?'比 4.7 元多 '+(Math.round((l-4.7)*100)/100)+' 元，把 x 调小一点。':'比 4.7 元少 '+(Math.round((4.7-l)*100)/100)+' 元，把 x 调大一点。')},
  solveRows:[['原方程','0.8x＋0.5(x−1)＝4.7'],['两边同乘 10','8x＋5(x−1)＝47'],['去括号、合并','13x−5＝47　→　13x＝52'],['系数化 1','x＝4']],
  solveWhy:'两边每一项都乘 10，把小数变成整数：8x＋5(x−1)＝47；去括号 13x−5＝47，13x＝52，x＝4。',
  tip:'小数分母先化整：0.8、0.5、4.7 都乘 10，一项都不能漏乘。'},

 {grp:'E',kind:'分段方案 · 5.3',place:'营业厅',title:'打多少分钟，两种套餐一样贵？',
  source:'5.3 方案选择 · 第 105 页',question:'两种电话套餐：A 套餐月租 18 元，含 50 分钟，超出部分每分钟 0.2 元；B 套餐没有月租，每分钟 0.3 元。每月通话多少分钟时，两种套餐花的钱一样多？',
  label:'每月通话几分钟',min:50,max:120,step:5,start:50,answer:80,
  stops:[[60,'试 60 分钟'],[80,'试 80 分钟'],[100,'试 100 分钟'],[120,'试 120 分钟']],
  toggle:['看怎么算','回到营业厅'],value:v=>'x ＝ '+v+' 分钟',
  side(x){return [18+(x-50)/5,(3*x)/10]},
  rows(x,l,r){return [['A 套餐','18＋（'+x+'−50）÷5＝'+fmt(l)+' 元'],['B 套餐',''+x+'×0.3＝'+fmt(r)+' 元'],['比较',cmp(l,r)]]},
  bottom(x,l,r,eq){return eq?'通话 80 分钟：A 套餐 18＋0.2×30＝24 元，B 套餐 0.3×80＝24 元，一样贵。':'A 套餐 '+fmt(l)+' 元，B 套餐 '+fmt(r)+' 元，'+(l>r?'A 贵了：通话分钟数调小一点。':'B 贵了：通话分钟数调大一点。')},
  solveRows:[['原方程','18＋0.2(x−50)＝0.3x'],['去括号','18＋0.2x−10＝0.3x'],['合并、移项','8＝0.1x'],['系数化 1','x＝80']],
  solveWhy:'先把 0.2 乘进括号：18＋0.2x−10＝0.3x，合并成 8＋0.2x＝0.3x，两边同减 0.2x 得 8＝0.1x，x＝80。',
  tip:'只有超出 50 分钟的部分才按 0.2 元算，所以写 0.2×(x−50)，不是 0.2x。'}

];

/* ---------- 状态 ---------- */
const qs=new URLSearchParams(location.search);
let i=0,extra=false,large=false,playing=false,raf=0,elapsed=0,drag=null,picked=-1;
const PFX=models.map((_,k)=>'eq'+k);
const VOICE=window.SOLVE_LINES||{};
const audio=new Audio(); audio.preload='none';
let solved=false,pendingFin=false,allFinPlayed=false;
const doneMap=(()=>{try{return JSON.parse(localStorage.getItem('ch5solve.done2')||'{}')||{}}catch(e){return {}}})();
function saveDone(){try{localStorage.setItem('ch5solve.done2',JSON.stringify(doneMap))}catch(e){}}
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
 if(pendingFin){pendingFin=false;voicePlay('eq.fin')}});
audio.addEventListener('error',()=>{const b=$('say');if(b)b.classList.remove('on')});
const KEY='ch5solve.last2';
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
   live:p<0?'还没选，点下面一个数试试':(ok?'选对了，它就是方程的解 ✓':'左边不等于右边，还不是解'),
   rows:e?t.solveRows:(p<0?[['原方程',t.eq],['怎么检验','把数代进去，算出左边，再和右边比']]:[['原方程',t.eq],['代进去',o.sub],['比一比',o.cmp]]),
   bottom:e?t.solveWhy:(p<0?t.tip:(ok?('对啦！'+o.sub+'，左边等于右边，'+o.t+' 是方程的解。'):o.why)),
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
   b.onclick=()=>{picked=k;stage();if(k===t.answer)onSolved();voicePlay(PFX[i]+(k===t.answer?'.ok':'.q'))};
   box.appendChild(b);
  });
  return;
 }
 t.stops.forEach(([v,label])=>{
  const b=document.createElement('button');b.type='button';b.textContent=label;
  b.onclick=()=>{set(v,true)};
  box.appendChild(b);
 });
}
function stage(){
 const t=cur(),c=calc(value,extra);
 scene.innerHTML=window.SolveArt.art(i,t,c,extra);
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
  if(c.eq&&!extra&&!solved){solved=true;onSolved()}
  return;
 }
 slider.min=t.min;slider.max=t.max;slider.step=t.step;slider.value=value;
 slider.style.setProperty('--pos',100*(value-t.min)/(t.max-t.min)+'%');
 slider.setAttribute('aria-valuetext',t.value(value));
 $('value').textContent=t.value(value);
 $('sliderTitle').textContent=t.label;
 [...$('choices').children].forEach((el,j)=>el.setAttribute('aria-pressed',String(t.stops[j][0]===value)));
 if(c.eq&&!extra&&!solved){solved=true;onSolved()}
}
function set(v,manual){
 const t=cur();if(t.type==='pick')return;
 const num=Math.max(t.min,Math.min(t.max,t.min+Math.round((v-t.min)/t.step)*t.step));
 if(!Number.isFinite(num))return;
 if(value!==num||manual){value=num;if(!calc(value,false).eq)solved=false;stage()}
}
function onSolved(){
 doneMap[i]=1;saveDone();
 if(Object.keys(doneMap).length>=models.length&&!allFinPlayed){allFinPlayed=true;pendingFin=true}
 voicePlay(PFX[i]+'.ok');
}
function applyModel(k){
 stop();voiceStop();i=(k+models.length)%models.length;extra=false;solved=false;pendingFin=false;picked=-1;
 const t=cur();
 document.body.setAttribute('data-grp',t.grp);
 document.body.setAttribute('data-type',t.type==='pick'?'pick':'slide');
 value=t.start;
 $('kind').textContent=t.kind+' · 第五章';$('title').textContent=t.title;
 $('source').textContent=t.source;$('question').textContent=t.question;
 buildChoices();$('play').innerHTML='<svg><use href="#resume"/></svg>演示';
 stage();try{localStorage.setItem(KEY,String(i))}catch(e){}
 $('say').classList.remove('nudge');
 setTimeout(function(){const L=VOICE[PFX[i]+'.q'];if(L&&L.f&&!solved)voicePlay(PFX[i]+'.q')},320);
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
slider.addEventListener('input',()=>{stop();set(+slider.value,true)});
$('restore').onclick=()=>{stop();set(cur().start,true)};
$('play').onclick=run;
$('switch').onclick=()=>{stop();voiceStop();extra=!extra;solved=false;stage();
 setTimeout(function(){voicePlay(extra?PFX[i]+'.fin':PFX[i]+'.q')},60);
};
$('say').onclick=()=>{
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
$('choose').onclick=()=>{buildMenu();$('menu').showModal()};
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
 set(drag.v+dv,true);
});
const endDrag=()=>{drag=null};
scene.addEventListener('pointerup',endDrag);
scene.addEventListener('pointercancel',endDrag);
window.addEventListener('keydown',e=>{
 if(e.key==='ArrowLeft'){stop();set(value-cur().step,true)}
 else if(e.key==='ArrowRight'){stop();set(value+cur().step,true)}
});

function buildMenu(){
 const box=$('lessons');box.innerHTML='';
 const GROUPS=[['A','等式的性质 · 5.1.2'],['B','移项 · 5.2'],['C','去括号 · 5.2'],['D','去分母 · 5.2'],['E','综合与提升 · 概念 / 合并同类项 / 小数分母 / 分段方案']];
 let g='';
 models.forEach((m,k)=>{
  if(m.grp!==g){g=m.grp;const h=document.createElement('div');h.className='grp';h.textContent=GROUPS.find(x=>x[0]===g)[1];box.appendChild(h)}
  const b=document.createElement('button');b.type='button';
  b.innerHTML=m.title+'<span>'+m.kind+'</span>';
  if(k===i)b.setAttribute('aria-current','true');
  b.onclick=()=>{$('menu').close();applyModel(k)};
  box.appendChild(b);
 });
 const a=document.createElement('a');a.href='word.html?m=0';
 a.className='to-life';a.textContent='去应用题实验室（5.3 五道应用题）→';
 box.appendChild(a);
}

applyModel(i);
})();
