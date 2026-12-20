'use strict';
// 推演使用军令自己的量与单位。进度条既能播放也能停在临界时刻。
function proof(c,w,h,t,trace){
 const {steps,diagram:d}=trace,seg=Math.min(2,Math.floor(t*3)),
 p=clamp(t*1.16), f=x=>Math.round(x*100)/100, y=h*.4,
 muted='#5b7077', margin=12, span=w-margin*2;
 const txt=(s,x,Y,col=white,size=14,width=w-8)=>{
   s=String(s);c.font='600 '+size+'px system-ui,sans-serif';
   const fit=Math.min(1,width/Math.max(1,c.measureText(s).width));
   print(c,s,x,Y,col,size*fit);
 };
 const dot=(x,Y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,Y,r,0,7);c.fill()};
 const cap=s=>txt(s,w/2,11,gold,14);
 const stamp=s=>$('clock').textContent=s;
 const xpos=k=>margin+span*k;
 const rail=(a,b,k,col,Y)=>{path(c,a,Y,b,Y,muted,5);path(c,a,Y,a+(b-a)*clamp(k),Y,col,5)};
 const duo=(a,b,v,u,max,suffix='')=>{
   [[a,v,blue],[b,u,red]].forEach(([label,val,col],i)=>{
    const Y=h*(.305+.24*i);
    txt(label,w*.12,Y,col,13,w*.23);
    rail(w*.26,w*.74,val/max,col,Y);
    txt(f(val)+suffix,w*.875,Y,col,13,w*.24)
   });
 };
 const blocks=(values,names,cols=[blue,red,gold])=>{
    let x=margin;
    for(let j=0;j<values.length;j++){
      const len=span*values[j]/values.reduce((a,b)=>a+b,0);
      c.fillStyle=cols[j];c.fillRect(x,y-13,len-2,26);
      if(len>14)txt(names[j],x+len/2,y,'#101923',14,len-6);x+=len;
    }
 };
 const jump=(a,b,k)=>a+(b-a)*clamp(k);
 const pair=(a,b,ma,title,unit,desc)=>{
   cap(title);stamp(desc);
   for(let j=0;j<2;j++){
    const Y=h*(.34+j*.25),n=j?b:a,col=j?red:blue;
    const z=margin+(w-89)*clamp(n/ma);
    path(c,margin,Y,w-77,Y,muted,3);path(c,margin,Y,z,Y,col,3);dot(z,Y,5,col);
    txt(f(n)+unit,w-35,Y,col,13,66)
   }
 };
 stamp((seg+1)+' / 3');
 path(c,3,h*.718,w-3,h*.718,'#52646a99',1);
 for(let j=0;j<3;j++)path(c,w/2-32+j*23,h*.718,w/2-13+j*23,h*.718,j<=seg?gold:muted,3);
 txt(steps[seg],w/2,h*.862,white,17);
 if(d==='position'){
   const hrs=5*p;
   pair(1+1.2*hrs,3+.8*hrs,7,'距营地的位置　·　相差 '+f(2-.4*hrs)+' 里',' 里',f(hrs)+' 小时')
 }else if(d==='schedule'){
   const hrs=5*p,dist=hrs*60;
   cap('离营 '+f(dist)+' 里　·　'+(dist<230?'距关口 '+f(230-dist):'已过关 '+f(dist-230))+' 里');
   const X=n=>24+(w-48)*n/300;
   path(c,X(0),y,X(300),y,muted,3);
   path(c,X(0),y,X(dist),y,blue,3);
   for(let [n,z] of [[0,'营地'],[180,'关前'],[230,'关口'],[300,'关后']]){
     path(c,X(n),y-6,X(n),y+5,gold,2);txt(z,X(n),y+17,gold,12)
   }
   dot(X(dist),y,6,blue);stamp((10+Math.floor(hrs))+'时'+Math.floor(hrs%1*60)+'分');
 }else if(d==='journey'){
   const x=p*7;
   pair(Math.min(420,x*70),x*60,420,x>=6?'快队已到，慢队仍需 '+f(7-x)+' 小时':'同路程，用时不同',' 里',f(x)+' 小时')
 }else if(d==='meet'){
   const m=p*120;
   const label=m<24?'相向而行':m<30?'相遇后快骑继续前进':'快骑已到对面';
   cap(label+'　·　相遇后 '+Math.max(0,Math.round(m-24))+' 分');
   path(c,margin,y,w-margin,y,muted,4);
   const l=xpos(Math.min(30,m)/30),r=xpos(1-m/120);
   path(c,margin,y-3,l,y-3,blue,3);path(c,w-margin,y+3,r,y+3,red,3);
   dot(l,y-3,5,blue);dot(r,y+3,5,red);path(c,xpos(.8),y-12,xpos(.8),y+12,gold,1);
   txt('快骑起点',43,y+21,blue,12);txt('相遇处',xpos(.8),y+21,gold,12);
   stamp('第 '+Math.round(m)+' 分');
 }else if(d==='transfer'){
   const n=Math.round(25*p);cap('已转 '+n+' 袋　·　两车还差 '+(50-2*n)+' 袋');
   duo('甲车','乙车',90-n,40+n,90,' 袋');stamp('转 '+n+' 袋')
 }else if(d==='work'||d==='relief'){
   const relief=d==='relief',hrs=p*(relief?13/3:8);
   const a=relief?Math.min(1,hrs)/7.5:hrs/12,b=relief?hrs/5:hrs/24;
   cap(relief?(hrs<1?'甲乙合修　·　首小时':'甲已撤离　·　乙继续修'):'东西两队同时开工');
   path(c,margin,y,w-margin,y,muted,14);
   path(c,margin,y,xpos(a),y,blue,14);path(c,xpos(1-b),y,w-margin,y,red,14);
   txt((relief?'甲':'东')+' '+f(a*100)+'%',w*.22,y+22,blue,13);
   txt((relief?'乙':'西')+' '+f(b*100)+'%',w*.78,y+22,red,13);
   stamp(relief?Math.floor(hrs)+'时'+Math.floor(hrs%1*60+.0001)+'分':f(hrs)+' 天');
 }else if(d==='split'){
   const n=Math.round(17*p);
   cap('20 名援兵　·　东门 '+n+'，西门 '+(20-n));
   duo('东门','西门',27+n,39-n,44,' 人');stamp('分配援兵')
 }else if(d==='match'){
   const n=Math.round(10*p);
   cap('箭头排 '+n+' 天　·　箭杆排 '+(30-n)+' 天');
   duo('箭头','箭杆',500*n,250*(30-n),7500);stamp(Math.min(500*n,250*(30-n))+' 支')
 }else if(d==='average'){
   const n=20+Math.round(25*p);cap('定额 '+n+' 件　·　两队实际人均');
   duo('甲队','乙队',n+5,1.2*n-4,50,' 件');stamp('试定额')
 }else if(d==='profit'||d==='income'){
   const a=d==='profit',n=Math.round((a?10:20)*p),L=a?10+n:11000-100*n,R=a?L+10:20000-L;
   cap(a?'成本　小舟 '+L+'　大舟 '+R:'投入　水路 '+L+'　陆路 '+R);
   duo(a?'小舟获利':'水路收益',a?'大舟获利':'陆路收益',L*(a?.3:.044),R*(a?.2:.036),a?6:500,a?' 两':' 钱');stamp('比较收益')
 }else if(['rates','pass','discount'].includes(d)){
   const i=['rates','pass','discount'].indexOf(d);
   const n=[Math.round(80*p),Math.round(24*p),Math.round(80+60*p)][i],
    a=[Math.min(n,20)*12+Math.max(0,n-20)*9,200+25*Math.max(0,n-10),n<100?n:n-50][i],
    b=[10*n,300+25*Math.max(0,n-20),n*.6][i];
   cap(n+[' 箱',' 次',' 钱原价'][i]+'　·　'+(a===b?'打平':(a<b?'甲':'乙')+'省 '+f(Math.abs(a-b))+' 钱'));
   duo('甲','乙',a,b,[800,550,100][i],' 钱');stamp(['运费','渡令','实付'][i])
 }else if(d==='calendar'){
   cap('同一列相邻两行相差 7 天');
   for(let j=0;j<3;j++)for(let k=0;k<7;k++){
    let X=w*(k+1)/8,Y=h*(.26+.155*j);
    if(k===2&&j<=seg){c.fillStyle=gold;c.fillRect(X-13,Y-9,26,18)}
    txt(7*j+k+1,X,Y,k===2&&j<=seg?'#14202d':white,12)
   }
 }else if(d==='heat'){
   const n=Math.round(100*p)/10;
   cap(n+' 分钟　·　水温 '+f(10+3*n)+' ℃');
   const Y=k=>h*(.62-.38*k/10);
   path(c,margin,Y(0),w-margin,Y(10),muted,3);
   path(c,margin,Y(0),xpos(n/10),Y(n),red,3);
   path(c,xpos(.8),Y(8),xpos(.8),Y(0),gold,1);
   txt('34 ℃',xpos(.8),Y(0)-5,gold,12);dot(xpos(n/10),Y(n),5,blue);stamp('查温度')
 }else if(d==='rect'){
   cap('剪下 2×4 的地块，转向后接到上方');
   const m=Math.min(h*.068,w*.067),x=w/2-m*2.8,b=h*.63;
   c.fillStyle=blue;c.fillRect(x,b-4*m,4*m,4*m);
   c.save();c.translate(x+(5-3*p)*m,b-(2+3*p)*m);c.rotate(-Math.PI/2*p);
   c.fillStyle=gold;c.fillRect(-m,-2*m,2*m,4*m);c.restore();
   txt('4 × 4',x+2*m,b-2*m,'#121a24',12);stamp('面积不变')
 }else if(d==='age'){
   const k=Math.round(7*p);cap('相差 35 岁　·　两人一起往前推 '+k+' 年');
   duo('老将','女儿',63-k,28-k,63,' 岁');stamp(k===0?'今年':k+' 年前')
 }else if(d==='share'){
   cap('全军 100%　·　两军相差总数的 10%');
   if(seg===0)blocks([55,45],['弓兵 55%','刀兵 45%']);
   else blocks([45,10,45],['弓兵 45%',seg===1?'差':'24','刀兵 45%'],[blue,gold,red]);
   stamp('差额 24 人')
 }else if(d==='reinforce'||d==='shield'){
   const a=d==='shield',n=a?Math.round(10*p):Math.round(8*p);
   cap(a?'共 18 面　·　合计 '+(72+3*n)+' 钱':'清点守卫　·　现有 '+(27+n)+' 人');
   blocks(a?[18-n,n]:[27,n],a?['轻盾 '+(18-n),'重盾 '+n]:['原有 27','＋'+n])
 }else if(d==='shift'){
   const k=clamp((t-.12)*2.2);
   cap('只有换边的项才变号');
   txt('3x',w*.12,y,blue,17);txt('＝',w*.5,y,gold,17);txt('32',w*.64,y,blue,17);
   txt(k<.5?'＋7':'−7',w*jump(.32,.87,k),y-h*.15*Math.sin(Math.PI*k),red,17);
   txt(k<.5?'−2x':'＋2x',w*jump(.87,.32,k),y+h*.15*Math.sin(Math.PI*k),gold,17)
 }else if(d==='balance'){
   const k=clamp(t*2.3);
   cap('两边同时加 x，秤杆保持水平');
   const a=w*.22,b=w*.78;
   path(c,a,y+12,b,y+12,gold,3);path(c,w/2,y+12,w/2,h*.64,gold,4);
   txt('2x',a-18,y-1,blue,17);txt('15−x',b-18,y-1,blue,17);
   c.save();c.globalAlpha=k;for(let X of [a,b])txt('＋x',X+20,y-1-(1-k)*17,gold,16);c.restore()
 }else if(d==='coeff'||d==='sequence'){
   const seq=d==='sequence',nums=seq?[1,-3,9]:[7,-2.5,3,-1.5],count=Math.min(nums.length,1+Math.floor(p*nums.length));
   cap('已合并系数　'+nums.slice(0,count).reduce((a,b)=>a+b,0));
   nums.forEach((n,j)=>txt((n>0&&j?'＋':'')+n+'x',w*(j+.5)/nums.length,y,j>=count?muted:n<0?red:blue,17));
 }else if(d==='verify'){
   const v=-2,a=6*v-8,b=8*v-4;
   cap('试代 x＝'+v+'　·　'+(a===b?'相等，是解':'两边不等'));
   txt(seg===0?'6x−8':seg===1?'−12−8':'左边 '+a,w*.27,y,blue,18);txt(a===b?'＝':'≠',w/2,y,gold,21);
   txt(seg===0?'8x−4':seg===1?'−16−4':'右边 '+b,w*.73,y,red,18);
 }else if(d==='trans'){
   cap('用乙箱作为共同参照');
   [0,1,2].forEach(j=>{const X=w*(j*2+1)/6;
    c.fillStyle=[blue,gold,red][j];c.fillRect(X-17,y-15,34,30);
    txt('甲乙丙'[j],X,y,'#101923',16);
   });
   txt('＝',w/3,y,gold,20);if(seg>=1)txt('＝',w*2/3,y,gold,20);
 }else if(d==='repeat'){
   cap('循环节有两位，小数点右移两位');
   const base=w/2+12;
   function row(left,z,color){
    c.textAlign='right';c.fillStyle=color;c.font='600 15px system-ui';c.textBaseline='middle';
    c.fillText(left,base,z);c.textAlign='left';c.fillText('.737373…',base,z)
   }
   if(seg>0)row('100x ＝ 73',y-9,blue);
   row('x ＝ 0',y+13,red);
   if(seg===2)path(c,w/2+24,y+21,w/2+76,y-19,gold,2);
 }else{
   const captions={32:['取 x','乘 3','加 5'],35:['代入 −2','分别算两边','核对'],36:['甲＝乙','乙＝丙','甲＝丙'],38:['系数 −5','同除以 −5','验解'],39:['检查 a','a＝0','a≠0'],40:['两边加 5','负分数','乘 −3/2'],44:['看括号','逐项相乘','合并'],45:['找公倍数','全式乘 12','再化简']};
   cap(task.skill);
   const names=captions[idx+1]||['读题','列式','验算'];
   path(c,w/6,y,w*5/6,y,muted,2);path(c,w/6,y,w/6+w*2/3*clamp(t*1.5),y,gold,3);
   names.forEach((tag,j)=>{const X=w*(j+.5)/3;dot(X,y,5,j<=seg?gold:muted);txt(tag,X,y+19,j===seg?gold:white,14,w/3-6)})
 }
}

