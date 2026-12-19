'use strict';
// Integer seed is a local calendar day. Keep old seeds reproducible for review.
function discovery(seed){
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
 openSheet(review?'错题复习':'今日发现');
 content.innerHTML='<p id="problem"></p><canvas id="experiment" width="800" height="448"></canvas><input id="slide" type="range" min="0" max="100" aria-labelledby="instruction"><span id="instruction"></span><div class="answers"></div><p role="status" class="feedback" hidden></p>';
 const input=el('slide'), canvas=el('experiment'), feedback=content.querySelector('.feedback');
 el('problem').textContent=q.title;el('instruction').textContent=q.guide;
 canvas.setAttribute('aria-label',q.short+'，'+q.guide);
 input.value=q.start;input.oninput=()=>paint(canvas,q,+input.value);input.oninput();
 let start=0,v=0;
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);start=e.clientX;v=+input.value};
 canvas.onpointermove=e=>{
  if(!canvas.hasPointerCapture(e.pointerId))return;
  let next=v+Math.round(130*(e.clientX-start)/canvas.clientWidth);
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
    if(q.type!==0){input.value=q.type===5?50:100;input.oninput()}
    feedback.textContent='答对了！'+q.why+(failed?' 已留下这道题，下次再独立试一次。':'');
    const next=document.createElement('button');next.className='next';next.textContent=review?'回到错题复习':'回到小岛';
    next.onclick=()=>review?panel('review'):sheet.close();content.append(next);
   }
   save('misses',misses);refresh();feedback.scrollIntoView({block:'nearest'});
  };
 });
}
