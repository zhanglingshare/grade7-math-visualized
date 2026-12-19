'use strict';
// Integer seed is a local calendar day. Keep old seeds reproducible for review.
// Separate the new series from previous questions so saved mistakes still open correctly.
const EQUATION_BASE=500000;
function equationQuestion(seed){
 const day=seed-EQUATION_BASE, type=(day%7+7)%7, cycle=(Math.floor(day/7)%5+5)%5;
 const x=4+(cycle+type*3)%5, b=3+cycle, a=2+cycle%2;
 // LHS = ax+b, RHS = cx+d. Each context defines both sides explicitly.
 const variants=[
  [a,b,0,'每盒有几个乒乓球？','有 '+a+' 盒乒乓球，每盒一样多，另有 '+b+' 个散球。','个'],
  [3,0,0,'一支笔多少钱？','买了 3 支单价相同的笔。','元'],
  [1,b,0,'筐里原来有几个球？','球筐里原有一些球，教练又放入 '+b+' 个。','个'],
  [2,b,0,'短绳长多少米？','长绳比短绳长 '+b+' 米。','米'],
  [3,b,1,'每袋有几颗弹珠？','每袋弹珠一样多。左边有 3 袋和 '+b+' 颗散珠，右边有 1 袋和 {D} 颗散珠。两边一样多。','颗'],
  [2,0,0,'每本练习册多少钱？','两本同价练习册，付了 20 元，找回 '+(20-2*x)+' 元。','元'],
  [2,2*b,0,'小盒里有几个球？','两套乒乓球，每套有一个小盒和 '+b+' 个散球。每个小盒装的球一样多。','个']
 ];
 const [A,B,C,short,intro,unit]=variants[type],D=(A-C)*x+B;
 const suffix=['一共 '+D+' 个，每盒有几个？','共付 '+D+' 元，每支多少元？','现在有 '+D+' 个，原来有几个？','两根一共 '+D+' 米，短绳长多少米？','每袋有几颗？','每本多少钱？','两套共 '+D+' 个，每个小盒有几个？'][type];
 const formula=(a,b)=>a?(a===1?'x':a+'x')+(b?' + '+b:''):String(b);
 const left=formula(A,B),right=formula(C,D);
 const startExpr=[left,left,left,'x + (x + '+b+')',left,left,'2(x + '+b+')'][type];
 const meaning=['每盒的球数','一支笔的单价','原来的球数','短绳的长度','每袋的弹珠数','每本练习册的单价','每个小盒的球数'][type];
 const explanation=startExpr+' = '+(type===5?'20 − '+(20-D):right)+'。';
 const workings=['两边都减去 '+b+'，再除以 '+a,'两边都除以 3','两边都减去 '+b,'合并后，2x = '+(D-b),'两边都减去 x 和 '+b+'，得到 2x = '+(D-b),'实际花了 '+D+' 元，平均分成两份','每套有 '+(D/2)+' 个，去掉 '+b+' 个散球'][type];
 const choices=[x-1,x,x+2];
 for(let j=0;j<Math.abs(day*5+2)%3;j++)choices.push(choices.shift());
 return {type:'balance',A,B,C,D,short,title:intro.replace('{D}',D)+suffix+'用 x 表示'+meaning+'。',answer:x,unit,choices,left,right,start:1,
  guide:'拖动滑杆试一试，哪一个 x 能让天平平衡？',
  hint:'偏低的一边更重。调一调 x，直到两边数值相等。',
  why:explanation+workings+'，所以 x = '+x+'。代回原式，两边都是 '+(C*x+D)+'。'};
}
function drawBalance(ctx,q,x,mini){
 const l=q.A*x+q.B,r=q.C*x+q.D;
 const tilt=Math.max(-32,Math.min(32,(l-r)*4));
 const gold='#ffce64',ice='#70f8eb',white='#fff9e8';
 function line(x1,y1,x2,y2,width,color){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
 function text(s,u,v,size,c){ctx.font='bold '+size+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=c;ctx.fillText(s,u,v)}
 if(mini)ctx.scale(.82,.82);
 if(!mini)text(q.left+' = '+q.right,0,-85,25,white);
 const dy=mini?0:tilt;
 line(0,-8,0,67,mini?11:6,gold);line(-38,68,38,68,mini?12:7,gold);
 line(-111,-8+dy,111,-8-dy,mini?9:5,gold);
 for(const side of [-1,1]){
  const cx=side*111,y=-8-side*dy;
  const color=side<0?ice:gold;
  const width=mini?5:2;
  line(cx,y,cx-45,y+49,width,color);line(cx,y,cx+45,y+49,width,color);
  line(cx-47,y+49,cx+47,y+49,mini?11:6,color);
  text(mini?(side<0?'x':'?'):String(side<0?l:r),cx,y+31,mini?39:23,white);
  if(!mini)text(side<0?q.left:q.right,cx,y-19,19,color);
 }
 ctx.beginPath();ctx.arc(0,-8,mini?24:17,0,Math.PI*2);ctx.fillStyle='#113759';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=gold;ctx.stroke();
 text(mini?'=':l===r?'=':l<r?'<':'>',0,-7,mini?33:24,white);
 if(!mini)text('x = '+x,0,92,21,l===r?ice:gold);
}

function discovery(seed){
 if(seed>=EQUATION_BASE-100000)return equationQuestion(seed);
 const type=((seed%7)+7)%7, n=Math.abs(Math.floor(seed/7))%5;
 const blocks=[[0,0,0],[1,0,0],[0,1,0],[0,0,1]];
 if(n%2)blocks.push([1,0,1]);
 if(n>=2)blocks.push([0,1,1]);
 if(n>=3)blocks.push([0,2,0]);
 if(n===4)blocks.push([0,2,1]);
 const a=35+5*n,d=16+4*n,h=2+n,x=4+n,b=3+n,total=2*x+b;
 const items=[
  ['一共有几块积木？','这里一共有多少块小正方体？',blocks.length,'块','左右拖动，绕到侧面和背面看看','有的积木藏在前排后面。试试从侧面数。','底层 '+blocks.filter(v=>!v[2]).length+' 块，上层 '+blocks.filter(v=>v[2]).length+' 块。换个方向看，积木的总数不变。',0],
  ['乒乓球往哪儿弹？','假设球弹起和落下时与桌面的夹角相同。两段球路在桌面上方夹多少度？',180-2*a,'°','拖动小球，看看两条球路','桌面是平角，两边各占 '+a+'°。','把平角分成三份，中间的角是 180° − 2 × '+a+'° = '+(180-2*a)+'°。',25],
  ['两盏路灯相距多远？','小路长 '+d+' 米，两盏灯分别在前半段和后半段的中点。灯与灯相距多少米？',d/2,'米','拖动滑杆，找出两段路的中点','先把整条路分成四段一样长的小路。','每段长 '+d/4+' 米。两盏灯之间有两段，所以相距 '+d/2+' 米。',0],
  ['时针转了多少度？','从 12 点整到 '+h+' 点整，时针顺时针转了多少度？',h*30,'°','拖动滑杆，让时针从 12 点出发','一圈 360°，平均分给 12 个大格。','时针每小时转 360° ÷ 12 = 30°，走了 '+h+' 格，共 '+(h*30)+'°。',100],
  ['每盒有几个球？','两个盒子装的球一样多，再放上 '+b+' 个散球，共 '+total+' 个。每盒几个？',x,'个','拖动滑杆，先把散球移开','先从总数中减掉散球，再把剩下的平分。','两盒共 '+total+' − '+b+' = '+(2*x)+' 个，每盒 '+(2*x)+' ÷ 2 = '+x+' 个。',0],
  ['转多少度能平分角？','两束光夹角为 '+(a*2)+'°。从右边的光线起，转多少度能把这个角平分？',a,'°','拖动滑杆，试着让两边一样大','平分得到的两个角大小相等。','两个相同的角合起来是 '+(a*2)+'°，所以每个角是 '+(a*2)+'° ÷ 2 = '+a+'°。',28],
  ['从上面能看见几格？','从正上方看，这堆积木的俯视图有几个小正方形？',blocks.filter(v=>!v[2]).length,'格','向右拖动，慢慢升到正上方','上下叠在一起的积木，在俯视图中只占一格。','最上面每个能看到的顶面占一格。叠起来的部分只算一次，共 '+blocks.filter(v=>!v[2]).length+' 格。',0]
 ];
 const [short,title,answer,unit,guide,hint,why,start]=items[type];
 let choices=[answer-1,answer,answer+1];
 if(type===1)choices=[a,180-a,answer];
 if(type===2)choices=[d/4,d/2,d*3/4];
 if(type===3)choices=[answer-30,answer,answer+30];
 if(type===5)choices=[a,2*a,a+10];
 for(let i=0;i<Math.abs(seed*5+1)%3;i++)choices.push(choices.shift());
 return {type,short,title,answer,unit,guide,hint,why,start,choices,blocks,a,d,h,x,b,total};
}
function paint(canvas,q,value,mini=false){
 const ctx=canvas.getContext('2d'),w=canvas.width,H=canvas.height;
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,H);
 const scale=mini?Math.min(w/260,H/200):Math.min(w/400,H/224);
 ctx.setTransform(scale,0,0,scale,w/2,H/2);
 ctx.lineJoin=ctx.lineCap='round';
 if(q.type==='balance')return drawBalance(ctx,q,value,mini);
 const ivory='#fff8e0',gold='#ffcb52',cyan='#53f2e2',blue='#46beee',pct=value/100,rad=Math.PI/180;
 function line(x,y,u,v,c=ivory,t=3){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.strokeStyle=c;ctx.lineWidth=t;ctx.stroke()}
 function dot(x,y,r,c){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()}
 function label(s,x,y,c=ivory,size=19){ctx.fillStyle=c;ctx.font='bold '+size+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(s,x,y)}
 if(q.type===0||q.type===6){
  const theta=(mini?-29:q.type===0?-360*pct:-32*(1-pct))*rad,tilt=(mini?25:q.type===0?21:21+69*pct)*rad;
  const c=Math.cos(theta),s=Math.sin(theta),cos=Math.cos(tilt),sin=Math.sin(tilt);
  const mid=Math.max(...q.blocks.map(b=>b[1]))/2;
  const proj=([x,y,z])=>[x*c+y*s,(x*s-y*c)*sin-z*cos,(x*s-y*c)*cos+z*sin];
  let faces=[];
  q.blocks.forEach(([X,Y,Z])=>{
   const center=[X-.5,Y-mid,Z-.5];
   for(let j=0;j<3;j++)for(const side of [-1,1]){
    const normal=[0,0,0];normal[j]=side;if(proj(normal)[2]<1e-6)continue;
    const points=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b])=>{
     const p=center.slice();p[j]+=.5*side;p[(j+1)%3]+=.5*a;p[(j+2)%3]+=.5*b;return proj(p)
    });
    const color=(Z?['#f38a28','#ffb836','#ffe081']:['#1285b7','#18bed3','#78f6e6'])[j];
    faces.push({points,color,depth:proj(center)[2]});
   }
  });
  const all=faces.flatMap(f=>f.points),xs=all.map(p=>p[0]),ys=all.map(p=>p[1]);
  let size=Math.min(69,190/(Math.max(...ys)-Math.min(...ys)),(mini?236:330)/(Math.max(...xs)-Math.min(...xs)));
  ctx.scale(size,size);ctx.translate(-(Math.max(...xs)+Math.min(...xs))/2,-(Math.max(...ys)+Math.min(...ys))/2);
  for(let face of faces.sort((a,b)=>a.depth-b.depth)){
   ctx.beginPath();face.points.forEach(([x,y])=>ctx.lineTo(x,y));ctx.closePath();
   ctx.fillStyle=face.color;ctx.fill();ctx.strokeStyle='#073a53';ctx.lineWidth=.045;ctx.stroke();
  }
  return
 }
 if(mini)ctx.scale(.68,.68);
 if(q.type===1){
  const len=165*Math.cos(q.a*rad),height=165*Math.sin(q.a*rad);
  line(-172,56,172,56,cyan,8);line(-len,56-height,0,56,gold,4);line(0,56,len,56,gold,4);
  dot(len*(2*pct-1),56-height*Math.abs(2*pct-1),11,ivory);
  label(q.a+'°',-99,31);label(q.a+'°',99,31);label('?',0,-12,gold,32);
 }else if(q.type===2){
  line(-156,34,156,34,cyan,7);for(let i=-2;i<=2;i+=2)dot(i*78,34,7,gold);
  for(const sign of [-1,1]){
   let u=sign*78;line(u,34,u,-20);dot(u,-29,14,gold);dot(u,-29,8,ivory);
   line(u,54,u,64,cyan);line(0,59,u*pct,59,cyan);
  }
  label(q.d+' 米',0,88);label('?',0,-32,gold,30);
 }else if(q.type===3){
  dot(0,0,97,ivory);dot(0,0,92,'#154968');
  for(let i=0;i<12;i++)label(i||12,75*Math.sin(i*30*rad),-75*Math.cos(i*30*rad));
  const t=pct*q.h*30*rad;line(0,0,58*Math.sin(t),-58*Math.cos(t),gold,8);dot(0,0,7,cyan)
 }else if(q.type===4){
  for(let i of [-1,1]){ctx.fillStyle=i<0?blue:cyan;ctx.fillRect(i*48-42,-53,84,68);label('?',i*48,-18,'#064260',31)}
  for(let i=0;i<q.b;i++)dot((i-(q.b-1)/2)*25,37+pct*58,10,gold);
  label('共 '+q.total+' 个',0,-79);
  if(pct>.85)label(q.total+' − '+q.b,0,48)
 }else{
  ctx.translate(-53,81);
  const ray=(a,c,width)=>line(0,0,161*Math.cos(a*rad),-161*Math.sin(a*rad),c,width);
  ray(0,ivory,4);ray(2*q.a,ivory,4);ray(2*q.a*pct,gold,5);dot(0,0,7,cyan);
  label(Math.round(2*q.a*pct)+'°',-82,-90,gold,25);
 }
}
function challenge(seed,review=false){
 const q=discovery(seed);
 openSheet(review?'错题复习':q.type==='balance'?'第五章 · 方程天平':'今日发现');
 content.innerHTML='<p id="problem"></p><canvas id="experiment" width="800" height="448"></canvas><input id="slide" type="range" min="0" max="100" aria-labelledby="instruction"><span id="instruction"></span><div class="answers"></div><p role="status" class="feedback" hidden></p>';
 const input=el('slide'), canvas=el('experiment'), feedback=content.querySelector('.feedback');
 el('problem').textContent=q.title;el('instruction').textContent=q.guide;
 canvas.setAttribute('aria-label',q.short+'，'+q.guide);
 if(q.type==='balance'){input.min=1;input.max=12;input.step=1}
 input.value=q.start;input.oninput=()=>paint(canvas,q,+input.value);input.oninput();
 let start=0,v=0;
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);start=e.clientX;v=+input.value};
 canvas.onpointermove=e=>{
  if(!canvas.hasPointerCapture(e.pointerId))return;
  let next=v+Math.round((q.type==='balance'?14:130)*(e.clientX-start)/canvas.clientWidth);
  if(q.type===0)next=(next%100+100)%100;
  input.value=next;input.oninput();
 };
 let failed=false;
 q.choices.forEach(choice=>{
  let btn=document.createElement('button');btn.textContent=choice+q.unit;
  content.querySelector('.answers').append(btn);
  btn.onclick=()=>{
   feedback.hidden=false;
   if(choice!==q.answer){
    failed=true;btn.className='wrong';btn.disabled=true;feedback.textContent='提示　'+q.hint;
    if(!misses.includes(seed))misses.unshift(seed);
   }else{
    btn.className='right';content.querySelectorAll('.answers button').forEach(b=>b.disabled=true);
    if(!failed)misses=misses.filter(s=>s!==seed);
    if(seed===daySeed)save('solved',seed);
    if(q.type!==0){input.value=q.type==='balance'?q.answer:q.type===5?50:100;input.oninput()}
    feedback.textContent='答对了！'+q.why+(failed?' 已留下这道题，下次再独立试一次。':'');
    const next=document.createElement('button');next.className='next';next.textContent=review?'回到错题复习':'回到小岛';
    next.onclick=()=>review?panel('review'):sheet.close();content.append(next);
   }
   save('misses',misses);refresh();feedback.scrollIntoView({block:'nearest'});
  };
 });
}
