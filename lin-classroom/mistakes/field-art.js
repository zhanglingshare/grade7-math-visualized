// The same scrub position completely determines the illustration. Coordinates are in the book's viewBox.
window.FieldIllustrations = function(H){
'use strict';
const {ink,green,dark,amber,rust,red,cream,sky,light,mix,ease,fix,range,alpha,shift,rect,oval,dot,txt,line,curve,poly,tag,arrow,lift,floor,paint,step,defs}=H;
const gold='#e19e21', ice='#4b9cbf', white='#fffefa';
const label=(x,y,s,c='ink',wid=0,n=31)=>tag(x,y,wid||Math.max(76,s.length*n*.89+37),58,s,c,n);
const blend=(s,v,dy=25)=>alpha(shift(s,0,(1-v)*dy),v);
const cap=(s,c='jade')=>tag(450,435,Math.min(730,Math.max(267,41*s.length+46)),61,s,c,Math.min(34,640/s.length));
const stripe=(x,y,w,h,tone)=>rect(x,y+5,w,h,'#33261246',8)+rect(x,y,w,h,paint(tone),8,cream,2);
const digits=x=>String(+x.toFixed(2)).replace('-','−');
const tile=(x,y,w,h,text,tone='ivory',n=32)=>stripe(x,y,w,h,tone)+txt(x+w/2,y+h/2,text,tone==='ink'?cream:tone==='peach'?rust:ink,n);
function axis(lo,hi,zero=0){
 const y=303,x=n=>103+(n-lo)*694/(hi-lo),start=Math.min(0,zero);
 const base=rect(56,240,788,142,'#fff9e6ed',19,cream)+arrow(74,y,834,y,ink,4)+range(Math.floor(hi-lo)+1,j=>{
   const n=j+lo,X=x(n);
   return line(X,y-14,X,y+12,ink,3)+txt(X,y+43,digits(n),n===zero?rust:ink,29)
 });
 const point=(n,color=green)=>dot(x(n),y,12,color,cream,3);
 const flag=(n,s,f='gold',Y=202,w=112)=>line(x(n),Y,x(n),y,'#674f3a',3,'6 7')+point(n,f==='peach'?red:green)+label(x(n),Y,s,f,w,29);
 const trail=(a,b,c=green,h=256)=>Math.abs(a-b)<.001?'':arrow(x(a),h,x(b),h,c,7);
 return {x,base,point,flag,trail}
}
function sail(t){
  const moves=[5,-2,-9,7,-8,14,-3,-6],progress=Math.min(8,Math.max(0,((t-.05)/.525)*8));
  let n=0,total=0,k=0;
  moves.forEach((d,i)=>{const a=Math.min(1,Math.max(0,progress-i));n+=a*d;total+=a*Math.abs(d);if(a>0)k=i});
  return {moves,n,total,k}
}
const graphs={
 sign(v,w,j){
  const A=axis(-3,3),n=j===0?2:j===1?-2:0;
  let s=A.base+line(450,157,450,379,'#896349',3,'6 7');
  if(j===2)s+=A.flag(0,'a 和 −a','gold',199,186);
  else s+=A.flag(n,'a','gold')+A.flag(-n,'−a','jade');
  const val=2-4*v+2*w;
  return s+dot(A.x(val),303,13,gold,cream,3)+dot(A.x(-val),303,8,green,cream,2)+cap(['a＝2，−a 是负数','a＝−2，−a 变成正数','0 的相反数还是 0'][j]);
 },
 ride(v,w,j){
  const A=axis(13,17,15),n=15+1.5*v-2.4*w;
  let s=A.base+A.flag(15,'基准 15','gold',162,160)+A.trail(15,n,n<15?red:green,291);
  const x=A.x(n);
  const cycle=dot(-31,0,23,cream,ink,6)+dot(33,0,23,cream,ink,6)+curve('M-31 0 L-8 -28 L3 0Z M-8 -28 L21 -28 L3 0 M-12 -40 L3 0 M-24 -40H-6 M33 0L17 -41H30',green,6)+dot(3,0,6,gold);
  return s+shift(cycle,x,250)+A.point(n)+cap(['15 千米　记 0','16.5 千米　记 ＋1.5','14.1 千米　记 −0.9'][j]);
 },
 edge(v,w,j){
  const A=axis(-4,3);
  return A.base+line(A.x(-7/3),303,A.x(-7/3+(10/3)*v),303,green,8)+A.flag(-7/3,'−7/3','gold')+dot(A.x(-7/3),303,12,cream,green,5)+blend(A.flag(1,'含 1','jade'),v)+range(4,i=>alpha(A.point(i-2),ease(w,i/5,i/5+.32)))+cap(['空心圈，界线这点不取','实心点，右边的 1 要取','−2、−1、0、1'][j]);
 },
 absolute(v,w,j){
  const A=axis(-4,4);
  return A.base+A.flag(-2,'a','gold',148,70)+blend(A.flag(-3,'b','jade',219,72)+A.trail(0,-3,green,275),v)+alpha(A.flag(3,'b','peach',219,72)+A.trail(0,3,red,275),v*(1-w))+cap(['先定下 a 的位置','左右各有一个候选','b 在 a 的左边，选 −3'][j]);
 },
 shift(v,w,j){
  const A=axis(-4,4);
  return A.base+A.flag(2,'B','gold',159,72)+A.flag(-2,'C','jade',209,72)+alpha(label(A.x(2),218,'或 C','peach',105,25),1-w)+blend(A.trail(-2,-2-v)+A.flag(-2-v,'A','jade',148,74),v)+alpha(A.trail(2,2-v,red)+A.flag(2-v,'A','peach',216,68),v*(1-w))+cap(['离原点 2 格，先画两处','退回原处，A 有两个候选','A、B 分居两侧，A 在 −3'][j]);
 },
 distance(v,w,j){
  const A=axis(-2,5),m=1.5-3*v+6*w;
  return A.base+A.trail(m,-1,green,259)+A.trail(m,4,rust,285)+A.point(-1)+A.point(4)+A.flag(m,'M','gold',174,76)+txt(A.x(-1),218,'A',green)+txt(A.x(4),218,'C',rust)+cap('距离和　'+digits(Math.abs(m+1))+' ＋ '+digits(Math.abs(m-4))+' ＝ '+digits(Math.abs(m+1)+Math.abs(m-4)));
 },
 subtract(v,w,j){
  const A=axis(-3,2),n=-1-v+2*w;
  return A.base+A.flag(-1,'起点','gold',164,118)+A.trail(-1,n,n<-1?red:green,278)+A.point(n,n<-1?red:green)+blend(label(A.x(-2),217,'减 1','peach',136),v*(1-w))+blend(label(A.x(0),217,'减 (−1)','jade',166),w)+cap(['起点就在 0 左边','原题　再退一格，到 −2','对比　减负 1 才到 0'][j],j===2?'gold':'jade')
 },
 boat(v,w,j,t){
  const {moves,n,total,k}=sail(t);
  const X=450+39*n;
  const boat=poly([[-51,-21],[21,-21],[54,0],[21,21],[-51,21]],cream,ink,3)+rect(-43,-14,61,28,ice,7,sky)+rect(-25,-14,14,28,gold)+rect(-64,-14,16,28,ink);
  return rect(40,150,820,315,'#0e383eab',20)+tag(450,199,704,53,'西　←　　　 出发点 0 　　　→　东','ink',29)+range(17,i=>line(138+i*39,265,138+i*39,294,i===8?amber:cream,i===8?5:2))+line(117,290,783,290,cream,3)+line(450,230,450,368,amber,3,'7 7')+shift(boat,X,304,.95,moves[k]<0?180:0)+label(263,392,'位置　'+digits(n)+' 千米','ivory',330,29)+label(634,392,'路程　'+digits(total)+' 千米',j===2?'gold':'jade',339,29)+alpha(line(465,442,465+320*w,442,amber,9),w)
 },
 power10(v,w,j){
  const str='4885000',idx=7-6*v;
  return label(450,178,'488.5 × 10 000','ink',430,35)+range(7,i=>tile(120+i*96,251,82,96,str[i],i===0?'gold':i<=3?'jade':'ivory',54))+dot(114+idx*96,343,9,red,cream,2)+cap(['先把万写成一万','小数点向左走了六格','4.885 × 10⁶'][j])
 }
};


function groupCells(n,cols,x,y,size,fill){
 return range(n,i=>rect(x+i%cols*size,y+Math.floor(i/cols)*size,size-3,size-3,typeof fill==='function'?fill(i):fill,5,cream,1))
}
function band(x,y,width,text,tone){return tile(x,y,width,58,text,tone,29)}
Object.assign(graphs,{
 squares(v,w,j){
  let s=groupCells(9,3,121,153,41,green)+groupCells(4,2,330,194,41,gold);
  s+=txt(283,239,'＋',ink,46)+label(270,345,'3² ＋ 2²','jade',284,31);
  s+=blend(arrow(444,242,504,242)+groupCells(3,3,560,166,43,i=>i===2?green:gold)+txt(624,241,'3 − 2 ＝ 1',ink,29)+groupCells(1,1,603,263,43,green)+label(630,345,'(3 − 2)²','gold',237),v);
  return s+cap(['试算　取 x＝3，y＝2','右边先相减，再画正方形','左边 13 格，右边 1 格'][j]);
 },
 rice(v,w,j){
  function bag(x,y,n,c){
   const b=curve('M-34 -58L34 -58L20 -31Q51 2 38 40Q0 49 -38 40Q-51 2 -20 -31Z','#604a35',3,paint(c));
   return shift(b+line(-23,-32,23,-32,rust,5)+txt(0,7,n,ink,27),x,y)
  }
  return label(450,163,'试算　每袋 1 千克','ink',413)+bag(178+115*v,282,'4 元','jade')+range(3,i=>bag(492+i*109-88*v,282,'8 元','gold'))+label(450,365,'总价　4 ＋ 3 × 8 ＝ 28 元','ivory',596,31)+cap(['一袋便宜，三袋贵','4 千克共 28 元','28 ÷ 4 ＝ 7 元／千克'][j])
 },
 window(v,w,j){
  const arc='M285 305 A165 165 0 0 1 615 305';
  let s=curve(arc+' V470 H285 Z',dark,12,'#cee5e1')+curve('M285 305H615 M450 140V470 M285 305L450 140L615 305','#739d94',5);
  s+=curve('M285 305V470H615V305',green,12)+curve(arc,gold,13,'none','pathLength="100" stroke-dasharray="'+fix(v*100)+' 101"');
  return s+label(450,428,'2a','jade',119)+label(197,385,'a','jade',79)+label(704,385,'a','jade',79)+alpha(label(450,304,'接缝不算','peach',219),1-w)+blend(label(450,219,'弧长 πa','gold',207),v)+blend(label(450,304,'约 14.3 米','ink',226),w);
 },
 price(v,w,j){
  let s=range(2,i=>{
   const dx=i*361;
   let a=rect(98+dx,146,340,248,cream,16,'#ae986c')+rect(98+dx,146,340,70,i?green:dark,16)+txt(268+dx,181,(100+i)+' 套',cream,34);
   a+=txt(268+dx,264,i?'101 × 2.2':'100 × 2.3',ink,32)+line(124+dx,303,409+dx,303,rust,2,'7 7')+txt(268+dx,347,i?'222.2 元':'230 元',i?green:rust,40);
   return i?blend(a,v):a
  });
  return s+cap(['100 还在原价这边','整单改用新单价','多买一套，少花 7.8 元'][j])
 },
 tea(v,w,j){
  const N=60,net=n=>n<40?'#4c967b':gold;
  let s=label(263,172,'低价进货 60 包','jade',304)+label(640,172,'高价进货 40 包','gold',304);
  s+=groupCells(N,10,113,221,30,i=>net(i))+groupCells(40,10,487,221,30,ice);
  s+=alpha(rect(113,220,673,122,'#ffffff8e',9,cream,2)+label(450,281,'40 对，正好抵消','ink',350),v);
  return s+blend(arrow(419,369,493,369,rust,5)+label(627,370,'剩 20 包','gold',235),w)+cap(['每个方格是一包茶','一包赚的正好抵一包亏的','剩余每包赚 (n−m)÷2 元'][j])
 },
 merge(v,w,j){
  const s=range(5,i=>tile(109+i*132+(i<2?0:42*(1-v)),175,114,111,'a²',i<2?'jade':'gold',47));
  return alpha(s+label(450,348,v<.5?'2 块 ＋ 3 块':'5 块同样的 a²','ink',410),1-w)+blend(label(263,228,'3a²b','jade',250,44)+txt(450,228,'−',ink,47)+label(637,228,'3a²b','gold',250,44)+label(450,337,'字母顺序换一下','ink',351),w)+cap(['相加只数块数','每块仍然是 a²','相同的量相减得 0'][j]);
 },
 divide(v,w,j){
  const s=range(5,i=>{
    const x=139+126*i;
    return tile(x,168,120,125,'1','ivory',40)+line(x+60,164,x+60,298,green,5*v+.01)+blend(tile(x,168,56,125,'½','jade',36)+tile(x+63,168,56,125,'½','gold',36),v)
  });
  return s+label(450,357,['先看 5 个整块','把它们平分成 10 份','每份都是半块'][j],'ink',437)+cap(['10x＝5','x＝5÷10','10 × 0.5＝5'][j]);
 },
 build(v,w,j){
  const stage=Math.round(20*v+28*w);
  return label(450,164,'一份工程　分成 48 格','ink',484)+groupCells(48,12,175,216,46,i=>i>=stage?'#ccbaa2':i<20?green:gold)+cap(['甲每天 4 格，乙每天 3 格','甲先做了 20 格，还剩 28 格','合作 4 天，正好补满 28 格'][j]);
 },
 glasses(v,w,j){
  function glass(x,y){
   return rect(x-125,y-44,103,84,'#c7faebb3',28,ink,11)+rect(x+22,y-44,103,84,'#c7faebb3',28,ink,11)+curve('M'+(x-22)+' '+(y-14)+'q22 -16 44 0',ink,10)+line(x-105,y-16,x-87,y-27,cream,7)+line(x+42,y-16,x+60,y-27,cream,7);
  }
  const arms=range(2,i=>{let s=i===0?-1:1,x=450+s*(211-86*v),y=285-25*v;return curve('M'+x+' '+y+'l'+s*50+' -88 q'+s*15+' -25 '+s*44+' -5',rust,17)+dot(x,y,10,amber,ink,3)});
  return arms+glass(450,284)+label(450,163,'1 副眼镜','ink',218)+label(450,384,'1 个框　配　2 条腿','gold',436)+cap(['人数合计 45','腿数要是框数的两倍','2000 个框，4000 条腿'][j])
 },
 hotel(v,w,j){
  return range(8,i=>{
    const x=97+i*89;
    const c=j!==0&&i===7;
    return rect(x,149,82,191,c?'#e4d7bf':cream,10,ink)+txt(x+41,181,i+1,ink,25)+range(j===0?7:c?0:9,k=>dot(x+18+k%3*23,226+Math.floor(k/3)*36,9,j===0?green:gold))+(c?txt(x+41,259,'空',rust,35):'')
  })+alpha(label(450,378,'用解出的 8 间房来验算','ivory',493,29),1-w)+cap(['8 × 7　另有 7 人','空一间，只住了 7 间','7 × 9 ＝ 63 人'][j]);
 },
 water(v,w,j){
  const qty=200+60*v+42*w;
  let s=label(450,174,'用水量　'+Math.round(qty)+' 立方米','ink',468);
  s+=rect(96,248,708,75,'#e2d5be',13)+rect(96,248,405,75,green,13)+rect(501,248,(Math.min(260,qty)-180)*2.25,75,ice,0)+txt(296,285,'前 180 方 × 5',cream,31);
  if(qty>260)s+=rect(681,248,(qty-260)*2.25,75,gold,4);
  return s+txt(499,357,'180',ink,28)+txt(681,357,'260',ink,28)+alpha(txt(590,285,'80 × 7',white,28),v)+alpha(txt(730,286,'42',ink,28),w)+cap(['用 200 方，只给 20 方算第二档','前 260 方，共 1460 元','最后 42 方，才按 9 元算'][j])
 },
 hill(v,w,j){
  return label(450,160,'按算出的路程对照','ink',420)+band(121,222,660,'上山　4 千米','jade')+band(121,315,594,'下山　3.6 千米','aqua')+blend(rect(715,315,66,58,amber,6)+txt(748,344,'0.4',ink,24),v)+cap(['上、下山的路不同长','下山 3.6 千米，加上 0.4','补齐了　4＝3.6＋0.4'][j]);
 }
});


// Algebra is drawn from tokens, with a separate intermediate transformation for every problem.
const paths={
 factor:[
  ['−2','×','3','＝','−6'],['−2','×','3','×','0'],['有 0','→','积为 0']],
 order:[
  ['−4','÷','1/7','×','(−0.75)'],['−4','×','7','＝','−28'],['−28','×','(−0.75)','＝','21']],
 power:[
  ['−','2²','＝','−4'],['2','×','(−3)','＝','−6'],['−4','＋','6','−','1','＝','1']],
 spread:[
  ['−42','×','(1/6 ＋ 3/14 − 2/7)'],['−7','−','9','＋','12'],['−16','＋','12','＝','−4']],
 negative:[
  ['(−1)²','−','3×(−1)','−','4'],['1','＋','3','−','4'],['4','−','4','＝','0']],
 block:[
  ['2x²','＋','4x','−','3'],['2','×','(x²＋2x)','−','3'],['2','×','2','−','3','＝','1']],
 degree:[
  ['−3/5','×','x²','×','y'],['数字部分','→','−3/5'],['x','·','x','·','y','→','3 次']],
 distribute:[
  ['−2a²','−','2(a²−3)'],['−2a²','−','2a²','＋','6'],['−4a²','＋','6']],
 vanish:[
  ['−3','×','(−5xy)','＝','15xy'],['−2kxy','＋','15xy'],['15','−','2k','＝','0']],
 compare:[
  ['3x²','＋','6xy','−','6'],['4x²−3x²','＋','1−(−6)'],['x²','＋','7','＞','0']],
 move:[
  ['3x＋9','−','4x','＋','2','＝','6'],['3x−4x','＝','6','−','9','−','2'],['−x','＝','−5','→','x＝5']],
 decimal:[
  ['3(20x−3)','−','5(10x＋4)','＝','15'],['60x−9','−','50x','−','20','＝','15'],['10x','＝','44','→','x＝4.4']]
};
const note={
 factor:['一个负因数','多了一个因数 0','先找 0，再数负号'],
 order:['从左向右算','翻转的是除数','−0.75 是负四分之三'],
 spread:['三项都要乘','负负得正','先算两个负数的和'],
 power:['平方只圈住 2','先算乘法','减去负数，改成加'],
 negative:['给负数穿上括号','两处都得正数','结果正好抵消'],
 block:['两项同时变成两倍','把括号当成一个数','只把整个框换成 2'],
 degree:['数字和字母分开','分母 5 也要带走','次数只数字母'],
 distribute:['看清整组前的 −2','−2 还要乘到 −3','两份负数合在一起'],
 vanish:['找到藏在括号里的项','两项都有 xy','合并后的系数必须是 0'],
 compare:['先把 B 每项乘 3','减去整个 3B','即使 x 为 0，差仍有 7'],
 move:['先确认第②步','等号两边同减 9 和 2','把 5 放回原式'],
 decimal:['把分子当成整体','−5 也要乘到 4','代回后 17 − 16 ＝ 1']
};
const result={
 factor:['负数','乘积是 0','排除零，才看奇偶'],order:['先算 (−4) ÷ 1/7','留下乘号和最后一个数','最后得到 21'],
 spread:['每项都乘 −42','末项是 ＋12','结果是 −4'],power:['−2² 与 (−2)² 要分开','乘积是 −6','−4 ＋ 6 − 1 ＝ 1'],
 negative:['x 换成 (−1)','(−3) × (−1) ＝ 3','答案为 0'],block:['2 份 x²，2 份 2x','一整份等于 2','答案为 1'],
 degree:['y 就是 y¹','系数　−3/5','次数　2＋1＝3'],distribute:['未拆的 −2a² 还在','负号跟着乘过去','−2a² − 2a² ＝ −4a²'],
 vanish:['与 −2kxy 合在一起','(15−2k)xy','k＝7.5'],compare:['减去 3B，留意 −6','6xy 与 6xy 抵消','A 总比 3B 大'],
 move:['下一步，两边都减 11','右边得到 −5','4 − 3 ＝ 1'],decimal:['看末项 ＋4','正确末项是 −20','x＝4.4']
};
const highlight={order:[[0,2],[2,4],[0,2]],factor:[[0],[4],[0]],spread:[[0,2],[3,4],[0]],power:[[1],[2],[1,2]],negative:[[0,2],[0,2],[4]],block:[[0,2],[2],[2]],degree:[[0],[2],[0,2,4]],distribute:[[2],[3,4],[0]],vanish:[[0,2],[0,2],[4]],compare:[[4],[2],[2]],move:[[0,4],[3,5],[4]],decimal:[[2],[3,4],[4]]};
function algebra(k,v,w,j,t){
 function row(j){
  const words=paths[k][j],hi=highlight[k][j];
  const op=s=>/^[＋−＝×÷→·＞]$/.test(s);
  const widths=words.map(s=>op(s)?55:Math.max(95,42+[...s].reduce((n,c)=>n+(/[\u4e00-\u9fa5]/.test(c)?43:28),0)));
  const total=widths.reduce((a,b)=>a+b+8,-8),z=Math.min(1,768/total);let x=450-total/2;
  const frac=s=>s;
  let s=words.map((a,i)=>{
   const b=widths[i],selected=hi.includes(i),X=x+b/2;
   let elem=op(a)&&!selected?txt(X,303,a,ink,43):tile(x,253,b,100,frac(a),selected?'gold':'ivory',a.length>9?37:40);
   if(selected)elem+=line(x+12,368,x+b-12,368,green,5);
   x+=b+8;return elem
  }).join('');
  return label(450,179,note[k][j],'ink',Math.min(690,Math.max(361,note[k][j].length*34+70)),31)+shift(shift(s,-450,-303),450,302,z)+cap(result[k][j]);
 }
 const a=ease(t,.273,.36),b=ease(t,.615,.70);
 return blend(row(0),1-a,-28)+blend(row(1),a*(1-b))+blend(row(2),b);
}


function corner(v,w,j){
 const origin=(x,y,z)=>[328+(x-y)*66,321+(x+y-2)*31-(z-1)*77];
 function cube(x,y,z,aside=false){
  const pt=(a,b,c)=>origin(x+a,y+b,z+c);
  const F=[[pt(1,0,0),pt(1,1,0),pt(1,1,1),pt(1,0,1)],[pt(0,1,0),pt(1,1,0),pt(1,1,1),pt(0,1,1)],[pt(0,0,1),pt(1,0,1),pt(1,1,1),pt(0,1,1)]];
  return F.map((ps,k)=>{
    const inner=!aside&&x+y+z===2&&[x,y,z][k]===0;
    let s=poly(ps,aside?['#db772b','#f4ac45','#ffe18e'][k]:['#267f77','#5fc3ad','#bfeed0'][k],white,2.4);
    if(inner||aside){
     const x=ps.reduce((a,b)=>a+b[0],0)/4,y=ps.reduce((a,b)=>a+b[1],0)/4;
     s+=alpha((inner?poly(ps,['#ce7429','#eba045','#ffdc7f'][k],white,2):'')+dot(x,y,15,cream,ink,1)+txt(x,y,k+1,ink,22),aside?v:w)
    }
    return s
  }).join('')
 }
 let s=oval(331,436,187,39,'url(#shade)');
 for(let d=0;d<3;d++)for(let x=0;x<2;x++)for(let y=0;y<2;y++)for(let z=0;z<2;z++)if(x+y+z===d)s+=cube(x,y,z);
 return s+alpha(arrow(430,300,594,300,rust,5),v)+shift(cube(1,1,1,true),v*351,-Math.sin(Math.PI*v)*62+v*5)+label(669,174,['2 × 2 × 2','拿走 3 个面','又露出 3 个面'][j],j===2?'jade':'ink',311)+label(669,420,['原有 24 格','旧面剩 21 格','合计 24 格'][j],'gold',272);
}
const P=(x,y,r,d)=>[x+r*Math.cos(d*Math.PI/180),y-r*Math.sin(d*Math.PI/180)];
function radial(x,y,r=164){
 function arc(a,b,z,c,n=8){
  if(Math.abs(b-a)<.01)return '';
  const [u,v]=P(x,y,z,a),[p,q]=P(x,y,z,b);
  return curve('M'+u+' '+v+' A'+z+' '+z+' 0 '+(Math.abs(b-a)>180?1:0)+' '+(b>a?0:1)+' '+p+' '+q,c,n)
 }
 function ray(d,name,c=dark,n=r){
  const [u,v]=P(x,y,n,d),[p,q]=P(x,y,n+29,d);
  return arrow(x,y,u,v,c,5)+txt(p,q,name,c,29)
 }
 const pivot=dot(x,y,8,ink,cream,2)+txt(x-10,y+32,'O',ink,26);
 return {arc,ray,pivot}
}
Object.assign(graphs,{
 cube:corner,
 ray(v,w,j){
   const beam=(y,from,to,c,word,dir,ratio)=>alpha(line(281,y,610,y,ink,2,'6 7')+arrow(from,y,from+(to-from)*ratio,y,c,7)+dot(from,y,10,c,cream,2)+dot(dir?281:610,y,7,ink,cream,2)+txt(281,y-33,'O',ink,29)+txt(610,y-33,'A',ink,29)+label(449,y+42,word,dir?'gold':'jade',196,26),Math.min(1,ratio*3));
   const one=beam(211,281,804,green,'射线 OA',false,1),two=beam(365,610,96,rust,'射线 AO',true,v);
   const full=arrow(449,278,87,278,green,7)+arrow(449,278,813,278,green,7)+dot(281,278,9,ink)+dot(610,278,9,ink)+txt(281,235,'O')+txt(610,235,'A')+label(450,377,'直线 OA ＝ 直线 AO','jade',470);
   return alpha(one+two,1-w)+blend(full,w)
 },
 sticks(v,w,j){
   const x=450;
   function stick(k,a){
    const y=k?332:245,d=k?1:a,z=k?372:310;
    const final=x+z*d,mid=(x+final)/2;
    return tile(Math.min(x,final),y-23,Math.max(3,Math.abs(final-x)),46,'',k?'aqua':'gold')+range(k?25:21,i=>line(x+i*15.5*d,y-22,x+i*15.5*d,y-(i%5===0?0:12),ink,1.7))+dot(mid,y,10,rust,cream,2)+label(mid,k?y+66:y-66,k?'中点 12':'中点 10','ivory',175,28)
   }
   const a=Math.cos(w*Math.PI);
   let s=stick(0,a)+stick(1,1)+line(x,204,x,368,dark,5,'5 7')+dot(x,245,8,dark)+dot(x,332,8,dark);
   const X=x+155*a;
   return s+alpha(line(X,245,X,294,red,3)+line(636,294,636,332,red,3)+line(X,294,636,294,red,6),v)+label(206,410,['一端重合','同向　差 2','反向　和 22'][j],'ink',239,29)
 },
 minutes(v,w,j){
   const {arc,ray,pivot}=radial(337,397,212);
   return range(37,i=>line(...P(337,397,i%3===0?162:175,i*5),...P(337,397,185,i*5),ink,2.3))+ray(0,'')+ray(180,'')+ray(62.25,'',rust)+arc(0,62.25,143,red,11)+arc(62.25,180,143,green,11)+pivot+label(672,202,'62°15′','gold',215)+label(671,295,j?'179°60′':'180°00′','ink',231)+label(671,395,j===2?'117°45′':'补角','jade',228);
 },
 compass(v,w,j){
  const {arc,ray}=radial(332,301,126);
  return dot(332,301,145,'#fffaeadd',gold,3)+range(36,i=>line(...P(332,301,132,i*10),...P(332,301,142,i*10),ink,2))+range(4,i=>txt(...P(332,301,164,i*90),'东北西南'[i],ink,26))+line(332,156,332,446,green,3,'7 7')+line(187,301,477,301,green,2,'7 7')+ray(111.3,'A')+ray(-31.7,'B',green)+arc(90,111.3,96,red)+arc(-90,-31.7,88,gold)+blend(line(332,301,...P(332,301,134,-68.7),rust,4,'5 7')+arc(-68.7,-31.7,105,rust),v)+arc(-31.7,-31.7+143*w,67,green,9)+dot(332,301,7,ink)+txt(310,321,'O',ink,25)+label(666,188,'北偏西 21°18′','ivory',311)+label(666,271,'南偏东 58°18′','ivory',311)+label(666,382,['先认南北','相差 37°','∠AOB＝143°'][j],'gold',309)
 },
 outer(v,w,j){
   const {arc,ray,pivot}=radial(286,401,202);
   return ray(90,'A')+ray(0,'B')+ray(120,'C',rust)+arc(0,90,134,green)+arc(90,120,134,rust)+alpha(ray(45,'E',green)+ray(105,'D',rust),v)+arc(45,45+60*w,88,gold,13)+pivot+label(688,191,'∠AOC  30°','ivory',266)+label(688,286,'∠AOB  90°','ivory',266)+label(700,400,['OC 在外面','分成 15° 和 45°','合起来 60°'][j],'gold',312,29)
 },
 pair(v,w,j){
  const {arc,ray,pivot}=radial(322,399,205);
  return ray(0,'B')+ray(180,'A')+ray(130,'C')+ray(155,'D',rust)+ray(65,'E',green)+ray(23,'F',sky)+arc(155,180,137,rust)+arc(23,23+42*v,146,sky)+arc(0,65*w,90,green)+arc(65,65+65*w,90,gold)+pivot+label(708,187,'∠AOD  25°','ivory',240)+label(708,274,'∠BOF  23°','aqua',240)+label(724,391,['∠AOC  50°','∠EOF  42°','两个 65°'][j],'gold',242)
 }
});

// The sign follows each term. Every image is a function of the scrub position.
Object.assign(graphs,{
 colder(v,w,j){
  const a=axis(-33,-25),pos=-31+4*v;
  const landed=range(4,i=>alpha(dot(a.x(-30+i),303,7,green,cream,2),Math.max(0,Math.min(1,4*v-i))));
  return a.base+a.flag(-31,'−31','peach',205,120)+a.flag(-27,'−27','jade',205,120)+
   a.trail(-31,pos,green,264)+landed+dot(a.x(pos),303,14,amber,ink,3)+
   blend(label(450,171,'＋4','gold',113),v)+alpha(arrow(700,200,810,200,green,5)+txt(755,169,'朝 0 走',ink,25),w)+
   cap(['数轴只放大了这一段','向右走四格','更靠右的 −27 大'][j])
 },
 still(v,w,j){
  const a=axis(-3,3),pos=-2+2*v+2*w;
  return a.base+a.point(0,rust)+a.trail(0,pos,green,257)+a.flag(pos,'a ＝ '+digits(pos),j===0?'peach':'jade',186,156)+
   alpha(line(a.x(0),305,a.x(3),305,green,10)+a.point(0)+arrow(a.x(3),305,830,305,green,8),w*.8)+
   dot(a.x(pos),303,10,amber,ink,3)+cap('到 0 的距离　'+digits(Math.abs(pos)))
 },
 cancel(v,w,j){
  const values=['237','＋89','−89','＋67','−92','＋92'];
  const side=[0,1,1,0,2,2];
  let s=label(450,177,['分开看每一项','找两对相反数','只剩两项'][j],'ink',396);
  for(let k=0;k<6;k++){
   const x=96+k*119,z=side[k],h=z?1-.81*v:1;
   const tone=z===2?'gold':z?'aqua':'ivory';
   const move=z?0:(k===0?176:19)*w;
   s+=alpha(tile(x+move,251,110,82,values[k],tone,34),h*(z?1-w:1))
  }
  for(const x of [215,572]){
   s+=alpha(line(x+8,286,x+217,286,red,4)+line(x+6,360,x+217,360,green,3)+txt(x+110,382,'相加得 0',green,27),v*(1-w))
  }
  return s+cap(['看清 92 前面各是什么号','减掉多少，又加回多少','237 ＋ 67 ＝ 304'][j])
 },
 growth(v,w,j){
  const x=106,y=248,b=116;
  let s=label(393,177,'8 月　共 m 万元','ink',409);
  s+=line(x,225,x+5*b-5,225,green,4)+range(5,i=>tile(x+i*b,y,b-5,90,'20%','jade',31));
  s+=blend(tile(x+b*5,y,b-5,90,'20%','gold',31)+txt(737,204,'新增',rust,28),v);
  s+=alpha(line(x,360,x+6*b-5,360,rust,4)+txt(x+3*b,383,'9 月　共 6 格',rust,25),w);
  return s+cap(['整笔钱平分成 5 格','新增一格是 0.2m 万元','原来 5 格 ＋ 新增 1 格'][j])
 },
 signed(v,w,j){
  const s=label(450,173,['先看带 n 的两项','＋n 和 −n 一对抵消','还剩 3 个 −n'][j],'ink',458);
  let tiles='';
  for(let i=0;i<7;i++){
   const x=100+i*101,liftBy=i<4?0:w*53;
   const z=i<4?Math.min(1,Math.max(0,v*4-i)):0;
   tiles+=alpha(tile(x-199*w*(i>=4?1:0),230+liftBy,92,65,'−n','peach',32),1-z);
   if(i<4)tiles+=alpha(tile(x,323-z*93,92,65,'＋n','jade',32),1-z)+alpha(tile(x,272,92,65,'0','ivory',32),z*(1-w));
  }
  return s+tiles+cap(['系数是 −7 和 ＋4','抵消 4 对，余下 −3n','再带上常数项 −19'][j])
 },
 both(v,w,j){
  let s=label(450,175,'两边同时乘 24','ink',399);
  s+=label(300,285,'6(x＋2) − 4(2x−3)','ivory',423,34)+txt(552,284,'＝',green,42);
  s+=alpha(label(710,283,'1 × 24','gold',226,37),1-w)+blend(label(710,283,'24','jade',202,44),w);
  s+=alpha(arrow(612,222,722,222,rust,5)+line(601,337,814,337,rust,5),v*(1-w));
  return s+cap(['右边的 1 也得乘','左边化简为 −2x＋24','−2x ＝ 0，所以 x ＝ 0'][j])
 },
 leaf(v,w,j){
  // Both outlines share A and B and the entire left boundary.
  const right='M376 195 Q439 219 496 278 Q441 338 376 360';
  const left='M376 360 C263 442 137 389 86 277 C137 171 257 118 376 195';
  let s=curve(left+'Z',green,3,'#acd897')+line(64,277,375,277,'#306947',6)+
   range(4,i=>line(131+i*62,277,164+i*62,222-10*i,'#427556',3)+line(131+i*62,277,164+i*62,326+10*i,'#427556',3));
  const tip=curve(right+'Z',green,3,'#cce592')+line(376,277,488,278,'#427556',4)+curve(right,rust,8);
  s+=alpha(shift(tip,64*v,19*v),1-.77*w)+alpha(curve(right,rust,4,'none','stroke-dasharray="6 7"'),w);
  s+=line(376,195,376,360,dark,3,'8 7')+line(376,195,376,195+165*v,green,9);
  s+=dot(376,195,8,rust,cream,2)+dot(376,360,8,rust,cream,2)+txt(369,162,'A',ink,28)+txt(371,390,'B',ink,28);
  return s+label(690,212,'原来绕过叶尖','peach',260,29)+blend(label(692,313,'现在直走 AB','jade',252,29),v)+cap(['圈出改变的那段边','左边的叶缘没变','同样的两端，直线段短'][j])
 },
 fold(v,w,j,t){return creasedPaper(ease(t,.018,.225),v,w,j)}
});
function creasedPaper(v,w,show,j){
 // E on the top edge. EB and EC bisect the respective angular displacements.
 const x=215,y=177,h=191,pi=Math.PI;
 const a=h/Math.tan(64*pi/180),d=h/Math.tan(35*pi/180);
 const E=[x,y],A=[x-a,y],B=[x-a,y+h],C=[x+d,y+h],D=[x+d,y],Q=(r,angle)=>P(x,y,r,-angle);
 // Orthogonal projection of each corner rotating around its crease (true lengths in 3D).
 function turn(pt,axis,t){
  const dx=axis[0]-x,dy=axis[1]-y,ratio=((pt[0]-x)*dx+(pt[1]-y)*dy)/(dx*dx+dy*dy);
  const foot=[x+dx*ratio,y+dy*ratio];
  return pt.map((n,k)=>foot[k]+(n-foot[k])*Math.cos(pi*t))
 }
 const F=turn(A,B,v),G=turn(D,C,w);
 let s=poly([A,B,C,D],'#fffef5',ink,2)+poly([E,B,C],'#d8eee3',green,2);
 s+=alpha(poly([E,B,F],'#f4b74f',rust,3),.82)+alpha(poly([E,C,G],'#76bedf',sky,3),.75);
 s+=line(...E,...B,ink,3.4,'7 5')+line(...E,...C,ink,3.4,'7 5');
 s+=line(...E,...F,rust,5)+line(...E,...G,sky,5);
 const {arc}=radial(x,y,120);
 s+=arc(-180,-116,45,rust,5)+txt(161,214,'64°',ink,23);
 s+=alpha(arc(-116,-52,45,rust,5),v)+alpha(arc(-70,-52,85,red,7),w)+alpha(arc(-35,0,145,green,7)+arc(-70,-35,145,green,7),show);
 const name=(p,word,dx,dy,c=ink)=>dot(...p,5,c)+txt(p[0]+dx,p[1]+dy,word,c,26);
 s+=name(E,'E',0,-25)+name(A,'A',-18,-12)+name(B,'B',-18,11)+name(C,'C',21,10)+name(D,'D',19,-9);
 s+=alpha(name(F,'A′',21,0,rust),v)+alpha(name(G,'D′',31,0,sky),w);
 return s+label(685,190,'左折  64° × 2','gold',245,28)+blend(label(685,291,'扣去重叠 18°','ivory',250,27),w)+blend(label(685,400,'右折  70° ÷ 2','jade',257,29),show);
}

function art(q,t){
 const u=ease(t,0,.19),v=ease(t,.32,.55),w=ease(t,.66,.91),j=step(t);
 const scene=graphs[q.id]?graphs[q.id](v,w,j,t):algebra(q.id,v,w,j,t);
 const book=q.id!=='boat';
 const cue=q.frames[j][0]+'　'+q.frames[j][1].replace(/\|/g,'｜');
 const width=[...cue].reduce((n,c)=>n+(/[\x00-\x7f]/.test(c)?.57:1),0);
 const caption=rect(38,495,824,78,dark,16,cream,1.1)+rect(54,509,63,50,amber,10)+txt(85,533,'0'+(j+1),ink,26)+txt(134,533,cue,cream,Math.min(32,560/width),650,'start');
 const paper=rect(44,119,812,360,'#fff9e6d9',21,cream,2);
 return '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 900 600" font-family="system-ui,Microsoft YaHei,sans-serif">'+defs+(book?floor()+lift(paper+scene,u,.76):scene)+caption+'</svg>';
}
return {art,fuel:t=>'耗油 '+digits(sail(t).total*.5)+' 升'};
};
