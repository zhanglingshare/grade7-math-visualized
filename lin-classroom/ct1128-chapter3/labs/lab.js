/* 第三章 · 代数式实验室：9 个关卡：代数式书写、出租车计价、代数式的意义、修村道（反比例）、水果摊（代数式的值）、三角板求高、火柴棒摆正方形、水果店一箱一篮（整体代入）、山顶气象站（负数代入求值）。
   沿用「生活里的数学」的交互与浅色暖调：拖滑杆或点选，场景、板书、易错提醒跟着一起变 */
(()=>{
'use strict';
const $=k=>document.getElementById(k);
const fmt=n=>{const v=Math.round(n*100)/100;return String(v).replace('-','−')};
const cmp=(a,b)=>{const d=Math.round((a-b)*1000)/1000;return fmt(a)+(d===0?' ＝ ':(d>0?' ＞ ':' ＜ '))+fmt(b)};
const pn=v=>v<0?'('+String(v).replace('-','−')+')':String(v);
const nd=v=>String(v).replace('-','−');
const CHNAME='第三章';
const models=[
 {grp:'A',kind:'3.1 代数式的书写 · 基础',place:'数学教室 · 代数式书写',title:'「a 与 b 的和的 2 倍」怎么写？',type:'pick',
  source:'3.1 用字母表示数 · 第 66 页',question:'把「a 与 b 的和的 2 倍」写成代数式，下面哪种写法规范？点一点。',
  eq:'「a 与 b 的和的 2 倍」＝？',answer:0,
  options:[
   {t:'2(a＋b)',val:'规范',sub:'数字写在括号前，乘号省略',cmp:'✓',why:'2 乘 a 与 b 的和，数字 2 写在括号前面，省略乘号：2(a＋b)。'},
   {t:'a＋b×2',val:'',sub:'',cmp:'只乘了 b',why:'a＋b×2 表示 a 与 b 的 2 倍的和，不是和的 2 倍。'},
   {t:'2×a＋b',val:'',sub:'',cmp:'数字只乘了 a',why:'乘号应省略，而且 2 只乘了 a，应为 2(a＋b)。'},
   {t:'(a＋b)2',val:'',sub:'',cmp:'数字写到了后面',why:'数字要写在括号前面，应写成 2(a＋b)。'}],
  l0:'先找关系',l1:'和 → a＋b',l2:'再乘 2',how:'数字写在括号前，省略乘号',
  liveNone:'还没选，点下面一种写法试试',liveOk:'选对了：2(a＋b) ✓',liveNo:'想想数字该写在哪儿',
  okFull:true,toggle:['看怎么解','回到黑板'],
  solveRows:[['先找关系','a 与 b 的和 → a＋b'],['再乘 2','2×(a＋b)'],['规范写法','2(a＋b)']],
  solveWhy:'先算 a 与 b 的和 a＋b，再乘 2。数字写在括号前面、省略乘号，写成 2(a＋b)。',
  tip:'数与字母、字母与字母相乘，乘号省略；数字写在字母前面，带括号时写在括号前。',
  v:{q:'把 a 与 b 的和的 2 倍写成代数式，下面哪种写法规范？点一点。',ok:'选对了！a 与 b 的和是 a 加 b，再乘 2，数字写在括号前面、省略乘号，写成 2 乘括号 a 加 b。',fin:'看解法：先算 a 与 b 的和 a 加 b，再乘 2。数字写在括号前面，乘号省略，规范的写法是 2 乘括号 a 加 b。'}},

 {grp:'A',kind:'3.1 列代数式 · 基础',place:'路边 · 出租车',title:'起步 8 元，超过 3 公里每公里 2.4 元',
  source:'3.1 列代数式 · 第 68 页',question:'出租车起步价 8 元（含 3 公里），超过 3 公里后每公里 2.4 元。小明坐了 x 公里，付了 22.4 元。滑杆调里程 x：8＋2.4×(x−3)＝22.4。',
  label:'坐了多少公里',min:3,max:20,step:0.5,start:4,answer:9,
  stops:[[4,'试 4 公里'],[6,'试 6 公里'],[9,'试 9 公里'],[15,'试 15 公里']],
  toggle:['看怎么解','回到路边'],
  value:v=>fmt(v)+' 公里',
  side(x){return [8+2.4*(x-3),22.4]},
  rows(x,l){return [['起步价（含 3 公里）','8 元'],['超出 '+fmt(x-3)+' 公里','8＋2.4×'+fmt(x-3)+'＝'+fmt(l)+' 元'],['比较',cmp(l,22.4)]]},
  bottom(x,l,r,eq){return eq?'8＋2.4×6＝22.4：小明坐了 9 公里。':('坐了 '+fmt(x)+' 公里，车费 '+fmt(l)+' 元，'+(l<22.4?'还不到 22.4 元，再远一点。':'超过 22.4 元了，近一点。'))},
  solveRows:[['车费','8＋2.4(x−3)'],['列式','8＋2.4(x−3)＝22.4'],['解','2.4(x−3)＝14.4 → x−3＝6 → x＝9']],
  solveWhy:'超出部分 22.4−8＝14.4 元，14.4÷2.4＝6 公里，加上起步的 3 公里：x＝9。',
  tip:'分段计费：先减去起步价，再除以每公里单价，最后加上起步公里数。',
  v:{q:'出租车起步价 8 元，含 3 公里，超过 3 公里后每公里 2.4 元。小明坐了 x 公里，付了 22.4 元。拖一拖滑杆调里程 x。',ok:'对啦！8 加 2.4 乘 6 等于 22.4，小明坐了 9 公里。',fin:'看解法：车费 8 加 2.4 乘 x 减 3 等于 22.4。超出部分 14.4 元除以 2.4 得 6 公里，加上起步的 3 公里，x 等于 9 公里。'}},

 {grp:'A',kind:'3.1 代数式的意义 · 基础',place:'数学教室 · 代数式意义',title:'3x−1 表示什么意思？',type:'pick',
  source:'3.1 代数式的意义 · 第 69 页',question:'代数式 3x−1 表示什么意思？点一点。',
  eq:'3x−1 表示',answer:0,
  options:[
   {t:'x 的 3 倍与 1 的差',val:'先乘后减',sub:'3×x 再减 1',cmp:'✓',why:'3x 表示 x 的 3 倍，3x−1 就是 x 的 3 倍与 1 的差。'},
   {t:'x 与 1 的差的三倍',val:'',sub:'',cmp:'那是 3(x−1)',why:'先差后乘要加括号：3(x−1)＝3x−3，不是 3x−1。'},
   {t:'x 加 3 再减 1',val:'',sub:'',cmp:'3x 是 3 乘 x',why:'3x 是 3 乘 x，不是 x 加 3。'},
   {t:'x 的 3 倍多 1',val:'',sub:'',cmp:'多 1 是 3x＋1',why:'多 1 应该加 1，写成 3x＋1。'}],
  l0:'看 3x',l1:'x 的 3 倍',l2:'再减 1',how:'先乘后减，读作差',
  liveNone:'还没选，点下面一种说法试试',liveOk:'选对了：x 的 3 倍与 1 的差 ✓',liveNo:'按运算顺序读一读',
  okFull:true,toggle:['看怎么解','回到黑板'],
  solveRows:[['看 3x','x 的 3 倍'],['再看 −1','减去 1，即与 1 的差'],['答','x 的 3 倍与 1 的差']],
  solveWhy:'3x 表示 3 乘 x，即 x 的 3 倍；再减去 1，得到 x 的 3 倍与 1 的差。',
  tip:'读代数式按运算顺序读：3(x−1) 是先差后乘，3x−1 是先乘后减。',
  v:{q:'代数式 3x 减 1 表示什么意思？点一点。',ok:'选对了！3x 是 x 的 3 倍，再减 1，就是 x 的 3 倍与 1 的差。',fin:'看解法：3x 表示 x 的 3 倍，再减去 1，得到 x 的 3 倍与 1 的差。注意 3 乘括号 x 减 1 才是先差后乘。'}},

 {grp:'A',kind:'3.1 反比例关系 · 中等',place:'村口 · 修路工地',title:'每天修 5 米，x 天修完 60 米',
  source:'3.1 反比例关系 · 第 70 页',question:'村里修一条 60 米的水泥路，每天修 5 米，要 x 天修完。滑杆调天数 x：5×x＝60。',
  label:'需要几天',min:1,max:20,step:1,start:4,answer:12,
  stops:[[4,'试 4 天'],[8,'试 8 天'],[12,'试 12 天'],[15,'试 15 天']],
  toggle:['看怎么解','回到工地'],
  value:v=>v+' 天',
  side(x){return [5*x,60]},
  rows(x,l){return [['全长','60 米'],['每天 5 米 × x 天','5×'+x+'＝'+fmt(l)+' 米'],['比较',cmp(l,60)]]},
  bottom(x,l,r,eq){return eq?'5×12＝60：每天修 5 米，12 天正好修完 60 米。':('修 '+x+' 天只修了 '+fmt(l)+' 米，'+(l<60?'还不够 60 米，天数加一点。':'超过 60 米了，天数减一点。'))},
  solveRows:[['关系','每天修的×天数＝全长'],['列式','5x＝60'],['答','x＝12（天）']],
  solveWhy:'每天修的米数乘天数等于全长：5x＝60，x＝12 天。每天修得越多，用的天数越少，成反比例。',
  tip:'总量一定时，每天做的量和工作时间成反比例：每天修得越多，天数越少。',
  v:{q:'村里修一条 60 米的水泥路，每天修 5 米，要 x 天修完。拖一拖滑杆调天数 x，让 5 乘 x 等于 60。',ok:'对啦！5 乘 12 等于 60，每天修 5 米，12 天正好修完。',fin:'看解法：每天修的米数乘天数等于全长，5 乘 x 等于 60，x 等于 12 天。每天修得越多，用的天数越少。'}},

 {grp:'A',kind:'3.1 代数式的值 · 基础',place:'水果摊 · 称重',title:'苹果 2 元一个，袋子 1 元，付了 7 元',
  source:'3.1 代数式的值 · 第 71 页',question:'水果摊苹果 2 元一个，袋子 1 元。买 x 个苹果一共付了 7 元。滑杆调个数 x：2x＋1＝7。',
  label:'买几个苹果',min:0,max:6,step:1,start:1,answer:3,
  stops:[[1,'试 1 个'],[2,'试 2 个'],[3,'试 3 个'],[5,'试 5 个']],
  toggle:['看怎么解','回到水果摊'],
  value:v=>'买 '+v+' 个',
  side(x){return [2*x+1,7]},
  rows(x,l){return [['苹果','2×x 元'],['再加袋子 1 元','2×'+x+'＋1＝'+fmt(l)+' 元'],['比较',cmp(l,7)]]},
  bottom(x,l,r,eq){return eq?'2×3＋1＝7：买 3 个苹果加袋子正好 7 元。':('买 '+x+' 个一共 '+fmt(l)+' 元，'+(l<7?'还不到 7 元，多买一个。':'超过 7 元了，少买一个。'))},
  solveRows:[['代数式','2x＋1'],['代入求值','x＝3 时，2×3＋1＝7'],['解方程','2x＋1＝7 → 2x＝6 → x＝3']],
  solveWhy:'把 x＝3 代入 2x＋1：2×3＋1＝7。反过来解 2x＋1＝7 得 x＝3。',
  tip:'求代数式的值：把字母换成数，按运算顺序算。',
  v:{q:'水果摊苹果 2 元一个，袋子 1 元。买 x 个苹果一共付了 7 元。拖一拖滑杆调个数 x，让 2 乘 x 加 1 等于 7。',ok:'对啦！2 乘 3 加 1 等于 7，买了 3 个苹果。',fin:'看解法：把 x 等于 3 代入 2x 加 1，2 乘 3 加 1 等于 7。反过来解 2x 加 1 等于 7，2x 等于 6，x 等于 3。'}},

 {grp:'A',kind:'3.1 公式求值 · 基础',place:'教室 · 三角板',title:'底 6 厘米、面积 12 平方厘米，高多少？',
  source:'3.1 公式求值 · 第 72 页',question:'一个三角形的面积是 12 平方厘米，底是 6 厘米，高是 x 厘米。滑杆调高 x：6×x÷2＝12。',
  label:'高是多少厘米',min:1,max:8,step:1,start:1,answer:4,
  stops:[[2,'试 2 厘米'],[4,'试 4 厘米'],[6,'试 6 厘米'],[8,'试 8 厘米']],
  toggle:['看怎么解','回到三角板'],
  value:v=>'高 '+v+' 厘米',
  side(x){return [6*x/2,12]},
  rows(x,l){return [['底','6 厘米'],['底×高÷2','6×'+x+'÷2＝'+fmt(l)+' 平方厘米'],['比较',cmp(l,12)]]},
  bottom(x,l,r,eq){return eq?'6×4÷2＝12：高是 4 厘米。':('高 '+x+' 厘米时面积 '+fmt(l)+' 平方厘米，'+(l<12?'面积小了，高调大一点。':'面积大了，高调小一点。'))},
  solveRows:[['公式','S＝底×高÷2'],['列式','6x÷2＝12'],['答','3x＝12 → x＝4（厘米）']],
  solveWhy:'三角形面积＝底×高÷2：6×x÷2＝12，3x＝12，x＝4 厘米。',
  tip:'三角形面积公式 S＝ah÷2，已知面积和底求高：高＝面积×2÷底。',
  v:{q:'一个三角形的面积是 12 平方厘米，底是 6 厘米，高是 x 厘米。拖一拖滑杆调高 x，让 6 乘 x 除以 2 等于 12。',ok:'对啦！6 乘 4 除以 2 等于 12，高是 4 厘米。',fin:'看解法：三角形面积等于底乘高除以 2，6x 除以 2 等于 12，3x 等于 12，x 等于 4 厘米。'}},

 {grp:'B',kind:'3.1 用字母表示规律 · 提升',place:'数学活动室 · 火柴棒',title:'摆 x 个相连正方形，用了 31 根小棒',
  source:'3.1 数学活动 · 第 76 页',question:'用小棒摆一排相连的正方形：1 个正方形用 4 根，以后每多 1 个就多用 3 根，x 个正方形共需 (3x＋1) 根。现在用了 31 根小棒。滑杆调正方形个数 x：3x＋1＝31。',
  label:'摆了几个正方形',min:1,max:12,step:1,start:3,answer:10,
  stops:[[4,'试 4 个'],[7,'试 7 个'],[10,'试 10 个'],[12,'试 12 个']],
  toggle:['看怎么解','回到活动室'],
  value:v=>v+' 个正方形',
  side(x){return [3*x+1,31]},
  rows(x,l){return [['1 个正方形','4 根'],['x 个正方形','3×'+x+'＋1＝'+fmt(l)+' 根'],['比较',cmp(l,31)]]},
  bottom(x,l,r,eq){return eq?'3×10＋1＝31：摆 10 个正方形用了 31 根小棒。':('摆 '+x+' 个用 '+fmt(l)+' 根，'+(l<31?'还不够 31 根，多摆一个。':'超过 31 根了，少摆一个。'))},
  solveRows:[['找规律','4、7、10、13…每次多 3'],['写代数式','3x＋1'],['列方程','3x＋1＝31 → 3x＝30 → x＝10']],
  solveWhy:'每多一个正方形多 3 根，x 个正方形用 3x＋1 根。3x＋1＝31，3x＝30，x＝10。',
  tip:'探索规律：先看每次多几（变化量），再补上第一个数，写成 3x＋1。',
  v:{q:'用小棒摆一排相连的正方形：1 个正方形用 4 根，以后每多 1 个就多用 3 根，x 个正方形共需 3x 加 1 根。现在用了 31 根小棒。拖一拖滑杆调正方形个数 x。',ok:'对啦！3 乘 10 加 1 等于 31，摆了 10 个正方形。',fin:'看解法：每多一个正方形多 3 根，x 个正方形需要 3x 加 1 根。3x 加 1 等于 31，3x 等于 30，x 等于 10。'}},

 {grp:'B',kind:'3.2 整体代入 · 中等',place:'水果店柜台 · 一箱和一篮一起称',title:'一箱苹果 ＋ 一篮橙子 ＝ 4 千克，x 套多重？',
  source:'3.2 代数式的值 · 第 74 页',question:'水果店柜台上，一箱苹果和一篮橙子合起来正好 4 千克（不知道各多少千克）。买 x 套（每套 1 箱＋1 篮）一共 12 千克。滑杆调套数 x。',
  label:'买了 x 套（x 箱＋x 篮）',min:1,max:6,step:1,start:1,answer:3,
  stops:[[1,'试 1 套'],[2,'试 2 套'],[3,'试 3 套'],[6,'试 6 套']],
  toggle:['看怎么解','回到柜台'],
  value:v=>'买了 '+nd(v)+' 套',
  side(x){return [4*x,12]},
  rows(x,l){return [['一箱＋一篮','看成一个整体：4 千克'],['x 套就是 '+nd(x)+' 个 4','4x ＝ 4×'+nd(x)+' ＝ '+fmt(l)+' 千克'],['比较',cmp(l,12)]]},
  bottom(x,l,r,eq){return eq?'4×3＝12：把（箱＋篮）当成一个整体，x 套就是 4x 千克，x＝3。':(l<12?'买了 '+nd(x)+' 套才 '+fmt(l)+' 千克，比 12 千克轻，把套数调大。':'买了 '+nd(x)+' 套有 '+fmt(l)+' 千克，比 12 千克重，把套数调小。')},
  solveRows:[['整体','1 箱＋1 篮 ＝ 4 千克（不必知道各多少）'],['x 套','4x ＝ 12'],['答','x＝3 套']],
  solveWhy:'把「一箱苹果＋一篮橙子」看成一个整体，每套 4 千克，x 套就是 4x 千克。4x＝12，所以 x＝3。',
  tip:'整体代入（换元）：不知道箱和篮各几千克，把它们合起来当一个字母，4x＝12 就能直接求出套数。',
  v:{q:'水果店柜台上，一箱苹果和一篮橙子合起来是 4 千克。买 x 套，每套一箱加一篮，一共 12 千克。拖滑杆调套数 x。',ok:'太棒了！一箱加一篮是 4 千克，3 套就是 12 千克。',fin:'看解法：把一箱苹果加一篮橙子看成一个整体，每套 4 千克，x 套就是 4x 千克。4x 等于 12，x 等于 3。'}},

 {grp:'B',kind:'3.2 代入求值 · 中等',place:'山顶气象站 · 温度牌',title:'山脚 3℃，每升高 100 米降 0.6℃，山顶是 −6℃',
  source:'3.2 代数式的值 · 第 75 页',question:'山脚气温 3℃，山顶每升高 100 米气温下降 0.6℃，气象站用 T＝3−0.6x 表示山顶气温（x 是比山脚高了多少个 100 米）。温度牌显示 −6℃。滑杆调 x，让 T 正好等于 −6。',
  label:'比山脚高几个 100 米',min:7,max:20,step:1,start:8,answer:15,
  stops:[[7,'试 7（700 m）'],[10,'试 10（1000 m）'],[15,'试 15（1500 m）'],[20,'试 20（2000 m）']],
  toggle:['看怎么解','回到山顶'],
  value:v=>'x ＝ '+nd(v)+'（'+nd(v*100)+' 米）',
  side(x){return [3-0.6*x,-6]},
  rows(x,l){return [['山脚气温','3℃'],['升高 '+nd(x)+' 个 100 米','3−0.6×'+nd(x)+' ＝ '+fmt(l)+'℃'],['比较',cmp(l,-6)]]},
  bottom(x,l,r,eq){return eq?'3−0.6×15＝3−9＝−6：山顶零下 6℃，比山脚低 9℃。':(l>-6?'按升高 '+nd(x)+' 个 100 米算，山顶 '+fmt(l)+'℃，还不够冷，把 x 调大。':'按升高 '+nd(x)+' 个 100 米算，山顶 '+fmt(l)+'℃，比 −6℃ 还冷，把 x 调小。')},
  solveRows:[['公式','T＝3−0.6x'],['代入','3−0.6x＝−6'],['解','0.6x＝9 → x＝15（也就是 1500 米）']],
  solveWhy:'把 T＝−6 代入 T＝3−0.6x：3−0.6x＝−6，移项得 0.6x＝9，x＝15，说明山顶比山脚高 15 个 100 米，即 1500 米。',
  tip:'代入求值遇到负数，负号要一起带进去：3−0.6x＝−6 → 0.6x＝9。海拔每高 100 米约降 0.6℃，真实的山也是这样。',
  v:{q:'山脚气温 3 摄氏度，每升高 100 米气温下降 0.6 摄氏度，山顶气温 T 等于 3 减 0.6x。温度牌显示零下 6 摄氏度。拖滑杆调 x。',ok:'对啦！3 减 0.6 乘 15 等于负 6，山顶比山脚高 1500 米。',fin:'看解法：把 T 等于负 6 代入，3 减 0.6x 等于负 6，0.6x 等于 9，x 等于 15，也就是升高了 1500 米。'}}
];

/* ---------- 状态 ---------- */
const qs=new URLSearchParams(location.search);
let i=0,extra=false,large=false,playing=false,raf=0,elapsed=0,drag=null,picked=-1;
const PFX=models.map((_,k)=>'lb'+k);
const VOICE=window.LAB_LINES||{};
const audio=new Audio(); audio.preload='none';
let solved=false,pendingFin=false,allFinPlayed=false;
const doneMap=(()=>{try{return JSON.parse(localStorage.getItem('ch3lab.done1')||'{}')||{}}catch(e){return {}}})();
function saveDone(){try{localStorage.setItem('ch3lab.done1',JSON.stringify(doneMap))}catch(e){}}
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
const KEY='ch3lab.last1';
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
 const GROUPS=[['A','列代数式 · 3.1'],['B','代数式的值 · 3.2']];
 let g='';
 models.forEach((m,k)=>{
  if(m.grp!==g){g=m.grp;const h=document.createElement('div');h.className='grp';h.textContent=GROUPS.find(x=>x[0]===g)[1];box.appendChild(h)}
  const b=document.createElement('button');b.type='button';
  b.innerHTML=m.title+'<span>'+m.kind+(doneMap[k]?' · 已试对':'')+'</span>';
  if(k===i)b.setAttribute('aria-current','true');
  b.onclick=()=>{$('menu').close();applyModel(k)};
  box.appendChild(b);
 });
 const a=document.createElement('a');a.href='../../everyday/?c=3';
 a.className='to-life';a.textContent='去生活里的数学（第三章）→';
 box.appendChild(a);
}

window.addEventListener('pagehide',()=>{clearTimeout(promptTimer);stop();voiceStop()});
applyModel(i);
})();
