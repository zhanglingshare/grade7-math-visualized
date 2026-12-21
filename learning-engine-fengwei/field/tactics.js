'use strict';
const logs={
 86:[['营地','骑训 / 次','弓训 / 次','小时'],['甲',4,3,12.5],['乙',3,3,10.5]],
 87:[['营地','骑训 / 次','弓训 / 次','小时'],['甲',4,3,12.5],['乙',3,3,10.5],['丙',2,'?',7]],
 88:[['营地','胜','负','得分'],['甲',0,10,10],['乙',4,6,18],['丙',6,4,'?']]
};
function planText(n){
 return ({66:'上墙 x、x、6，下墙 x、15，总长相等',67:'左盘三袋加二斤，右盘一袋加十斤',68:'左右长九丈与五丈，公共宽 x 丈',100:'童年占六分之一，至长须再过十二分之一，至婚再过七分之一，五年后得子，儿子寿命是父亲的一半，最后四年'})[n]||logs[n]?.map(row=>row.join(' ')).join('，')||task.story
}
function tactics(c,w,H){
 const n=idx+1,show=mode==='replay',h=show?H*.69:H,mid=w/2,
 p=show?clamp(t*1.13):.5+.5*Math.sin(elapsed*1.9),step=show?Math.min(2,Math.floor(t*3)):0,
 shade='#42555d',deep='#0c1920',muted='#c1cdd1',colors=[blue,gold,red,'#9fe3c3','#d9b2ff','#e5c499'];
 const title=s=>label(s,mid,11,gold,14,w-8);
 function label(s,x,y,col=white,size=14,max=w-12){
   c.font='600 '+size+'px system-ui,sans-serif';
   const a=c.measureText(String(s)).width;
   print(c,String(s),x,y,col,Math.min(size,size*max/Math.max(a,1)))
 }
 const rect=(x,y,W,D,col)=>{c.fillStyle=col;c.fillRect(x,y,W,D)};
 const dot=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
 function strip(weights,names,y,bar=23,left=7,width=w-14,palette=colors){
   let x=left,sum=weights.reduce((a,b)=>a+b,0);
   weights.forEach((v,j)=>{
     const widthJ=width*v/sum;
     rect(x,y-bar/2,widthJ-2,bar,palette[j%palette.length]);
     if(widthJ>10)label(names[j],x+widthJ/2-1,y,deep,14,widthJ-6);
     x+=widthJ
   })
 }
 function rows(labels,values,units,base=Math.max(...values)){
   const k=values.length;
   values.forEach((v,j)=>{
    const y=20+(h-20)*(j+.5)/k;
    label(labels[j],w*.114,y,colors[j],13,w*.215);
    rect(.24*w,y-3,.46*w,6,shade);
    rect(.24*w,y-3,.46*w*v/base*(show?p:1),6,colors[j]);
    label((show?Math.round(v*p*100)/100:v)+units,w*.855,y,colors[j],14,w*.265)
   })
 }
 function equation(a,b,z){
  title(a);
  label(b,mid,h*.47,white,17);
  path(c,15,h*.65,w-15,h*.65,shade,1);
  path(c,15,h*.65,15+(w-30)*p,h*.65,gold,2);
  label(z,mid,h*.84,blue,15)
 }
 c.save();
 if(show){
   $('clock').textContent=(step+1)+' / 3';
   path(c,6,h+3,w-6,h+3,shade,1);
   for(let j=0;j<3;j++)rect(mid-32+j*23,h+1,18,3,j<=step?gold:shade);
   label(task.trace.steps[step],mid,H*.87,white,16,w-5)
 }
 if(n===66){
   title('两墙等长　·　单位为丈');
   strip([9,9,6],['x','x','6'],h*.42,22,8,w-16,[blue,blue,gold]);
   strip([9,15],['x','15'],h*.78,22,8,w-16,[blue,red]);
   const X=8+(w-16)*(show?p:.375);path(c,X,23,X,h-2,'#eef5ec96',1.5)
 }else if(n===67){
   title('密封袋等重　·　铜块标重为斤');
   const y=h*.7;
   path(c,w*.12,y,w*.88,y,gold,3);path(c,mid,y,mid,h*.94,gold,4);
   [0,1].forEach(j=>{
     const X=w*(j?.75:.25),k=j?1:3,cut=show&&step>0;
     path(c,X-w*.21,y-3,X+w*.21,y-3,blue,2);
     for(let a=0;a<k;a++){
      c.globalAlpha=cut&&a===0?.16:1;
      const u=X-(k+1)*12+a*24+7;dot(u,y-20,11,blue);label('x',u,y-20,deep,13)
     }
     c.globalAlpha=1;
     rect(X+k*12-5,y-33,28,25,gold);label(j?'10':'2',X+k*12+9,y-20,deep,14)
   })
 }else if(n===68){
   title('合计 84 平方丈');
   const x=w*.14,top=h*.29,D=h*.55,W=w*.74;
   const cut=x+W*9/14;
   rect(x,top,W*9/14-2,D,'#387595');rect(cut,top,W*5/14,D,'#886440');
   label('9 丈',x+W*9/28,top+D/2);label('5 丈',cut+W*5/28,top+D/2);
   label(show&&step===2?'6':'x',x-16,top+D/2,gold,16);
   path(c,x,top+D,cut+W*5/14*p,top+D,blue,2)
 }else if(n===69||n===70){
   const mountain=n===70,L=w*.23,R=w*.77,T=h*.28,B=h*.78;
   title(mountain?'沿山一侧不围　·　三边共 56 丈':'四边共 60 丈');
   if(mountain){c.setLineDash([4,5]);path(c,L,T,R,T,muted,2);c.setLineDash([])}
   else path(c,L,T,R,T,gold,3);
   for(let X of [L,R]){
     path(c,X,T,X,B,blue,3);label('x',X+(X===L?-17:17),(T+B)/2,blue,15)
   }
   path(c,L,B,R,B,gold,3);
   label(mountain?'比宽多 8 丈':'宽的 1.5 倍',mid,(T+B)/2,gold,14,R-L-5);
   let v=p*3;dot(v<1?L:v<2?L+(R-L)*(v-1):R,v<1?T+(B-T)*v:v<2?B:B-(v-2)*(B-T),4,white)
 }else if(n>=71&&n<=75){
   const [a,b,z]=[
    ['右边归零','5x＋7　＝　2x−8','把右端整体减去'],
    ['南灯与北灯','(x−3)/2　＝　5−(x＋1)/3','两式取同一个值'],
    ['从最内层开始','18−2[3−(x−4)]＝12','留意每一层的减号'],
    ['逐项核对','(x−1)/3−(x＋1)/4＝x/6−1','分母 3、4、6　还有整数项'],
    ['译码顺序','原数减 2　→　取半　→　再扣除','扣除原数的三分之一']
   ][n-71];
   if(!show)equation(a,b,z);
   else if(n===71){
     title('将右边移到左边');
     const v=clamp((t-.06)*1.9);
     label('5x＋7',w*.16,h*.55,white,17);
     label('＝',w*.68,h*.55,white,18);
     label(v<.5?'2x−8':'−2x＋8',w*(.85-.4*v),h*(.55-.19*Math.sin(v*Math.PI)),gold,17);
     if(v>.72)label('0',w*.85,h*.55,blue,17)
   }else if(n===72||n===74){
     const spec=n===74?['(x−1)/3','−(x＋1)/4','＝ x/6','−1']:['(x−3)/2','＝ 5','−(x＋1)/3'];
     const out=n===74?['4(x−1)','−3(x＋1)','＝ 2x','−12']:['3(x−3)','＝ 30','−2(x＋1)'];
     title('每一项都乘 '+(n===74?12:6));
     spec.forEach((item,k)=>{
       const X=w*(k+.5)/spec.length,fit=w/spec.length-4;
       label(item,X,h*.38,muted,14,fit);
       const v=clamp(p*spec.length-k);
       if(v>0){c.save();c.globalAlpha=v;label(out[k],X,h*(.54+.23*v),k===3?gold:blue,15,fit);c.restore()}
     })
   }else if(n===73){
     title('由内到外，逐层处理负号');
     label(['18−2[3−(x−4)]＝12','18−2(7−x)＝12','18−14＋2x＝12'][step],mid,h*.48,white,18);
     label(['−(x−4) 变成 −x＋4','−2 乘进括号','负负得正，得到 ＋2x'][step],mid,h*.82,blue,14);
   }else{
     const names=[['原密钥','减 2','取一半'],['取半','减 x/3','余 4'],['同乘 6','去括号','求密钥'],['第一项 14','扣去 10','核对 4'],['原数 30','取两倍','输入 60']][turn];
     title('密钥复原　·　'+commands[turn]);
     path(c,w/6,h*.48,w*5/6,h*.48,shade,3);
     path(c,w/6,h*.48,w/6+w*2/3*p,h*.48,gold,3);
     names.forEach((v,j)=>{let X=w*(j+.5)/3;dot(X,h*.48,5,j<=step?gold:muted);label(v,X,h*.8,j===step?gold:white,14,w/3-5)})
   }
 }else if(n>=76&&n<=80){
   const spec=[
    ['三批共 168 人',[1,2,4],['首批','×2','再翻倍'],['24','48','96']],
    ['三日共 330 石',[1,1.5,3],['首日','首日×1.5','次日×2'],['60','90','180']],
    ['全军 216 人',[2,3,7],['2 份','3 份','7 份'],['36','54','126']],
    ['同一载重限额',[2,3],['新车 2 份','相差 3 份'],['100','150']],
    ['三队总数 '+(turn===4?'66':'65')+' 人',turn===4?[28,21,17]:[83,62,50],['前锋','中军','后卫'],['28','21','17']]
   ][n-76];
   title(spec[0]);strip(spec[1],show&&step===2&&(n!==80||turn===4)?spec[3]:spec[2],h*.48,24);
   if(show&&n!==79){
    let q=spec[1].reduce((a,b)=>a+b,0);
    if(n!==80)for(let j=1;j<q;j++)if(j<=q*p)path(c,7+(w-14)*j/q,h*.48+13,7+(w-14)*j/q,h*.48+18,white,1.6);
    
   }
   if(n===79){
    const x=7+(w-14)*.64;
    path(c,x,h*.235,x,h*.325,red,3);path(c,x,h*.61,x,h*.71,red,3);label('新车少 60　│　旧车多 90',mid,h*.83,muted,13)
   }else{
    const notes=['第二批是首批两倍，第三批再翻倍','第二次翻倍以次日为准','每份的人数都相同','',turn===4?'总数已经复核':show&&turn>=2&&step===2?'3x＝65−3＝62，除以 3 余 2':'前锋多 7 人，后卫少 4 人'];
    label(notes[n-76],mid,h*.83,muted,13)
   }
 }else if(n>=81&&n<=85){
   const specs=[
    ['比较每人每天',['甲工','3 人','8 段少 50 ㎡'],['乙工','5 人','10 段多 40 ㎡']],
    ['比较每台每天',['甲机','5 台','8 箱余 4'],['乙机','7 台','11 箱余 1']],
    ['6 方铁料',['主件','40 个 / 方','每套 1 个'],['副件','240 个 / 方','每套 3 个']],
    ['面粉 45 千克',['大饼','50 克 / 张','每包 2 张'],['小饼','20 克 / 张','每包 4 张']],
    ['木料 12 方',['盾板','20 块 / 方','每辆 1 块'],['支杆','400 根 / 方','每辆 4 根']]
   ][n-81];
   if(show&&(n!==85||turn>=2)){
     const plots={
      81:['每人每天相差 10 ㎡',['甲工','乙工'],[122,112],' ㎡'],
      82:['每台每天相差 1 件',['甲机','乙机'],[20,19],' 件'],
      83:['按成套数量对齐　·　每套 1 主 3 副',['主件','副件'],[160,160],' 套'],
      84:['每包用粉 100 克与 80 克',['大饼','小饼'],[25,20],' kg'],
      85:['按每车 1 板 4 杆核对',['盾板','支杆'],[200,200],' 辆']
     }[n];
     if(n===83||n===85){
       const shield=n===85,x=(shield?10:4)*p;
       title((shield?'做板':'制主件')+' '+x.toFixed(1)+' 方　·　余料 '+((shield?12:6)-x).toFixed(1)+' 方');
       const u=shield?20*x:40*x,v=shield?100*(12-x):80*(6-x),max=shield?1200:480;
       [u,v].forEach((K,j)=>{const y=h*(.43+j*.34);label(plots[1][j],w*.11,y,colors[j],13);rect(.23*w,y-4,.49*w*K/max,8,colors[j]);label(Math.floor(K+1e-6)+plots[3],w*.86,y,colors[j],13,w*.24)});
     }else{
       title(plots[0]);
       const vals=plots[2],m=Math.max(...vals);
       vals.forEach((v,j)=>{const y=h*(.43+j*.34);label(plots[1][j],w*.11,y,colors[j],13);rect(.23*w,y-4,.49*w*v/m*p,8,colors[j]);label(v+plots[3],w*.86,y,colors[j],13,w*.24)});
     }
   }else{
   title(specs[0]);
   specs.slice(1).forEach((r,i)=>{
    const y=h*(.43+i*.33);rect(3,y-12,w-6,24,i?'#b9864026':'#3888a82c');
    r.forEach((v,j)=>label(v,w*[.125,.405,.78][j],y,j===0?colors[i]:white,14,w*[.22,.32,.405][j]))
   })
   }
 }else if(logs[n]){
    const entries=logs[n],r=h/entries.length,active=show?step+1:-1;
    entries.forEach((row,j)=>{
     const y=r*(j+.5);
     rect(3,r*j+1,w-6,r-2,j===active?'#76482091':j%2?'#95c1d814':'#91a6dd07');
     row.forEach((v,k)=>{
      const ans=show&&step===2&&v==='?';
      label(ans?(n===87?2:22):v,w*(k+.5)/4,y,ans?blue:!j||v==='?'?gold:white,Math.min(14,r*.73),w*.24);
     })
    })
 }else if(n===89||n===90){
   const first=n===89,A=first?3000:1500,B=first?2600:900,a=first?320:120,b=first?400:220;
   const year=show?Math.round(p*(first?8:turn===4?7:6)):0;
   if(!show||(n===90&&turn<2)){
     title('船队账本　·　单位为钱');
     ['甲船','乙船'].forEach((v,i)=>label(v+'　购置 '+(i?B:A)+'　每年 '+(i?b:a),mid,h*(.44+i*.32),colors[i],15))
   }else{
    title('用满 '+year+' 年　·　差 '+Math.abs(A+a*year-B-b*year)+' 钱');
    const max=first?6000:2600;
    [A+a*year,B+b*year].forEach((v,i)=>{
      const y=h*(.45+i*.33);
      label(i?'乙船':'甲船',w*.1,y,colors[i],13);
      rect(w*.2,y-5,w*.55*v/max,10,colors[i]);
      label(v,w*.88,y,white,14)
    })
   }
 }else if(n===91||n===92){
   const general=n===91,weight=general?3:show&&step>0?6:3,arm=w*.375;
   const left=mid-arm/weight,Y=h*.46;
   title(general?'杆长 L　·　支点居中':'右侧力臂 72 厘米');
   path(c,mid-arm,Y,mid+arm,Y,gold,4);path(c,mid,Y,mid,Y+24,muted,4);
   for(let X of [left,mid+arm]){
    path(c,X,Y,X,Y+11,white);rect(X-15,Y+10,30,18,X<mid?blue:red);
    label(X<mid?(general?'n':weight):'1',X,Y+19,deep,13)
   }
   label(general?'x':show?72/weight+' cm':'?',(mid+left)/2-7,Y-12,blue,13);
   label(general?'L/2':'72 cm',mid+arm/2,Y-12,red,13);
   label(general?'等重物　·　示意图':'左侧由 3 份增至 6 份',mid,h-7,muted,11)
 }else if(n>=93&&n<=95){
   const ext=n===95&&show&&turn>=2?4*p:0,k=w*.025;
   const aa=n===95?8+ext:6,bb=n===93?9:n===94?10:12+ext,top=h*.27,B=h*.73;
   const L=mid-k*aa/2,R=mid+k*aa/2;
   c.beginPath();c.moveTo(L,top);c.lineTo(R,top);c.lineTo(mid+k*bb/2,B);c.lineTo(mid-k*bb/2,B);c.closePath();
   c.strokeStyle=blue;c.lineWidth=2;c.fillStyle='#62c6ff19';c.fill();c.stroke();
   path(c,L,top,L,B,gold,2);path(c,L,B-6,L+6,B-6,gold);path(c,L+6,B-6,L+6,B,gold);
   const result=n===95&&show&&turn>=2;
   title(n===95?(result?'上底 '+(8+ext).toFixed(1):'原上底 8 米'):'上底 6 丈');
   label(n===95?(result?'下底 '+(12+ext).toFixed(1):'原下底 12 米'):n===93?'下底 x':'下底为上底的 5/3',mid,h*.88,white,13);
   label(['高 4','高 h','高 6'][n-93],w*.16,h*.5,gold,14);
   label(['面积 30','面积 50','目标 84'][n-93],w*.835,h*.5,blue,13,w*.24)
 }else if(n===96){
   title('四部分相加为 33');
   ['原数','2/3','1/2','1/7'].forEach((z,j)=>{
     const X=w*(j+.5)/4,D=h*.4*[1,2/3,1/2,1/7][j];
     rect(X-15,h*.69-D,30,D,colors[j]);label(z,X,h*.86,colors[j],14)
   })
 }else if(n===97){
   title('同样多的笼子');
   [6,8].forEach((z,j)=>{
     const Y=h*(.44+j*.33);
     for(let i=0;i<z;i++)dot(w*(.06+i*.065),Y,5,colors[j]);
     label(j?'每笼 8 只，刚好':'每笼 6 只，余 3 只',w*.765,Y,colors[j],13,w*.455)
   })
 }else if(n===98){
   equation('按人数分别折算','甲组 4 人　总量为 4x＋20','乙组 5 人　总量为 6x−20')
 }else if(n===99){
   title('分档计费　·　共付 930 钱');
   strip([3,1,1.45],['前 180 石','再 60','其余'],h*.43);
   label('4.5 钱',w*.275,h*.82,blue,14);label('6 钱',w*.63,h*.82,gold,14);label('8 钱',w*.85,h*.82,red,14)
 }else if(n===100){
   if(show&&turn>=3){
     const age=Math.round(84*p);
     title('丢番图 '+age+' 岁　·　'+(age<33?'婚前':age<38?'婚后':age<80?'儿子 '+(age-38)+' 岁':'最后四年'));
     strip([14,7,12,5,42,4],['14','7','12','5','42','4'],h*.46,16);
     const X=7+(w-14)*age/84;path(c,X,h*.28,X,h*.66,white,2);
     label('33 岁结婚　38 岁得子　80 岁丧子',mid,h*.84,muted,13)
   }else{
   title('古碑　·　六段首尾相接');
   const labels=['童年','长须前','婚前','得子前','儿在世','晚年'];
   labels.forEach((z,i)=>{
    const X=w*(i+.5)/6,Y=h*.41;
    label(z,X,Y,muted,13,w*.16-1);
    label(show&&turn>=3?[14,7,12,5,42,4][i]+' 年':['1/6','1/12','1/7','5 年','1/2','4 年'][i],X,h*.72,colors[i],15,w*.16-3)
   });
   path(c,5,h*.94,5+(w-10)*p,h*.94,gold,2)
   }
 }
 c.restore()
}
