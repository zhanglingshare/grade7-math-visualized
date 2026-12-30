// Angles in degrees. The same construction is used for the paper and the lesson.
window.drawLessonFigure=function drawLessonFigure(kind,j,print=false){
 if(!kind)return '';
 const fg=print?'#173840':'#edf9ec',soft=print?'#526f76':'#b1cec6',mint=print?'#006861':'#78efd1',amber=print?'#8c4b0d':'#ffcc76',blue=print?'#1e52a0':'#92caff',red=print?'#a73430':'#ffa89a',base=print?'#fffdf8':'#133d37';
 let o='',desc='';
 const dot=(x,y,r=6,color=amber)=>{o+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'"/>'};
 const line=(x,y,u,v,col=fg,w=3,style='')=>{o+='<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="'+col+'" stroke-width="'+w+'" stroke-linecap="round" '+(style==='dash'?'stroke-dasharray="5 5"':style==='draw'&&!print?'pathLength="1" class="trace"':'')+'/>'};
 const poly=(pts,color,fill='none',w=2)=>{o+='<polygon points="'+pts.map(p=>p.join(',')).join(' ')+'" fill="'+fill+'" stroke-linejoin="round" stroke-width="'+w+'" stroke="'+color+'"/>'};
 const label=(x,y,text,col=fg,f=20,anchor='middle')=>{o+='<text x="'+x+'" y="'+y+'" fill="'+col+'" stroke="'+base+'" stroke-width="3" paint-order="stroke" font-size="'+f+'" font-weight="600" font-family="system-ui, Microsoft YaHei, sans-serif" dominant-baseline="central" text-anchor="'+anchor+'">'+text+'</text>'};
 const box=(x,y,w,h,stroke,fill='none',r=6)=>{o+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" stroke="'+stroke+'" stroke-width="2" fill="'+fill+'"/>'};
 const arrow=(x,y,u,v,col=mint,w=3)=>{
   const a=Math.atan2(v-y,u-x),dx=10*Math.cos(a),dy=10*Math.sin(a);
   line(x,y,u-dx*.4,v-dy*.4,col,w,'draw');
   poly([[u,v],[u-dx+dy*.53,v-dy-dx*.53],[u-dx-dy*.53,v-dy+dx*.53]],col,col)
 };
 const rad=Math.PI/180,pt=(x,y,a,r)=>[x+r*Math.cos(a*rad),y-r*Math.sin(a*rad)];
 function arc(x,y,a,b,r,col,fill=true){
  const dots=Array.from({length:31},(_,i)=>pt(x,y,a+(b-a)*i/30,r));
  if(fill)poly([[x,y],...dots],'none',col+'26');
  o+='<polyline points="'+dots.map(p=>p.join(',')).join(' ')+'" stroke="'+col+'" stroke-width="3" fill="none"/>';
 }
 function axis(lo,hi,labels,y=91){
  const X=t=>38+436*(t-lo)/(hi-lo);
  arrow(19,y,500,y,soft,2);
  for(const t of labels){
   const [p,s]=Array.isArray(t)?t:[t,t];line(X(p),y-6,X(p),y+6,soft,2);label(X(p),y+26,s,soft,19)
  }
  return X
 }
 function point(x,y,s,color=amber,dy=-27){
  dot(x,y,9,base);dot(x,y,6,color);if(s)label(x,y+dy,s,color,21)
 }
 function measure(x,y,u,c,t){
  line(x,y,u,y,c,2);line(x,y-5,x,y+5,c,2);line(u,y-5,u,y+5,c,2);label((x+u)/2,y-18,t,c,18)
 }
 function stripe(x,y,w,t,b,fill){
   box(x,y,w,36,b,fill||b+'17');label(x+w/2,y+17,t,b,19)
 }
 switch(kind){
 case 'temp':{
  const X=axis(15,24,[15,16,17,18,19,20,21,22,23,24],100);
  point(X(20),100,'标准 20',mint);arrow(X(20),39,X(j?16:23),39,j?amber:blue);label((X(20)+X(j?16:23))/2,17,j?'−4':'+3',j?amber:blue);
  if(j)point(X(16),100,j>=2?'16 下':'？');
  label(260,164,'实际对打次数',soft,18);desc='二十下对应零，从二十开始按记录移动。'
  break
 }
 case 'net':{
  const cells=[['东',-1,0],['江',0,0],['岸',1,0],['水',2,0],['风',0,-1],['月',0,1]];
  const ox=print?231:155,oy=93,d=55;
  for(const [s,x,y] of cells){
   const color=print?fg:j===3&&y===0&&(x===0||x===2)?mint:j&&y===0&&Math.abs(x)===1?amber:soft;
   box(ox+d*(x-.5),oy+d*(y-.5),d,d,color,color+'18',1);label(ox+x*d,oy+y*d,s,color,23)
  }
  if(!print){
   const dx=394;
   if(!j){label(dx,75,'按住中间',mint);label(dx,109,'江',amber,26)}
   else{
    const t=j===1?-.6:0;const p=[dx-40,132],q=[dx+40,132],l=[p[0]+t*73,58],r=[q[0]-t*73,58];
    line(...p,...q,mint,5);line(...p,...l,amber,5);line(...q,...r,amber,5);
    label(dx,154,'江',mint);label(l[0]-17,45,'东',amber);label(r[0]+17,45,'岸',amber);
    if(j>=2){line(...l,...r,blue,4,'draw');label(dx,35,'水',blue)}
    if(j===2){arrow(dx-24,95,dx+24,95,fg);arrow(dx+24,95,dx-24,95,fg)}
   }
  }
  desc='横排从左到右是东、江、岸、水。风在江上面，月在江下面。';break
 }
 case 'compare':case 'sign':{
  const a=kind==='compare'?-4:-2,b=kind==='compare'?2:4;
  const X=axis(-5,5,[0],100);point(X(a),100,'a',amber);point(X(b),100,'b',mint);
  if(!print&&j){
   o+='<path d="M'+X(a)+' 89 Q260 -54 '+X(-a)+' 89" fill="none" stroke="'+amber+'" stroke-dasharray="6 4" stroke-width="2.5"/>';
   point(X(-a),100,'−a',amber,30);line(X(a),146,X(0),146,amber,5);line(X(0),159,X(b),159,mint,5)
  }
  desc=kind==='compare'?'a 在零左侧，b 在零右侧，a 离零更远。':'a 在零左侧，b 在零右侧，b 离零更远。';break
 }
 case 'calendar':{
  const n=j<1?['x','？','？','？']:j<3?['x','x＋1','x＋7','x＋8']:[14,15,21,22];
  n.forEach((v,i)=>{const x=128+(i%2)*127,y=38+Math.floor(i/2)*68;box(x,y,119,61,i?soft:amber,i?'none':amber+'22');label(x+60,y+30,v,i?fg:amber,23)});
  arrow(180,19,320,19,mint);label(250,19,'＋1',mint,17);arrow(405,64,405,137,blue);label(433,99,'＋7',blue,18);desc='月历相邻两列差一，相邻两行差七。';break
 }
 case 'work':{
  for(let i=0;i<12;i++){let col=i<4?amber:mint;box(27+i*39,60,35,51,col,col+'32',4)}
  measure(28,44,179,amber,'先做 2 小时');measure(184,44,492,mint,'两人合作');
  label(104,139,'4 份',amber);label(336,139,'还剩 8 份',mint);
  desc='一共十二份，甲先做四份，剩八份。';break
 }
 case 'extend':case 'segment':{
  const a=kind==='extend',y=98;
  if(a){
    const X=t=>58+t*33.7;
    line(X(0),y,X(8),y,mint,5);line(X(8),y,X(12),y,blue,5,'draw');
    for(const [t,s] of [[0,'A'],[8,'B'],[12,'C']])point(X(t),y,s,fg,30);
    measure(X(0),60,X(8),mint,'8 厘米');measure(X(8),60,X(12),blue,j?'4 厘米':'一半');
    if(j>=2){point(X(6),y,'M');measure(X(0),176,X(6),amber,'6 厘米');if(j>2)measure(X(6),176,X(8),red,'2')}
  }else{
    const X=t=>66+t*24;
    line(18,y,502,y,soft,2);
    if(!print&&j===1){arrow(X(0),y-10,499,y-10,mint);arrow(X(12),y+10,21,y+10,blue);line(X(0),y,X(12),y,amber,5)}
    point(X(0),y,'A',fg,32);point(X(12),y,'B',fg,32);
    measure(X(0),40,X(12),soft,'12 厘米');
    if(!print&&j>=2){
     const left=j===3,right=j===4;
     if(!right)point(X(8),y,'C',mint);if(!left)point(X(16),y,'C',blue);
     if(left||right){const t=left?4:8;point(X(t),y,'M',amber,32);measure(X(t),170,X(12),amber,left?'8':'4')}
     else{measure(X(8),168,X(12),mint,'4');measure(X(12),168,X(16),blue,'4')}
    }
  }
  desc=a?'A、B、C 从左到右，B 在 A 与 C 之间。':'直线从左到右经过 A 和 B，相距十二厘米。';break
 }
 case 'bisect':{
  const x=260,y=152,a=j>2?78:112;
  arc(x,y,0,a,95,blue);arc(x,y,a,180,79,mint);
  for(const [t,s,c,r] of [[180,'A',fg,186],[0,'B',fg,186],[a,'C',fg,121],[(180+a)/2,'M',mint,138],[a/2,'N',blue,131]]){
   line(x,y,...pt(x,y,t,r),c,3);label(...pt(x,y,t,r+19),s,c,20)
  }
  if(j>2)arc(x,y,a/2,(a+180)/2,40,amber);
  else{label(x-127,y-34,'68°',mint,18);if(j>0)label(x+121,y-32,'112°',blue,17)}
  point(x,y,'O',fg,22);desc='左侧是射线 OA，右侧是 OB，两条角平分线随中间射线 OC 改变。';break
 }
 case 'dots':{
  for(let a=0;a<3;a++){
   const m=[2,3,5][a],x0=84+175*a,w=108;
   for(let x=0;x<m;x++)for(let y=0;y<m;y++){
    if(x*y&&(x<m-1&&y<m-1))continue;
    const k=(y===0&&x<m-1)?0:(x===m-1&&y<m-1)?1:y===m-1&&x>0?2:3;
    dot(x0-w/2+x*w/(m-1),29+y*w/(m-1),7,j?[amber,mint,blue,red][k]:fg)
   }
   label(x0,166,['第 1 个','第 2 个','第 4 个'][a],soft,18)
  }
  desc='边长分别为二、三、五个点的空心正方形。不同色代表各边计入的点。';break
 }
 case 'kits':{
  const n=j===4?3:6;
  box(37,29,446,122,soft,'none',16);
  for(let k of [0,1]){const x=82+k*50;line(x,98,x-9,125,'#C89364',12);dot(x+9,77,31,base);dot(x+9,77,27,k?mint:red)}
  label(211,88,'＋',soft,30);for(let i=0;i<n;i++){let x=278+i%3*67,y=n===3?90:62+Math.floor(i/3)*57;dot(x,y,22,amber);dot(x-6,y-7,6,fg)}
  label(260,169,'一包',soft,16);desc='一副球拍配'+n+'个球。';break
 }
 case 'chase':{
  const t=[0,0,4,3,5,0,2][j]||0,p=-6+3*t,q=10-t,y=103;
  const X=axis(-7,11,[-6,0,6,10],y);
  label(258,18,'第 '+t+' 秒',fg,18);
  if(p===q)point(X(p),y,'P、Q',amber,-36);
  else{
   point(X(p),y,'P',amber);point(X(q),y,'Q',mint);
   arrow(X(p)-16,50,X(p)+39,50,amber);arrow(X(q)+16,50,X(q)-35,50,mint);
   if(j>=5)point(X((p+q)/2),y,'中点',blue,59);
   else measure(X(Math.min(p,q)),178,X(Math.max(p,q)),fg,Math.abs(p-q)+' 格')
  }
  desc='第'+t+'秒，P 在'+p+'，Q 在'+q+'。';break
 }

 case 'order':{
   const X=axis(-2,0.5,[-2,-1.5,-1,-.5,0,.5],100);
   for(let [a,s] of [[-.5,'A'],[0,'B'],[-1.5,'C'],[-1,'D']])point(X(a),100,s,(j>1&&a===-1.5)?amber:mint);
   arrow(428,32,90,32,amber);label(260,32,'越往左越小',amber);desc='数轴上从左到右依次为负一点五、负一、负零点五和零。';break
 }
 case 'pct':case 'discount':{
  const price=kind==='pct',unit=3.4;
  if(price){
   stripe(42,15,100*unit,'原价 100 元',soft);
   stripe(42,72,120*unit,'涨后 120 元',blue);
   if(j>=2){stripe(42,129,96*unit,'折后 96 元',amber);line(42+100*unit,50,42+100*unit,169,mint,2,'dash')}
   desc='用原价一百元作例子，涨价后是一百二十元。'
  }else{
   const n=j>2?100:80;
   stripe(71,27,3.8*n,'原价 '+n+' 元',soft);
   stripe(71,78,190,'50 元不变',blue);
   stripe(261,78,3.8*(n-50),(n-50)+' 元',mint);
   if(j>0){stripe(71,134,190,'50 元',blue);stripe(261,134,3.8*(n-50)*.6,(n-50)*.6+' 元',amber)}
   desc='乙方案把价格分成前五十元和超出部分。'
  }
  break
 }
 case 'stacks':{
  const w=31,xx=print?100:28;
  const paintCell=(x,y,col,t='')=>{box(x,y,w-1,w-1,col,col+'4d',1);if(t)label(x+15,y+15,t,col,17)};
  for(let c=0;c<3;c++)for(let r=0;r<2;r++){
   const occ=c<2||r===1;
   if(occ)paintCell(xx+c*w,46+r*w,mint,j>0&& !print?(r===0?1:j===1?1:[2,3,1][c]):'');
  }
  label(xx+46,23,'俯视图',fg,19);label(xx+46,129,'前',mint,17);
  let tx=print?303:174;
  for(let i=0;i<3;i++)for(let u=0;u<[2,3,1][i];u++)paintCell(tx+w*i,116-w*u,blue);
  label(tx+46,23,'正视图',fg,19);
  if(!print){
   const xy=(x,y,z)=>[380+30*x+19*y,133+11*x-17*y-31*z];
   for(let [x,y] of [[0,1],[1,1],[0,0],[1,0],[2,0]]){
    const h=y===1||j<2?1:[2,3,1][x];
    for(let z=0;z<h;z++){
     let a=xy(x,y,z),b=xy(x+1,y,z),c=xy(x+1,y+1,z),d=xy(x,y,z+1),e=xy(x+1,y,z+1),f=xy(x+1,y+1,z+1),g=xy(x,y+1,z+1);
     poly([a,b,e,d],base,z?'#df9555':'#359c8e');poly([b,c,f,e],base,z?'#a35e41':'#26696f');poly([d,e,f,g],base,z?amber:mint)
    }
   }
   if(j<2)label(414,35,'先铺底层',mint,17)
  }
  desc='俯视图前排三格，后排左、中两格有积木。正面从左到右为二、三、一层。';break
 }
 case 'river':{
  for(const [y,s,t,cl] of [[50,'顺水 3 小时','x＋2',mint],[139,'逆水 5 小时','x−2',amber]]){
   const l=78,r=444,d=y<100;
   arrow(d?l:r,y,d?r:l,y,cl,4);label(260,y-27,s,cl);
   if(j)label(260,y+24,t,cl,19)
  }
  for(let x of [68,452]){line(x,30,x,163,soft,2,'dash');label(x,94,x<100?'甲港':'乙港',fg,18)}
  desc='往返两段端点相同，实际速度不同。';break
 }
 case 'lines':{
  const vals=[-2,1,-1,2,0].slice(0,j===0?2:j===1?3:5),map=(x,y)=>[260+x*104,74-y*21];
  let pts=[];
  for(const [i,k] of vals.entries()){
   const a=k===0?-2:Math.max(-2,Math.min((-4.8+k*k)/(2*k),(2.85+k*k)/(2*k)));
   const b=k===0?2:Math.min(2,Math.max((-4.8+k*k)/(2*k),(2.85+k*k)/(2*k)));
   line(...map(a,2*k*a-k*k),...map(b,2*k*b-k*k),i===vals.length-1?amber:mint,2.5,i===vals.length-1?'draw':'');
   for(let l of vals.slice(0,i))pts.push(map((k+l)/2,k*l))
  }
  for(let p of pts){dot(...p,6,base);dot(...p,4.6,amber)}
  desc=vals.length+'条直线，标出'+pts.length+'个不同交点。';break
 }
 case 'compass':{
  const x=245,y=95;line(100,y,390,y,soft,2);line(x,23,x,164,soft,2);label(x,13,'北',fg,17);label(x,176,'南',fg,17);label(410,y,'东',fg,17);label(82,y,'西',fg,17);
  arc(x,y,55,90,49,mint);arc(x,y,-90,-65,55,amber);
  if(j)arc(x,y,-65,55,43,blue);
  for(const [a,s,col] of [[55,'A',mint],[-65,'B',amber]]){
   arrow(x,y,...pt(x,y,a,83),col,3);label(...pt(x,y,a,99),s,col,19)
  }
  label(x+104,48,'35°',mint);label(x+104,143,'25°',amber);point(x,y,'',fg);label(x-20,y+19,'O');
  desc='A 在北偏东三十五度，B 在南偏东二十五度。';break
 }
 case 'sticks':{
  const n=j===0?2:j===1?3:5;
  const X=i=>260+(i-n/2)*78;
  for(let i=0;i<=n;i++){
   line(X(i),42,X(i),120,i===1?amber:mint,7);
   if(i<n)for(let y of [42,120])line(X(i)+5,y,X(i+1)-5,y,mint,7)
  }
  label(260,159,n+' 个正方形',soft);desc='横向一排，第二个开始和前一个共用一条边。';break
 }
 case 'return':{
  if(j===3){
   // Both directions cross 9. At 18 the turn itself is a single event.
   const X=v=>94+v*15;
   for(const x of [0,9,18]){
    label(X(x),11,x===0?'A':String(x),fg,18);
    line(X(x),25,X(x),181,soft,1.2,'dash')
   }
   for(const [i,c] of [15,18,21].entries()){
    const y=49+53*i,col=i===1?amber:soft,u=X(c),d=12;
    if(i===1)box(3,y-24,514,48,amber,amber+'17',10);
    label(43,y,['没到','正好到','越过'][i],col,18);
    arrow(X(0),y-d,X(9)-22,y-d,col,2.6);
    line(X(9)-22,y-d,u-d,y-d,col,2.6);
    const arcPts=Array.from({length:19},(_,k)=>pt(u-d,y,90-10*k,d));
    o+='<polyline points="'+arcPts.map(p=>p.join(',')).join(' ')+'" stroke="'+col+'" stroke-width="2.6" fill="none"/>';
    arrow(u-d,y+d,X(0),y+d,col,2.6);
    for(const v of [9,18]){
     if(c>v)for(let side of [-1,1])dot(X(v),y+side*d,6,v===9?mint:amber);
     if(c===v)dot(u,y,7,amber)
    }
    label(471,y,(i+2)+' 次',col,20)
   }
   desc='去程和回程各过九一次。折返点没到十八、正好是十八、越过十八时，经过十八分别是零次、一次、两次。';break
  }
  const X=axis(0,21,[0,3,6,9,12,15,18,21],95);
  point(X(0),95,'A',fg);point(X(12),95,'B',fg);
  if(j>=1&&j!==2)point(X(9),95,'P',amber);
  if(j>=2)point(X(18),95,j>=4?'C':'P',mint);
  if(j>=3){
   arrow(X(0),26,X(18),26,amber);arrow(X(18),154,X(0),154,mint);
   if(j>=4){label(X(9),26,'3 秒',amber);label(X(18)+32,26,'6 秒',amber);label(X(9),154,'9 秒',mint)}
  }else{arrow(X(0),26,X(20),26,mint);label(260,158,'从 A 向右',soft)}
  desc='A 表示零，B 表示十二，右侧是可能的折返点。';break
 }
 case 'rotate':{
  const snapshots=[[0],[90],[10,50],[10,50],[45],[70]],angles=snapshots[j]||[0];
  const make=(x,p,s)=>{
   const y=145,r=116,k=x-25;
   if(j===4)arc(k,y,p,p+30,60,amber);
   for(let [a,name,col] of [[0,'A',fg],[120,'B',fg],[60,'C',mint]]){
    const both=(a===0&&p===0)||(a===120&&p===90);
    line(k,y,...pt(k,y,a,r),col,2,a===60?'dash':'');label(...pt(k,y,a,r+16),both?(a?'B、N':'A、M'):name,col,17)
   }
   const m=pt(k,y,p,r*.94),n=pt(k,y,p+30,r*.94*Math.cos(30*rad));
   poly([[k,y],m,n],amber,amber+'35',2.8);
   if(p!==0)label(...pt(k,y,p,r*.99),'M',amber,17);
   if(p!==90)label(...pt(k,y,p+30,r*.91),'N',amber,17);
   if(j===2||j===3)arc(k,y,60,p+30,55,blue);
   label(k-12,y+15,'O',fg,16);if(s)label(k+81,y+23,s,blue,16)
  };
  if(angles.length===1)make(260,angles[0],j===1?'停下':j===5?'14 秒':'');
  else{make(122,10,j===2?'未到':'2 秒');make(377,50,j===2?'越过':'10 秒')}
  desc='底边 OA 为起点方向，OC 指向六十度，ON 比 OM 超前三十度。';break
 }
 default:throw Error('Unknown figure '+kind)
 }
 return '<svg role="img" aria-label="'+desc+'" viewBox="0 0 520 190" xmlns="http://www.w3.org/2000/svg">'+o+'</svg>'
}
