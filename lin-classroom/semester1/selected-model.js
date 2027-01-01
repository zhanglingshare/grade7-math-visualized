// 同一张图的时间、位置和读数始终由同一个参数计算。分数秒用整数刻度存储。
window.showSelected=(()=>{
 const mint='#87edd6',gold='#ffcf7a',white='#effefa',muted='#b3cdcb',pink='#ffb9ad';
 const round=x=>String(+x.toFixed(2)).replace('-','−');
 const angle=(a,b)=>Math.abs(((a-b+900)%360)-180);
 const fmt=(v,d)=>{if(Number.isInteger(v))return v;let a=Math.abs(Math.round(v*d)),b=d;while(b)[a,b]=[b,a%b];return Math.round(v*d/a)+'/'+(d/a)};
 const line=(x,y,u,v,c,w=3)=>'<path d="M'+x+' '+y+'L'+u+' '+v+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round"/>';
 const label=(x,y,s,c=white,size=18)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="600" font-size="'+size+'" fill="'+c+'">'+s+'</text>';
 const dot=(x,y,c,r=6)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="#163932" stroke-width="2"/>';
 const saved=new Map();
 
 function live(panel,code,step,interrupt){
  const flip=code==='A7'&&step>=2, k=code+'/'+(flip?1:0);
  const [min,max,den,start,unit,ht=131]=({
   A4:[0,4,1,[0,1,4,2][step],'逐项看'],A8:[0,4,1,[0,1,3,4][step],'看说法'],A11:[10,70,1,step<2?30:40,'进价 / 元'],
   B2:step<2?[-1,3,1,0,'试 a，b 为 2']:[0,4,1,2,'试 b，a 为 1'],B4:[0,1,1,0,'代入 x'],B8:[0,1,1,0,'划个位'],B9:[0,5,1,step?0:3,'试乘数 m'],B11:[1,5,1,step<2?2:3,'解相差几格'],
   C1:step===0?[0,1,1,0,'比较']:[0,16,1,[0,2,10,14][step],'时间 / 秒'],C2:[1,6,1,step>1?6:2,'看前几组',161],
   C3:step===0?[0,1,1,0,'看中点']:step===1?[-10,-4,1,-5,'位置 c']:[0,6,1,1,'时间 / 秒'],
   C4:[0,4,1,0,'试起点'],C5:step===0?[0,2,1,1,'用券张数']:[301,700,1,step===1?350:430,'消费 / 元'],
   C6:[0,1,1,step>=2?1:0,'换条件',180],
   A1:[0,3,4,0,'经过 / 秒'],A2:[1,20,1,1,'换一种取法'],A3:[1,23,1,[3,8,17,23][step],'里程 / 千米'],
   A5:[0,45,1,step<2?15:20,'做镜框的人数'],A6:[0,1,1,step===2?1:0,'换方向'],
   A7:flip?[0,14,3,step===2?0:14,'相向 / 秒']:[0,18,1,step===0?0:11,'同向 / 秒'],
   A9:[0,160,1,step<2?0:80,'倒出 / 立方厘米',152],A10:[1,100,1,3,'原数是 9 的几倍'],
   A12:[1,59,1,[28,21,54,45][step],'∠AON / 度',198],
   B1:[0,2,1,step===0?0:2,'向左移动 / 格'],B3:step<2?[1,8,1,step===0?1:8,'左侧物体数',149]:[2,10,1,4,'左侧物体数',150],
   B5:[0,50,1,6,'长跳绳 / 根'],B6:[14,86,1,37,'AC 占比'],
   B7:[-4,4,1,1,'A 的位置',153],B10:[1,10,1,[1,6,4,1][step],'第几项'],
   B12:step<2?[0,1,1,step,'显示半角',190]:[2,98,1,68,'∠BOC / 度',202]
  })[code]||[];
  if(!unit)return;
  const box=document.createElement('div');box.className='explorer';
  box.innerHTML='<svg viewBox="0 0 480 '+ht+'" aria-hidden="true"></svg><label><span>'+unit+'</span><input type="range" min="'+min+'" max="'+max+'" step="1" value="'+(saved.get(k+'/'+step)??start)+'"><output></output></label>';
  const slider=box.querySelector('input'),image=box.querySelector('svg');
  function draw(){
   const v=Number(slider.value),t=v/den;
   let s='',result='',value=fmt(t,den);
   function axis(lo,hi,points,shade=false){
    const map=u=>32+(u-lo)*416/(hi-lo),y=58;
    s+=line(20,y,460,y,muted,2);
    if(shade)s+=line(map(-5),y,map(5),y,'#348777',9);
    for(let i=lo;i<=hi;i++)s+=line(map(i),y-4,map(i),y+4,muted,i===0?3:1);
    points.forEach(([n,a,c,row=0])=>{
     const x=map(a),yy=row?90:29;
     s+=line(x,y,x,row?yy-17:yy+6,c,1.3)+dot(x,y,c,row?5:7)+label(x,yy,n,c,17);
    })
   }
   const bars=(a,b,ta,tb)=>{
     const mult=230/Math.max(a,b,1);
     [a,b].forEach((z,j)=>{
      const c=j?gold:mint,y=24+40*j;
      s+=label(64,y+6,j?tb:ta,c)+line(132,y,362,y,'#335757',12)+(z?line(132,y,132+z*mult,y,c,12):'')+label(420,y+7,round(z),white,21);
     });
   };
   const row=(i,text,c=mint)=>label(240,28+i*38,text,c,21);
   function chain(terms,focus){
    const w=442/terms.length;
    terms.forEach((name,j)=>{
     const x=19+j*w;
     s+='<rect x="'+x+'" y="27" width="'+(w-9)+'" height="48" rx="11" fill="'+(j===focus?gold:'#265154')+'"/>'+label(x+(w-9)/2,58,name,j===focus?'#173531':mint,20)
    })
   }
   if(code==='C1'&&step===0){
    axis(-2,4,[['A',-1,gold],['B',1,mint],['P',3,pink,1]]);
    s+=line(101,59,379,59,gold,4)+line(240,66,379,66,mint,4);
    result=v?'PA 是 PB 的两倍':'PA＝4，PB＝2';value=v?'比长度':'读位置'
   }else if(code==='C1'){
    axis(-5,17,[['C',-4,gold],['D',5,mint],['P',t,pink,1]]);
    const x=a=>32+(a+5)*416/22;
    s+=line(x(-4),43,x(t),43,gold,6)+line(x(5),70,x(t),70,mint,5);
    result='PC＝'+(t+4)+'　PD＝'+Math.abs(5-t)+([2,14].includes(t)?'　正好两倍':t===5?'　到达 D':'')
   }else if(code==='C2'){
    const dif=[-3,-2,-1.5,0,2,2.5],qty=[1,4,2,3,5,5];
    let sum=0;
    dif.forEach((d,i)=>{
     const c=i<v?(d<0?pink:d>0?mint:white):muted,p=58+i*73;
     if(i<v)sum+=d*qty[i];
     s+=label(p,22,(d>0?'+':'')+round(d),c)+label(p,97,qty[i]+' 筐',c,16);
     for(let k=0;k<qty[i];k++)s+='<rect x="'+(p-21)+'" y="'+(71-9*k)+'" width="42" height="7" rx="2" fill="'+c+'" opacity="'+(i<v?1:.22)+'"/>'
    });
    result='前 '+v+' 组累计偏差   '+(sum>0?'＋':'')+round(sum)+' 千克'
   }else if(code==='C3'){
    if(step<2){
      const i=step===0?1:t;
      if(!step){axis(0,6,[['M',3,mint,1],['A',1,gold],['B',5,gold]]);result=v?'1＋5＝2×3':'到 M 的距离相等';value=v?'列式':'看图'}
      else{axis(-11,17,[['C',i,pink,1],['O',0,muted],['M',3,muted],['D',-i,mint,1],['E',6-i,mint,1]]);
       result='D 在 '+(-i)+'　E 在 '+(6-i)+'　DE＝6'}
    }else{
     const k=step===2?2:1,p=3+t,q=-2+k*t,g=5+2*t,h=1+2*(q-p);
     axis(-11,19,[['G',g,gold],['F',1,mint],['H',h,pink],['P',p,gold,1],['Q',q,pink,1]]);
     result='试 k＝'+k+'　两中心相距 '+Math.abs(p-q)+'　FH＝'+Math.abs(h-1)
    }
   }else if(code==='C4'){
    const input=[52,1,0,-3,0.5][v],f=input*5;
    chain([input,f,round(f-7),round(2*(f-7)),10*input],step===0?0:4);
    result='依次 ×5、−7、×2、＋14'+(Number.isInteger(input)?'':'　·　检验非整数');value=round(input)
   }else if(code==='C5'){
    let bill=t,qty=Math.min(3,Math.floor(bill/100)),a=bill-21*qty,b=0.9*bill;
    if(step===0){bill=210;a=210-21*v;bars(210,a,'原价','用券实付');result='用了 '+v+' 张券　省 '+21*v+' 元'}
    else{bars(a,b,'用满三张','整单九折');result=b>a?'用券少付 '+round(b-a)+' 元':a>b?'九折少付 '+round(a-b)+' 元':'两种方案同价'}
   }else if(code==='C6'){
    const sum=v?90:180,half=(sum-40)/2,cx=119,cy=120;
    const pt=(a,r)=>[cx+r*Math.cos(a*Math.PI/180),cy-r*Math.sin(a*Math.PI/180)];
    for(const [a,name,col,r] of [[0,'A',white,104],[40,'B',mint,105],[sum,'C',white,104],[40+half,'D',gold,81]]){
     const [x,y]=pt(a,r);s+=line(cx,cy,...pt(a,r-13),col)+label(x,y+6,name,col)
    }
    s+=dot(cx,cy,white,4)+label(cx,142,'O',muted)+label(355,51,'∠BOC＝'+(sum-40)+'°',mint,22)+label(355,101,'∠COD＝'+half+'°',gold,22);
    result='相邻放置，平分第二个角';value=v?'互余':'互补'
   }else if(code==='A4'){
    chain(['a²b','−4b²','−2ab','＋4b²','＋2a²b'],[1,3,2,0,4][v]);
    result=['先找到 −4b²','负二分配后出现 ＋4b²','−2ab 没有同类项','同类项看字母和指数','1 份加 2 份等于 3 份'][v]
   }else if(code==='A8'){
    const rows=[['3 与 4','3×4＋3＋4','按定义代入'],['0 与 2','0×2＋0＋2','先算最里面'],['2 与 2','2×2＋2＋2','内层结果用在外层'],['a 与 b 交换','ab＋a＋b ＝ ba＋b＋a','乘法与加法都能交换'],['a＝b＝c＝0','0 ⊗ 0 ＝ 0 ＋ 0','一组反例足够']];
    s+=row(0,rows[v][0])+row(1,rows[v][1],gold);result=rows[v][2];value=['A','B 内','B 外','C','D'][v]
   }else if(code==='A11'){
    bars(80*0.5*t,20*0.35*t,'首批利润','余下利润');
    result='合计 '+47*t+' 元　与 1880 元相差 '+Math.abs(47*t-1880)+' 元'
   }else if(code==='B2'){
    const a=step<2?v:1,b=step<2?2:v;
    bars((3*a-3)**2,Math.abs(2-b),'平方','绝对值');
    result='试 a＝'+a+'，b＝'+b+'　和＝'+((3*a-3)**2+Math.abs(2-b))
   }else if(code==='B4'){
    chain([v===0?'＋a²':'−a²',v===0?'＋a':'−a','−1'],v===0?0:2);
    result=v===0?'x＝1　原条件的式子':'x＝−1　常数项不动';value=v===0?'1':'−1'
   }else if(code==='B8'){
    const n=[532,57][v],u=Math.floor(n/10),c=n%10,m=u+2*c;
    s+=row(0,n+' ＝ 10 × '+u+' ＋ '+c)+row(1,'M ＝ '+u+' ＋ 2 × '+c+' ＝ '+m,gold);
    result='10 × '+m+' − '+n+' ＝ 19 × '+c;value=v?'第二次':'第一次'
   }else if(code==='B9'){
    const m=[-2,-1,-.5,.5,1,2][v],a=-4*m+1,b=4*m+1;
    axis(-9,11,[['A′',a,gold],['B′',b,mint,1]]);
    result='示例　−4 与 4，右移 1 格　新长度 '+Math.abs(b-a);value=round(m)
   }else if(code==='B11'){
    s+=row(0,step<2?'2u ＋ m ＝ 0':'av ＋ c ＝ 1')+row(1,step<2?'2(u＋'+t+') ＋ m ＋ n ＝ 0':'a(v＋'+t+') ＋ b ＝ 1',gold);
    result=step<2?'试移 '+t+' 格，n＝'+round(-2*t):'试移 '+t+' 格，c−b＝'+t+'a'
   }else if(code==='B3'&&step>=2){
    const left=310-420/v;
    s+=line(30,50,450,50,white,5)+'<path d="M310 53l-14 34h28Z" fill="'+muted+'"/>';
    [left,450].forEach((x,i)=>{s+=line(x,50,x,85,i?gold:mint)+label(i?425:x,28,i?'l ÷ 3':'l ÷ '+v,white,16)+dot(x,89,i?gold:mint,17)+label(x,95,i?3:v,'#0b302d',16)});
    result='按题设规律　左边和右边的乘积相等'
   }else if(code==='A1'||code==='A7'){
    let a=code==='A1'?-5+3*t:-6+2*t,b=code==='A1'?-1+t:flip?8-t:8+t;
    axis(-6,code==='A1'?5:flip?8:30,[['P '+fmt(a,den),a,gold],['Q '+fmt(b,den),b,mint,1]]);
    if(flip){
     let elapsed=0,pos=0,dir=-1;
     if(t>=14/3)pos=10/3;
     else for(let j=0;j<90&&elapsed<t;j++){
      const leg=dir<0?(pos-(-6+2*elapsed))/7:((8-elapsed)-pos)/6;
      const delta=Math.min(t-elapsed,leg);
      pos+=dir*5*delta;elapsed+=delta;dir*=-1
     }
     const px=32+(pos+6)*416/14;
     s+=line(px,44,px,58,pink,1)+dot(px,44,pink,6)+label(px+18,48,'M',pink,15)
    }
    result=flip?'M 的总路程  '+fmt(5*t,den)+' 格':'间距  '+round(Math.abs(a-b))+' 格';
    if(Math.abs(a-b)<1e-9)result+='   ·   P、Q 相遇';
   }else if(code==='A2'){
    let n=[-3,-2,-1,0,1,2],a=[];
    for(let i=0;i<4;i++)for(let j=i+1;j<5;j++)for(let h=j+1;h<6;h++)a.push([n[i],n[j],n[h]]);
    n.forEach((x,i)=>{let c=a[v-1].includes(x)?gold:muted;s+=dot(48+77*i,48,c,30)+label(48+77*i,56,round(x),'#113435',23)});
    result='乘积   '+a[v-1].map(x=>x<0?'('+round(x)+')':x).join(' × ')+' ＝ '+a[v-1].reduce((r,x)=>r*x,1)
   }else if(code==='A3'){
    const cost=10+Math.min(5,Math.max(t-3,0))*2+3*Math.max(0,t-8);
    const x=m=>32+18*m;
    [[0,3,'起步',gold],[3,8,'每千米 2 元',mint],[8,23,'每千米 3 元',white]].forEach(([a,b,u,c])=>{
     s+=line(x(a)+4,48,x(b)-4,48,c,8)+label(x((a+b)/2),26,u,c,15)+label(x(b),79,b,c,17)
    });
    s+=dot(x(t),48,pink,9);result='白天含路桥费 '+(cost+10)+' 元　夜间无路桥费 '+round(cost*1.2)+' 元'
   }else if(code==='A5'){
    bars(200*v,160*(45-v),'需镜腿','产镜腿');
    result='另 '+(45-v)+' 人做镜腿　'+(v===20?'正好配齐':(v<20?'多 ':'缺 ')+Math.abs(7200-360*v)+' 条')
   }else if(code==='A6'){
    let c=8+4*v;axis(-1,13,[['A',0,white],['D',c/2,gold,1],['B',10,white],['C',c,mint,1]]);
    result='AC ＝ '+c+'　　 AD ＝ '+c/2;value=v?'右边':'左边'
   }else if(code==='A9'){
    // 矩形示意底面积比；水高使用相同缩放比例。
    const h1=(720-t)/4,h2=(720+t)/5;
    [h1,h2].forEach((h,j)=>{
     const x=j?265:89,w=j?150:120,y=107-0.49*h,c=j?gold:mint;
     s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+(107-y)+'" rx="3" fill="'+c+'" opacity="0.65"/><path d="M'+x+' 6V107h'+w+'V6" stroke="'+c+'" stroke-width="3" fill="none"/>'+label(x+w/2,80,(j?720+t:720-t)+' cm³','#052822',19)
    });
    result=(h1===h2?'两杯等高':h1>h2?'一号更高':'二号更高')+'　·　总水量 1440 立方厘米'
   }else if(code==='A10'){
    const a=9*(v+11),n=String(a),b=Number(n[0]+n[2]+n[1]);
    value=v+11;
    s+=label(125,54,a,mint,34)+label(240,54,'→',muted,30)+label(355,54,b,gold,34);
    result='差  '+round(b-a)+' ＝ 9 × ('+round((b-a)/9)+')'
   }else if(code==='A12'||code==='B12'){
    const A=code==='A12',first=!A&&step<2;
    const ang=first?120:t,X=124,Y=A?110:first?125:101;
    const point=(u,r)=>[X+r*Math.cos(u*Math.PI/180),Y-r*Math.sin(u*Math.PI/180)];
    const rays=A?[[0,'A',white,106],[60,'C',muted,103],[t,'N',mint,74],[t-45,'M',gold,45]]:
     [[180,'A',muted,100],[0,'B',white,106],[ang,'C',mint,87],[ang-100,'D',gold,64],...(!first||v?[[ang/2,'E',pink,36]]:[])];
    if(A){
     const n=point(t,84),m=point(t-45,84*Math.SQRT1_2);
     s+='<path d="M'+X+' '+Y+'L'+n.join(' ')+'L'+m.join(' ')+'Z" fill="#7dc0ac44" stroke="#b1d8c8" stroke-width="1.5"/>';
    }
    for(const [u,txt,c,r] of rays){
     const [a,b]=point(u,r-10),[dx,dy]=point(u,r);
     s+=line(X,Y,a,b,c,3)+label(dx,dy+5,txt,c,17);
    }
    s+=dot(X,Y,white,5)+label(X-17,Y+21,'O');
    let row=A?['∠AOM ＝ '+Math.abs(t-45)+'°','∠CON ＝ '+(60-t)+'°',t===45?'OM 与 OA 重合':t<45?'OM 在 OA 下方':'OM 在 OA 上方']:
     ['∠BOC ＝ '+ang+'°',first&&!v?'点亮平分线':'∠DOE ＝ '+(100-ang/2)+'°','∠AOC ＝ '+(180-ang)+'°'];
    row.forEach((u,j)=>s+=label(351,52+45*j,u,[mint,gold,white][j],20));
    if(first)value=v?'显示':'隐藏';result=row.join('，')
   }else if(code==='B1'){
    axis(-4,4,[['A',-1,gold],['B',3,mint],['C',-1-v,pink,1],['O',0,white]]);
    result='OC ＝ '+(1+v)+'　　OB ＝ 3'
   }else if(code==='B3'){
    const x=240-180/v;
    s+=line(52,40,428,40,white,6)+'<path d="M240 42l-16 42h32Z" fill="'+muted+'"/>';
    [x,420].forEach((p,j)=>{s+=line(p,40,p,91,j?gold:mint)+label(p,24,j?'30 厘米':fmt(30/v,v)+' 厘米',white,16)+dot(p,90,j?gold:mint,17)+label(p,96,j?1:v,'#0b302d',16)});
    result='两侧的个数 × 距离都为 30'
   }else if(code==='B5'){
    let cost=900+12*v;bars(cost,975,'实际花费','预计花费');
    result='短绳 '+(50-v)+' 根　'+(cost<=1000?'剩 '+(1000-cost):'超支 '+(cost-1000))+' 元'
   }else if(code==='B6'){
    axis(0,20,[['A',0,white],['B',20,white],['C',v/5,gold,1],['M',v/10,mint,1],['N',10+v/10,mint,1]]);
    s+=line(32+2.08*v,58,240+2.08*v,58,mint,4);
    result='滑动 C，MN 始终占 AB 的一半';value=v+'%'
   }else if(code==='B7'){
    axis(-6,8,[['A',v,gold,1],['B',v+2,gold,1],['P₁',v-2,mint],['P₂',v+1,mint],['P₃',v+4,mint]],true);
    s+=label(240,116,'三个位置　'+(v-2)+'、'+(v+1)+'、'+(v+4),mint);
    result=(v-2>=-5&&v+4<=5?'全部在范围内':'有点超出范围')+'　·　绿色段为 −5 到 5'
   }else if(code==='B10'){
    const terms=[v%2===0?'−':'＋',2*v,2*v-1];
    ['符号','指数','分母'].forEach((a,j)=>s+=label(110+j*130,29,a,muted,17)+label(110+j*130,75,terms[j],j===0?gold:mint,28));
    result='分母比指数少 1'
   }
   if(code!=='A12'&&code!=='B12')s+=label(240,ht-10,result,white,18);
   image.innerHTML=s;slider.setAttribute('aria-valuetext',unit+' '+value+'，'+result);
   box.querySelector('output').textContent=value;
  }
  slider.oninput=()=>{interrupt();saved.set(k+'/'+step,Number(slider.value));draw()};draw();panel.querySelector('.math').before(box)
 }

 return live;})();
