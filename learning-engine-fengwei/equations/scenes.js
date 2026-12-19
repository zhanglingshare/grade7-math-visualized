// Draw only the quantities needed in this exercise. Positions use the same clock or scale on both sides.
(function(){
'use strict';
const C='#76e4ed',G='#ffce83',W='#edf6ff',D='#abc6dc',B='#29485d',R='#ffac98',N='#9ce6b2';
const round=v=>Math.round(v*100)/100;
const clip=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const label=(x,y,s,c=W,size=15,anchor='middle')=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-size="'+size+'" font-weight="600" text-anchor="'+anchor+'">'+s+'</text>';
const line=(x,y,u,v,c=B,w=2,dash='')=>'<path d="M'+x+' '+y+'L'+u+' '+v+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-dasharray="'+dash+'"/>';
const box=(x,y,w,h,c,alpha=.2,r=4)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" stroke="'+c+'" fill="'+c+'" fill-opacity="'+alpha+'"/>';
const dot=(x,y,c,r=5)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="#0b1e2a" stroke-width="1.5"/>';
const dim=(x,y,u,s,c)=>line(x,y,u,y,c,1)+line(x,y-4,x,y+4,c)+line(u,y-4,u,y+4,c)+label((x+u)/2,y-7,s,c,14);
const poly=(s,c)=>'<polygon points="'+s+'" fill="'+c+'" fill-opacity=".18" stroke="'+c+'" stroke-width="2"/>';
function panel(caption,pic){
 return '<svg viewBox="0 0 360 190" width="100%" role="img" aria-label="'+caption+'">'+pic+label(180,180,caption,D,14)+'</svg>';
}
const ease=p=>p*p*(3-2*p);
const scene=(t,p,done)=>{
 const k=t.scene&&t.scene[0],f=ease(p),stage=Math.min(2,Math.floor(p*3));
 let h='',caption='';
 function title(l,r){return label(16,23,l,C,15,'start')+label(344,23,r,G,15,'end')}
 function chain(a,b,c,op1,op2){
   let s='';
   for(let j=0;j<3;j++){
     const u=10+122*j,color=[C,W,G][j],lit=j<=stage;
     s+=box(u,63,96,57,lit?color:B,.12,7)+label(u+48,98,[a,b,c][j],lit?color:D,18);
     if(j>0)s+=label(u-13,96,'→',lit?G:B,19)+label(u-14,50,[op1,op2][j-1],G,14);
   }
   return s;
 }
 function bars(rows,max){
   return rows.map(([text,value,col],j)=>{
    const y=42+j*46;
    return label(20,y,text,col,15,'start')+box(20,y+9,320,16,B,.15)+box(20,y+9,320*value/max*(.35+.65*f),16,col,.56);
   }).join('');
 }
 if(k==='manifest'){
   const rows={
     '39-2':['东站 x 升','西站 (x−12) 升','两站总量 80 升',46,34],
     '40-0':['蓝绳 x 米','黑绳 (64−x) 米','总长 64 米 · 总价 550 元',26,38],
     '40-1':['甲档 x 人','乙档 (20−x) 人','共 20 人 · 合计 10000 元',8,12],
     '40-2':['甲库 x 吨','乙库 (200−x) 吨','原有 200 吨 · 现有 208 吨',120,80]
   };
   const [a,b,foot,u,v]=rows[t.key],fixed=done?u:Math.round((u+v)*p),other=u+v-fixed;
   const width=300*fixed/(u+v);
   h=title(a,b)+box(30,68,width,39,C,.48)+box(30+width,68,300-width,39,G,.48);
   h+=label(80,57,fixed,C,19)+label(280,57,other,G,19)+dim(30,153,330,'两组总数 '+(u+v),D);
   caption=foot;
 }else if(k==='train'){
   const head=120+200*p,tail=head-100;
   h=title('灯下 10 秒','全车过隧道 20 秒')+box(120,51,100,82,'#758da5',.29)+dim(120,48,220,'300 米',D);
   for(let x=12;x<350;x+=12)h+=line(x,111,x,121,B,3);
   h+=line(10,109,350,109,D,2)+line(10,118,350,118,D,1);
   for(let j=0;j<4;j++){
    const u=tail+25*j;
    h+=box(u,81,24,22,j===3?G:C,.82,3)+box(u+3,85,17,8,'#153242',1,1)+dot(u+6,105,W,3)+dot(u+18,105,W,3);
   }
   h+=line(120,50,120,129,G,2,'4 3')+line(220,50,220,129,W,1.5,'4 3')+dot(120,62,G,5)+dim(tail,151,head,'车长 x',C);
   caption=p===1?'车尾出洞 · 车头走了 300 + x 米':p===.5?'车头刚到出口 · 车尾才离开灯下':p<.5?'观察灯下 · 车尾要走一个车长':'车头已出洞 · 等车尾离开';
 }else if(k==='route'){
   h=title('10 时出发','15 时到站')+line(18,103,338,103,B,4)+line(18,103,18+320*p,103,C,3);
   for(const [dist,name,time] of [[0,'起点','10 时'],[180,'青山','13 时'],[230,'翠湖',''],[300,'绿水','15 时']]){
    const u=18+dist*320/300;
    h+=dot(u,103,dist===230?G:W)+label(u,83,name,dist===230?G:W,14)+label(u,128,time,D,13);
   }
   h+=dim(18,58,18+230*320/300,'x 千米',G)+dim(210,155,18+230*320/300,'50',C)+dim(18+230*320/300,155,338,'70',G)+dot(18+320*p,103,C,8);
   caption='青山到翠湖 50 千米，翠湖到绿水 70 千米';
 }else if(k==='ring'){
   const pos=angle=>[180+122*Math.sin(angle),87-61*Math.cos(angle)];
   const angle=2*Math.PI*p*2;
   h='<ellipse cx="180" cy="87" rx="122" ry="61" stroke="#375468" stroke-width="16" fill="none"/><ellipse cx="180" cy="87" rx="122" ry="61" stroke="#b0c5d2" stroke-width="1" stroke-dasharray="5 7" fill="none"/>';
   // A projected circle: positions are measured in angle, not ellipse arclength.
   const U=pos(angle*190/400),V=pos(-angle*210/400);
   h+=label(180,78,'一圈 600 米',W,17)+label(180,104,'反向出发',D,13)
     +line(180,13,180,38,W,2)+dot(...U,C,7)+dot(...V,G,p===.5||p===1||p===0?4:7)
     +title('甲 190 米/分','乙 210 米/分');
   caption=p===.5?'首次相遇 · 两段弧合成一圈':p===1?'再次相遇 · 合计两圈':p<.5?'同处出发，沿跑道反向跑':'错身后继续跑，再合跑一圈';
 }else if(k==='lever'){
   const length=60-Math.round(p*60),count=done?4:3;
   const angle=clip((count*length-60)/240,-.14,.14);
   const left=180-2.4*length,x=180-144,y=78;
   const slope=u=>y-(u-180)*angle;
   h=title('左侧 '+count+' 个','右端 1 个')+poly('180,78 162,153 198,153',B)+line(x,slope(x),324,slope(324),W,5)+dot(180,78,G,6)
     +dim(180,48,324,'60 厘米',G);
   for(const [u,n,col] of [[left,count,C],[324,1,G]]){
     h+=line(u,slope(u),u,slope(u)+14,col,2);
     for(let j=0;j<n;j++)h+=box(u-10,slope(u)+14+12*j,20,10,col,.66,2);
   }
   h+=label(340,154,'左距 '+length+' 厘米',C,14,'end');
   caption=length*count===60?'两侧平衡 · 重量与距离的乘积相等':length*count>60?'左侧偏重 · 往支点移':'右侧偏重 · 左侧往外移';
 }else if(k==='tariff'){
   const x=done?250:Math.round(p*300),a=Math.min(180,x),b=clip(x-180,0,60),c=Math.max(0,x-240);
   h=title('试用水 '+x+' 方','合计 '+(4.5*a+6*b+8*c)+' 元');
   for(const [i,v,rate,col] of [[0,a,4.5,C],[1,b,6,G],[2,c,8,N]]){
    const y=56+i*42;
    h+=label(15,y,'第'+(i+1)+'档　'+v+' × '+rate+' = '+v*rate+' 元',col,14,'start')+box(15,y+6,330,10,B)+box(15,y+6,330*v/(i===0?180:60),10,col,.72);
   }
   caption='前一档用满，超出的部分才进入下一档';
 }else if(k==='temp'||k==='table'){
   let vals=k==='temp'?[['分钟','0','5','10','15'],['温度 ℃','10','25','40','55']]:[['答对','20','19','18','14'],['答错','0','1','2','6'],['得分','100','94','88','64']];
   const n=Math.min(3,Math.floor(p*4));
   h=title(k==='temp'?'匀速升温':'每题必答',k==='temp'?'相隔 5 分钟':'共 20 题');
   vals.forEach((row,j)=>row.forEach((v,i)=>{
    const x=15+66*i,y=39+39*j;
    h+=box(x,y,64,36,i===n+1?G:B,.14)+label(x+32,y+24,v,i===n+1?G:i?W:C,i?17:14);
   }));
   if(k==='temp')h+=label(180,146,'每隔 5 分钟，升高 15 ℃',C,15);
   caption=k==='temp'?'先求出每分钟的变化量':'看相邻两列，换错一题少几分？';
 }else if(k==='perimeter'||k==='area'||k==='trapezoid'){
   if(k==='trapezoid'){
     const dx=35*(1-f);
     h=poly('32,55 140,55 194,127 32,127',C)+poly((140+dx)+',55 '+(302+dx)+',55 '+(302+dx)+',127 '+(194+dx)+',127',G)
       +label(86,43,'6',C)+label(110,149,'x',C)+label(19,97,'4',C)+label(228+dx,43,'x',G)+label(248+dx,149,'6',G);
     caption='图中两个直角梯形刚好拼成一个长方形';
   }else if(k==='area'){
     // A 2 by 4 strip moves into the new position without changing its area.
     const cx=202-60*f+28*Math.sin(Math.PI*f),cy=64+60*f+10*Math.sin(Math.PI*f);
     h+=box(102,24,80,80,C,.32,0)+box(182,24,40,80,B,.08,0)+box(102,104,80,40,B,.06,0)
       +'<g transform="translate('+cx+' '+cy+') rotate('+(90*f)+')">'+box(-20,-40,40,80,G,.36,0)+'</g>'
       +label(162,17,'原长 6',C,14)+label(93,70,'原宽 x',C,14,'end')+label(293,53,'条带宽 2 厘米',G,13);
     caption='裁下右侧一条，转动后拼到下方';
   }else{
     h=box(84,32,192,128,B,.1,0)+label(180,23,'1.5x',C)+label(180,149,'1.5x',C)+label(68,100,'x',G)+label(292,100,'x',G);
     const sides=[[84,32],[276,32],[276,160],[84,160],[84,32]],dist=[0,192,320,512,640];
     for(let i=0;i<4;i++){
      const [a,b]=sides[i],[u,v]=sides[i+1],j=clip((p*640-dist[i])/(dist[i+1]-dist[i]));
      h+=line(a,b,a+(u-a)*j,b+(v-b)*j,i%2?G:C,3);
     }
     caption='绕一圈共 60 米';
   }
 }else if(k==='calendar'){
   for(let j=0;j<3;j++)for(let i=0;i<5;i++){
    const u=18+65*i,y=24+45*j,col=i===2?[C,G,C][j]:B;
    h+=box(u,y,60,39,col,.18)+label(u+30,y+25,i===2?['x−7','x','x+7'][j]:'·',i===2?col:D,16);
   }
   h+=dot(185,24+stage*45,G,4);caption='同一列向下一行，日期增加 7';
 }else if(k==='digits'){
   h=title('原数','交换后小 18')+label(180,52,'十位　　　　　　个位',D,14);
   h+=box(78,65,72,69,B)+box(210,65,72,69,B)+label(114+132*f,107-28*Math.sin(f*Math.PI),'x',C,30)+label(246-132*f,107+28*Math.sin(f*Math.PI),'1',G,30);
   caption=p<.5?'原数是 10x + 1':'交换后是 10 + x';
 }else if(k==='sequence'){
   h=title('相邻三项','和为 −1701')+chain('x','−3x','9x','× (−3)','× (−3)');caption='同一个负数连续乘两次，乘积为正';
 }else if(k==='cross'){
   // A possible pair of speeds, 18 and 18. Only the sum is determined.
   const j=105+120*p,z=285-120*p;
   h=title('等速示例 · 只看间距',p===1?'9:00':'8:'+String(Math.floor(p*60)).padStart(2,'0'))+line(105,92,285,92,D,2,'4 5')+dim(105,60,285,'全程 x',D)+dot(j,92,C,8)+dot(z,92,G,7);
   if(p===.5||p===1)h+=dim(Math.min(j,z),129,Math.max(j,z),'9 千米',G);
   caption=p===.5?'8:30 · 未相遇，还差 9 千米':p<.75?'相遇前 · 两段路程之和小于全程':p===.75?'两人相遇':p<1?'相遇后 · 两段路程之和超过全程':'相遇后，又拉开了 9 千米';
 }else if(k==='age'){
   h=title('年龄差保持不变','父女共长大相同年数')+label(140,51,'当时',D)+label(278,51,'现在',D);
   for(const [j,r] of [['父亲',['2x','91−x']],['女儿',['(91−x)/3','x']]]){
    const y=j==='父亲'?85:134,col=y===85?C:G;
    h+=label(42,y,j,col)+label(140,y,r[0],col)+label(278,y,r[1],col)+line(186,y-5,226,y-5,B,1)+dot(186+40*f,y-5,col);
   }
   caption='比较同一列的父女年龄差';
 }else if(k==='oil'){
   h=bars([['去年　200 × 40% × x',80*20,C],['今年　225 × 50% × (x − 3)',112.5*17,G]],2000);caption='先算每亩产油量，再乘种植面积';
 }else if(k&&k.startsWith('repeat')){
   const a=k==='repeat1',b=k==='repeat2';
   h=title('小数点对齐','循环部分相同')+label(163,64,a?'10x = 7':b?'100x = 73':'100x = 16',C,19,'end')+
     label(163,103,a||b?'−　x = 0':'− 10x = 1',G,19,'end');
   const digits=a?'.777777…':b?'.737373…':'.666666…';
   h+='<g opacity="'+(1-.85*f)+'">'+label(164,64,digits,C,19,'start')+label(164,103,digits,G,19,'start')+'</g>'+line(68,116,292,116,D,1)+label(180,144,['上下对齐','两式相减','消去相同的尾部'][stage],W);
   caption='小数尾部完全相同，作差就会抵消';
 }else if(['bolt','desk','parts'].includes(k)){
   const [n,unit,first,second,u,v,r]={
     bolt:[22,'人','螺栓','螺母',3,5,2],
     desk:[12,'份','桌面','桌腿',20,400,4],
     parts:[30,'天','甲件','乙件',500,250,1]}[k];
   const count=done?10:Math.round(n*p),q=count*u*r,y=(n-count)*v,max=Math.max(q,y,1);
   h=title(first+'　'+count+unit,second+'　'+(n-count)+unit);
   for(let j=0;j<n;j++){
     const x=14+332*j/n;
     h+=box(x,35,332/n-3,14,j<count?C:G,.64,1.5);
   }
   const rows=[[first+'对应需要的'+second,q,C],['实际生产的'+second,y,G]];
   rows.forEach(([name,value,col],i)=>{
     const bottom=86+i*49;
     h+=label(14,bottom-8,name,col,14,'start')+label(346,bottom-8,value,col,15,'end')+box(14,bottom,332,13,B,.15)+box(14,bottom,332*value/max,13,col,.64);
   });
   caption=q===y?'刚好配套 · 两边数量相同':k==='desk'?'每份木材 1 立方米 · 比较所需和实际桌腿数':q>y?second+'不足，试着减少左边的分配':second+'有剩余，试着增加左边的分配';
 }else if(k==='wins'||k==='integer'){
   const n=k==='wins'?10:14,w=done&&n===10?6:Math.round(n*p),lose=n-w;
   h=title('胜 '+w+' 场','负 '+lose+' 场');
   for(let j=0;j<n;j++)h+=dot(22+316*j/(n-1),49,j<w?C:G,9);
   h+=label(90,86,'胜场得分',C,15)+label(270,86,'负场得分',G,15)+label(90,124,2*w,C,30)+label(270,124,lose,G,30);
   if(n===10)h+=label(180,118,'+',D,26);
   else h+=label(180,118,2*w>lose?'＞':'＜',D,24);
   caption=n===10?'共 '+(n+w)+' 分 · 目标 16 分':'胜负场数必须取整数 · 试一试 4 胜和 5 胜';
 }else if(k==='plug'){
   h=title('已知 y = 4','代回原式');
   for(let j=0;j<3;j++)for(let i=0;i<4;i++){
     const pos=j*4+i,x=21+pos*26+(j*5);
     h+=dot(x,65,pos<7||p<.5?C:G,10);
     if(pos>=7&&p>=.5)h+=line(x-6,71,x+6,59,W,2);
   }
   h+=label(180,119,p<.5?'3 组，每组 4 个':'留下 7 个，去掉的就是 x',W,17);
   caption='3 × 4 减去多少等于 7？';
 }else if(k==='seal'||k==='twice'){
   const a=k==='seal'?1:3;
   h=title(k==='seal'?'两盒同样多':'乙队的两倍',k==='seal'?'共 17 个':'共 27 个');
   for(let j=0;j<2;j++){
     const u=21+110*j;
     h+=box(u,52,89,75,C,.19,8)+label(u+44,100,'x',C,30)+line(u+8,63,u+81,63,C,2);
   }
   for(let j=0;j<a;j++)h+=dot(255+30*j,89-38*(1-f),G,12);
   h+=dim(22,153,330,'2 份和 '+a+' 个散球',G);
   caption='额外的球只加一次';
 }else if(k==='work'||k==='staff'||k==='partial'){
   const [l,r,L,R,end,goal]={
     work:['甲队','乙队','x / 12','x / 24',2/3,1],
     staff:['前 4 小时','后 8 小时','4x','8(x+2)',8/40,1],
     partial:['前 2 小时','后 8 小时','2x','8(x+5)',4/80,.75]
   }[k];
   const u=k==='work'?p*end:Math.min(p*goal,end),v=p*goal-u;
   h=title(l,r)+label(18,55,L,C,18,'start')+label(342,55,R,G,18,'end')+box(20,82,320,28,B,.2)+box(20,82,u*320,28,C,.56,1)+box(20+u*320,82,320*v,28,G,.56,1);
   h+=dim(20,143,20+320*goal,k==='partial'?'完成 3/4':k==='work'?'整项工程 = 1':'40 人时',W);
   if(goal<1)h+=label(298,101,'未做',D,13);
   caption=k==='work'?'两队同时开始，效率不同':'先算第一段，再把新增人员计入第二段';
 }else if(['ac','sale','swim'].includes(k)){
   const v=k==='ac'?Math.round(p*10):k==='sale'?Math.round(60+p*140):Math.round(40*p);
   const cost=k==='ac'?[3000+320*v,2600+400*v]:k==='sale'?[v>=100?v-50:v,round(v*.6)]:[120+15*v,20*v];
   h=title((k==='ac'?'使用 '+v+' 年':k==='sale'?'原价 '+v+' 元':'游 '+v+' 次'),'试一试');
   for(let j=0;j<2;j++){
     const y=64+j*56,col=j?G:C,s=k==='ac'?['甲','乙']:k==='sale'?['满减','六折']:['办证','不办证'];
     h+=label(20,y,s[j]+'　'+cost[j]+' 元',col,16,'start')+box(20,y+9,320*cost[j]/[6600,150,800][['ac','sale','swim'].indexOf(k)],15,col,.58);
   }
   caption=cost[0]===cost[1]?'两种费用相等':'相差 '+round(Math.abs(cost[0]-cost[1]))+' 元';
 }else if(k==='wateruse'){
   h=bars([['漫灌　x 吨',1,C],['喷灌　漫灌的 25%',.25,G],['滴灌　漫灌的 15%',.15,N]],1);caption='三块田共用水 420 吨';
 }else if(k==='profit'){
   h=title('盈利 20%','亏损 20%')+chain('进价甲','60 元','进价乙','×1.2','÷0.8');
   caption='同一个售价，对应两个不同的进价';
 }else if(k==='price'){
   h=title('进价 80 元','标价 x 元')+chain('进价','售价','标价','×1.2','÷0.8');caption='从两头出发，都能算出实际售价';
 }else if(k==='markup'){
   h=title('先加价','再打折')+chain('x','标价','224 元','×1.4','×0.8');caption='第二次变化以标价为基准';
 }else if(k==='grow'){
   h=bars([['上月　x 小时',1,C],['本月　原来的 120%',1.2,G]],1.2)+line(287,37,287,126,D,1,'4 3');caption='先找出哪一个月代表 100%';
 }else if(k==='quantity'){
   h=title('每个便宜 20%','总额不变');
   const w=180/(1-.2*f),ht=95*(1-.2*f);
   h+=box(64,48,180,95,D,.15)+box(64,143-ht,w,ht,C,.25)+label(50,98,'单价',D,14,'end')+label(64+w/2,159,'销量',D,14)+label(64+w/2,110,'总额 = 1000 元',C);
   caption='单价下降，为了保持总额，销量要增加';
 }else return '';
 return panel(caption,h);
};
// One move per frame. The two sides stay aligned while the pupil scrubs the operation.
const moves={
 '39-0':['两边都加 3','两边都除以 2'],
 '39-1':['两边都加 x','合并两个同类项','两边都除以 3'],
 '14-0':['两边都减 7','抵消一对相反数'],
 '14-1':['两边都除以 (−5)','负数除以负数为正'],
 '14-2':['两边都乘 4','两边都加 2'],
 '15-0':['2 乘到括号里的两项','两边都加 6','两边都除以 2'],
 '15-1':['两边都乘 2','两边都减 1'],
 '15-2':['两边减 2x，再加 7','左右各自合并'],
 '15-3':['每一项都乘 6','负号也要分配','两边各加两次 2','把同类项合并','两边都除以 3'],
 '15-4':['−2 分别乘 x 和 −1','合并 5 与 2','两边都减 7','两边都除以 (−2)'],
 '30-0':['每一项都乘 3','2 + 6 = 8','两边都减 8'],
 '30-1':['两边都乘 2','−2 × (−3) = 6','两边都减 14','两边都除以 (−2)'],
 '30-2':['2 乘到括号里的两项','两边都加 2','两边都减 2x','合并后两边除以 4'],
 '31-0':['每一项都乘 10','3 乘到括号里的两项','两边减 5x，再加 6','两边都除以 (−2)'],
 '31-1':['先去里面的括号','再把 −2 乘进去','两边都加 7','两边都除以 2'],
 '31-2':['每一项都乘 6','−2 × (−1) = 2','两边加 4x，再加 3','左右分别合并','两边都除以 25']
};
function transform(t,j,p){
 const result='x='+FWLinear.show(FWLinear.equation(t.eq).x);
 const path=[t.eq,...t.steps,result],name=moves[t.key][j];
 const first=path[j].replaceAll('-','−').replaceAll('*','×').split('=');
 const next=path[j+1].replaceAll('-','−').replaceAll('*','×').split('=');
 const progress=(a,b)=>ease(clip((p-a)/(b-a)));
 const out=progress(.5,1);
 const alpha=(u,s)=>'<g opacity="'+u+'">'+s+'</g>';
 const blend=(x1,y1,x2,y2,u)=>[x1+(x2-x1)*u,y1+(y2-y1)*u];
 const stamp=(x,y,s,c=W)=>label(x,y,s,c,Math.min(23,222/s.length));
 const row=(side,y)=>stamp(92,y,side[0],C)+stamp(180,y,'=',W)+stamp(268,y,side[1],G);
 const arrow=(a,b,x,y,u,col)=>{
   const [e,f]=blend(a,b,x,y,u);
   return line(a,b,e,f,col,1.5)+dot(e,f,col,3);
 };
 const five=t.key==='15-3';
 let h='',caption=name;
 if(five&&j===0){
   const frac=(x,n,d,col)=>label(x,26,n,col,18)+line(x-27,32,x+27,32,col,1.5)+label(x,52,d,col,17);
   const part=(x,factor,c,u)=>arrow(x,58,x,105,progress(u,u+.28),c)+alpha(progress(u,u+.22),box(x-37,67,74,28,'#193847',1)+label(x,87,factor,c,16));
   h=frac(63,'2x−1',3,C)+label(118,39,'−',R,24)+frac(176,'x+2',6,C)+label(235,40,'=',W,23)+label(295,40,'1',G,22);
   h+=part(63,'6÷3 = 2',C,0)+part(176,'6÷6 = 1',C,.16)+part(295,'1×6 = 6',G,.32);
   h+=alpha(out,label(63,139,'2(2x−1)',C,21)+label(118,139,'−',R,22)+label(176,139,'(x+2)',C,21)+label(235,139,'=',W,22)+label(295,139,'6',G,22));
   caption='同乘 6 · 右边的 1 也要乘';
 }else if(five&&j===1){
   h=stamp(68,36,'2(2x−1)',C)+stamp(170,36,'−(x+2)',R)+stamp(250,36,'=')+stamp(305,36,'6',G);
   for(const [x,u,v,s,c,a] of [[38,30,57,'4x',C,0],[38,83,57,'−2',C,.14],[142,142,57,'−x',R,.29],[142,196,57,'−2',R,.43]]){
     const d=progress(a,a+.39);
     h+=arrow(x,48,u,112,d,c)+alpha(d,stamp(u,140,s,c));
   }
   h+=alpha(out,stamp(250,140,'=')+stamp(305,140,'6',G));
   caption='第二组乘 −1 · 正 2 变成负 2';
 }else if(five&&j===2){
   const k=progress(.04,.93),r=progress(.10,.99);
   h=stamp(40+18*k,93,'4x',C)+stamp(121-8*k,93,'−x',C)+stamp(200-25*k,93,'=')+stamp(242-20*k,93,'6',G);
   for(let [u,v,d,side] of [[80,266,k,-1],[159,313,r,1]]){
     const x=u+(v-u)*d,y=93+side*56*Math.sin(Math.PI*d);
     h+=label(x,y,d<.5?'−2':'+2',d<.5?R:G,23);
   }
   caption='两边各加两次 2 · 左边的两项被抵消';
 }else if(five&&j===3){
   h=stamp(47,37,'4x',C)+stamp(115,37,'−x',C)+stamp(180,37,'=')+stamp(224,37,'6',G)+stamp(268,37,'+2',G)+stamp(316,37,'+2',G);
   for(const u of [47,115,224,268,316])h+=arrow(u,50,u<180?92:268,111,progress(.05,.74),u<180?C:G);
   h+=alpha(out,row(next,140));
   caption='4 个 x 减 1 个 x，右边 6 加 2 加 2';
 }else{
   h=row(first,38);
   const col=progress(.03,.55);
   for(const [x,c] of [[92,C],[268,G]])h+=arrow(x,50,x,111,col,c);
   const w=Math.min(300,Math.max(110,18*name.length+24));
   h+=alpha(.55+col*.45,box(180-w/2,65,w,34,'#203848',1,8)+label(180,88,name,W,16));
   h+=alpha(out,row(next,138+8*(1-out)));
   caption=j===path.length-2?'系数变成 1 · 下一步代回原式':'等式两边仍然相等';
 }
 return panel(caption,h);
}
window.FWChange={draw:transform,has:(t,j)=>Boolean(moves[t.key]?.[j])};
window.FWLessonScene=scene;
})();
