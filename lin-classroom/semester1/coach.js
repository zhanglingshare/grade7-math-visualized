// Three live illustrations for the term review. Every frame uses the values in the problem.
window.LinBoard=(()=>{
 'use strict';
 const gold='#ffcf7a',ink='#effbf6',green='#81ecd6',blue='#96cfff',red='#ffb59e',gray='#adcec8';
 const pos=t=>({p:-6+3*t,q:10-t,d:Math.abs(16-4*t),m:2+t});
 const pack=(x,k)=>({x,y:18-x,r:4*x,need:k*4*x,have:12*(18-x),extra:12*(18-x)-k*4*x});
 const fmt=x=>String(Math.round(x*10)/10).replace('-','−');
 const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 function frame(label,content,h=186){
  return '<svg viewBox="0 0 560 '+h+'" role="img" aria-label="'+esc(label)+'" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,Microsoft YaHei,sans-serif" font-weight="650">'+content+'</svg>'
 }
 const line=(a,b,c,d,color=gray,w=2,extra='')=>'<line x1="'+a+'" y1="'+b+'" x2="'+c+'" y2="'+d+'" stroke="'+color+'" stroke-width="'+w+'" stroke-linecap="round" '+extra+'/>';
 const box=(x,y,w,h,c,bg,r=10)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+bg+'" stroke="'+c+'" stroke-width="1.5" rx="'+r+'"/>';
 const dot=(x,y,c,r=7)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="#113a38" stroke-width="1.5"/>';
 const word=(x,y,t,c=ink,z=22,a='middle')=>'<text x="'+x+'" y="'+y+'" dominant-baseline="central" text-anchor="'+a+'" fill="'+c+'" font-size="'+z+'">'+esc(t)+'</text>';
 const pulse=(time,body)=>'<g class="chalkIn" style="animation-delay:'+time+'ms">'+body+'</g>';
 const motionOK=()=>!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 function down(x,a,b,c){
  return line(x,a,x,b,c,2.5)+line(x-6,b-6,x,b,c,2.5)+line(x+6,b-6,x,b,c,2.5)
 }
 function multiply(){
  let g='';
  for(const [i,x,top,sub,bottom,color] of [[0,91,'x＋1','2','3(x＋1)',green],[1,279,'x−2','3','2(x−2)',green],[2,467,'2','','12',gold]]){
   if(sub)g+=word(x,21,top,ink,25)+line(x-38,40,x+38,40,ink)+word(x,56,sub,ink,23);
   else g+=word(x,39,top,ink,30);
   g+=pulse(i*750,down(x-22,76,110,color)+word(x+13,92,'×6',color,22)+box(x-71,120,142,52,color,color+'12')+word(x,145,bottom,color,24))
  }
  for(const [x,v] of [[185,'−'],[373,'＝']])g+=word(x,37,v,ink,29)+word(x,145,v,ink,29);
  return frame('分母二和三分别约掉，右边的二乘六变成十二。',g)
 }
 function split(negative){
  const data=negative?['−2','x','−2','−2x','＋4']:['3','x','−2','3x','−6'];
  let g=word(112,71,data[0],gold,34)+word(169,71,'(',ink,36)+word(238,71,data[1],ink,32)+word(386,71,data[2],ink,32)+word(455,71,')',ink,36);
  [238,386].forEach((x,i)=>{
   const col=i?gold:green;
   const y=i?5:32;
   g+=pulse(i*720,'<path d="M112 48 Q112 '+y+' 145 '+y+' H'+(x-19)+' Q'+x+' '+y+' '+x+' '+(y+10)+' V45" fill="none" stroke="'+col+'" stroke-width="3"/>'+down(x,44,49,col)+down(x,100,124,col)+word(x,149,data[i+3],col,28))
  });
  return frame(negative?'负二分别乘以 x 和负二。':'三分别乘以 x 和负二。',g)
 }
 function multiple(){
  let g='';
  for(const [row,k] of [2,3].entries()){
   const y=52+row*77;
   g+=word(10,y,k+' 的倍数',ink,21,'start');
   for(let i=1;i<=5;i++){
    const x=153+(i-1)*86,n=i*k,c=n===6?gold:gray;
    g+=pulse(i*155,box(x-32,y-25,64,50,n===6?gold:'#729c9044',n===6?'#77572755':'#0d313432')+word(x,y,n,c,n===6?31:23))
   }
  }
  g+=pulse(910,line(325,78,239,103,gold,3));
  return frame('二的倍数里有二、四、六。三的倍数里有三、六。第一个共同的正数是六。',g)
 }
 function crew(x,k){
  const a=pack(x,k),person=(px,c)=>dot(px,55,c,7)+'<path d="M'+(px-8)+' 79v-7a8 8 0 0 1 16 0v7Z" fill="'+c+'"/>';
  let g=word(12,17,'球拍组 '+x+' 人',gold,21,'start')+word(548,17,'球组 '+a.y+' 人',green,21,'end');
  for(let i=0;i<18;i++)g+=person(25+i*30,i<x?gold:green);
  const scale=308/Math.max(a.need,a.have,1);
  for(let [i,value,c] of [[0,a.need,gold],[1,a.have,green]]){
   const y=116+48*i;
   g+=word(8,y,i?'实际包好':'需要配齐',c,20,'start')+box(118,y-10,308,20,'none','#04272d80',4);
   if(value)g+=box(118,y-10,value*scale,20,'none',c,4);
   g+=word(548,y,value+' 个',c,22,'end')
  }
  return frame('球拍组'+x+'人，球组'+a.y+'人。每副配'+k+'个球，需要'+a.need+'个，实际包好'+a.have+'个。',g,190)
 }
 function bags(s){
  if(s===0)return window.drawLessonFigure('kits',0);
  if(s===1)return crewIntro();
  if(s===2||s===3){
   const target=s===3;
   let g='';
   for(const [x,c,t,n,result] of [[130,gold,'球拍组','x 人',target?'4x × 6 个球':'4x 副球拍'],[430,green,'球组','(18−x) 人','12(18−x) 个球']]){
    g+=word(x,23,t,c,20)+word(x,62,n,ink,25)+pulse(x<250?0:520,down(x,86,111,c)+box(x-116,121,232,49,c,c+'10')+word(x,145,result,c,22))
   }
   if(target)g+=pulse(1350,word(280,144,'＝',ink,30));
   return frame(target?'左右都用球的个数来表示。':'两组分开算一小时的产量。',g)
  }
  if(s===6){
   let g='';
   for(let [i,k,n] of [[0,6,6],[1,3,9]]){
    const a=pack(n,k),x=140+280*i,c=i?green:gold;
    g+=pulse(i*520,box(x-130,10,260,164,c,c+'09',16)+word(x,39,'每副配 '+k+' 个球',c,23)+word(x,86,n+' 人包 '+a.r+' 副',ink,22)+word(x,125,a.y+' 人包 '+a.have+' 个球',ink,22))
   }
   return frame('两种分组都刚好配齐。第一组方案用一百四十四个球，第二组方案用一百零八个球。',g)
  }
  return crew(s===5?9:6,s===5?3:6)
 }
 function crewIntro(){
  let g=word(280,22,'一共 18 人',ink,24);
  for(let i=0;i<18;i++){
   const x=25+30*i,c=i<5?gold:green;
   g+=dot(x,76,c,8)+box(x-8,87,16,26,'none',c,6)
  }
  g+=line(160,53,160,125,gray,1.5,'stroke-dasharray="5 4"')+word(84,147,'先看 5 人',gold,20)+word(350,147,'还剩 18−5＝13 人',green,22);
  return frame('先用球拍组五人演示，剩下十三人包球。',g)
 }
 function track(t,showMid){
  const a=pos(t),X=n=>36+27*n+162,p=X(a.p),q=X(a.q),m=X(a.m);
  let g=word(10,18,fmt(t)+' 秒',ink,22,'start')+word(143,18,'P 在 '+fmt(a.p),gold,21)+word(282,18,'Q 在 '+fmt(a.q),green,21)+word(550,18,'相距 '+fmt(a.d)+' 格',ink,21,'end');
  g+=line(11,99,549,99,gray,2)+line(541,94,549,99,gray)+line(541,104,549,99,gray);
  for(let i=-6;i<=12;i++){
   const x=X(i),y=i%2?4:7;
   g+=line(x,99-y,x,99+y,i===0?ink:gray,1.7);
   if(i%2===0)g+=word(x,124,fmt(i),i===0?ink:gray,18)
  }
  // The two points use separate parallel guides, so both labels stay legible at the crossing.
  g+=line(36,57,p,57,gold,3)+line(468,81,q,81,green,3);
  g+=line(p,57,p,99,gold,1.6,'stroke-dasharray="4 3"')+line(q,81,q,99,green,1.6,'stroke-dasharray="4 3"');
  g+=dot(p,57,gold)+word(p+16,56,'P',gold,17)+dot(q,81,green)+word(q-17,79,'Q',green,17);
  if(t===0){
   for(const [x,y,c,s] of [[p,57,gold,1],[q,81,green,-1]]){
    g+=line(x+28*s,y,x+72*s,y,c,2.6)+line(x+72*s,y,x+64*s,y-6,c,2.6)+line(x+72*s,y,x+64*s,y+6,c,2.6)
   }
  }
  g+=line(Math.min(p,q),99,Math.max(p,q),99,ink,3)+dot(p,99,gold,6)+dot(q,99,green,Math.abs(a.d)<.05?3:6);
  if(showMid){
   g+=line(m,106,m,112,blue,1.8)+line(m,136,m,146,blue,1.8)+dot(m,99,blue,5)+word(m,165,'中点在 '+fmt(a.m),blue,22)
  }else{
   g+=word(280,164,Math.abs(a.d)<.05?'在 6 相遇':t>4?'已经交错，距离增大':'还没相遇，距离缩小',Math.abs(a.d)<.05?gold:gray,20)
  }
  return frame(fmt(t)+'秒，P 在'+fmt(a.p)+'，Q 在'+fmt(a.q)+'，相距'+fmt(a.d)+'格。'+(showMid?'中点在'+fmt(a.m)+'。':''),g)
 }
 const stops=[[0,0],[0,1],[0,4],[4,3],[3,5],[0,1],[0,6]];
 function picture(n,i){
  if(n===17)return [null,()=>split(false),multiple,multiply,()=>split(true)][i]?.()||'';
  if(n===22)return bags(i);
  return track(stops[i][1],i>=5)
 }
 // A replay owns the animation frame. Pause and switching a lesson both invalidate it.
 let anim=0;
 function stop(){if(anim)cancelAnimationFrame(anim);anim=0}
 function glide(i,target,manual=false){
  stop();const [a,b]=stops[i];
  if(a===b||!motionOK()||!window.requestAnimationFrame||!target)return;
  let start=null;
  function tick(ts){
   if(start===null)start=ts;
   const u=Math.min(1,(ts-start)/(Math.abs(b-a)*(manual?1050:840)));
   target.innerHTML=track(Math.round((a+(b-a)*u)*10)/10,i>=5);
   anim=u<1?requestAnimationFrame(tick):0
  }
  anim=requestAnimationFrame(tick)
 }
 return {picture,crew,pack,track,pos,stops,glide,stop,fmt}
})();
