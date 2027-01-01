/* 第四章 · 整式实验室：13 个关卡：圆柱纸箱、购物小票、整式分一分、木板锯两端、同类项分类卡、7 筐苹果、游乐园售票、燃气账单、会员积分、礼盒彩带、数字谜、快递货堆（多项式的次数）、苹果与柠檬（括号前是负号去括号）。
   沿用「生活里的数学」的交互与浅色暖调：拖滑杆或点选，场景、板书、易错提醒跟着一起变 */
(()=>{
'use strict';
const $=k=>document.getElementById(k);
const fmt=n=>{const v=Math.round(n*100)/100;return String(v).replace('-','−')};
const cmp=(a,b)=>{const d=Math.round((a-b)*1000)/1000;return fmt(a)+(d===0?' ＝ ':(d>0?' ＞ ':' ＜ '))+fmt(b)};
const pn=v=>v<0?'('+String(v).replace('-','−')+')':String(v);
const nd=v=>String(v).replace('-','−');
const CHNAME='第四章';
const models=[
 {grp:'A',kind:'4.1 单项式 · 基础',place:'快递站 · 纸箱',title:'圆柱纸箱 πr²h，系数和次数是？',type:'pick',
  source:'4.1 单项式 · 第 86 页',question:'快递站的包装纸箱是圆柱形，底面半径 r、高 h，体积是 πr²h。πr²h 的系数和次数分别是？点一点。',
  eq:'πr²h 的系数、次数',answer:0,
  options:[
   {t:'系数 π，次数 3',val:'数字因数 π',sub:'r² 的指数 2 ＋ h 的指数 1',cmp:'✓',why:'π 是数字因数，系数是 π；次数是各字母的指数和：2＋1＝3。'},
   {t:'系数 π，次数 4',val:'',sub:'',cmp:'次数要相加',why:'次数是所有字母的指数之和：2＋1＝3，不是 2×2。'},
   {t:'系数 1，次数 3',val:'',sub:'',cmp:'π 是数，不是字母',why:'π 是数字因数，系数是 π，不是 1。'},
   {t:'系数 π，次数 2',val:'',sub:'',cmp:'漏了 h 的指数 1',why:'r 的指数 2 要加上 h 的指数 1，次数是 3。'}],
  l0:'看数字因数',l1:'π 是数',l2:'字母指数相加',how:'系数 π，次数 2＋1＝3',
  liveNone:'还没选，点下面一组试试',liveOk:'选对了：系数 π，次数 3 ✓',liveNo:'想想 π 和字母指数',
  okFull:true,toggle:['看怎么解','回到快递站'],
  solveRows:[['看数字因数','π 是数，系数是 π'],['字母指数相加','r 的指数 2 ＋ h 的指数 1'],['答','系数 π，次数 3']],
  solveWhy:'π 是数字因数，所以这个单项式的系数是 π；次数是所有字母的指数之和：r 的指数 2 加 h 的指数 1 等于 3。',
  tip:'单项式的系数是数字因数（π 也是数），次数是所有字母的指数之和。',
  v:{q:'快递站的包装纸箱是圆柱形，底面半径 r，高 h，体积是 π r 的平方 h。它的系数和次数分别是多少？点一点。',ok:'选对了！π 是数字因数，系数是 π；r 的指数 2 加 h 的指数 1 等于 3，次数是 3。',fin:'看解法：π 是数字因数，所以系数是 π。次数是所有字母的指数之和，r 的指数 2 加 h 的指数 1 等于 3。'}},

 {grp:'A',kind:'4.1 多项式 · 基础',place:'文具店 · 购物小票',title:'3a＋2b＋5 有几项，常数项是？',type:'pick',
  source:'4.1 多项式 · 第 88 页',question:'购物小票上 3a＋2b＋5 表示 3 元一支的笔 a 支、2 元一本的本子 b 本，再加 5 元袋子。这个多项式有几项？常数项是多少？点一点。',
  eq:'3a＋2b＋5 的项',answer:0,
  options:[
   {t:'3 项，常数项是 5',val:'3a、2b、5',sub:'不含字母的项是常数项',cmp:'✓',why:'每个单项式是一项：3a、2b、5 共 3 项；不含字母的 5 是常数项。'},
   {t:'3 项，没有常数项',val:'',sub:'',cmp:'5 就是常数项',why:'5 不含字母，是常数项。'},
   {t:'2 项，常数项是 5',val:'',sub:'',cmp:'漏数了 5 这一项',why:'3a、2b、5 都是项，一共 3 项。'},
   {t:'2 项，常数项是 2',val:'',sub:'',cmp:'2 是 b 的系数',why:'2 在 2b 里是系数，常数项是不含字母的 5。'}],
  l0:'看小票',l1:'每一项单独看',l2:'不含字母的是常数项',how:'3a、2b、5 共 3 项',
  liveNone:'还没选，点下面一种答案试试',liveOk:'选对了：3 项，常数项 5 ✓',liveNo:'数一数有几个单独的项',
  okFull:true,toggle:['看怎么解','回到小票'],
  solveRows:[['拆成项','3a、2b、5'],['数项数','一共 3 项'],['找常数项','不含字母的 5']],
  solveWhy:'多项式的每一项都是单项式：3a、2b、5 一共 3 项；其中 5 不含字母，是常数项。',
  tip:'多项式的项要连同前面的符号一起看；不含字母的项叫常数项。',
  v:{q:'购物小票上 3a 加 2b 加 5，表示 3 元一支的笔 a 支、2 元一本的本子 b 本，再加 5 元袋子。这个多项式有几项？常数项是多少？点一点。',ok:'选对了！3a、2b、5 一共 3 项，不含字母的 5 是常数项。',fin:'看解法：多项式的每一项都是单项式，3a、2b、5 一共三项。其中 5 不含字母，是常数项。'}},

 {grp:'A',kind:'4.1 整式 · 基础',place:'数学教室 · 分一分',title:'下面哪个式子是整式？',type:'pick',
  source:'4.1 整式 · 第 89 页',question:'下面哪个式子是整式？点一点。',
  eq:'哪个是整式？',answer:0,
  options:[
   {t:'x/2',val:'单项式',sub:'分母是数，不是字母',cmp:'✓',why:'x/2＝(1/2)x 是单项式，分母里没有字母，是整式。'},
   {t:'1/x',val:'',sub:'',cmp:'分母里有字母',why:'分母含有字母 x，不是整式。'},
   {t:'3/x＋2',val:'',sub:'',cmp:'',why:'3/x 分母含字母，整个式子不是整式。'},
   {t:'2÷x',val:'',sub:'',cmp:'',why:'2÷x＝2/x 分母含字母，不是整式。'}],
  l0:'看分母',l1:'分母里有没有字母',l2:'没有字母才是整式',how:'x/2 的分母是 2，不是字母',
  liveNone:'还没选，点下面一个式子试试',liveOk:'选对了：x/2 ✓',liveNo:'检查分母里有没有字母',
  okFull:true,toggle:['看怎么解','回到黑板'],
  solveRows:[['看形式','x/2＝(1/2)x，是单项式'],['再判断','分母里没有字母'],['答','x/2 是整式']],
  solveWhy:'x/2 等于二分之一 x，是单项式，属于整式。其余几个分母里都含有字母 x，不是整式。',
  tip:'单项式和多项式统称整式；分母里含有字母的式子不是整式。',
  v:{q:'下面哪个式子是整式？点一点。',ok:'选对了！x 除以 2 的分母是数 2，不是字母，它是单项式，也是整式。',fin:'看解法：x 除以 2 等于二分之一 x，是单项式，属于整式。其余几个分母里都含有字母 x，不是整式。'}},

 {grp:'A',kind:'4.1 用整式表示数量 · 中等',place:'木工房 · 木板',title:'60 厘米木板两端各锯 x 厘米，剩 54 厘米',
  source:'4.1 用整式表示数量 · 第 90 页',question:'一块长 60 厘米的木板，两端各锯掉 x 厘米，剩下的长 54 厘米。滑杆调每端锯掉的长度 x：60−2x＝54。',
  label:'每端锯掉几厘米',min:0,max:10,step:1,start:0,answer:3,
  stops:[[0,'试 0 厘米'],[2,'试 2 厘米'],[3,'试 3 厘米'],[5,'试 5 厘米']],
  toggle:['看怎么解','回到木工房'],
  value:v=>'每端 '+v+' 厘米',
  side(x){return [60-2*x,54]},
  rows(x,l){return [['原长','60 厘米'],['两端各锯 x','60−2×'+x+'＝'+fmt(l)+' 厘米'],['比较',cmp(l,54)]]},
  bottom(x,l,r,eq){return eq?'60−2×3＝54：每端锯掉 3 厘米。':('剩下 '+fmt(l)+' 厘米，'+(l>54?'锯得还不够，再多锯一点。':'锯多了，少锯一点。'))},
  solveRows:[['剩下的长度','60−2x'],['列式','60−2x＝54'],['解','2x＝6 → x＝3']],
  solveWhy:'两端各锯掉 x，共锯掉 2x：60−2x＝54，2x＝6，x＝3 厘米。',
  tip:'用整式表示数量：两端各 x 就是 2x，剩下的＝原长−锯掉的。',
  v:{q:'一块长 60 厘米的木板，两端各锯掉 x 厘米，剩下的长 54 厘米。拖一拖滑杆调每端锯掉的长度 x。',ok:'对啦！60 减 2 乘 3 等于 54，每端锯掉 3 厘米。',fin:'看解法：两端各锯掉 x，一共锯掉 2x，剩下 60 减 2x 等于 54，2x 等于 6，x 等于 3 厘米。'}},

 {grp:'B',kind:'4.2 同类项 · 基础',place:'数学教室 · 分类卡',title:'哪一组是同类项？',type:'pick',
  source:'4.2 同类项 · 第 92 页',question:'下面哪一组是同类项？点一点。',
  eq:'哪组是同类项？',answer:0,
  options:[
   {t:'3xy² 与 −4y²x',val:'字母相同',sub:'相同字母的指数也相同',cmp:'✓',why:'所含字母相同，x 的指数都是 1、y 的指数都是 2，只是顺序不同，是同类项。'},
   {t:'3x² 与 3x',val:'',sub:'',cmp:'x 的指数不同',why:'3x² 中 x 的指数是 2，3x 中是 1，不是同类项。'},
   {t:'2ab 与 2abc',val:'',sub:'',cmp:'字母不一样多',why:'一个含 a、b，一个含 a、b、c，所含字母不同。'},
   {t:'5m 与 5n',val:'',sub:'',cmp:'',why:'所含字母不同，不是同类项。'}],
  l0:'看字母',l1:'所含字母要相同',l2:'同字母指数也要相同',how:'xy² 与 y²x 只是顺序不同',
  liveNone:'还没选，点下面一组试试',liveOk:'选对了：3xy² 与 −4y²x ✓',liveNo:'字母和指数都要对上',
  okFull:true,toggle:['看怎么解','回到黑板'],
  solveRows:[['看字母','都有 x、y'],['看指数','x 都是 1 次，y 都是 2 次'],['答','3xy² 与 −4y²x 是同类项']],
  solveWhy:'同类项要求所含字母相同，相同字母的指数也相同。3xy² 和 −4y²x 只是写法顺序不同，是同类项。',
  tip:'判断同类项：一看字母是否相同，二看相同字母的指数是否相同；与系数、字母顺序无关。',
  v:{q:'下面哪一组是同类项？点一点。',ok:'选对了！3xy 的平方和负 4y 的平方 x，所含字母相同，相同字母的指数也相同，是同类项。',fin:'看解法：同类项要求所含字母相同，相同字母的指数也相同。3xy 的平方与负 4y 的平方 x 只是顺序不同，是同类项。'}},

 {grp:'B',kind:'4.2 合并同类项 · 基础',place:'水果店 · 整筐苹果',title:'7 筐加 8 个，一共 29 个苹果',
  source:'4.2 合并同类项 · 第 93 页',question:'水果店刚进了 7 筐苹果，每筐 x 个，另外还有散装 8 个，一共 29 个。滑杆调每筐个数 x：7x＋8＝29。',
  label:'每筐几个',min:0,max:6,step:1,start:0,answer:3,
  stops:[[1,'试 1 个'],[2,'试 2 个'],[3,'试 3 个'],[5,'试 5 个']],
  toggle:['看怎么解','回到水果店'],
  value:v=>'每筐 '+v+' 个',
  side(x){return [7*x+8,29]},
  rows(x,l){return [['7 筐','7×x＝7x 个'],['加散装 8 个','7×'+x+'＋8＝'+fmt(l)+' 个'],['比较',cmp(l,29)]]},
  bottom(x,l,r,eq){return eq?'7×3＋8＝29：每筐 3 个，7 筐 21 个，加散装 8 个正好 29 个。':('每筐 '+x+' 个时一共 '+fmt(l)+' 个，'+(l<29?'还不到 29 个，每筐多装一个。':'超过 29 个了，每筐少装一个。'))},
  solveRows:[['合并同类项','7x＋8'],['列式','7x＋8＝29'],['解','7x＝21 → x＝3']],
  solveWhy:'7 筐就是 7x，再加散装 8 个：7x＋8＝29，7x＝21，x＝3。',
  tip:'合并同类项：系数相加，字母和字母的指数不变；7x＋8 里的 8 是常数项，不能和 7x 合并。',
  v:{q:'水果店刚进了 7 筐苹果，每筐 x 个，另外还有散装 8 个，一共 29 个。拖一拖滑杆调每筐个数 x，让 7x 加 8 等于 29。',ok:'对啦！7 乘 3 加 8 等于 29，每筐 3 个。',fin:'看解法：7 筐是 7x 个，再加散装 8 个，7x 加 8 等于 29，7x 等于 21，x 等于 3 个。'}},

 {grp:'B',kind:'4.2 整式加减 · 基础',place:'游乐园 · 售票处',title:'全家 4 人门票一共 140 元',
  source:'4.2 整式的加减 · 第 95 页',question:'游乐园门票每人 x 元，小明一家 4 人一共花了 140 元。滑杆调每张门票的价格 x：4x＝140。',
  label:'每张门票',min:10,max:60,step:5,start:20,answer:35,
  stops:[[20,'试 20 元'],[30,'试 30 元'],[35,'试 35 元'],[45,'试 45 元']],
  toggle:['看怎么解','回到售票处'],
  value:v=>'每张 '+v+' 元',
  side(x){return [4*x,140]},
  rows(x,l){return [['4 人','4×x＝4x 元'],['代入','4×'+x+'＝'+fmt(l)+' 元'],['比较',cmp(l,140)]]},
  bottom(x,l,r,eq){return eq?'4×35＝140：每张门票 35 元。':('每张 '+x+' 元时 4 张共 '+fmt(l)+' 元，'+(l<140?'还不到 140 元，票价高一点。':'超过 140 元了，票价低一点。'))},
  solveRows:[['总价','4x'],['列式','4x＝140'],['解','x＝140÷4＝35']],
  solveWhy:'4 张票共 4x 元：4x＝140，两边同除以 4，x＝35。',
  tip:'合并同类项后求值：4x 就是 4 乘 x，4x＝140 两边同除以 4 得 x＝35。',
  v:{q:'游乐园门票每人 x 元，小明一家 4 人一共花了 140 元。拖一拖滑杆调每张门票的价格 x，让 4 乘 x 等于 140。',ok:'对啦！4 乘 35 等于 140，每张门票 35 元。',fin:'看解法：4 张票一共 4x 元，4x 等于 140，两边同除以 4，x 等于 35 元。'}},

 {grp:'B',kind:'4.2 去括号 · 中等',place:'燃气公司 · 每月账单',title:'8＋2.4(y−3) 化简后是多少？',type:'pick',
  source:'4.2 去括号 · 第 96 页',question:'燃气公司每月收基础费 8 元，用气超过 3 立方米后每立方米 2.4 元。用气 y 立方米（y＞3）的费用 8＋2.4(y−3) 化简后是？点一点。',
  eq:'8＋2.4(y−3)＝？',answer:0,
  options:[
   {t:'2.4y＋0.8',val:'去括号再合并',sub:'8＋2.4y−7.2',cmp:'✓',why:'2.4(y−3)＝2.4y−7.2，再加 8：2.4y−7.2＋8＝2.4y＋0.8。'},
   {t:'2.4y−7.2',val:'',sub:'',cmp:'忘了加 8',why:'去括号得 2.4y−7.2 后还要加前面的 8：−7.2＋8＝0.8。'},
   {t:'2.4y＋8',val:'',sub:'',cmp:'2.4 没有乘 −3',why:'2.4 要乘括号里每一项：2.4×(−3)＝−7.2。'},
   {t:'2.4y−3',val:'',sub:'',cmp:'只乘了 y',why:'2.4 要乘括号里两项，得 2.4y−7.2，再加 8 得 2.4y＋0.8。'}],
  l0:'去括号',l1:'2.4 乘括号里两项',l2:'再合并常数',how:'8＋2.4y−7.2',
  liveNone:'还没选，点下面一个式子试试',liveOk:'选对了：2.4y＋0.8 ✓',liveNo:'括号外的 2.4 要乘每一项',
  okFull:true,toggle:['看怎么解','回到燃气单'],
  solveRows:[['去括号','2.4(y−3)＝2.4y−7.2'],['再加上 8','2.4y−7.2＋8'],['合并','2.4y＋0.8']],
  solveWhy:'2.4 要乘括号里每一项：2.4(y−3)＝2.4y−7.2；再加 8，−7.2＋8＝0.8，结果是 2.4y＋0.8。',
  tip:'去括号：括号外的数要乘括号里每一项，记得带符号；再合并同类项。',
  v:{q:'燃气公司每月收基础费 8 元，用气超过 3 立方米后每立方米 2.4 元。用气 y 立方米，超过 3 立方米时，费用 8 加 2.4 乘括号 y 减 3，化简后是多少？点一点。',ok:'选对了！去括号得 2.4y 减 7.2，再加 8，常数项合并为加 0.8，结果是 2.4y 加 0.8。',fin:'看解法：括号外的 2.4 要乘括号里每一项，2.4 乘括号 y 减 3 得 2.4y 减 7.2，再加上 8，负 7.2 加 8 等于 0.8，结果是 2.4y 加 0.8。'}},

 {grp:'B',kind:'4.2 化简求值 · 中等',place:'超市 · 会员积分',title:'消费 a 元积 4a 分，用掉 6 分，还剩 34 分',
  source:'4.2 化简求值 · 第 97 页',question:'超市会员每消费 1 元积 4 分。爸爸这个月消费了 a 元，兑换礼品用掉 6 分，还剩 34 分。滑杆调消费金额 a：4a−6＝34。',
  label:'消费了多少元',min:0,max:20,step:1,start:2,answer:10,
  stops:[[5,'试 5 元'],[8,'试 8 元'],[10,'试 10 元'],[14,'试 14 元']],
  toggle:['看怎么解','回到超市'],
  value:v=>'消费 '+v+' 元',
  side(x){return [4*x-6,34]},
  rows(x,l){return [['消费积分','4×a＝4a 分'],['兑掉 6 分','4×'+x+'−6＝'+fmt(l)+' 分'],['比较',cmp(l,34)]]},
  bottom(x,l,r,eq){return eq?'4×10−6＝34：爸爸消费了 10 元。':('消费 '+x+' 元时剩 '+fmt(l)+' 分，'+(l<34?'积分还不够 34 分，多消费一点。':'积分超过了，少消费一点。'))},
  solveRows:[['列代数式','4a−6'],['列式','4a−6＝34'],['解','4a＝40 → a＝10']],
  solveWhy:'每元 4 分，a 元积 4a 分，用掉 6 分：4a−6＝34，4a＝40，a＝10。',
  tip:'化简求值：先把代数式列出来、合并同类项，再列方程解出字母的值。',
  v:{q:'超市会员每消费 1 元积 4 分。爸爸这个月消费了 a 元，兑换礼品用掉 6 分，还剩 34 分。拖一拖滑杆调消费金额 a。',ok:'对啦！4 乘 10 减 6 等于 34，爸爸消费了 10 元。',fin:'看解法：每元 4 分，a 元积 4a 分，用掉 6 分，4a 减 6 等于 34，4a 等于 40，a 等于 10 元。'}},

 {grp:'B',kind:'4.2 整式加减的应用 · 中等',place:'文具店 · 礼盒包装',title:'礼盒 40 元、彩带 5 元，一共花了 110 元',
  source:'4.2 整式加减的应用 · 第 98 页',question:'文具店礼盒每个 40 元，彩带每条 5 元。妈妈买了 a 个礼盒和 6 条彩带，一共 110 元。滑杆调礼盒个数 a：40a＋5×6＝110。',
  label:'买了几个礼盒',min:0,max:4,step:1,start:0,answer:2,
  stops:[[0,'试 0 个'],[1,'试 1 个'],[2,'试 2 个'],[4,'试 4 个']],
  toggle:['看怎么解','回到文具店'],
  value:v=>'买 '+v+' 个礼盒',
  side(x){return [40*x+30,110]},
  rows(x,l){return [['礼盒','40×a＝40a 元'],['彩带 6 条','5×6＝30 元'],['合计','40×'+x+'＋30＝'+fmt(l)+' 元'],['比较',cmp(l,110)]]},
  bottom(x,l,r,eq){return eq?'40×2＋30＝110：买了 2 个礼盒。':('买 '+x+' 个礼盒共花 '+fmt(l)+' 元，'+(l<110?'还不到 110 元，多买一个礼盒。':'超过 110 元了，少买一个。'))},
  solveRows:[['列代数式','40a＋5×6＝40a＋30'],['列式','40a＋30＝110'],['解','40a＝80 → a＝2']],
  solveWhy:'礼盒 40a 元，彩带 5×6＝30 元，合计 40a＋30＝110，40a＝80，a＝2 个。',
  tip:'整式加减的应用：先分别表示各部分的量，合并同类项后再列方程。',
  v:{q:'文具店礼盒每个 40 元，彩带每条 5 元。妈妈买了 a 个礼盒和 6 条彩带，一共 110 元。拖一拖滑杆调礼盒个数 a。',ok:'对啦！40 乘 2 加 30 等于 110，买了 2 个礼盒。',fin:'看解法：礼盒 40a 元，6 条彩带 30 元，合起来 40a 加 30 等于 110，40a 等于 80，a 等于 2 个。'}},

 {grp:'B',kind:'数学活动 · 数位说理 · 提升',place:'数学教室 · 数字谜',title:'两位数与它的倒序数相加，一定是？',type:'pick',
  source:'数学活动 · 第 100 页',question:'一个两位数，十位数字是 a，个位数字是 b，它写成 10a＋b。把它和交换十位、个位后的新两位数 10b＋a 相加，结果一定是？点一点。',
  eq:'(10a＋b)＋(10b＋a)＝？',answer:0,
  options:[
   {t:'11 的倍数',val:'11a＋11b',sub:'＝11(a＋b)',cmp:'✓',why:'(10a＋b)＋(10b＋a)＝11a＋11b＝11(a＋b)，一定是 11 的倍数。'},
   {t:'9 的倍数',val:'',sub:'',cmp:'相加是 11 的倍数',why:'两数相加得 11(a＋b)；两数相减才是 9(a−b)，是 9 的倍数。'},
   {t:'10 的倍数',val:'',sub:'',cmp:'',why:'11(a＋b) 不一定是 10 的倍数，比如 23＋32＝55。'},
   {t:'a＋b 的倍数',val:'',sub:'',cmp:'是 a＋b 的 11 倍',why:'结果等于 11(a＋b)，是 11 的倍数，不能只说 a＋b 的倍数。'}],
  l0:'写数位',l1:'原数 10a＋b',l2:'新数 10b＋a',how:'相加合并同类项',
  liveNone:'还没选，点下面一个结果试试',liveOk:'选对了：11 的倍数 ✓',liveNo:'把两个数加起来合并同类项',
  okFull:true,toggle:['看怎么解','回到数字谜'],
  solveRows:[['原数','10a＋b'],['新数','10b＋a'],['相加','11a＋11b＝11(a＋b)，是 11 的倍数']],
  solveWhy:'(10a＋b)＋(10b＋a)＝11a＋11b＝11(a＋b)，所以和一定是 11 的倍数。',
  tip:'用字母表示数位：两位数＝10×十位数字＋个位数字；倒序数的和是 11 的倍数，差是 9 的倍数。',
  v:{q:'一个两位数，十位数字是 a，个位数字是 b，它写成 10a 加 b。把它和交换十位、个位后的新两位数 10b 加 a 相加，结果一定是多少的倍数？点一点。',ok:'选对了！10a 加 b 加 10b 加 a 等于 11a 加 11b，等于 11 乘括号 a 加 b，一定是 11 的倍数。',fin:'看解法：原数 10a 加 b，新数 10b 加 a，相加得 11a 加 11b，提取 11 得 11 乘括号 a 加 b，所以一定是 11 的倍数。'}},

 /* ---------- A · 4.1 多项式的次数（补） ---------- */
 {grp:'A',kind:'4.1 多项式的次数 · 基础',place:'快递驿站 · 纸箱堆',title:'3x²y − 2xy ＋ 5 是几次几项式？',type:'pick',
  source:'4.1 多项式 · 第 86 页',question:'快递驿站的货堆上写着代号 3x²y−2xy＋5。它是几次几项式？最高次项是哪一项？点一点。',
  eq:'3x²y − 2xy ＋ 5',answer:2,
  options:[
   {t:'二次三项式，最高次项 −2xy',val:'',sub:'',cmp:'次数算错了',why:'−2xy 的次数是 1＋1＝2，但 3x²y 的次数是 2＋1＝3，更高。'},
   {t:'四次三项式，最高次项 3x²y',val:'',sub:'',cmp:'3 次不是 4 次',why:'3x²y 的次数是把字母指数相加：2＋1＝3，不是相乘。'},
   {t:'三次三项式，最高次项 3x²y',val:'',sub:'',cmp:'✓ 次数 3、三项',why:'3x²y 次数 2＋1＝3，−2xy 次数 2，5 是常数项（0 次）；最高 3 次、共 3 项，是三次三项式。'},
   {t:'三次四项式，最高次项 3x²y',val:'',sub:'',cmp:'项数数多了',why:'一共 3 项：3x²y、−2xy、5，不是 4 项。'}],
  l0:'先数项',l1:'3 项：3x²y、−2xy、5',l2:'再比次数',how:'多项式的次数＝次数最高的那一项的次数',
  liveNone:'还没选，点下面一张卡片',liveOk:'选对了：三次三项式 ✓',liveNo:'把每一项的次数单独算一遍',
  okFull:true,toggle:['看怎么解','回到货堆'],
  solveRows:[['各项','3x²y（2＋1＝3 次）、−2xy（1＋1＝2 次）、5（0 次）'],['项数','共 3 项'],['次数','最高 3 次 → 三次三项式，最高次项 3x²y']],
  solveWhy:'多项式的次数是各项里次数最高的那一项的次数。3x²y 是 3 次，−2xy 是 2 次，5 是常数项，所以是三次三项式，最高次项 3x²y。',
  tip:'单项式的次数＝所有字母指数之和（只算字母，不算系数）；多项式的次数取最高次项，项数别漏掉常数项。',
  v:{q:'快递驿站的货堆上写着 3x 平方 y 减 2xy 加 5。它是几次几项式？点一点。',ok:'选对了！3x 平方 y 是三次，−2xy 是二次，5 是常数项，三次三项式。',fin:'看解法：3x 平方 y 的次数是 2 加 1 等于 3，最高次项是它；−2xy 是二次，5 是常数项，一共三项，所以是三次三项式。'}},

 /* ---------- B · 4.2 去括号（负号，补） ---------- */
 {grp:'B',kind:'4.2 去括号 · 中等',place:'水果店柜台 · 苹果与柠檬',title:'苹果 (3x＋4) 千克，柠檬 (x−2) 千克，多多少？',type:'pick',
  source:'4.2 去括号 · 第 100 页',question:'水果店柜台上：一筐苹果 (3x＋4) 千克，一篮柠檬 (x−2) 千克。苹果比柠檬多多少千克？点一点。',
  eq:'(3x＋4) − (x−2) ＝ ？',answer:0,
  options:[
   {t:'2x＋6',val:'',sub:'',cmp:'✓ 去括号变号',why:'(3x＋4)−(x−2)＝3x＋4−x＋2＝2x＋6：括号前是减号，括号里每一项都要变号。'},
   {t:'2x＋2',val:'',sub:'',cmp:'−2 忘记变号',why:'−(x−2) 里 −2 也要变号成 ＋2，所以是 3x＋4−x＋2＝2x＋6。'},
   {t:'2x−2',val:'',sub:'',cmp:'只给 x 变了号',why:'括号前是减号，括号里两项都变号：−x 变号，−2 也变 ＋2。'},
   {t:'4x＋2',val:'',sub:'',cmp:'同类项要相减',why:'3x−x＝2x，是相减不是相加；结果是 2x＋6。'}],
  l0:'列式',l1:'(3x＋4)−(x−2)',l2:'去括号变号',how:'括号前是“−”，括号里每一项都变号',
  liveNone:'还没选，点下面一张卡片',liveOk:'选对了：2x＋6 ✓',liveNo:'括号前是减号，括号里两项都要变号',
  okFull:true,toggle:['看怎么解','回到柜台'],
  solveRows:[['列式','(3x＋4)−(x−2)'],['去括号','3x＋4−x＋2'],['合并同类项','(3x−x)＋(4＋2)＝2x＋6']],
  solveWhy:'苹果减柠檬：(3x＋4)−(x−2)。括号前是减号，去掉括号后括号里两项都变号，得 3x＋4−x＋2，合并同类项得 2x＋6（千克）。',
  tip:'括号前面是“−”，去括号时括号里每一项都要变号：−(x−2)＝−x＋2，不能只变第一项。',
  v:{q:'水果店一筐苹果 3x 加 4 千克，一篮柠檬 x 减 2 千克。苹果比柠檬多多少千克？点一点。',ok:'选对了！苹果减柠檬，去括号后是 3x 加 4 减 x 加 2，合并得 2x 加 6。',fin:'看解法：苹果减柠檬，列式 3x 加 4 减括号 x 减 2。括号前是减号，括号里每一项都变号，变成 3x 加 4 减 x 加 2，合并同类项得 2x 加 6 千克。'}}
];

/* ---------- 状态 ---------- */
const qs=new URLSearchParams(location.search);
let i=0,extra=false,large=false,playing=false,raf=0,elapsed=0,drag=null,picked=-1;
const PFX=models.map((_,k)=>'lb'+k);
const VOICE=window.LAB_LINES||{};
const audio=new Audio(); audio.preload='none';
let solved=false,pendingFin=false,allFinPlayed=false;
const doneMap=(()=>{try{return JSON.parse(localStorage.getItem('ch4lab.done1')||'{}')||{}}catch(e){return {}}})();
function saveDone(){try{localStorage.setItem('ch4lab.done1',JSON.stringify(doneMap))}catch(e){}}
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
const KEY='ch4lab.last1';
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
 const GROUPS=[['A','单项式与多项式 · 4.1'],['B','同类项、去括号、整式加减 · 4.2'],['C','数学活动 · 数位说理']];
 let g='';
 models.forEach((m,k)=>{
  if(m.grp!==g){g=m.grp;const h=document.createElement('div');h.className='grp';h.textContent=GROUPS.find(x=>x[0]===g)[1];box.appendChild(h)}
  const b=document.createElement('button');b.type='button';
  b.innerHTML=m.title+'<span>'+m.kind+(doneMap[k]?' · 已试对':'')+'</span>';
  if(k===i)b.setAttribute('aria-current','true');
  b.onclick=()=>{$('menu').close();applyModel(k)};
  box.appendChild(b);
 });
 const a=document.createElement('a');a.href='../../everyday/?c=4';
 a.className='to-life';a.textContent='去生活里的数学（第四章）→';
 box.appendChild(a);
}

window.addEventListener('pagehide',()=>{clearTimeout(promptTimer);stop();voiceStop()});
applyModel(i);
})();
