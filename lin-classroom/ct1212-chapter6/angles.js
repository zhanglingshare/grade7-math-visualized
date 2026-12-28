(()=>{
'use strict';
const $=id=>document.getElementById(id),stage=$('stage'),actions=$('actions'),slider=$('height'),flip=$('flip');
const {min,max,abs,round}=Math;
const {ctx,paint,line,disk,glow,linear,gallery}=Gallery;
const qs=new URLSearchParams(location.search), lab=qs.get('from')==='lab';
const topic=Object.keys(AngleBooks).includes(qs.get('topic'))?qs.get('topic'):'count';
const book=AngleBooks[topic], count=book.tasks.length;
const back=(lab?'../ct1217-chapter6-3d/':'./')+'#anglesLesson';
const key='lin6-angles-'+topic+'-v1';
const get=()=>{try{let n=Number(localStorage.getItem(key));return Number.isInteger(n)&&n>0&&n<=count?n:0}catch(_){return 0}};
const save=k=>{try{localStorage.setItem(key,String(max(get(),k)))}catch(_){}};
const icon=id=>'<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#'+id+'"/></svg>';
const voice=makeLinNarrator(),say=(txt,play=true)=>voice.line(txt,[7],play);
let auto=lab;
try{auto=auto||sessionStorage.getItem('lin6-start-form')==='1';sessionStorage.removeItem('lin6-start-form')}catch(_){}
$('exit').href=back;
if(lab)$('exit').querySelector('span').textContent='实验室';
$('topic').textContent=book.title;$('chapter').textContent=book.section;
document.title=book.section+' · '+book.title+' · 林老师数学教室';
$('portrait').querySelector('img').onerror=e=>e.target.hidden=true;
function leave(href){stop();voice.stop();try{sessionStorage.setItem('lin6-start-form','1')}catch(_){}location.href=href}
const ice='#73ffed',blue='#99c8ff',gold='#ffd17d',white='#f3faff',dull='#acc4d9',faint='#7aabd64a';
let n,q,lo,hi,pos,solved,drag=null,marks=new Set(),frame=0,step=1;
let W,H,room,cx,breadth,c,L,R,U,F,pointerMap;
const clamp=(x,a,b)=>max(a,min(b,x)),nice=x=>String(x).replace('-','−');
function fit(){
 W=stage.clientWidth;H=stage.clientHeight;
 const wide=$('intro').offsetLeft>0&&getComputedStyle($('intro')).position==='absolute';
 room=max(1,H-$('tools').offsetHeight-12);
 breadth=min(W*(wide?.59:.99),1020);cx=W*(wide?.65:.5);if(!W||!H)return;
 gallery($('sky'),$('lesson').clientWidth,$('lesson').clientHeight,
 {cx,deck:$('lesson').clientHeight*2,cy:stage.offsetTop+room/2,span:max(room,W*.52),wide});draw()
}
function txt(str,x,y,col=white,size=1,w=680,align='center'){
 c.font=round(w/100)*100+' '+max(10,round(F*size))+'px system-ui,"Noto Sans CJK SC","Microsoft YaHei",sans-serif';
 c.textBaseline='middle';c.textAlign=align;c.lineJoin='round';c.lineWidth=4;c.strokeStyle='#071932dc';
 c.strokeText(str,x,y);c.fillStyle=col;c.fillText(str,x,y)
}
function dash(x,y,u,v,color=faint,sw=1){
 c.save();c.setLineDash([3,4]);line(c,[[x,y],[u,v]],color,sw);c.restore()
}
function lamp(x,y,col,r=1){
 let s=F*.46*r;
 glow(c,x,y,s*3.1,col+'69');disk(c,x,y,s+1.5,'#072039',col,1.5);disk(c,x,y,s*.72,col);disk(c,x-1,y-1,s*.29,white)
}
function draw(){
 if(!W||!H||!q)return;
 c=ctx($('scene'),W,H);c.lineCap='round';c.lineJoin='round';
 U=min(room,breadth*.98,590);F=clamp(min(breadth/23,U/15),11,23);
 L=cx-breadth*.5+F*2.05;R=2*cx-L;
 c.save();c.translate(0,(room-U)*.5);
 const w=breadth*.96,h=U*.96; c.beginPath();c.roundRect(cx-w/2,U*.02,w,h,Math.min(25,.08*h));
 c.fillStyle=linear(c,0,0,0,U,'#081c35db','#102d43e6','#081b33ef');c.fill();
 c.strokeStyle='#7cd9e632';c.lineWidth=1;c.stroke();c.clip();
 const inc=max(18,(R-L)/14);for(let x=cx-Math.ceil(w/(2*inc))*inc;x<cx+w/2;x+=inc)
 for(let y=U*.5-Math.ceil(h/(2*inc))*inc;y<U;y+=inc)disk(c,x,y,1,'#9ce9fc23');
 pointerMap=null;
 const scene=plots[topic](); c.restore();return scene
}
const rad=Math.PI/180;
const dir=(o,a,r)=>[o[0]+r*Math.cos(a*rad),o[1]-r*Math.sin(a*rad)];
const arg=(o,x,y)=>Math.atan2(o[1]-y,x-o[0])/rad;
const deg=v=>String(Math.round(v*10)/10)+'°';
const minor=(a,b)=>Math.min(abs(a-b)%360,360-abs(a-b)%360);
const fmt=x=>abs(x-round(x))<1e-8?String(round(x)):'≈'+(Math.round(x*10)/10);
function curve(o,r,a,b){
 const steps=max(2,Math.ceil(abs(b-a)/2));
 return Array.from({length:steps+1},(_,i)=>dir(o,a+(b-a)*i/steps,r))
}
function sector(o,r,a,b,col,fill=.14,sw=2.25){
 const p=curve(o,r,a,b);
 if(fill){c.save();c.globalAlpha=fill;paint(c,[o,...p],col);c.restore()}
 line(c,p,col,sw)
}
function ray(o,a,r,col,name='',sw=2.1,extra=1){
 const last=dir(o,a,r),e=dir(o,a,r-F*.65);
 line(c,[o,e],col,sw);paint(c,[last,dir(e,a+90,F*.265),dir(e,a-90,F*.265)],col);
 if(name)txt(name,...dir(o,a,r+F*extra),col,.94)
}
function origin(o){
 disk(c,...o,F*.27,white,'#071731',1.5);txt('O',o[0]-F*.65,o[1]+F*.82,dull,.9)
}
function arcScale(o,r,lo=0,hi=180){
 line(c,curve(o,r,lo,hi),faint);
 for(let j=lo;j<=hi;j+=5)line(c,[dir(o,j,r),dir(o,j,r-(j%30===0?8:j%10===0?5:3))],j%30===0?'#99c6cf96':faint,1)
}
function title(label,sub=''){
 txt(label,cx,U*.103,gold,1.08);
 if(sub)txt(sub,cx,U*.902,ice,.92,580)
}
function tally(choices){
 const d=min(F*3.1,(R-L)/(choices.length-.5));
 choices.forEach((s,i)=>{
  const x=cx+(i-(choices.length-1)/2)*d,y=U*.899;
  if(marks.has(i))disk(c,x,y,F*1.06,'#1f655d','#71ecd3',1.2);
  txt('∠'+s[0]+'O'+s[1],x,y,i===pos?gold:marks.has(i)?ice:dull,.686)
 })
}
const pairNames=['AB','AC','AD','BC','BD','CD'];
const pairs=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];
const plots={};
plots.count=()=>{
 const extra=n>=3, angles=[0,25,90,115,...extra?[n===3?150:pos]:[]];
 const r=min((R-L)/(extra?2.22:1.76),U*.492),o=[cx-(extra?.035:.225)*r,U*.755];
 arcScale(o,r,0,extra?165:125);
 let pair=n===4?[3,4]:n===3?[pos,4]:pairs[pos];
 const [i,j]=pair;
 const spread=angles[j]-angles[i],same=!spread;
 if(!same)sector(o,r*.61,angles[i],angles[j],gold,.19);
 angles.forEach((a,k)=>{
   if(same&&k===4)return;
   const close=n===4&&angles[4]-angles[3]<=10;
   const label=same&&k===3?'D、E':'ABCDE'[k];
   const hot=pair.includes(k);
   ray(o,a,r*.96,hot?gold:ice,label,hot?3:1.8,close&&k===4?2.08:.83)
 });
 if(spread===90){
  const p=dir(o,angles[i],r*.16),z=dir(o,angles[j],r*.16);
  line(c,[p,dir(p,angles[j],r*.16),z],gold,1.7)
 }
 origin(o);
 const name=same?'OD 与 OE 重合':'∠'+'ABCDE'[i]+'O'+'ABCDE'[j]+' ＝ '+deg(spread);
 title(name);
 if(n<3)tally(pairNames);else if(n===3)tally(['AE','BE','CE','DE']);
 else{txt('OD 固定在 115°',cx,U*.90,dull,.84);pointerMap=(x,y)=>clamp(arg(o,x,y),lo,hi)}
};
// Cartesian north is positive. Keep the signs of the two ray parameters.
function meet(a,b,separation){
 const da=[Math.sin(a*rad),Math.cos(a*rad)],db=[Math.sin(b*rad),Math.cos(b*rad)];
 const det=da[0]*db[1]-da[1]*db[0];if(abs(det)<1e-9)return null;
 const t=separation*db[1]/det,u=separation*da[1]/det;
 return {t,u,x:t*da[0],y:t*da[1],forward:t>=0&&u>=0}
}
function bearing(z){return z===0?'正北':'北偏'+(z<0?'西':'东')+' '+abs(z)+'°'}
function vessel(x,y){
 const f=F*.75;glow(c,x,y,f*3,'#ffe08465');
 paint(c,[[x-1.35*f,y-.2*f],[x+1.35*f,y-.2*f],[x+.64*f,y+.5*f],[x-.72*f,y+.5*f]],white);
 paint(c,[[x-.73*f,y-.25*f],[x-.28*f,y-1.22*f],[x+.4*f,y-1.22*f],[x+.86*f,y-.25*f]],gold);
 line(c,[[x-f,y+.68*f],[x+f,y+.68*f]],ice,1.8);disk(c,x,y,f*.2,'#22374a')
}
plots.ports=()=>{
 const trap=n===4,d=min(.48*breadth,U*.69),base=U*(trap?.452:.748),a=[cx-d/2,base],b=[cx+d/2,base];
 const h=n===0?pos:trap?-45:45,k=n===1||n===3?pos:trap?45:-30;
 const hit=n===0?null:meet(h,k,d),boat=hit&&[a[0]+hit.x,base-hit.y];
 const visible=boat&&boat[1]>U*.157&&boat[1]<U*.88&&boat[0]>=L&&boat[0]<=R;
 const reverse=n===2&&pos===1;
 for(let j=0;j<7;j++){
  const y=U*(.215+j*.092);line(c,Array.from({length:65},(_,z)=>[L+(R-L)*z/64,y+Math.sin(z*.69+j)*1.25]),'#77bfc71c',1.4)
 }
 line(c,[a,b],'#a4bfc67f',1.4);
 if(trap&&pos&&visible){
   for(let p of [a,b])dash(...p,...boat,'#ffa890',1.7);
   const [x,y]=boat;line(c,[[x-5,y-5],[x+5,y+5]],'#ff9a91',2.5);line(c,[[x+5,y-5],[x-5,y+5]],'#ff9a91',2.5)
 }
 for(const [origin,id,angle,col] of [[a,'甲',h,ice],[b,'乙',k,blue]]){
   const [x,y]=origin,rr=min(.28*d,.135*U);
   disk(c,x,y,rr,'#0b2c46a5','#628eaa90');
   arcScale(origin,rr,0,360);dash(x,y,x,y-rr-F*.65,dull);
   txt('北',x,y-rr-F*.94,dull,.82);txt(id+'站',x,y+rr+F*.74,col,.91);
   if(!(n===0&&id==='乙')){
     const range=min((base-U*.166)/Math.cos(angle*rad),((angle>0?R-x:x-L)+F*.9)/max(.01,abs(Math.sin(angle*rad))));
     const beamAngle=90-angle;
     sector(origin,rr*.85,90,beamAngle,col,.29);
     if(!reverse||id!=='乙'){
       paint(c,[origin,dir(origin,beamAngle-2,range),dir(origin,beamAngle+2,range)],col+'32');
       ray(origin,beamAngle,range,col,'',2.25)
     }else if(visible){
       dash(...boat,boat[0],boat[1]+rr*1.8,gold);txt('南',boat[0],boat[1]+rr*1.8+F*.72,gold,.76);
       sector(boat,rr*1.32,-90,-60,gold);ray(boat,-60,Math.hypot(x-boat[0],y-boat[1])-F*.68,gold,'',2.6)
     }
   }
   lamp(x,y,col,.72)
 }
 if(hit?.forward&&visible){
   if(n===1&&!solved)lamp(...boat,gold,.74);else vessel(...boat)
 }
 const label=n===0?'甲 · '+bearing(h):n===1||n===3?'乙 · '+bearing(k):n===2?(reverse?'船看乙 · 南偏东 30°':'乙看船 · 北偏西 30°'):pos?'虚线交在南侧':'只看正向射线';
 title(label);
 if(n<=1||n===3)pointerMap=(x,y)=>{const pt=n===0?a:b;return Math.atan2(x-pt[0],max(.01,pt[1]-y))/rad}
};
function minute(t){return Number.isInteger(t)?String(t):round(t*11)+'/11'}
function hands(t){
 const slow=120+t*.5,fast=6*t;
 return {slow,fast,small:minor(slow,fast),gap:fast-slow}
}
plots.hands=()=>{
 const t=q.times?q.times[pos]:pos,{slow,fast,small,gap}=hands(t);
 const o=[cx,U*.49],r=min((R-L)*.438,U*.317);
 glow(c,...o,r*1.44,'#5a9df531');disk(c,...o,r+3,'#122c42','#568a9b',1);
 disk(c,...o,r,linear(c,cx,U*.22,cx,U*.86,'#154c61','#06192e'),'#7bccd9',1.3);
 for(let j=0;j<60;j++){
   const a=90-j*6;
   line(c,[dir(o,a,r*.972),dir(o,a,r*(j%5?.927:.896))],j%5?'#92cacc83':white,j%5?1:1.9);
   if(j%5===0)txt(String(j/5||12),...dir(o,a,r*.786),white,.79)
 }
 const start=90-slow,end=start-((gap+540)%360-180);
 if(small>.01)sector(o,r*.455,start,end,'#fff1b1',.19,2.1);
 for(const [len,angle,col,width] of [[.905,90-fast,ice,2.5],[.60,90-slow,gold,4.3]]){
   line(c,[dir(o,angle,-.10*r),dir(o,angle,len*r)],col,width)
 }
 lamp(...o,white,.62);
 let a=t===60?'5 点整':t===0?'4 点整':'4 点过 '+minute(t)+' 分';
 title(a,(n<=1&&!solved?'时针 '+fmt(slow)+'°   分针 '+fmt(fast)+'°':'较小夹角 '+fmt(small)+'°')+(n===4?'   相差 '+fmt(abs(gap))+'°':''));
 if(!q.times)pointerMap=(x,y)=>{const z=((90-arg(o,x,y)+360)%360)/6;return z<.5&&pos>50?60:z}
};
function sideValues(i,mode){
 const z=AngleBooks.sides.tasks[i];
 const c=i===4?z.b+(mode?z.d:-z.d):i===2||mode?-z.d:z.d;
 return {b:z.b,c,small:minor(i===4?0:z.b,c)}
}
plots.sides=()=>{
 const {b,c:theta,small}=sideValues(n,pos);
 const r=min((R-L)*.439,U*.31),o=[cx,U*(n===4?.652:.49)];
 const flip=n===2&&pos===0,from=n===4?0:b;
 let delta=theta-from;
 if(!flip&&delta < -180)delta+=360;
 if(!flip&&delta > 180)delta-=360;
 arcScale(o,r,n===4?0:-180,180);
 dash(o[0]-r,o[1],o[0]+r,o[1],'#9eb8cc94');
 sector(o,r*.38,0,b,blue,.18,2);
 sector(o,r*.53,n===4?b:0,theta,ice,.14,2);
 sector(o,r*.757,from,from+delta,gold,.16,3);
 for(const [id,a,col] of [['A',0,white],['B',b,blue],['C',theta,ice]])ray(o,a,r,col,id,2.5,.82);
 origin(o);
 const lbl=n===1&&pos===1?'此图不满足内部条件':n===4?'OB 两侧 · '+(pos?'远离 OA':'靠近 OA'):n===2?pos?'沿较短的一侧量':'经 OA 相加':'OB 与 OC 在 OA '+(pos?'异侧':'同侧');
 const op=n===4?(pos?'80° ＋ 30°':'80° − 30°'):theta<0?(flip?deg(b)+' ＋ '+deg(-theta):b-theta>180?'360° − (130° ＋ 70°)':deg(b)+' ＋ '+deg(-theta)):deg(b)+' − '+deg(theta);
 const result=solved||!q.find?deg(flip?360-small:small):'？';
 title(lbl,(n===4?'∠AOC':flip?'经 OA':'∠BOC')+'   '+op+' ＝ '+result)
};
function toolChoice(z){
 let a=q.a,b=q.b,add=!!z;
 if(n===2){b=[30,60,90][z];add=true}
 if(n===3){b=z>=2?60:30;add=z%2===1}
 if(n===4){a=z?45:90;b=z?90:30;add=true}
 return {a,b,add,label:n===2?deg(b):n===3?deg(b)+(add?' 并放':' 叠放'):n===4?deg(a)+'+'+deg(b):add?'并放':'叠放',answer:add?a+b:abs(a-b)}
}
// Acute vertex uses the common edge as hypotenuse. Right-angle placement
// instead uses the shared leg, with the other leg in the correct ratio.
function ruler(o,a,length,col,isosceles){
 const phi=abs(a),ninety=phi===90;
 const scale=ninety?length*(isosceles?.70:.43):length;
 const d=ninety?scale*(isosceles?1:Math.sqrt(3)):length*Math.cos(a*rad);
 const triangle=[o,dir(o,0,scale),dir(o,a,d)],point=ninety?0:2,v=triangle[point];
 const centroid=[(o[0]+triangle[1][0]+triangle[2][0])/3,(2*o[1]+triangle[2][1])/3];
 const inside=triangle.map(p=>p.map((z,i)=>z*.50+centroid[i]*.50));
 c.beginPath();for(let shape of [triangle,inside]){c.moveTo(...shape[0]);c.lineTo(...shape[1]);c.lineTo(...shape[2]);c.closePath()}
 c.fillStyle=col+'38';c.fill('evenodd');
 line(c,[...triangle,o],col,2.2);line(c,[...inside,inside[0]],col+'a1',1.15);
 const marks=ninety?12:24;
 for(let j=1;j<marks;j++){
   const x=o[0]+scale*j/marks;
   if(j<2||j>marks-2)continue;
   line(c,[[x,o[1]],[x,o[1]-Math.sign(a)*min(length*.045,j%3?3:6)]],col+'a6',.93)
 }
 const t=length*.060;
 const end=triangle.filter((_,i)=>i!==point).map(p=>dir(v,arg(v,...p),t));
 const elbow=end[0].map((x,i)=>x+end[1][i]-v[i]);
 line(c,[end[0],elbow,end[1]],col,1.4)
}
plots.tools=()=>{
 const {a,b,add,label,answer}=toolChoice(pos),d=add?-b:b;
 const size=min((R-L)*.84,U*(add?.42:.68));
 const o=[cx-size*.40,U*(add?.481:.736)];
 ruler(o,a,size,blue,true);ruler(o,d,size,gold,false);
 sector(o,size*.32,a,d,ice,.18,2.7);
 origin(o);
 const sx=max(a,b),sy=min(a,b);
 const formula=add?deg(a)+'  ＋  '+deg(b):deg(sx)+'  −  '+deg(sy);
 const guess=solved||n===4?deg(answer):'？';
 title('蓝尺 '+deg(a)+'    金尺 '+deg(b),formula+' ＝ '+guess)
};
function bisectors(i,x){
 const nested=i===3,b=i===4?x:i===2?160:nested?120:180;
 const d=i===4?64:nested?60:x;
 const m=d/2,h=nested?b/2:(b+d)/2;
 return {nested,b,d,m,h,angle:h-m}
}
plots.bisect=()=>{
 const {nested,b,d,m,h,angle}=bisectors(n,pos);
 const o=[cx,U*.70],r=min((R-L)*.475,U*.485),half=!nested||pos===1;
 arcScale(o,r);
 sector(o,r*.70,0,d,blue,.18);
 sector(o,r*.62,nested?0:d,b,ice,.16);
 if(half){
   sector(o,r*.398,m,h,gold,.22,2.4);
   if(angle===90){
    let p=dir(o,m,r*.16),s=dir(o,h,r*.16);
    line(c,[p,dir(p,h,r*.16),s],gold,1.6)
   }
   for(let [a,len,col] of [[m/2,.7,blue],[m*1.5,.7,blue],[(h+(nested?0:d))/2,.62,ice],[(h+b)/2,.62,ice]]){
    for(let epsilon of col===blue?[0]:[-1,1])line(c,[dir(o,a+epsilon,r*len-3),dir(o,a+epsilon,r*len+3)],col,1.4)
   }
 }
 const near=abs(b-d)<35||d<35;
 for(let [s,a,col,len] of [['A',0,white,1],['B',b,white,1],['C',d,blue,1]]){
   ray(o,a,r*len,col,nested&&half&&s==='C'?'C、N':s,2,.84)
 }
 if(half){
   ray(o,m,r*(near?.77:.85),gold,'M',2.5,.59);
   if(nested)line(c,[o,dir(o,h,r*.56)],gold,2.4);else ray(o,h,r*(near?.77:.85),gold,'N',2.5,.59)
 }
 origin(o);
 const summary=nested?'60° ＋ 120° ＝ 180°':'∠AOC '+deg(d)+'    ∠COB '+deg(b-d);
 let result=nested&&!half?'同侧重叠 · 共同边 OA':(nested?'60° − 30°':deg(d/2)+' ＋ '+deg((b-d)/2))+' ＝ '+deg(angle);
 title(summary,result);
 if(!nested)pointerMap=(x,y)=>clamp(arg(o,x,min(y,o[1])),lo,hi)
};
// Work in thirds of a degree (20′) for the non-integral division task.
function balanceValues(i,v){
 const first=i===3?v:v*3,second=(i===2||i===3)?210-first:first;
 return {a:first,b:second,res:270-first,sup:540-second,parts:i===4?2:4}
}
function angleMinutes(k){
 const x=Math.floor(k/3),m=k%3*20;return x+'°'+(m?m+'′':'')
}
plots.balance=()=>{
 const {a,b,res,sup,parts}=balanceValues(n,pos),val=angleMinutes;
 const split=n===2,ratio=n===3;
 const x=L,y=U*.27,w=R-L,z=U*.56,h=F*1.23;
 const full=split?540:ratio?420:max(540,res*parts);
 const X=m=>x+w*m/full;
 function bar(m,length,Y,color,label=''){
  let left=X(m),width=length/full*w;
  if(width<=0)return;
  c.fillStyle=linear(c,0,Y-h*.5,0,Y+h*.5,color,color+'97');c.fillRect(left,Y-h*.5,width,h);
  c.strokeStyle='#06172c';c.lineWidth=1.5;c.strokeRect(left,Y-h*.5,width,h);
  if(width>F*3.4)txt(label,left+width/2,Y,white,.78)
 }
 function caption(y,str,col){txt(str,x,y-F*1.38,col,.88,600,'left')}
 for(let j=0;j<=full;j+=90)dash(X(j),y-h*.66,X(j),z+h*.9,faint);
 let summary,top;
 if(split){
   top='∠A '+val(a)+'     ∠B '+val(b);
   bar(0,a,y,gold,'∠A');bar(a,res,y,blue,val(res));bar(0,b,z,gold,'∠B');bar(b,sup,z,ice,val(sup));
   caption(y,'90° 去掉 ∠A，余下 '+val(res),blue);
   caption(z,'180° 去掉 ∠B，余下 '+val(sup),ice);
   summary=val(res)+' ＋ '+val(sup)+' ＝ 200°'
 }else if(ratio){
   top='∠A ＋ ∠B ＝ 70°';
   bar(0,a,y,gold,'∠A');bar(0,b,z,ice,'∠B');bar(b,b,z,ice,'∠B');
   caption(y,'∠A ＝ '+val(a),gold);caption(z,'两份 ∠B ＝ '+val(2*b),ice);
   dash(X(a),y-h*.53,X(a),z+h*.83,gold,1.6);
   summary='∠A '+val(a)+'     ∠B '+val(b)
 }else{
   top='原角 '+val(a)+'     余角 '+val(res);
   for(let i=0;i<parts;i++)bar(res*i,res,y,blue,val(res));
   bar(0,sup,z,ice,val(sup));
   caption(y,parts+' 份余角 ＝ '+val(res*parts),blue);caption(z,'1 份补角 ＝ '+val(sup),ice);
   dash(X(res*parts),y-h*.55,X(res*parts),z+h*.83,blue,1.5);
   dash(X(sup),y-h*.55,X(sup),z+h*.83,ice,1.5);
   const diff=sup-res*parts;
   if(diff){
    const yy=U*.712;
    line(c,[[X(sup),yy-4],[X(sup),yy],[X(res*parts),yy],[X(res*parts),yy-4]],gold,1.8)
   }
   summary=n===1?'4 × ('+90+'° − '+val(a)+') ＝ '+val(res*4):diff?'补角'+(diff>0?'多 ':'少 ')+val(abs(diff)):'两条一样长'
 }
 txt(top,cx,U*.11,gold,1.02);txt(summary,cx,U*.855,white,1.07)
};
function note(s,cls='note'){$('legend').innerHTML='<span class="'+cls+'">'+s+'</span>'}
function range(){
 if(q.times)return [0,q.times.length-1,1];
 if(q.lo!=null)return [q.lo,q.hi,q.step||1];
 if(topic==='count')return [0,n===3?3:5,1];
 if(topic==='hands')return [0,60,1];
 if(topic==='bisect')return [28,(q.total||180)-28,2];
 if(topic==='balance')return [1,89,1];
 return [0,q.hi??1,1]
}
function label(z){
 switch(topic){
 case 'count':return n===4?deg(z):n===3?'∠'+'ABCD'[z]+'OE':'∠'+pairNames[z][0]+'O'+pairNames[z][1];
 case 'ports':return n===2?['乙看船','船看乙'][z]:n===4?['正向','延长'][z]:bearing(z);
 case 'hands':return minute(q.times?q.times[z]:z)+' 分';
 case 'sides':return n===2?['大角','小角'][z]:n===4?['靠近','远离'][z]:['同侧','异侧'][z];
 case 'tools':return toolChoice(z).label;
 case 'balance':return angleMinutes(n===3?z:z*3);
 case 'bisect':return n===3?['看原角','看半角'][z]:deg(z);
 default:return deg(z)
 }
}
function update(){
 slider.value=pos;slider.style.setProperty('--pos',100*(pos-lo)/(hi-lo)+'%');
 $('angle').textContent=label(pos);slider.setAttribute('aria-valuetext',label(pos));
 flip.textContent=hi-lo===step?'切换':(hi-lo)/step<=6?'换一个':frame?'暂停':pos===hi?'重播':'演示';
 if(solved)note(q.result,'mark');
 else if(marks.size)note('已找到 '+[...marks].map(label).join('、')+'，还差 '+(q.find.length-marks.size)+' 个。','mark');
 else note(q.rule);
 draw()
}
function stop(){if(frame)cancelAnimationFrame(frame);frame=0}
function move(v){pos=clamp(lo+round((v-lo)/step)*step,lo,hi);update()}
function manual(v){stop();move(v)}
function toggle(){
 if(frame){stop();update();return}
 if(!Number.isInteger(pos)){slider.step=step;manual(round(pos));return}
 if((hi-lo)/step<=6){manual(pos>=hi?lo:pos+step);return}
 if(pos===hi)move(lo);
 const target=topic==='hands'?[15,30,45,60].find(x=>x>pos):hi;
 if(matchMedia('(prefers-reduced-motion:reduce)').matches){move(target);return}
 const delay=topic==='hands'?235:max(66,4900*step/(hi-lo));let prev=0;
 function tick(t){
  if(!prev)prev=t;
  if(t-prev>=delay){
   prev=t;if(pos+step>=target){frame=0;move(target);return}move(pos+step)
  }
  frame=requestAnimationFrame(tick)
 }
 frame=requestAnimationFrame(tick);update()
}
$('lower').onclick=()=>manual(pos-step);$('raise').onclick=()=>manual(pos+step);
flip.onclick=toggle;
slider.oninput=()=>manual(+slider.value);
$('reset').onclick=()=>{if(!solved)marks.clear();manual(q.at);if(!solved)say(q.ask);fit()};
stage.onpointerdown=e=>{
 if(e.button!==0||drag!==null||e.target.closest('#tools'))return;
 stage.setPointerCapture(e.pointerId);drag=e.pointerId;stage.onpointermove(e)
};
stage.onpointermove=e=>{
 if(e.pointerId!==drag)return;
 const box=stage.getBoundingClientRect(),x=e.clientX-box.left,y=e.clientY-box.top-(room-U)*.5;
 manual(pointerMap?pointerMap(x,y):lo+(hi-lo)*(x-L)/(R-L))
};
stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=()=>drag=null;
stage.onkeydown=e=>{
 if(e.target!==stage)return;
 if(e.key===' '){e.preventDefault();toggle()}
 if(/^Arrow/.test(e.key)){e.preventDefault();manual(pos+(['ArrowRight','ArrowUp'].includes(e.key)?step:-step))}
};
function button(id,label,fn,cls='cta'){
 const b=document.createElement('button');b.type='button';b.id=id;b.className=cls;b.innerHTML=label;
 b.onclick=fn;actions.append(b);return b
}
const go=(label,fn)=>button('go',label+icon('arrow'),fn,'cta gold');
function feedback(t){stop();update();say(t);fit()}
function mark(){
 if(solved)return;
 const word=label(pos);
 if(!q.find.includes(pos)){
  let why='';
  if(topic==='ports')why=pos===0?'现在指向正北。':(n===0?pos<0:pos>0)?'方向转反了。':'方向对了，角度还差一点。';
  if(topic==='hands')why='这里的较小夹角是 '+fmt(hands(q.times[pos]).small)+' 度。';
  if(topic==='count')why=n===0?'这两条边都没有用到 O A。':'这两条是相邻的边。';
  if(topic==='tools')why='现在拼出的角是 '+toolChoice(pos).answer+' 度。';
  if(topic==='balance')why=n===3?'这时两个角还不满足两倍关系。':'两条还没有对齐。';
  if(topic==='bisect')why=(n===0?'现在的半角是 ':'现在两条平分线相差 ')+pos/2+' 度。';
  feedback(why+q.hint);return
 }
 if(marks.has(pos)){feedback(q.answers?'这一侧已经答对。切换到另一侧，再算一次。':'刚才已经记过这一种。'+q.hint);return}
 marks.add(pos);
 if(marks.size===q.find.length){finish();return}
 if(q.answers){feedback('这个角算对了。点一下切换，再求另一种位置的度数。');return}
 feedback('记下了。'+(q.again||'换一种摆法，把其它符合条件的情况也找出来。'))
}
function finish(){
 stop();solved=true;drag=null;save(n+1);
 if(q.show!==undefined){pos=q.show;if(!Number.isInteger(pos))slider.step='any'}
 $('phase').textContent=n+1===count?'已完成':'验证通过';
 update();say(q.why);actions.replaceChildren();
 if(n+1<count){
  button('again','再试一次',()=>enter(n));go(book.tasks[n+1].tag,()=>enter(n+1))
 }else{
  button('train','同步训练',()=>leave('./#train-'+book.train));
  if(book.next&&Object.prototype.hasOwnProperty.call(AngleBooks,book.next)){
   go(AngleBooks[book.next].short||'下一课',()=>leave('./angles.html?topic='+book.next+'&resume=1'+(lab?'&from=lab':'')))
  }else go('全章自查',()=>leave('./chapter-check.html'))
 }
 fit()
}
function enter(i,read=true){
 stop();voice.stop();n=i;drag=null;solved=false;marks.clear();
 q=book.tasks[n];[lo,hi,step]=range();pos=q.at;
 slider.min=lo;slider.max=hi;slider.step=step;
 const fine=topic==='balance'&&n===3;
 flip.hidden=fine;$('lower').hidden=$('raise').hidden=!fine;
 slider.setAttribute('aria-label',q.tag+'，拖动选择数值或摆法');
 $('question').innerHTML=q.q[0]+'<em>'+q.q[1]+'</em>';
 $('step').textContent='推理 '+(n+1)+' / '+count;
 $('phase').textContent=q.tag;
 document.querySelectorAll('#progress i').forEach((e,k)=>e.classList.toggle('lit',k<=i));
 actions.replaceChildren();
 if(q.answers){
   q.answers.forEach((z,j)=>button('answer'+j,deg(z),()=>{
    if(z===sideValues(n,pos).small){mark();return}
    feedback(q.hint)
   },'answer'))
 }else if(q.find){button('help','给点提示',()=>feedback(q.hint));go(q.cta||({ports:'锁定方向',hands:'记录时刻',count:'记录这个角',bisect:'核对角度'}[topic]||'记录摆法'),mark)}
 else q.options.forEach((label,k)=>{
  const b=button('opt'+k,label,()=>{
   if(k===q.key){finish();return}
   actions.querySelectorAll('button').forEach(e=>e.classList.toggle('rethink',e===b));
   feedback(q.errors?.[k]||q.hint)
  },'answer')
 });
 update();say(q.ask,read);fit()
}
const pick=$('pick');
for(const [id,data] of Object.entries(AngleBooks)){
 const opt=document.createElement('option');opt.value=id;
 opt.textContent=data.section+'　'+data.title;opt.selected=id===topic;pick.append(opt)
}
for(const [id,text] of [['train','本课同步训练'],['review','全章自查']]){
 const opt=document.createElement('option');opt.value=id;opt.textContent=text;pick.append(opt)
}
pick.onchange=()=>{
 const id=pick.value;pick.value=topic;
 if(id==='train')leave('./#train-'+book.train);
 else if(id==='review')leave('./chapter-check.html');
 else if(Object.keys(AngleBooks).includes(id))leave('./angles.html?topic='+id+'&resume=1'+(lab?'&from=lab':''))
};
addEventListener('pagehide',()=>{stop();voice.stop()});addEventListener('resize',fit);addEventListener('pageshow',()=>{update();fit()});
if(window.ResizeObserver)new ResizeObserver(fit).observe(stage);
enter(qs.has('resume')&&get()<count?get():0,auto)
})();
