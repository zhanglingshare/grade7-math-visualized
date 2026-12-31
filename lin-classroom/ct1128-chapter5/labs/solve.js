/* 第五章 · 解方程实验室：12 个方程场景（天平 / 移项 / 去括号 / 去分母）
   沿用「生活里的数学」的交互：滑杆或拖画面改 x → 场景、板书、易错提醒同步 */
(()=>{
'use strict';
const $=k=>document.getElementById(k);
const fmt=n=>{const v=Math.round(n*100)/100;return String(v).replace('-','−')};
const cmp=(a,b)=>{const d=Math.round((a-b)*1000)/1000;return fmt(a)+(d===0?' ＝ ':(d>0?' ＞ ':' ＜ '))+fmt(b)};
const pick=(l,r,lr)=>l>r?'把 x 调小一点':(l<r?'把 x 调大一点':'');
const pn=v=>v<0?'('+String(v).replace('-','−')+')':String(v);

const models=[
 /* ---------- A · 天平（5.1.2 等式性质） ---------- */
 {grp:'A',kind:'天平 · 等式性质',place:'天平实验室',title:'2 块 x 和 3 克，共 11 克',
  source:'5.1.2 等式性质 · 天平',question:'天平左边放着 2 个一样的 x 块和 3 克砝码，右边是 11 克砝码，天平正好平衡。每个 x 块重多少克？',
  label:'每个 x 块重几克',min:0,max:8,step:1,start:1,answer:4,
  stops:[[1,'试 1 克'],[4,'试 4 克'],[6,'试 6 克'],[8,'试 8 克']],
  toggle:['看怎么解','回到天平'],value:v=>'x ＝ '+v+' 克',
  L:{x:2,c:3},R:{x:0,c:11},
  side(x){return [2*x+3,11]},
  rows(x,l){return [['左边','2×'+x+'＋3＝'+l+' 克'],['右边','11 克'],['比较',cmp(l,11)]]},
  bottom(x,l,r,eq){return eq?'2×4＋3＝11：左边 11 克，右边 11 克，天平正好平衡。每个 x 块重 4 克。':'左边 '+l+' 克，'+(l>11?'比右边重 '+(l-11)+' 克，把 x 调小一点。':'比右边轻 '+(11-l)+' 克，把 x 调大一点。')},
  solveRows:[['原方程','2x＋3＝11'],['两边同时减 3','2x＝8'],['两边同时除以 2','x＝4']],
  solveWhy:'等式两边同时减 3，天平还是平的；再同时除以 2，也平衡。所以 x＝4。',
  tip:'2x 表示 2 个 x 相加。天平两边一样重才平衡：要减两边一起减，要除两边一起除。'},

 {grp:'A',kind:'天平 · 等式性质',place:'天平实验室',title:'3 个 x 比 8 克多 4 克',
  source:'5.1.2 等式性质 · 天平',question:'3 个一样的 x 块，比 8 克砝码重 4 克，也就是 3x－4＝8。每个 x 块重多少克？',
  label:'每个 x 块重几克',min:0,max:8,step:1,start:1,answer:4,
  stops:[[1,'试 1 克'],[4,'试 4 克'],[5,'试 5 克'],[6,'试 6 克']],
  toggle:['看怎么解','回到天平'],value:v=>'x ＝ '+v+' 克',
  L:{x:3,c:-4},R:{x:0,c:8},
  side(x){return [3*x-4,8]},
  rows(x,l){return [['左边','3×'+x+'−4＝'+l+' 克'],['右边','8 克'],['比较',cmp(l,8)]]},
  bottom(x,l,r,eq){return eq?'3×4−4＝8：左边 8 克，右边 8 克。每个 x 块重 4 克。':'左边 '+l+' 克，'+(l>8?'比右边重 '+(l-8)+' 克，把 x 调小一点。':'比右边轻 '+(8-l)+' 克，把 x 调大一点。')},
  solveRows:[['原方程','3x−4＝8'],['两边同时加 4','3x＝12'],['两边同时除以 3','x＝4']],
  solveWhy:'减掉的 4，用两边同时加 4 补回来；再两边同时除以 3，得 x＝4。',
  tip:'先把减掉的数补回来（两边同加），最后再除以 x 前面的系数。'},

 {grp:'A',kind:'天平 · 等式性质',place:'天平实验室',title:'左边 4 块 x，右边 2 块 x 加 6 克',
  source:'5.1.2 等式性质 · 天平',question:'天平左边 4 个 x 块，右边 2 个 x 块和 6 克砝码，正好平衡。每个 x 块重多少克？',
  label:'每个 x 块重几克',min:0,max:8,step:1,start:1,answer:3,
  stops:[[1,'试 1 克'],[3,'试 3 克'],[5,'试 5 克'],[6,'试 6 克']],
  toggle:['看怎么解','回到天平'],value:v=>'x ＝ '+v+' 克',
  L:{x:4,c:0},R:{x:2,c:6},
  side(x){return [4*x,2*x+6]},
  rows(x,l,r){return [['左边','4×'+x+'＝'+l+' 克'],['右边','2×'+x+'＋6＝'+r+' 克'],['比较',cmp(l,r)]]},
  bottom(x,l,r,eq){return eq?'4×3＝12，2×3＋6＝12，两边都是 12 克。每个 x 块重 3 克。':'左边 '+l+' 克，右边 '+r+' 克，'+pick(l,r)+'。'},
  solveRows:[['原方程','4x＝2x＋6'],['两边同时减 2x','2x＝6'],['两边同时除以 2','x＝3']],
  solveWhy:'两边都有 x，先两边同时减去 2x，把 x 都挪到左边；再除以 2，得 x＝3。',
  tip:'两边都有 x 时，两边同时减去较小的那个 x 项，让左边只剩下 x。'},

 /* ---------- B · 移项（5.2） ---------- */
 {grp:'B',kind:'移项 · 5.2',place:'移项实验室',title:'5x−7 ＝ 2x＋8',
  source:'5.2 移项 · 第 124 页',question:'解方程：5x－7＝2x＋8。把 x 拖到合适的数，让等号两边相等。',
  label:'x 的值',min:0,max:10,step:1,start:1,answer:5,
  stops:[[1,'试 1'],[3,'试 3'],[5,'试 5'],[7,'试 7'],[9,'试 9']],
  toggle:['看怎么解','回到方程'],value:v=>'x ＝ '+v,
  L:{x:5,c:-7},R:{x:2,c:8},
  side(x){return [5*x-7,2*x+8]},
  rows(x,l,r){return [['左边','5×'+x+'−7＝'+l],['右边','2×'+x+'＋8＝'+r],['比较',cmp(l,r)]]},
  bottom(x,l,r,eq){return eq?'5×5−7＝18，2×5＋8＝18，两边都是 18。所以 x＝5。':'左边 '+l+'，右边 '+r+'，'+(l>r?'左边大 '+(l-r)+'，x 调小一点。':'右边大 '+(r-l)+'，x 调大一点。')},
  solveRows:[['移项','5x−2x＝8＋7'],['合并','3x＝15'],['系数化 1','x＝5']],
  solveWhy:'2x 移过等号变成 −2x，−7 移过等号变成 ＋7：3x＝15，所以 x＝5。',
  tip:'移项要变号：＋ 变 −，− 变 ＋；没有移动的项不变号。'},

 {grp:'B',kind:'移项 · 5.2',place:'移项实验室',title:'4x−3 ＝ 2x＋5',
  source:'5.2 移项 · 第 124 页',question:'解方程：4x－3＝2x＋5。拖一拖 x，找两边相等的数。',
  label:'x 的值',min:0,max:8,step:1,start:1,answer:4,
  stops:[[1,'试 1'],[2,'试 2'],[4,'试 4'],[6,'试 6']],
  toggle:['看怎么解','回到方程'],value:v=>'x ＝ '+v,
  L:{x:4,c:-3},R:{x:2,c:5},
  side(x){return [4*x-3,2*x+5]},
  rows(x,l,r){return [['左边','4×'+x+'−3＝'+l],['右边','2×'+x+'＋5＝'+r],['比较',cmp(l,r)]]},
  bottom(x,l,r,eq){return eq?'4×4−3＝13，2×4＋5＝13，两边都是 13。所以 x＝4。':'左边 '+l+'，右边 '+r+'，'+(l>r?'左边大 '+(l-r)+'，x 调小一点。':'右边大 '+(r-l)+'，x 调大一点。')},
  solveRows:[['移项','4x−2x＝5＋3'],['合并','2x＝8'],['系数化 1','x＝4']],
  solveWhy:'2x 移过去变 −2x，−3 移过去变 ＋3：2x＝8，所以 x＝4。',
  tip:'x 项搬到左边、数字搬到右边，搬的时候都要变号。'},

 {grp:'B',kind:'移项 · 5.2',place:'移项实验室',title:'7x−1 ＝ 4x＋8',
  source:'5.2 移项 · 第 124 页',question:'解方程：7x－1＝4x＋8。这一次，自己拖出 x。',
  label:'x 的值',min:0,max:8,step:1,start:1,answer:3,
  stops:[[1,'试 1'],[2,'试 2'],[3,'试 3'],[5,'试 5']],
  toggle:['看怎么解','回到方程'],value:v=>'x ＝ '+v,
  L:{x:7,c:-1},R:{x:4,c:8},
  side(x){return [7*x-1,4*x+8]},
  rows(x,l,r){return [['左边','7×'+x+'−1＝'+l],['右边','4×'+x+'＋8＝'+r],['比较',cmp(l,r)]]},
  bottom(x,l,r,eq){return eq?'7×3−1＝20，4×3＋8＝20，两边都是 20。所以 x＝3。':'左边 '+l+'，右边 '+r+'，'+(l>r?'左边大 '+(l-r)+'，x 调小一点。':'右边大 '+(r-l)+'，x 调大一点。')},
  solveRows:[['移项','7x−4x＝8＋1'],['合并','3x＝9'],['系数化 1','x＝3']],
  solveWhy:'4x 移过去变 −4x，−1 移过去变 ＋1：3x＝9，所以 x＝3。',
  tip:'移项最容易漏掉变号：−1 搬到右边要写成 ＋1。'},

 /* ---------- C · 去括号（5.2） ---------- */
 {grp:'C',kind:'去括号 · 5.2',place:'去括号实验室',title:'3(x＋2) ＝ 15',
  source:'5.2 去括号 · 第 126 页',question:'解方程：3(x＋2)＝15。先把括号打开，再找 x。',
  label:'x 的值',min:0,max:8,step:1,start:1,answer:3,
  stops:[[1,'试 1'],[3,'试 3'],[5,'试 5'],[7,'试 7']],
  toggle:['看怎么去括号','回到方程'],value:v=>'x ＝ '+v,
  side(x){return [3*(x+2),15]},
  rows(x,l){return [['括号里','('+x+'＋2)＝'+(x+2)],['乘 3','3×'+pn(x+2)+'＝'+l],['比较',cmp(l,15)]]},
  bottom(x,l,r,eq){return eq?'3×(3＋2)＝3×5＝15，展开后 3×3＋6＝15。两种算法都是 15，x＝3。':'3×('+x+'＋2)＝'+l+'，'+(l>15?'比右边大 '+(l-15)+'，把 x 调小一点。':'比右边小 '+(15-l)+'，把 x 调大一点。')},
  solveRows:[['去括号','3x＋6＝15'],['移项','3x＝15−6＝9'],['系数化 1','x＝3']],
  solveWhy:'3 要乘括号里每一项：3×x＝3x，3×2＝6，得 3x＋6＝15，解得 x＝3。',
  tip:'括号外的数要乘括号里的每一项，不能只乘 x 那一项。'},

 {grp:'C',kind:'去括号 · 5.2',place:'去括号实验室',title:'−2(x−3) ＝ −2',
  source:'5.2 去括号 · 第 126 页',question:'解方程：−2(x－3)＝−2。注意括号外的负号，拖一拖 x。',
  label:'x 的值',min:0,max:8,step:1,start:1,answer:4,
  stops:[[1,'试 1'],[2,'试 2'],[4,'试 4'],[6,'试 6']],
  toggle:['看怎么去括号','回到方程'],value:v=>'x ＝ '+v,
  side(x){return [-2*(x-3),-2]},
  rows(x,l){return [['括号里','('+x+'−3)＝'+String(x-3).replace('-','−')],['乘 −2','−2×'+pn(x-3)+'＝'+l],['比较',cmp(l,-2)]]},
  bottom(x,l,r,eq){return eq?'−2×(4−3)＝−2×1＝−2，展开后 −2×4＋6＝−2。两边相等，x＝4。':'−2×('+x+'−3)＝'+l+'，'+(l>-2?'比右边大，把 x 调小一点。':'比右边小，把 x 调大一点。')},
  solveRows:[['去括号','−2x＋6＝−2'],['移项','−2x＝−2−6＝−8'],['系数化 1','x＝4']],
  solveWhy:'−2 乘 x 得 −2x，−2 乘 −3 得正 6：−2x＋6＝−2，解得 x＝4。',
  tip:'括号外是负数时，括号里每一项都要乘，符号跟着变：负负得正。'},

 {grp:'C',kind:'去括号 · 5.2',place:'去括号实验室',title:'2(x−3) −(x＋4) ＝ −4',
  source:'5.2 去括号 · 第 126 页',question:'解方程：2(x－3)－(x＋4)＝－4。第二个括号前面是减号，每一项都要变号。',
  label:'x 的值',min:0,max:10,step:1,start:1,answer:6,
  stops:[[1,'试 1'],[3,'试 3'],[6,'试 6'],[8,'试 8']],
  toggle:['看怎么去括号','回到方程'],value:v=>'x ＝ '+v,
  side(x){return [2*(x-3)-(x+4),-4]},
  rows(x,l){return [['2(x−3)','2×'+pn(x-3)+'＝'+String(2*(x-3)).replace('-','−')],['−(x＋4)','−('+x+'＋4)＝'+String(-(x+4)).replace('-','−')],['左边合计',String(2*(x-3)).replace('-','−')+'＋'+pn(-(x+4))+'＝'+String(l).replace('-','−')]]},
  bottom(x,l,r,eq){return eq?'2×(6−3)−(6＋4)＝6−10＝−4。两边都是 −4，x＝6。':'左边合起来是 '+l+'，'+(l>-4?'比右边大，把 x 调小一点。':'比右边小，把 x 调大一点。')},
  solveRows:[['去括号','2x−6−x−4＝−4'],['合并','x−10＝−4'],['移项','x＝−4＋10＝6']],
  solveWhy:'第一个括号：2x−6；第二个括号前是减号，每一项都变号：−x−4。合并得 x−10＝−4，所以 x＝6。',
  tip:'括号前面是减号，去掉括号时里面每一项都要变号。'},

 /* ---------- D · 去分母（5.2） ---------- */
 {grp:'D',kind:'去分母 · 5.2',place:'去分母实验室',title:'x/2 ＋ x/3 ＝ 5',
  source:'5.2 去分母 · 第 128 页',question:'解方程：x/2＋x/3＝5。拖一拖 x，看什么时候两边相等。',
  label:'x 的值',min:0,max:14,step:1,start:1,answer:6,
  stops:[[2,'试 2'],[4,'试 4'],[6,'试 6'],[9,'试 9'],[12,'试 12']],
  toggle:['看怎么去分母','回到方程'],value:v=>'x ＝ '+v,
  side(x){return [x/2+x/3,5]},
  rows(x,l){return [['第一项','x÷2＝'+fmt(x)+'÷2＝'+fmt(x/2)],['第二项','x÷3＝'+fmt(x)+'÷3＝'+fmt(x/3)],['左边合计',fmt(x/2)+'＋'+fmt(x/3)+'＝'+fmt(l)]]},
  bottom(x,l,r,eq){return eq?'6÷2＝3，6÷3＝2，3＋2＝5，正好等于右边。所以 x＝6。':'左边是 '+fmt(l)+'，右边是 5，'+(l>5?'把 x 调小一点。':'把 x 调大一点。')},
  solveRows:[['两边同乘 6','6×x/2＋6×x/3＝6×5'],['化简','3x＋2x＝30'],['合并求解','5x＝30，x＝6']],
  solveWhy:'分母 2 和 3 的最小公倍数是 6，两边每一项都乘 6：3x＋2x＝30，所以 x＝6。',
  tip:'去分母要两边每一项都乘同一个数，不含分母的项也要乘。'},

 {grp:'D',kind:'去分母 · 5.2',place:'去分母实验室',title:'(x＋1)/2 − 1 ＝ (x−1)/3',
  source:'5.2 去分母 · 第 128 页',question:'解方程：(x＋1)/2－1＝(x－1)/3。拖一拖 x，让两边相等。',
  label:'x 的值',min:0,max:10,step:1,start:2,answer:1,
  stops:[[0,'试 0'],[1,'试 1'],[3,'试 3'],[5,'试 5']],
  toggle:['看怎么去分母','回到方程'],value:v=>'x ＝ '+v,
  side(x){return [(x+1)/2-1,(x-1)/3]},
  rows(x,l,r){return [['左边','('+x+'＋1)÷2−1＝'+fmt(l)],['右边','('+x+'−1)÷3＝'+fmt(r)],['比较',cmp(Math.round(l*1000)/1000,Math.round(r*1000)/1000)]]},
  bottom(x,l,r,eq){return eq?'(1＋1)÷2−1＝0，(1−1)÷3＝0，两边都是 0。所以 x＝1。':'左边是 '+fmt(l)+'，右边是 '+fmt(r)+'，'+(Math.round(l*1000)>Math.round(r*1000)?'左边大，把 x 调小一点。':'右边大，把 x 调大一点。')},
  solveRows:[['两边同乘 6','3(x＋1)−6＝2(x−1)'],['去括号','3x＋3−6＝2x−2'],['移项合并','x＝1']],
  solveWhy:'两边每一项都乘 6，单独的 −1 也要乘：3(x＋1)−6＝2(x−1)，化简得 x＝1。',
  tip:'单独的 −1 也要乘 6，变成 −6，这一步最容易漏掉。'},

 {grp:'D',kind:'去分母 · 5.2',place:'去分母实验室',title:'(2x−1)/3 − (x＋1)/2 ＝ 1',
  source:'5.2 去分母 · 第 128 页',question:'解方程：(2x－1)/3－(x＋1)/2＝1。拖一拖 x，找两边相等的数。',
  label:'x 的值',min:0,max:14,step:1,start:1,answer:11,
  stops:[[1,'试 1'],[5,'试 5'],[9,'试 9'],[11,'试 11'],[13,'试 13']],
  toggle:['看怎么去分母','回到方程'],value:v=>'x ＝ '+v,
  side(x){return [(2*x-1)/3-(x+1)/2,1]},
  rows(x,l){return [['第一项','(2×'+x+'−1)÷3＝'+fmt((2*x-1)/3)],['第二项','('+x+'＋1)÷2＝'+fmt((x+1)/2)],['左边合计',fmt(1)+'项相减＝'+fmt(l)]]},
  bottom(x,l,r,eq){return eq?'(22−1)÷3＝7，(11＋1)÷2＝6，7−6＝1。两边都是 1，所以 x＝11。':'左边是 '+fmt(l)+'，右边是 1，'+(l>1?'把 x 调小一点。':'把 x 调大一点。')},
  solveRows:[['两边同乘 6','2(2x−1)−3(x＋1)＝6'],['去括号','4x−2−3x−3＝6'],['合并','x−5＝6，x＝11']],
  solveWhy:'两边乘 6：第一个分数剩 2 倍，第二个剩 3 倍，右边的 1 也乘 6：x−5＝6，所以 x＝11。',
  tip:'分子是多项式时，去分母后要加括号，再乘外面的数。'}
];

/* ---------- 状态 ---------- */
const qs=new URLSearchParams(location.search);
let i=0,extra=false,large=false,playing=false,raf=0,elapsed=0,drag=null;
const PFX=models.map((_,k)=>'eq'+k);
const VOICE=window.SOLVE_LINES||{};
const audio=new Audio(); audio.preload='none';
let solved=false,pendingFin=false,allFinPlayed=false;
const doneMap=(()=>{try{return JSON.parse(localStorage.getItem('ch5solve.done')||'{}')||{}}catch(e){return {}}})();
function saveDone(){try{localStorage.setItem('ch5solve.done',JSON.stringify(doneMap))}catch(e){}}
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
const KEY='ch5solve.last';
try{const s=Number(localStorage.getItem(KEY));if(Number.isInteger(s)&&s>=0&&s<models.length)i=s}catch(e){}
const qm=qs.get('m');if(qm!==null&&Number.isInteger(+qm)&&+qm>=0&&+qm<models.length)i=+qm;

const scene=$('draw'),slider=$('drag');
const cur=()=>models[i];
const valueOf=v=>+v;

function calc(x,e){
 const t=cur(),[l,r]=t.side(x),d=Math.round((l-r)*1000)/1000,eq=Math.abs(d)<1e-6;
 return {x,l,r,d,eq,
  live:eq?'两边相等 ✓':(d>0?'左边大 '+fmt(d):'右边大 '+fmt(-d)),
  rows:e?t.solveRows:t.rows(x,l,r),
  bottom:e?t.solveWhy:t.bottom(x,l,r,eq),
  tip:t.tip};
}
let value=0;
function buildChoices(){
 const t=cur(),box=$('choices');box.innerHTML='';
 t.stops.forEach(([v,label])=>{
  const b=document.createElement('button');b.type='button';b.textContent=label;
  b.onclick=()=>{set(v,true)};
  box.appendChild(b);
 });
}
function stage(){
 const t=cur(),c=calc(value,extra);
 scene.innerHTML=window.SolveArt.art(i,t,c,extra);
 scene.setAttribute('aria-label',t.place+'。'+t.value(value)+'。'+c.live);
 $('now').textContent=c.live;
 $('work').innerHTML=c.rows.map(rw=>'<div class="working"><span>'+rw[0]+'</span><b>'+rw[1]+'</b></div>').join('');
 $('conclusion').textContent=c.bottom;
 $('hint').textContent=c.tip;
 $('switch').textContent=t.toggle[extra?1:0];
 $('switch').setAttribute('aria-pressed',String(extra));
 slider.min=t.min;slider.max=t.max;slider.step=t.step;slider.value=value;
 slider.style.setProperty('--pos',100*(value-t.min)/(t.max-t.min)+'%');
 slider.setAttribute('aria-valuetext',t.value(value));
 $('value').textContent=t.value(value);
 $('sliderTitle').textContent=t.label;
 [...$('choices').children].forEach((el,j)=>el.setAttribute('aria-pressed',String(t.stops[j][0]===value)));
 if(c.eq&&!extra&&!solved){solved=true;onSolved()}
}
function set(v,manual){
 const t=cur(),num=Math.max(t.min,Math.min(t.max,t.min+Math.round((v-t.min)/t.step)*t.step));
 if(!Number.isFinite(num))return;
 if(value!==num||manual){value=num;if(!calc(value,false).eq)solved=false;stage()}
}
function onSolved(){
 doneMap[i]=1;saveDone();
 if(Object.keys(doneMap).length>=models.length&&!allFinPlayed){allFinPlayed=true;pendingFin=true}
 voicePlay(PFX[i]+'.ok');
}
function applyModel(k){
 stop();voiceStop();i=(k+models.length)%models.length;extra=false;solved=false;pendingFin=false;
 const t=cur();
 document.body.setAttribute('data-grp',t.grp);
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
 const GROUPS=[['A','天平 · 5.1.2 等式性质'],['B','移项 · 5.2'],['C','去括号 · 5.2'],['D','去分母 · 5.2']];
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
