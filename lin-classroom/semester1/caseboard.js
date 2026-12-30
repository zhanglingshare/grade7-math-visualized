// Roll back to the same teaching sentence after an experiment. No answers are collected.
window.LinCases=(()=>{
'use strict';
const fg='#f5fff8',sky='#9ccfff',teal='#84ebd3',amber='#ffd081',rose='#ffb4a3',mist='#b6cec8',bg='#103c39';
const txt=(x,y,t,c=fg,f=22,a='middle')=>'<text x="'+x+'" y="'+y+'" font-size="'+f+'" dominant-baseline="central" text-anchor="'+a+'" fill="'+c+'">'+t+'</text>';
const bar=(x,y,X,Y,c=mist,w=2,dash='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+X+'" y2="'+Y+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-dasharray="'+(dash||'none')+'"/>';
const rect=(x,y,w,h,c,r=6,s='none')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" rx="'+r+'" stroke="'+s+'" stroke-width="1.5"/>';
const dot=(x,y,c,r=6)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+bg+'" stroke-width="2"/>';
function arrow(x,y,X,c,w=3){
 const k=X>x?1:-1;
 return bar(x,y,X,y,c,w)+bar(X,y,X-10*k,y-6,c,w)+bar(X,y,X-10*k,y+6,c,w)
}
function span(x,X,y,s,color,dy=-17){
 return bar(x,y,X,y,color,2)+bar(x,y-5,x,y+5,color)+bar(X,y-5,X,y+5,color)+txt((x+X)/2,y+dy,s,color,20)
}
const pop=(html,n=0)=>'<g class="chalkIn" style="animation-delay:'+n+'ms">'+html+'</g>';
function frame(label,p,h=204){
 return '<svg viewBox="0 0 580 '+h+'" role="img" aria-label="'+label+'" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,Microsoft YaHei,sans-serif" font-weight="620">'+p+'</svg>'
}
const row=(title,math,talk,pic)=>['演示',title,math,talk,pic];
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const concise=n=>String(Math.round(n*100)/100);
const px=n=>65+27*n;
function half(right){
 const c=right?16:8,m=c/2;
 return {c,m,bm:12-m}
}
function strips(mode){
 const a=px(0),b=px(12);
 const line=(side,y,both)=>{
  const {c,m,bm}=half(side),x=px(c),mid=px(m);
  let k=bar(12,y,567,y,mist,2)+bar(a,y,x,y,teal,5)+bar(mid,y,b,y,amber,5);
  for(const [z,t,v] of [[a,'A',fg],[b,'B',fg],[x,'C',teal],[mid,'M',amber]]){
   k+=dot(z,y,v,7)+txt(z,y-23,t,v,21)+txt(z,y+24,(z-65)/27,v,19)
  }
  if(!both){
   k+=span(a,mid,y-49,'一半',teal)+span(mid,x,y-49,'一半',teal);
   k+=span(mid,b,y+46,'BM＝'+bm,amber,19)
  }else k+=txt(573,y+22,'BM＝'+bm,amber,18,'end');
  return k
 };
 if(mode===2){
  let k=bar(a,16,a,186,'#95c3ba66',2,'5 6')+bar(b,16,b,186,'#95c3ba66',2,'5 6');
  return frame('两幅图的 A 和 B 在同一刻度。C 在 B 左边时 BM 为八，C 在 B 右边时 BM 为四。',k+line(false,52,true)+line(true,151,true))
 }
 return frame(mode?'C 在刻度十六，中点在八。':'C 在刻度八，中点在四。',line(mode,101,false))
}
function segment(i){
 if(i>=3)return strips([0,1,2,2][i-3]);
 const a=px(0),b=px(12);
 if(i===0)return frame('直线向两头延伸，A 与 B 相距十二厘米。',arrow(35,102,558,mist,2)+arrow(35,102,14,mist,2)+span(a,b,51,'12 厘米',teal)+dot(a,102,fg,7)+dot(b,102,fg,7)+txt(a,137,'A')+txt(b,137,'B')+txt(290,176,'两头都留出来',amber,20));
 let p=txt(220,20,'A',fg,22)+txt(412,20,'B',fg,22);
 for(const x of [220,412])p+=bar(x,43,x,183,'#83a69b',1.5,'4 7');
 p+=txt(12,60,'射线 AB',teal,21,'start')+arrow(220,60,549,teal,4)+dot(220,60,teal,8);
 p+=pop(txt(12,110,'射线 BA',sky,21,'start')+arrow(412,110,121,sky,4)+dot(412,110,sky,8),500);
 if(i===2)p+=pop(txt(12,166,'都经过',amber,21,'start')+bar(220,166,412,166,amber,6)+dot(220,166,amber,8)+dot(412,166,amber,8)+txt(472,166,'线段 AB',amber,20),800);
 return frame('分行标出射线方向，它们都包含线段 AB。',p)
}
function sideView(v){
 if(v===2)return row('上下两幅图，A 和 B 都没动','向左量得 8 厘米，向右量得 4 厘米','竖着看两条虚线。只有 C 的位置变了，中点 M 也跟着变。离 B 同样远的两个 C，算出了两种不同的长度。',strips(v));
 const {c,m,bm}=half(v);
 return row('从 B 向'+(v?'右':'左')+'量 4 厘米','AC＝'+c+'　AM＝'+m+'~BM＝12−'+m+'＝'+bm+' 厘米',
  v?'C 放在十六，中点在八，离十二还有四厘米。注意，中点依旧在 B 左边。':'C 放在八，中点在四，离十二还有八厘米。按右边的按钮，把 C 换到 B 的另一侧看看。',strips(v))
}

// All three strips share a money scale. The cut stays fixed when the bill changes.
function bill(v){
 const full=Math.min(v,50),rest=v-full;
 return {full,rest,a:v*8/10,b:full+rest*6/10}
}
function receipt(v,i=6){
 const {full,rest,a,b}=bill(v),x=83,u=2.59,cut=x+50*u;
 if(i===3){
  let p=txt(290,19,'原价 x 元，先切成两块',fg,22);
  p+=rect(66,52,180,45,'#1f635a')+rect(248,52,266,45,'#284d68')+txt(156,74,'前 50 元',teal)+txt(381,74,'超过的 x−50 元',sky);
  p+=bar(246,43,246,110,amber,2,'5 5')+txt(290,133,'甲　两块一起打八折',teal,22);
  p+=txt(156,178,'乙　付 50 元',fg,21)+txt(381,178,'乙　只把这块打六折',amber,21);
  return frame('甲全单八折。乙前五十照付，只有超过的那块打六折。',p)
 }
 let p=txt(cut,17,'50 元',amber,20)+bar(cut,34,cut,189,amber,1.6,'5 6');
 function band(y,label,val,color,split=false){
  let k=txt(66,y,label,fg,21,'end')+rect(x,y-14,150*u,28,'#2e5955',4);
  if(split){
   k+=rect(x,y-14,full*u,28,teal,3);
   if(val>full)k+=rect(cut,y-14,(val-full)*u,28,color,3)
  }else k+=rect(x,y-14,val*u,28,color,3);
  return k+txt(566,y,concise(val)+' 元',color,22,'end')
 }
 p+=band(54,'原价',v,amber,true);
 if(i===0){
  p+=txt((cut+x)/2,98,'原价付 50',teal,21)+txt(cut+rest*u/2,142,'30 元打六折',amber,21)+bar(cut+rest*u/2,77,cut+rest*u/2,119,amber,2);
  p+=txt(290,183,'乙只给右边这一段打折',fg,20)
 }else{
  p+=pop(band(111,'甲',a,sky),250);
  if(i!==1)p+=pop(band(168,'乙',b,amber,true),560);
  else p+=txt(290,170,'全单每 10 元，只付 8 元',sky,22)
 }
 return frame('原价'+v+'元。'+(i===0?'乙方案分段。':i===1?'甲付'+a+'元。':'甲付'+a+'元，乙付'+b+'元。'),p)
}
function costView(v){
 const {a,b,rest}=bill(v);
 const result=a===b?'两边一样多':(a<b?'甲':'乙')+'便宜 '+concise(Math.abs(a-b))+' 元';
 const words=v<=50?'整单都在五十以内。乙还没有可以打折的部分。':v===100?'甲和乙都付八十。把原价往左挪一格，再往右挪一格，便宜的方案会换边。':'乙的前五十不打折，只有多出来的'+rest+'元才打六折。';
 return row('原价 '+v+' 元，'+result,'甲　'+v+'×0.8＝'+a+' 元~乙　'+(rest?'50＋'+rest+'×0.6':'原价')+'＝'+b+' 元','这次原价是'+v+'元。'+words+'甲付'+a+'元，乙付'+b+'元。',receipt(v))
}
// The left upright is drawn once. Each cell owns only its top, bottom and right edges.
const used=n=>3*n+1;
function rods(n,i=6){
 let p='';
 function show(k,y,dual=false){
  const d=Math.min(dual?32:82,484/k),x=(580-k*d)/2,t=y-d/2,z=y+d/2,w=d<25?4.1:6.2;
  let g=bar(x,t,x,z,sky,w);
  for(let j=1;j<=k;j++){
   const a=x+d*(j-1),b=a+d,col=i===0?teal:j===k?amber:teal;
   let r=bar(a,t,b,t,col,w)+bar(b,t,b,z,col,w)+bar(a,z,b,z,col,w);
   if(d>=47)r+=txt((a+b)/2,y,j,fg,20);
   g+=pop(r,Math.min(12,j)*(k<=5?205:20))
  }
  if(i===0)g+=bar(x+d,t,x+d,z,amber,8);
  if(dual)g+=txt(290,y+37,k+' 个用 '+used(k)+' 根，'+(k===26?'剩 1 根':'缺 2 根'),k===26?teal:amber,21);
  return g
 }
 if(i===5)return frame('相邻两个数对照。二十六个用七十九根，二十七个用八十二根。',show(26,43,true)+show(27,135,true));
 p+=txt(290,25,i===0?'中间这根，两格都用它':i===3?'先立一根，再一格一格地接':n+' 个正方形　'+used(n)+' 根小棒',fg,23);
 p+=show(n,101);
 p+=txt(290,178,i===0?'共用的边只数一次':i===3?'蓝色 1 根　每格再添 3 根':n===1?'先立 1 根，再添 3 根':'金色是最后添的 3 根',amber,21);
 return frame(n+'个相邻正方形，共用'+used(n)+'根小棒。',p)
}
function stickView(n){
 const count=used(n),diff=80-count,word=diff>0?'还剩 '+diff+' 根':'还缺 '+(-diff)+' 根';
 return row(n+' 个正方形，'+word,'1＋3×'+n+'＝'+count+' 根',n===27?'二十七个，已经要八十二根了。往回退一格，马上少三根，变成七十九。八十就在中间，怎么摆都碰不到。':'开头那一根只算一次。每格再添三根。现在一共用了'+count+'根，'+word+'。'+(n===26?'剩下的一根，够不够再接一格？':''),rods(n))
}

// Lay off three PB units from A. For P beyond B the short interval lies inside PA.
function ruler(right){
 const d=right?6:3,u=25,x=k=>58+u*k,b=x(12),z=x(d*3);
 let p=arrow(30,98,551,mist,2)+bar(x(0),98,z,98,teal,5);
 p+=bar(z,99,b,99,amber,6);
 for(let j=0;j<3;j++)p+=pop(span(x(j*d),x((j+1)*d),48,'1 份',teal),j*220);
 p+=pop(span(Math.min(b,z),Math.max(b,z),155,'PB＝'+d,amber,23),770);
 for(const [k,a,c] of [[0,'A',fg],[12,'B',fg],[d*3,'P',amber]]){
  p+=dot(x(k),98,c,7)+txt(x(k),76,a,c,22)+txt(x(k),124,k,c,21)
 }
 return frame(right?'PA 有三份，减去 PB 这一份，剩两份是十二格。':'PA 有三份，接上 PB 共四份是十二格。',p)
}
const pointAt=(c,t)=>Math.min(3*t,2*c-3*t);
function passes(c){
 const stamps=[];
 for(const x of [9,18]){
  if(x<=c)stamps.push(x/3);
  if(x<c)stamps.push((2*c-x)/3)
 }
 return stamps.sort((a,b)=>a-b)
}
function route(c,t=null,onlyNine=false){
 const x=v=>70+v*20,X=x(c),top=48,bot=151,y=99;
 const stamps=passes(c).filter(s=>!onlyNine||pointAt(c,s)===9);
 const pos=s=>[x(pointAt(c,s)),3*s<c?top:3*s>c?bot:y];
 let p=txt(11,top,'去',teal,22,'start')+txt(11,bot,'回',sky,22,'start');
 for(const v of [0,9,12,18]){
  p+=bar(x(v),35,x(v),164,'#97c7ba78',1.7,'5 6');
  const k=onlyNine&&v===18?mist:v===9||v===18?amber:fg;
  if(v!==c)p+=txt(x(v),y,v===12?'B 12':v===0?'A 0':v,k,19)
 }
 p+=bar(x(0),top,X,top,teal,3)+arrow(x(0),top,x(5),teal,3);
 p+=bar(X,top,X,bot,mist,2,'4 5')+bar(X,bot,x(0),bot,sky,3)+arrow(x(7),bot,x(2),sky,3);
 p+=c===18?txt(X+22,y,'C 18',fg,20,'start'):rect(X-23,y-15,46,30,bg,3)+txt(X,y,'C '+c,fg,19);
 for(let j=0;j<stamps.length;j++){
  const s=stamps[j],[a,b]=pos(s),on=t==null||t>=s,col=on?amber:'#679d92';
  const mark=dot(a,b,col,8)+(onlyNine?'':txt(a,b===top?17:b===bot?180:72,s+' 秒',col,19));
  p+=t==null?pop(mark,300*j):mark
 }
 if(t!=null){
  const [a,b]=pos(t);
  p+='<circle cx="'+a+'" cy="'+b+'" r="13" stroke="'+rose+'" stroke-width="4" fill="none"/>'+dot(a,b,rose,5);
  p+=txt(64,15,'P 在 '+concise(pointAt(c,t)),rose,18,'start')
 }
 return frame('上面去程，下面回程，在'+c+'折返。'+(onlyNine?'只记录经过九的时刻。':'')+'共'+stamps.length+'次。'+(t==null?'':'第'+t+'秒在'+pointAt(c,t)+'。'),p)
}
function routeView(c,t){
 const events=passes(c);
 if(t==null){
  const why=c===18?'掉头这一脚只踩一次。到达和返回的起点，手表读数完全相同。':c<18?'十八还没到，只有九能踩到。出去一回，回来一回。':'去时先踩九，再踩十八。回来反过来，先踩十八，再踩九。';
  return row('在 '+c+' 折返，共 '+events.length+' 次','第 '+events.join('、')+' 秒符合条件','在'+c+'掉头。'+why+'点逐秒看，沿着两行分别走一遍。',route(c))
 }
 const v=pointAt(c,t),list=events.filter(s=>s<=t),hit=events.includes(t);
 const info=hit?'这一步踩到 '+v:t*3===c?'在 '+c+' 折返':v===0?t?'回到起点':'准备出发':t*3<c?'正往右走':'已经往回走';
 const msg=t*3===c&&hit?'转身就在这一秒，只记一次。':hit?'满足三倍关系，把时间记下来。':'这个位置不满足三倍关系。';
 return row('第 '+t+' 秒，'+info,'P 在 '+v+'，已记 '+list.length+' 次'+(list.length?'~第 '+list.join('、')+' 秒':''),'现在是第'+t+'秒。P 在'+v+'。'+msg+'到现在一共记了'+list.length+'次。',route(c,t))
}

// OM is the hypotenuse. ON is adjacent to the rigid 30 degree corner at O.
const rad=Math.PI/180;
function angles(t){
 const m=5*t,n=m+30,a=Math.abs(60-m),b=Math.abs(n-60);
 return {m,n,a,b,sum:a+b,inside:m<60&&60<n,touch:m===60||n===60}
}
function triangle(t,i=7){
 const {m,n,a,b,sum,inside,touch}=angles(t),ox=119,oy=177;
 const pt=(d,l)=>[ox+l*Math.cos(rad*d),oy-l*Math.sin(rad*d)];
 const arc=(a,b,r,c)=>{
  let k='';
  const l=Math.min(a,b),h=Math.max(a,b);
  for(let d=l;d<h;d+=2)k+=bar(...pt(d,r),...pt(Math.min(d+2,h),r),c,4);
  return k
 };
 const h=135,j=h*Math.cos(30*rad),M=pt(m,h),N=pt(n,j);
 const u=pt(n,j-11),w=[N[0]+11*Math.sin(rad*n),N[1]+11*Math.cos(rad*n)];
 let p='<path d="M'+ox+' '+oy+' L'+M.join(' ')+' L'+N.join(' ')+' Z" fill="#fad3842b" stroke="'+amber+'" stroke-width="2.5"/>';
 const v=[w[0]+u[0]-N[0],w[1]+u[1]-N[1]];
 p+=bar(...u,...v,amber,1.6)+bar(...w,...v,amber,1.6);
 for(const [d,name,c] of [[0,'A',fg],[120,'B',fg],[60,'C',teal]]){
  const ch=d===m?name+'、M':d===n?name+'、N':name;
  p+=bar(ox,oy,...pt(d,151),c,2,d===60?'5 6':'');
  p+=txt(...pt(d,175),ch,c,20)
 }
 p+=bar(ox,oy,...M,amber,3.7)+bar(ox,oy,...N,rose,3.7);
 if(i<2)p+=arc(m,n,48,amber);
 else if(i<=3)p+=arc(n,60,69,teal);
 else p+=arc(m,60,47,amber)+arc(n,60,73,rose);
 p+=dot(ox,oy,fg,4)+txt(ox-17,oy+6,'O',fg,19);
 for(const [d,r,s,c] of [[m,h,'M',amber],[n,j,'N',rose]]){
  p+=dot(...pt(d,r),c,5);
  if(d===0||d===60||d===120)continue;
  const [x,y]=pt(d,99);
  p+='<circle cx="'+x+'" cy="'+y+'" r="13" fill="'+bg+'"/>'+txt(x,y,s,c,20)
 }
 p+=bar(323,12,323,191,'#97c7ba77',1.6);
 p+=txt(450,23,'第 '+t+' 秒',fg,24);
 p+=txt(450,62,'后边 OM　'+m+'°',amber,21)+txt(450,99,'前边 ON　'+n+'°',rose,21);
 if(i<2)p+=txt(450,140,'OC 固定在 60°',teal,21)+txt(450,177,t===18?'前边到终点':'三角板张开 30°',fg,21);
 else if(i<=3)p+=txt(450,140,n===60?'ON 和 OC 重合':n<60?'还没到 OC':'越过了 OC',teal,20)+txt(450,176,'∠CON＝'+b+'°',b===20?amber:fg,23);
 else p+=txt(450,140,inside?'OC 在两边之间':touch?'OC 和一条边重合':'OC 在外面',teal,20)+txt(450,177,a+'°＋'+b+'°＝'+sum+'°',sum===30?fg:rose,22);
 return frame('第'+t+'秒，后边 OM 在'+m+'度，前边 ON 在'+n+'度。OC 固定在六十度。',p)
}
function triangleView(t){
 const {m,n,a,b,sum,inside,touch}=angles(t);
 const title=b===20?(n<60?'差 20°，还没追上':'差 20°，已经超过'):touch?'正好有一条边与 OC 重合':inside?'OC 在三角板两边之间':t===18?'前边到终点，停表':'OC 在三角板外面';
 const tell=b===20?'隔了二十度。现在前边在平分线的'+(n<60?'小刻度一侧。按十秒，看看另一边。':'另一侧。回到两秒，两张图对照看。'):inside?'平分线夹在两边中间。两小角不重不漏，加起来刚好三十度。':touch?'有一块缩成零，另一块占满三十度。':'平分线在外面。两角有一段重在一起，加起来大于三十度。';
 return row(title,'∠CON＝'+b+'°~两角和　'+a+'°＋'+b+'°＝'+sum+'°','第'+t+'秒，后边到'+m+'度，前边到'+n+'度。'+tell,triangle(t))
}

const lessons={
 segment:{label:'把 C 换一边',focus:'直线 AB 上',start:[0,0,2,0,1,2,2],draw:segment},
 discount:{label:'拖动原价',focus:'超过 50 元的部分',start:[80,80,80,80,100,100],draw:i=>receipt(i>=4?100:80,i)},
 sticks:{label:'添一格看看',focus:'恰好用完 80 根',start:[2,3,5,5,26,26],draw:i=>rods([2,3,5,5,26,27][i],i)},
 return:{label:'挪动折返点',focus:'恰好有三个不同时刻',start:[15,15,21,15,18,18,18],
  draw:i=>i===0?window.drawLessonFigure('return',0):i===1||i===2?ruler(i===2):i===3?route(15,null,true):i===4?window.drawLessonFigure('return',3):route(18)},
 rotate:{label:'转动三角板',focus:'∠CON＝20°',start:[0,18,2,10,9,12,14],draw:i=>triangle(lessons.rotate.start[i],i)}
};
let key='',value=0,turn=0,running=false;
function begin(k,i){
 key=k;value=lessons[k].start[i];turn=value;running=false
}
function config(){
 switch(key){
 case 'segment':return [0,2,1,'C 的摆法','','放左边','放右边','两图对比'];
 case 'discount':return [5,150,5,'账单原价','元','−5 元','＋5 元',value===100?'看 80 元':'看 100 元'];
 case 'sticks':return [1,27,1,'正方形数量','个','少一格','多一格',value===26?'摆 27 个':'摆 26 个'];
 case 'return':return running?[0,2*turn/3,1,'经过时间','秒','−1 秒','＋1 秒','改折返点']:[15,21,3,'折返点位置','格','左移 3','右移 3','逐秒看'];
 case 'rotate':return [0,18,1,'转动时间','秒','−1 秒','＋1 秒',value===2?'看 10 秒':'看 2 秒']
 }
}
function adjust(raw){
 const [min,max,gap]=config();
 if(Number.isFinite(raw))value=clamp(min+Math.round((raw-min)/gap)*gap,min,max)
}
function move(d){
 if(key==='segment')value=d===1?1:0;
 else adjust(value+d*config()[2])
}
function extra(){
 switch(key){
 case 'segment':value=2;break;
 case 'discount':value=value===100?80:100;break;
 case 'sticks':value=value===26?27:26;break;
 case 'return':if(!running){turn=value;value=0}else value=turn;running=!running;break;
 case 'rotate':value=value===2?10:2;break
 }
}
function scenario($){
 const [min,max,gap,name,unit,prev,next,more]=config(),el=$('slider'),sides=key==='segment';
 el.hidden=sides;el.min=min;el.max=max;el.step=gap;el.value=value;
 el.setAttribute('aria-label',name);el.setAttribute('aria-valuetext',value+unit);
 $('less').disabled=value===min;$('more').disabled=sides?value===1:value===max;
 $('less').textContent=prev;$('more').textContent=next;
 $('less').setAttribute('aria-label',prev);$('more').setAttribute('aria-label',next);
 $('ratio').hidden=false;$('ratio').textContent=more;$('ratio').disabled=sides&&value===2;
 switch(key){
 case 'segment':return sideView(value);
 case 'discount':return costView(value);
 case 'sticks':return stickView(value);
 case 'return':return running?routeView(turn,value):routeView(value,null);
 case 'rotate':return triangleView(value)
 }
}
// Only animate once on entry. A stopped or replaced scene must not keep moving.
let ticker=0,settle=null;
function stop(){
 if(ticker)window.cancelAnimationFrame(ticker);
 ticker=0;if(settle)settle();settle=null
}
function animate(k,i,scene){
 stop();
 if(!scene||!window.requestAnimationFrame||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
 const spin=k==='rotate'&&i>0,travel=k==='return'&&(i===5||i===6);
 if(!spin&&!travel)return;
 const start=spin?[0,0,0,2,6,6,12][i]:0,end=spin?lessons.rotate.start[i]:12;
 let origin,last;
 settle=()=>{if(scene.isConnected)scene.innerHTML=lessons[k].draw(i).replaceAll('chalkIn','')};
 function tick(ms){
  ticker=0;
  if(!scene.isConnected){settle=null;return}
  if(origin==null)origin=ms;
  const n=Math.min(end,start+Math.floor((ms-origin)/(spin?Math.max(155,1000/(end-start)):320)));
  if(last!==n){
   scene.innerHTML=spin?triangle(n,i):route(18,n);
   last=n
  }
  if(n<end)ticker=window.requestAnimationFrame(tick);
  else{if(travel)settle();settle=null}
 }
 ticker=window.requestAnimationFrame(tick)
}
return {has:k=>Object.prototype.hasOwnProperty.call(lessons,k),label:k=>lessons[k].label,focus:k=>lessons[k].focus,
 picture:(k,i)=>lessons[k].draw(i),begin,adjust,move,extra,scenario,animate,stop,
 half,bill,used,passes,pointAt,angles};
})();
