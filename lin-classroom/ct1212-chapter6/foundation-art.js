// All diagrams use the same angle origin and positive counterclockwise convention.
window.FoundationArt=(()=>{
 const {cos,sin,round,abs,PI,min,max}=Math,D=PI/180;
 const {disk,oval,line,linear,glow,rect,grad,paint}=Gallery;
 const G='#ffcf77',B='#7bd8ff',T='#8ff3d3',W='#f2fbff',S='#95b6d5',M='#cdb4ff';
 const mix=(a,b,t)=>a+(b-a)*t,rad=(x,y,r,a)=>[x+r*cos(a*D),y-r*sin(a*D)];
 function draw(c,id,q,t,show,hint){
  const txt=(x,y,s,col=W,size=18,w=600)=>{
    c.font=w+' '+size+'px "PingFang SC","Microsoft YaHei",system-ui,sans-serif';c.fillStyle=col;
    c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y)
  };
  const badge=s=>txt(200,248,s,T,16);
  const dot=(x,y,col)=>{glow(c,x,y,15,col+'6e');disk(c,x,y,5,col,'#091f37',1.7)};
  function arrow(x,y,a,col){
    paint(c,[[x,y],rad(x,y,12,a+158),rad(x,y,12,a-158)],col)
  }
  function edge(x,y,r,a,col,letter,end=false,w=3){
    const p=rad(x,y,r,a);line(c,[[x,y],p],col,w);
    if(end)arrow(...p,a,col);
    if(letter)txt(...rad(x,y,r+16,a),letter,col)
  }
  function arc(x,y,r,a,b,col,w=3,fill=true){
    c.beginPath();c.arc(x,y,r,-a*D,-b*D,true);
    if(fill){c.lineTo(x,y);c.closePath();c.fillStyle=col+'24';c.fill();c.beginPath();c.arc(x,y,r,-a*D,-b*D,true)}
    c.lineWidth=w;c.strokeStyle=col;c.stroke()
  }
  c.lineCap=c.lineJoin='round';
  if(id==='surface'){
   const y=120,x=200,r=79;
   if(q==='sphere'){
    const g=grad(c.createRadialGradient(171,75,2,x,y,100),['#f7ffff','#9deafa','#3b9dde','#19436c','#101d42']);
    glow(c,x,y,145,'#58d1fd55');disk(c,x,y,99,g,'#abf6ff',1.6);
    for(let i=-2;i<=2;i++)oval(c,x,y+i*35,98*Math.sqrt(1-(i*35/99)**2),12,'','#d6ffff51');
    badge(show?'弯曲的表面没有平的底面':'看球的整个表面');return
   }
   const cone=q==='cone',theta=cone?.29:(75-64*t)*D,ry=r*sin(theta),d=cos(theta)*(cone?176:134)/2;
   const y1=y-d,y2=y+d;
   const blue=linear(c,120,0,280,0,'#126097','#52b7dc','#abf5ff','#3885bd','#204273');
   const gold=linear(c,x-r,y1-ry,x+r,y1+ry,'#ffc161','#fff4b7','#e39a41');
   c.setLineDash([4,5]);oval(c,x,y2,r,ry,'',G,2);c.setLineDash([]);
   if(cone){
    const z=min(.999,ry/(2*d)),a=Math.asin(z),s=r*cos(a);
    c.beginPath();c.moveTo(x,y1);c.lineTo(x+s,y2-ry*z);c.ellipse(x,y2,r,ry,0,-a,PI+a);c.closePath();c.fillStyle=blue;c.fill();c.strokeStyle=B;c.lineWidth=1.5;c.stroke();
    c.setLineDash([4,5]);oval(c,x,y2,r,ry,'',G,1.7);c.setLineDash([]);
    c.beginPath();c.ellipse(x,y2,r,ry,0,0,PI);c.strokeStyle=G;c.lineWidth=2.6;c.stroke();
    if(show){line(c,[[256,y2+ry*.7],[293,183],[313,183]],G,2);txt(342,183,'底面',G)}
    badge('只看围成圆锥的面')
   }else{
    c.beginPath();c.ellipse(x,y2,r,ry,0,0,PI);c.lineTo(x-r,y1);c.lineTo(x+r,y1);c.fillStyle=blue;c.fill();
    c.beginPath();c.ellipse(x,y2,r,ry,0,0,PI);c.strokeStyle=G;c.lineWidth=2.5;c.stroke();
    oval(c,x,y1,r,ry,gold,'#fff1c2',2);
    line(c,[[153,y1],[104,46],[82,46]],G,1.6);dot(153,y1,G);txt(54,46,'底面',G);
    const Y=y2+ry*.94-d*.78;line(c,[[229,Y],[302,163],[319,163]],T,1.6);dot(229,Y,T);txt(348,163,'侧面',T);
    badge('转动圆柱，面本身的形状不变')
   }
  }else if(id==='point'){
   line(c,[[30,160],[370,92]],G,3);line(c,[[85,34],[315,218]],B,3);
   txt(371,73,'a',G);txt(322,201,'b',B);
   const x=q==='both'?200:q?95:t<.4?82:mix(82,200,(t-.4)/.6),y=126-(x-200)*.2-(q?0:80*max(1-t/.4,0));
   if(q==='both'){dot(115,143,G);txt(115,167,'M',G);dot(135,74,B);txt(159,61,'N',B)}
   dot(x,y,W);txt(x+6,y+(q||t>.34?-22:22),'P',W,21);
   if(show||hint){glow(c,x,y,26,'#ffffff9e');disk(c,x,y,13,'',W,1.5)}
   badge(q?(show?(q==='both'?'P 是两条直线的交点':'点 P 在直线 a 上'):'看哪条直线经过这个点'):t===1?'点 P 到达交点':t>=.4?'P 沿直线 a 移动':'点 P 在两条直线外')
  }else if(id==='ray'){
   const x=118,y=123,r=164,f=q==='right'?1:q==='left'?(show?-1:0):2*t-1;
   line(c,[[x,y],[x+r,y]],W,3.7);
   if(f){
    const a=f<0?180:0,u=f<0?x:x+r,v=u+(f<0?-1:1)*abs(f)*91;
    line(c,[[u,y],[v,y]],G,3);
    if(abs(f)===1)arrow(v,y,a,G)
   }
   for(const [X,L] of [[x,'A'],[x+r,'B']]){dot(X,y,W);txt(X,y+30,L)}
   if(q==='left'){
    for(const [X,L] of [[58,'甲'],[200,'乙'],[342,'丙']]){
     c.setLineDash([2,5]);line(c,[[X,y],[X,94]],S);c.setLineDash([]);dot(X,y,L==='甲'&&show?T:M);txt(X,76,L,L==='甲'&&show?T:M)
    }
   }
   const p=f>0?x:x+r;
   if(f&&(show||hint||!q)){disk(c,p,y,10,'',T,2);txt(p,181,'端点',T,15)}
   badge(q&&!show?(q==='left'?'从 B 出发，经过 A':'箭头表示向这个方向无限延伸'):f===1?'射线 AB':f===-1?'射线 BA':f===0?'线段 AB':'沿原方向延长')
  }else if(id==='rays'){
   const count=q==='count',yy=q?(count&&(hint||show)?51:123):132;
   const coord=q?[62,154,246,338]:[166,268],labels=q?'ABCD':'BC';
   const beam=(start,y,sign,col,weight=4)=>{
     const end=sign===1?384:16;
     const h=weight>5?10:7,base=end-sign*(h+7);
     line(c,[[start,y],[base,y]],col,weight);
     paint(c,[[end,y],[base,y-h],[base,y+h]],col);dot(start,y,col)
   };
   line(c,[[16,yy],[384,yy]],S,1.7);
   if(!q){
     const x=46+300*t,atB=abs(x-166)<.01,right=x>166;
     beam(166,yy,1,G,8);
     if(!atB)beam(166,yy,right?1:-1,B,3);
     txt(200,36,atB?'P 和 B 在同一个位置':right?'同一端点，方向相同':'同一端点，方向相反',W,18);
     c.setLineDash([3,4]);line(c,[[x,yy],[x,yy+41]],B,1.6);c.setLineDash([]);
     disk(c,x,yy,10,'',B,2.4);txt(x,yy+56,'P',B,22);
     badge(atB?'还需要另一个点确定方向':right?'射线 BP 与射线 BC 重合':'把 P 拖到 B 的右边试试')
   }else if(!count){
     if(hint||show)beam(coord[1],yy,1,G,5);
     if(show)beam(coord[1],yy,1,B,2.4);
     txt(200,49,'A、B、C、D 依次在同一条直线上',W,17);
     if(show||hint)txt(coord[1],yy+36,'端点',G,16);
     badge(show?'端点相同，方向相同':'先找端点，再看方向')
   }else{
     if(hint||show){
       for(const [i,x] of coord.entries()){
         const y=85+i*39;
         c.setLineDash([2,5]);line(c,[[x,yy+8],[x,y]],S,1.3);c.setLineDash([]);
         if(!show&&i>0){txt(x,y,'？',W,18);continue}
         if(i!==0)beam(x,y,-1,B,3);
         if(i!==3)beam(x,y,1,G,3);
         dot(x,y,W)
       }
     }
     badge(show?'1 ＋ 2 ＋ 2 ＋ 1 ＝ 6（条）':hint?'换一个端点，接着数':'四点共线，同一条射线只数一次')
   }
   coord.forEach((x,i)=>{dot(x,yy,W);txt(x,yy-25,labels[i],W,20)})
  }else if(id==='parts'){
   const four=q==='four',n=q?(four?4:3):2+round(2*t),len=four?5:q?6:24/n;
   const x=i=>34+332*i/n,y=134,labels=['','','AMB','AMNB','AMNPB'][n];
   const bar=(a,b,pos,sign,str,col)=>{
     line(c,[[x(a),pos+sign*9],[x(a),pos],[x(b),pos],[x(b),pos+sign*9]],col,2);
     txt((x(a)+x(b))/2,pos-sign*19,str,col,18)
   };
   const start=four?1:0,end=q?start+2:n;
   bar(start,n,54,1,(four?'MB':'AB')+' ＝ '+(four?15:q?18:24)+' 厘米',B);
   for(let i=0;i<n;i++){
     const mid=(x(i)+x(i+1))/2,col=q&&i>=start&&i<end?G:q?S:[B,G,T,M][i];
     line(c,[[x(i),y],[x(i+1),y]],col,5);
     line(c,[[mid-3,y+7],[mid+3,y-7]],W,2);
     if(show||!q)txt(mid,y-20,len+' 厘米',col,15);
     else if(hint&&i>=start)txt(mid,y-20,'第 '+(i+1-start)+' 份',T,14)
   }
   for(let i=0;i<=n;i++){
     const col=!i||i===n?W:T;dot(x(i),y,col);txt(x(i),y+24,labels[i],col,19)
   }
   if(q)bar(start,end,186,-1,(four?'MP':'AN')+' ＝ '+(show?len*2+' 厘米':'？'),G);
   else txt(200,207,(n-1)+' 个分点，分成 '+n+' 份',W,19);
   badge(!q?'每份一样长':show?(four?'15 ÷ 3 × 2 ＝ 10（厘米）':'18 ÷ 3 × 2 ＝ 12（厘米）'):'相同的短斜线表示线段等长')
  }else if(id==='names'){
   const k=q==='top'?1:q?0:round(t*2),a=[0,39,0][k],b=[39,105,105][k];
   const x=149,y=205;
   arc(x,y,73,a,b,G);arc(x,y,51,a,b,G,1.3,false);
   [0,39,105].forEach((d,i)=>edge(x,y,171,d,(a===d||b===d)?G:S,'ABC'[i],true));
   dot(x,y,T);txt(x-13,y+17,'O',T,21);
   if(k===1)txt(...rad(x,y,34,72),'1',G,15);
   if(hint||show)disk(c,x,y,12,'',T,1.8);
   badge(q&&!show?'顺着金色的两条边读':['∠AOB ＝ ∠BOA','∠BOC ＝ ∠COB','∠AOC ＝ ∠COA'][k])
  }else if(id==='measure'){
   const x=200,y=207,r=174,left=q==='left',a=q?(left?50:60):round(t*180),angle=left?180-a:a;
   c.beginPath();c.arc(x,y,r,PI,2*PI);c.fillStyle='#64c7ff16';c.fill();
   arc(x,y,r,0,180,'#bcd7ea',1.4,false);arc(x,y,r-61,0,180,'#86bbcc',1,false);
   for(let i=0;i<=180;i++){
    edgeTick(i,r,i%10===0?17:i%5===0?11:6);
    if(i%10===0){
     const v=i===a&&(show||hint),large=i===0||i===180;
     txt(...rad(x,y+(large?14:0),r-(large?35:29),i),180-i,left&&(v||large)?G:W,large?14:11.8);
     txt(...rad(x,y+(large?14:0),r-(large?60:49),i),i,!left&&(v||large)?G:B,large?14:11);
    }
   }
   function edgeTick(i,len,n){line(c,[rad(x,y,len,i),rad(x,y,len-n,i)],S,i%10===0?1.7:.7)}
   line(c,[[17,y],[383,y]],S,1.5);
   if(angle)arc(x,y,90,left?a:0,left?180:a,G,2);
   edge(x,y,186,left?180:0,G,'',true,3);
   edge(x,y,116,a,T,'',false,3);
   line(c,[rad(x,y,155,a),rad(x,y,187,a)],T,2.8);
   dot(x,y,T);txt(x,y+16,'O',T,14);
   if(hint||show||!q)disk(c,...rad(x,y+14,left?139:114,left?180:0),10,'',G,1.9);
   badge(q&&!show?'看底边指向哪边的 0':angle+'°')
  }else if(id==='units'){
   const sec=q==='second',v=sec?12:q?24:round(t*60),unit=sec?'秒':'分';
   txt(200,34,sec?'1′ ＝ 60″':'1° ＝ 60′',W,25);
   for(let i=0;i<60;i++){
    const x=29+(i%10)*34.4,y=68+Math.floor(i/10)*22;
    c.beginPath();c.roundRect(x,y,30,18,4);c.fillStyle=i<v?T:'#294469';c.fill()
   }
   txt(200,217,'每格 1 '+unit+'　·　每行 10 '+unit,S,15);
   badge(q&&!show?(sec?'12″ 占一整分的几分之几？':'取一度的十分之四'):v+(sec?'″':'′')+' ＝ '+v+' ÷ 60 '+(sec?'分':'度'))
  }else if(id==='compare'){
   const u=q&&!show&&!hint?0:t;
   const wide=q==='same'?39:68;
   for(let i=0;i<2;i++){
    const x=mix(i?246:40,135,u),y=mix(i?163:197,200,u),a=i?wide:39,col=i?G:B,r=i?99:157;
    arc(x,y,i?51:73,0,a,col,2.4);edge(x,y,r,0,col,'',true);edge(x,y,r,a,col,'',true);
    dot(x,y,col);txt(...rad(x,y,r+16,a),i?'乙':'甲',col)
   }
   badge(u===1?(wide===39?'两条边都重合':'看上方的两条边'):'蓝色是甲角，金色是乙角')
  }else if(id==='split'||id==='scale'){
   const div=q==='div',multi=id==='scale',n=div?7:multi?(q?5:1+round(4*t)):3,A=div?360:multi?(21+17/60)*n:q==='two'?105:120;
   const x=div?200:169,y=div?119:203,r=div?102:157;
   const angles=multi?Array.from({length:n+1},(_,i)=>A*i/n):[0,A/3-(q?0:20*(1-t)),2*A/3+(q?0:10*(1-t)),A];
   for(let i=0;i<n;i++){
    const a=angles[i],b=angles[i+1],col=q==='two'&&i<2?G:[B,G,T,M,B,G,T][i];
    arc(x,y,r-12,a,b,col,2.2);edge(x,y,r,a,W,multi?'':'ABC'[i],false,1.8);
    if(!multi&&(!q||show))txt(...rad(x,y,102,(a+b)/2),round(b-a)+'°',col,15);
    if(div)txt(...rad(x,y,67,(a+b)/2),i+1,col,15)
   }
   edge(x,y,r,A,W,multi?'':'D',false,1.8);dot(x,y,W);
   if(!multi)txt(x-6,y+17,'O');
   if(multi)badge(div?(show?'360° ÷ 7 ≈ 51°26′':'共 360°，精确到分'):q&&!show?'共五份，每份 21°17′':n+' 份　'+(21*n)+'° '+(17*n)+'′ ＝ '+(21*n+Math.floor(17*n/60))+'° '+(17*n%60)+'′');
   else badge(q?(q==='two'?'OB、OC 三等分 ∠AOD':'三个小角相等'):t===1?'三份都相等':'已有三份，大小相等吗？')
  }else if(id==='equal'){
   const sup=q==='supp',a=sup?48:q?32:10+round(t*70),b=sup?180:90;
   for(let i=0;i<2;i++){
    const x=sup?105+i*190:43+i*190,y=sup?166:187,r=sup?83:120;
    arc(x,y,r,0,a,B);arc(x,y,r,a,b,G);
    [0,a,b].forEach(u=>edge(x,y,r+8,u,W,'',false,1.6));
    dot(x,y,W);
    if(a>=22||q)txt(...rad(x,y,r*.68,a/2),a+'°',B,15);
    if(q||b-a>15)txt(...rad(x,y,r*.66,(a+b)/2),show||!q?b-a+'°':i+1,G,16);
    txt(x+(sup?0:57),y+24,b+'°',S,15)
   }
   badge(q&&!show?'两块蓝色角的度数相同':b+'° − '+a+'° ＝ '+(b-a)+'°')
  }
 }
 return {draw}
})();
