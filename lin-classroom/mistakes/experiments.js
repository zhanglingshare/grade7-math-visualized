/* The experiment and the source problem are independent. Each model has an adjustable
   quantity with units and landmarks, a live explanation and an explicit counterexample. */
window.LifeBench=(()=>{
'use strict';
const all={}, topics=['球场','户外','造物','经营','推理'];
const photos={club:'club',base:'base',snow:'../everyday/view-1',track:'../everyday/view-2',river:'../everyday/view-3',shop:'../everyday/view-0',path:'path',bench:'bench',stadium:'stadium',book:'book'};
function lab(id,topic,place,bg,title,prompt,control,bounds,marks,model){
 const [min,max,step,start]=bounds;
 all[id]={id,topic,place,image:photos[bg]+'.webp',title,prompt,control,min,max,step,start,marks,model}
}
const ink='#0a282c',deep='#061d23f5',mint='#70f4cc',ice='#99d9ff',gold='#ffd36d',red='#ff9c88',white='#fffdf4';
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const n=x=>String(+x.toFixed(4)).replace('-','−'),sg=x=>x>0?'＋'+n(x):n(x),br=x=>x<0?'('+n(x)+')':n(x);
const abs=Math.abs,pi=Math.PI,rad=pi/180;
const defs='<defs>'+[['mint','#c5ffe9','#58dbba'],['gold','#ffe7ae','#ffba45'],['red','#ffab94','#e55944'],['slate','#427379','#102b35'],['steel','#9abfc1','#436575'],['slab','#15383deb','#08191cf2'],['straw','#f4e1b2','#b9803e']].map(([k,a,b])=>'<linearGradient id="lb'+k+'" x1="0" x2=".2" y1="0" y2="1"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>').join('')+'<radialGradient id="lbball" cx=".28" cy=".26" r=".75"><stop stop-color="#fff8c7"/><stop offset=".6" stop-color="#ffb636"/><stop offset="1" stop-color="#c35b02"/></radialGradient></defs>';
const fill=c=>['slate','steel','gold','mint','red','slab','straw','ball'].includes(c)?'url(#lb'+c+')':c;
const rect=(x,y,w,h,c,r=10,bd='none',sw=1.6)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill(c)+'" stroke="'+bd+'" stroke-width="'+sw+'"/>';
const oval=(x,y,w,h,c,bd='none',sw=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+fill(c)+'" stroke="'+bd+'" stroke-width="'+sw+'"/>';
const dot=(x,y,r,c=gold,bd=ink,sw=3)=>oval(x,y,r,r,c,bd,sw);
const line=(x,y,a,b,c=white,w=3,d='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+a+'" y2="'+b+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-dasharray="'+(d||'none')+'"/>';
const path=(s,c,w=3,f='none')=>'<path d="'+s+'" fill="'+fill(f)+'" stroke="'+c+'" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+w+'"/>';
const poly=(p,c,bd=ink,sw=2)=>path('M'+p.map(a=>a.join(',')).join('L')+'Z',bd,sw,c);
const arrow=(x,y,u,v,c=gold,w=5)=>{const a=Math.atan2(v-y,u-x);if(Math.hypot(v-y,u-x)<1)return '';return line(x,y,u,v,c,w)+poly([[u,v],...[.45,-.45].map(z=>[u-17*Math.cos(a+z),v-17*Math.sin(a+z)])],c,c,1)};
const width=s=>[...String(s)].reduce((v,a)=>v+(/[a-z0-9.() ]/i.test(a)?.61:1),0);
const text=(x,y,s,c=white,z=32,limit=812,anchor='middle')=>'<text x="'+x+'" y="'+y+'" dy=".34em" text-anchor="'+anchor+'" font-weight="700" font-size="'+Math.min(z,limit/Math.max(.1,width(s)))+'" fill="'+c+'">'+String(s).replaceAll('&','&amp;').replaceAll('<','&lt;')+'</text>';
const tag=(x,y,s,c=deep,w=0,z=30,h=55)=>{w=w||Math.max(85,width(s)*z+38);return rect(x-w/2,y-h/2,w,h,c,12,c===deep?'#ffffff81':'#ffffff7a')+text(x,y-1,s,c===deep||c==='slate'?white:ink,z,w-18)};
const group=(s,t)=>'<g transform="'+t+'">'+s+'</g>';
const panel=(x=65,y=145,w=770,h=333)=>rect(x,y,w,h,'slab',24,'#dafff17d');
const stamp=(y,s,c='mint',w=390)=>tag(450,y,s,c,w,32,60);
const tray=(label,value,label2,value2,accent=gold)=>panel(65,168,365,240)+panel(470,168,365,240)+text(247,231,label,white,32,320)+text(652,231,label2,white,32,320)+text(247,326,value,mint,62,313)+text(652,326,value2,accent,62,313);
const tiles=(x,y,a,b,c,gap=46,size=41)=>seq(a*b,i=>rect(x+i%a*gap,y+Math.floor(i/a)*gap,size,size,c,5,'#ffffff65'));
function bars(label,a,label2,b,unit='',m=Math.max(abs(a),abs(b),1),suffix=''){
 const row=(y,s,t,c)=>text(118,y,s,white,33,172,'start')+rect(316,y-15,318,30,'#ffffff25',8)+rect(316,y-15,318*abs(t)/m,30,c,7)+text(788,y,n(t)+unit,c==='mint'?mint:gold,36,135,'end');
 return panel(70,169,760,255)+row(238,label,a,'mint')+row(352,label2,b,'gold')+(suffix?stamp(465,suffix,deep):'')
}
function axis(a,b,value,step=1,tints=[]){
 const X=p=>100+(p-a)*700/(b-a);
 const s=rect(50,263,800,104,deep,19,'#bed4c8')+arrow(75,304,831,304,white,3)+seq(Math.floor((b-a)/step)+1,i=>{const k=a+i*step;return line(X(k),292,X(k),314,k?white:gold,3)+text(X(k),340,n(k),k?white:gold,27)})+tints.map(([p,label,c],i)=>line(X(p),302,X(p),395,c,4,'5 7')+dot(X(p),303,10,c)+tag(X(p),419,label,c,108,28)).join('')+line(X(value),215,X(value),293,gold,5)+dot(X(value),303,14,gold);
 return {s,X,pos:X(value)}
}
const cap=(s,y=444,w=446)=>stamp(y,s,deep,w);
function direction(center,r,degrees){return [center[0]+r*Math.cos(degrees*rad),center[1]-r*Math.sin(degrees*rad)]}
function arc(o,r,a,b,c=gold,w=8){
 if(abs(a-b)<.000001)return '';
 return path('M'+direction(o,r,a).join(' ')+' A'+r+' '+r+' 0 '+Number(abs(a-b)>180)+' '+Number(b<a)+' '+direction(o,r,b).join(' '),c,w)
}
function ray(o,a,label,c=white,r=164){
 let u=direction(o,r,a),t=direction(o,r+26,a);
 return line(...o,...u,c,5)+text(...t,label,c,28)
}
const frame=s=>'<svg viewBox="0 0 900 600" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" font-family="system-ui,Microsoft YaHei,sans-serif">'+defs+s+'</svg>';
// A return value has artwork, a short observation, a calculation, a hint and a misconception.
// The latter two always refer to the current setting, including cases where methods coincide.
function sample(id,x,state={}){
 const q=all[id],v=Math.max(q.min,Math.min(q.max,q.min+Math.round((x-q.min)/q.step)*q.step));
 const [s,title,math,hint,trap,readout]=(state.weigh&&q.weigh?q.weigh:q.model)(+v.toFixed(5),state);
 return {svg:frame(s),title,math,hint,trap,value:readout||n(v)}
}

// A rigid orthographic camera. Faces shared by two voxels never enter the draw list.
const units=Array.from({length:8},(_,i)=>[i&1,i>>1&1,i>>2&1]);
const plus=(p,q)=>p.map((a,i)=>a+q[i]);
const cross=(p,q,r)=>p.map((a,i)=>a+(q[i]-a)*r);
const dot3=(a,b)=>a.reduce((s,t,k)=>s+t*b[k],0);
function project(yaw,pitch,k,ox,oy){
 const sa=Math.sin(yaw*rad),ca=Math.cos(yaw*rad),sb=Math.sin(pitch*rad),cb=Math.cos(pitch*rad);
 const forward=[sa*cb,ca*cb,sb];
 const draw=p=>[ox+k*(ca*p[0]-sa*p[1]),oy+k*((sa*p[0]+ca*p[1])*sb-cb*p[2])];
 return {draw,depth:p=>dot3(p,forward),forward}
}
function voxels(out){
 const cubes=units.slice(0,out?7:8),faces=[];
 for(const cube of cubes)for(let j=0;j<3;j++)for(const k of [-1,1]){
  const normal=[0,0,0];normal[j]=k;
  const next=plus(cube,normal);
  if(cubes.some(v=>v.every((s,i)=>s===next[i])))continue;
  const center=cube.map((z,i)=>z-.5+normal[i]*.5);
  const vertices=[[1,1],[1,-1],[-1,-1],[-1,1]].map(([a,b])=>center.map((u,l)=>l===j?u:u+(l===(j+1)%3?a:b)*.5));
  faces.push({cube,center,vertices,j,normal,fresh:next.every(t=>t===1),lost:cube.every(t=>t===1)})
 }
 return faces
}
function stack(yaw,{out=false,pitch=28,toss=false}){
 const cam=project(yaw,pitch,119,335,319),faces=voxels(out);
 let s=oval(335,465,213,39,'#07131a46')+oval(335,464,176,28,'#04182164');
 const view=faces.filter(f=>dot3(cam.forward,f.normal)>1e-5).sort((a,b)=>cam.depth(a.cube)-cam.depth(b.cube));
 let redFaces='';
 const moving=toss&&out?voxels(false).filter(f=>f.lost):[];
 for(const f of view.concat(moving)){
  const pos=s.length;
  const {center,j}=f,hot=f.fresh||f.lost;
  const colors=f.fresh?['#14bd95','#40e8b0','#9affa6']:f.lost?['#c84b37','#f67652','#ffb290']:['#275265','#397789','#82b1ba'];
  const quad=(k)=>f.vertices.map(p=>cam.draw(cross(center,p,k)));
  const p=quad(.78);
  s+=poly(quad(.999),'#0d2025','#08242a',2.5)+poly(quad(.963),colors[j],hot?white:'#90b9b5',1.6)+poly(p,'none',hot?'#71312a75':'#0b35458f',3);
  if(!hot){
   const l=quad(.65);
   for(let i of [0,1])s+=line(...l[i],...l[i+2],'#12354273',6);
   for(let v of quad(.86))s+=dot(...v,2.25,'#bbdcda','none');
  }else{
   const p=quad(.47); if(j===1)p.push(p.shift());
   s+=line(...cross(p[0],p[1],.5),...cross(p[2],p[3],.5),ink,6);
   if(f.fresh)s+=line(...cross(p[1],p[2],.5),...cross(p[3],p[0],.5),ink,6)
  }
  if(f.lost&&toss){redFaces+=s.slice(pos);s=s.slice(0,pos)}
 }
 if(redFaces)s+='<g class="'+(out?'liftOff':'lowerBox')+'">'+redFaces+'</g>';
 const hidden=view.filter(f=>out?f.fresh:f.lost).length===0;
 s+=panel(584,162,276,282)+text(722,207,out?'移走 1 箱':'完整的货堆',white,31,246)+line(615,241,829,241,'#ffffff46',2)+text(722,283,out?'新露出 3 面':'红色 3 面',out?mint:red,32)+text(722,344,faces.length+' 格',gold,52)+text(722,405,'总表面积',white,27);
 return [s,out?'少了 1 箱，表面积仍是 24 格':'8 箱，表面共有 24 格',out?'24 − 3 ＋ 3 ＝ 24':'每面 2 × 2 格，6 × 4 ＝ 24。',hidden?'角落转到背面了。点“看正面”再找三块亮面。':out?'缺口里的三块绿面原来贴着别的箱子。再装回去，看它们藏到哪里。':'点“移走红箱”。三块红面消失后，观察缺口。底下也要算。','表面积数外露的面，体积数箱子。拿走一箱，这两个数都会变小吗？',yaw+'°']
}
lab('cube',2,'物资基地','base','少一箱，表面积会变小吗？','每个小箱的棱长都是 1。只算堆在一起的箱子，连底面一起算。','转动货堆',[-135,225,1,45],[['看正面',45],['看背面',-135]],stack);

// Table tennis score histories are interactive illustrations of opposite signed leads.
const overtime=[[7,10],[8,10],[9,10],[10,10],[10,11],[11,11],[12,11],[12,12],[13,12],[14,12]];
function scoreboard(a,b,one='我方',two='对手'){
 return panel(152,142,596,256)+rect(174,162,251,208,'#042432',15,'#327478')+rect(475,162,251,208,'#241f2c',15,'#8d534c')+text(300,205,one,mint,30)+text(600,205,two,red,30)+text(300,293,a,white,106,215)+text(600,293,b,white,106,215)+dot(450,262,6,gold)+dot(450,296,6,gold)
}
lab('sign',0,'乒乓球馆 · 追分回放','club','领先和落后，谁是负数？','我方得分减去对手得分记作 a。绿点是我方得分，红点是对手得分。换到对手那边看，分差是多少？','第几球',[0,9,1,0],[['起点',0],['追平',3],['终局',9]],(k,{quick=false})=>{
 let [a,b]=quick?[7+Math.min(k,5),10]:overtime[k],d=a-b;
 const stop=quick?5:9;
 const route=seq(stop,(i)=>{
  const x=450+(i-(stop-1)/2)*52,won=quick||overtime[i][0]<overtime[i+1][0];
  return dot(x,383,11,i<k?won?mint:red:'#1f353c',i<k?ink:'#c5d1cf',1.7)
 });
 return [scoreboard(a,b)+route+tag(301,445,'我方  '+sg(d),'mint',252)+tag(600,445,'对手  '+sg(-d),'gold',252),'对手的分差是 '+n(-d),'a ＝ '+a+' − '+b+' ＝ '+n(d)+'，−a ＝ '+n(-d),k===stop?'我方拿了 '+(a-7)+' 分，对手拿了 '+(b-10)+' 分。两段回放的分差都从 −3 变成 ＋2，增加了 5。':d<0?'我方落后，对方领先。同一块记分牌，换个方向相减，符号也跟着换。':d===0?'平分时，换哪一边看都是 0。':'现在我方领先，对方的分差变成负数。','见到 −a 就判成负数？在 7 比 10 时，−a 恰好等于正数 3。',k===0?'起点':k+' 球']
});
function paddle(x,y){
 return group(oval(6,17,48,15,'#03202363')+rect(-10,-1,20,75,'straw',6,ink)+oval(0,-32,45,51,'#bd513d','#ffe3a1',4)+oval(-3,-37,38,42,'#dd5941'), 'translate('+x+' '+y+') rotate(-24)')
}
lab('a1',0,'乒乓球馆 · 连打训练','club','记作 −4，是打了负数下？','连续对打 20 下记作 0。拨动计数器，让记录变成 −4。','连续对打',[0,30,1,16],[['原题 16 下',16],['刚好达标',20],['多 3 下',23]],v=>{
 let s=panel(105,152,690,182)+seq(30,i=>dot(153+(i%10)*66,191+Math.floor(i/10)*53,18,i<v?(i<20?'ball':'mint'):'#18383b',i<v?white:'#618589',1.5));
 return [s+paddle(168,430)+tag(503,415,'实际 '+v+' 下　记录 '+sg(v-20),deep,425,33,71),'记录 '+sg(v-20)+'，实际 '+v+' 下',v+' − 20 ＝ '+n(v-20),'前两行共 20 个球。数还差几个，或第三排多几个。','把 −4 当成实际次数，就会忘掉那条 20 下的基准线。',v+' 下']
});
lab('ride',1,'江边骑行','track','还差多远才达标？','把里程表拨到第 4 次的 16.5 千米或第 7 次的 14.1 千米。每天的目标都是 15 千米。','里程',[12,18,.1,14.1],[['第 7 次',14.1],['达标',15],['第 4 次',16.5]],v=>{
 const x=108+(v-12)*114,y=391;
 const bike=seq(2,i=>dot(-48+96*i,0,31,'#142c3441','#10232c',8)+dot(-48+96*i,0,27,'none','#d6e4dc',3))+path('M-48 0L-23 -47L0 0Z M-23 -47H32L0 0 M48 0L27 -67H45 M-36 -54H-13',gold,7)+dot(0,0,9,ink,white);
 return [line(450,213,450,468,white,5,'8 7')+tag(450,190,'目标 15 千米',deep,238)+group(bike,'translate('+x+' '+y+')')+tag(x,274,n(v),'gold',132)+line(108,455,792,455,ink,6)+line(108,455,x,455,gold,8)+dot(x,455,12,mint),'骑行记录 '+sg(v-15)+' 千米',n(v)+' − 15 ＝ '+n(v-15),'和目标一样远，记作 0。把车拖过白线，观察正负号。','负号表示比目标少。实际里程一直是正数。',n(v)+' 千米']
});
lab('edge',1,'徒步线路 · 路标','path','哪几根路标在范围里？','只数整数路标。起点 −7/3 不算，终点 1 算在内。','检查位置',[-4,3,1,-2],[['左外侧',-3],['左边第一根',-2],['终点',1]],v=>{
 const {X,pos,s}=axis(-4,3,v),on=v>-7/3&&v<=1;
 return [s+line(X(-7/3),248,X(1),248,mint,9)+dot(X(-7/3),248,10,deep,mint)+dot(X(1),248,10,mint)+tag(X(-7/3),177,'−7/3',deep,106)+tag(X(1),187,'1',deep,102)+tag(pos,428,on?'算进去':'在外面',on?'mint':'red',164),n(v)+(on?' 在范围内':' 不在范围内'),'−7/3 约为 −2.33。可选 −2，−1，0，1。','空心圈不含端点，实心圈含端点。','把 −7/3 看成 −2，会错过 −2 这一根。',n(v)]
});
lab('absolute',3,'两笔账 · 收入和支出','book','同样是 3 元，收进还是花掉？','用收支模拟符号。第一笔 a＝−2，第二笔金额大小为 3。还须满足 a＞b。','第二笔',[0,1,1,1],[['花掉 3 元',0],['收到 3 元',1]],v=>[tray('第一笔 a','−2 元','第二笔 b',v?'＋3 元':'−3 元')+stamp(459,v?'−2 ＜ 3，不合条件':'−2 ＞ −3，满足条件',v?'red':'mint',449),v?'这个选择不符合原题':'两笔相加是 −5','−2 ＋ '+(v?'3 ＝ 1':'(−3) ＝ −5'),'先列出 ±3，再比较大小。结果必须通过 a＞b 这道检查。','只取正数 3 会漏掉另一种可能。',v?'＋3 元':'−3 元']);
// The distance test is independent of the side and direction tests.
// A=1 (right) and A=-1 (left) are intentionally reachable counterexamples.
const trailX=a=>450+75*a;
function trailPlan(a,back){
 const step=back?-1:1,c=a+step,sides=a<0,equal=abs(c)===2;
 return {step,c,sides,equal,ok:sides&&equal&&!back}
}
function scout(u,dir,f){
 const gait=2*pi*f,foot=Math.sin(gait),rise=abs(foot)*5;
 const boot=(side,c)=>{
  const x=side*(10+foot*10),h=side*foot>0?0:rise;
  return line(6*side,-27-rise,x,-8-h,ink,14)+line(6*side,-27-rise,x,-8-h,c,9)
    +rect(x-7,-12-h,19,11,'#163546',5,ink,2)+line(x-5,-3-h,x+10,-3-h,white,2)
 };
 const torso=rect(-30,-64,22,39,'#ef9237',7,ink,3)+rect(-33,-54,18,15,gold,5,ink,2)
   +rect(-20,-67,38,46,'mint',10,ink,3)+rect(-20,-34,38,8,ink,4)
   +line(-10,-57,-15-foot*13,-36,ink,15)+line(-10,-57,-15-foot*13,-36,'#16977c',10)+dot(-15-foot*13,-36,7,'#ffe1af',ink,2)
   +rect(-19,-94,43,35,'#ffc795',13,ink,3)+rect(-20,-87,14,24,'#57312a',6,ink,2)
   +rect(-3,-86,29,15,'#16364c',6,ink,2)+line(5,-77,11,-82,ice,3)
   +path('M-22 -86 Q-24 -110 1 -110 Q21 -110 21 -89Z',ink,3,'#178b71')
   +rect(-21,-92,53,7,'mint',3,ink,2)+rect(-10,-57,30,28,ink,8)
   +group(text(0,0,f===1?'C':'•',mint,24),'translate(5 -44) scale('+dir+' 1)');
 return oval(u,296,44,9,'#1720187a')+group(boot(-1,'#295962')+boot(1,'#4c7e79')+group(torso,'translate(0 '+(-rise)+')'),'translate('+u+' 295) scale('+dir+' 1)')
}
function trailLab(a,{phase=1,flip=false}){
 const {c,step,sides,equal,ok}=trailPlan(a,flip),f=ramp(phase,.08,.86),done=f===1;
 const A=trailX(a),B=trailX(2),O=trailX(0),C=trailX(c),u=A+(C-A)*f;
 let s=rect(23,305,854,127,'#071c22ef',21,'#e6f6e58c',2);
 // The two fixed landmarks stay put when the scout changes direction.
 s+=oval(O,262,53,12,'#111d2099')+poly([[O-50,258],[O-12,200],[O+15,207],[O+49,260],[O+7,267]],'#ffb744',ink,3)
   +poly([[O-50,258],[O-12,200],[O+7,267]],'#ffe999',ink,3)
   +poly([[O-32,260],[O-12,218],[O-5,263]],ink,ink,2)+line(O-12,201,O+16,207,white,3)
   +oval(B,262,49,11,'#10172588')+rect(B-33,213,66,49,'#3395b7',8,ink,4)
   +rect(B-36,209,72,17,ice,5,ink,3)+rect(B-22,209,10,51,'#1e4d70',3)+rect(B+12,209,10,51,'#1e4d70',3)
   +rect(B-5,228,10,27,white,2)+rect(B-13,236,26,10,white,2);
 for(const v of new Set([a,0,2])){
  const name=v===a?(a===0?'A＝O':a===2?'A＝B':'A'):v===0?'O':'B';
  const x=trailX(v);
  s+=line(x,174,x,v===a?294:207,'#112221',6)+line(x,174,x,v===a?294:207,white,3,'5 5')
     +tag(x,150,name,v===a?'gold':v===2?'#a2e4ff':deep,name.length===1?60:108,31,49)
 }
 s+=line(68,321,832,321,'#a1bab8',2)+seq(11,j=>{
  const v=j-5,x=trailX(v);
  return line(x,316,x,327,white,3)+text(x,347,n(v),v===a?gold:v===c?mint:v===2?ice:white,30)
 });
 s+=dot(A,295,10,gold,ink,3)+line(A,295,C,295,ink,8)
   +arrow(A,295,C,295,flip?red:gold,5)+scout(u,step,f);
 const span=(k,y,col)=>{
  const x=trailX(k);
  return line(O,y,x,y,col,8)+dot(O,y,6,col,ink,1.5)+dot(x,y,8,col,ink,2)
 };
 s+=line(O,370,O,420,'#fbfcf9aa',2,'4 5')+span(2,411,ice)+text(632,407,'OB  2 格',ice,26,170,'start');
 if(done)s+=span(c,383,mint)+text(c>0?O-29:O+29,382,'OC  '+abs(c)+' 格',mint,26,167,c>0?'end':'start');
 else s+=text(450,382,'到 C 后再量距离',white,26);
 s+=tag(168,470,sides?'A、B 在两侧':a===0?'A 在原点':'A、B 在同侧',sides?'mint':'red',268,29,54)
   +tag(450,470,flip?'向左走 1 格':'向右走 1 格',flip?'red':'mint',255,29,54)
   +tag(732,470,!done?'等到终点':equal?'OC ＝ OB':'OC ≠ OB',!done?deep:equal?'mint':'red',268,30,54);
 let label=!done?(f?'走向 C，留意脚下的刻度':'从 A 出发，先看方向'):
  ok?'两侧、向右、等距，三条都符合':flip&&equal?'距离对了，方向走反了':flip?'换个方向，再看离营地几格':
  a===0?'原点本身不在任何一侧':equal?'走到 B 了，可起点在同一侧':'C 离营地 '+abs(c)+' 格，B 离营地 2 格';
 let hint=flip?(equal?'你也走到了离营地 2 格的地方。可原题要求向右走。保留终点，起点应该在它哪边？':'这次往左走，位置减 1。原题要往右走，点“改向右”再看。'):
  ok?'C 在 −2。从终点往左退 1 格，就回到 A。另一个终点 2 倒推是 1，和 B 同侧，要舍去。':
  a===0?'脚正踩在分界线上。B 在右边，起点 A 应当放在 0 左边。':
  equal?'从 1 到 2 确实等距，但 1 和 2 都在右边。试试营地左边，离 0 两格的另一个终点在哪儿？':
  !sides?'B 在右边。要分居两侧，先把出发点 A 放到 0 的左边，再看两条量尺。':
  '终点 C 距离营地'+(abs(c)>2?'太远':'太近')+'。先找到左边离 0 两格的终点，再向左倒退一格找 A。';
 return [s,label,'C ＝ '+n(a)+(flip?' − 1':' ＋ 1')+' ＝ '+n(c)+'，OC ＝ '+abs(c),hint,
   '“等距”看 C 和 B，“两侧”看 A 和 B。两个条件说的点不一样。',n(a)]
}
lab('shift',1,'公园定向 · 寻找补给','path','到了补给箱，起点就对吗？','营地 O 在 0，补给箱 B 在 2。起点 A 和 B 在原点两侧。从 A 向右走 1 格到 C，要求 OC＝OB。','起点 A',[-4,4,1,1],[['−3',-3],['−1',-1],['1',1]],trailLab);
all.shift.flip=['试向左','改向右'];
all.shift.dragHint='拖起点 · 点路标定位';
all.shift.onTrack=(u,v)=>v>=120&&v<=430?(u-450)/75:null;
all.shift.motion={duration:2150,play:'走一格',name:'行走进度',label:t=>t<.08?'在起点':t<.86?'行进中':'到达 C'};
lab('distance',1,'公园 · 寻找接头点','path','离两名队友一共 6 格，在哪？','把路标 A 定在 −1，C 定在 4。沿直路移动 M，观察两段距离之和。','位置 M',[-2,5,.5,1.5],[['左边试试',-1.5],['回到中间',1.5],['右边试试',4.5]],v=>{
 let {s,X,pos}=axis(-2,5,v,1,[[-1,'A',mint],[4,'C',ice]]),a=abs(v+1),c=abs(v-4),t=a+c;
 return [s+line(X(-1),243,pos,243,mint,9)+line(X(4),225,pos,225,ice,9)+tag(pos,176,'M '+n(v),'gold',155),'距离之和 '+n(t)+' 格','MA ＋ MC ＝ '+n(a)+' ＋ '+n(c)+' ＝ '+n(t),t===5?'在两点之间来回移动，总长始终是 5。试着越过任一端。':t===6?'多出的 1 格被来回走了两次。另一端再多走半格也成立。':'移到端点外半格，留意多出的距离算了几次。','只向右找会漏掉 −1.5，只向左找会漏掉 4.5。',n(v)]
});
lab('colder',1,'雪地营地 · 温度计','snow','−31 和 −27，谁更暖？','左边固定为 −31℃。拖动右边的温度，比较红柱顶端。','右侧温度',[-35,-23,1,-27],[['更冷',-35],['相同',-31],['回到 −27',-27]],v=>{
 let meter=(x,m)=>rect(x-56,151,112,285,'#fdfbf1ea',27,'#fff')+seq(13,i=>line(x+14,389-i*17,x+(i%2?29:40),389-i*17,ink,3))+line(x-13,404,x-13,180,'#c6d4d1',21)+line(x-13,404,x-13,389-(m+35)*17,'#e45236',17)+dot(x-13,404,21,'#e45236','none')+tag(x,466,n(m)+' ℃',deep,164);
 return [meter(222,-31)+meter(668,v)+tag(450,290,v<-31?'＞':v>-31?'＜':'＝','gold',98,54,78),'右边'+(v===-31?'一样冷':v>-31?'高 '+(v+31)+'℃':'低 '+(-31-v)+'℃'),'−31 '+(v<-31?'＞':v>-31?'＜':'＝')+' '+n(v),'两支温度计共用同一刻度。柱子越高，温度越高。','−31 离 0 更远，温度却比 −27 低。',n(v)+'℃']
});
lab('still',1,'江边步道 · 回到起点','path','位置和距离，何时一样？','起点是 0，向左为负，向右为正。把定位点放回起点，看看距离是多少。','我的位置',[-3,3,1,-2],[['左边',-2],['起点',0],['右边',2]],v=>{
 let {s,pos}=axis(-3,3,v);
 return [s+tag(pos,185,'a＝'+n(v),'gold',146)+line(450,246,pos,246,mint,8)+cap('回到起点要走 '+abs(v)+' 格'),'距离 '+abs(v)+(v>=0?' ＝ ':' ≠ ')+'位置 '+n(v),'|'+n(v)+'| ＝ '+abs(v),'正数和 0 都满足 |a|＝a。站在起点，位置和距离都是 0。','只说“正数”会漏掉起点。',n(v)]
});
lab('b6',1,'步道 · 先走再退','path','两段拼起来为什么正好是 b？','取 b＝8。先向右 8 格，再向左退 |a| 格。退的距离小于 8。','退回格数',[1,7,1,3],[['退 1',1],['退 3',3],['退 7',7]],v=>{
 let {s,X,pos}=axis(0,8,8-v);
 return [s+line(X(0),246,pos,246,mint,9)+line(pos,246,X(8),246,gold,9)+tag(pos,185,'a＋b',deep,135)+cap('还剩 '+(8-v)+' 格　退了 '+v+' 格'),'两段加起来还是 8 格','|a| ＋ |a＋b| ＝ '+v+' ＋ '+(8-v)+' ＝ 8','题设让 a＋b 留在 0 的右边，所以原式＝−a＋(a＋b)＝b。','负数 a 的绝对值要写成 −a。',v+' 格']
});

lab('subtract',0,'球场 · 净胜球','stadium','落后 1 球，再丢 1 球呢？','起初我方 1 比 2 落后。保持我方进球数，改变对手新增的进球数。','对手又进',[0,3,1,1],[['还没进',0],['又进 1 球',1],['又进 2 球',2]],v=>[scoreboard(1,2+v)+stamp(448,'净胜球　'+n(-1-v),'gold',290),'我方落后 '+(1+v)+' 球','−1 − '+v+' ＝ '+n(-1-v),'从 −1 出发，对手多进 1 球，我方的净胜球就要往左走一格。','−1−1 不能把两个减号抵消。−1−(−1) 才等于 0。',v+' 球']);
function chain(parts,result,accent='mint'){
 const dx=745/parts.length;
 return seq(parts.length,i=>tag(450+(i-(parts.length-1)/2)*dx,246,parts[i],deep,dx-45,42,109)+(i<parts.length-1?arrow(450+(i-(parts.length-1)/2)*dx+dx/2-15,246,450+(i-(parts.length-1)/2)*dx+dx/2+13,246,gold):''))+stamp(397,result,accent,492)
}
lab('factor',4,'运算机 · 最后一个因数','bench','只有一个负数，乘积一定负吗？','前两格放 −2 和 3，最后一格从正数一直减到 0。','末项',[0,6,1,1],[['换成 2',2],['换成 1',1],['换成 0',0]],v=>[chain(['−2','× 3','× '+v],'输出 '+n(-6*v),v?'gold':'mint'),v?'乘积小于 0':'反例出现了，乘积等于 0','(−2) × 3 × '+v+' ＝ '+n(-6*v),'有 0 就先停。所有因数都非零时，再用负因数的个数判断正负。','“奇数个负因数”少了一个前提。']);
// The belt carries supplies. It is the signed velocity, never a quantity
// of cargo, that goes through the two operations. Keep fractions exact.
function beltPlan(d,route){
 const wrong=route===2,reverse=route===1,den='(1/'+d+')',neg='(−0.75)';
 const first=wrong?'合成除数':reverse?'× '+neg:'÷ '+den;
 const mid=wrong?null:reverse?3:-4*d,divisor='−3/'+(4*d);
 const last=wrong?'÷ ('+divisor+')':reverse?'÷ '+den:'× '+neg;
 const formula='(−4) '+(wrong?'÷ [1/'+d+' × '+neg+']':first+' '+last);
 const num=wrong?16*d:3*d,denom=wrong?3:1;
 const out=num%denom?num+'/'+denom:String(num/denom);
 return {first,mid,last,formula,wrong,reverse,divisor,out,speed:num/denom}
}
const beltDuration=6;
function beltTravel(t,mid,end){
 // Signed integral of belt velocity. The bracket experiment assembles its
 // new divisor at station one, so the original speed persists until station two.
 const a=Math.min(.25,t),b=Math.min(.38,Math.max(0,t-.25)),c=Math.max(0,t-.63);
 return beltDuration*(-4*a+(mid??-4)*b+end*c)
}
function supplyBox(i){
 const side=i%2?'#945027':'#306866',face=i%2?'#e69345':'#62bfa5',top=i%2?'#ffce76':'#a5f0ca';
 return poly([[-44,-14],[25,-14],[44,-25],[-25,-25]],top,ink,2)
  +poly([[25,-14],[44,-25],[44,14],[25,25]],side,ink,2)
  +rect(-44,-14,69,39,face,3,ink,2)
  +poly([[-15,-14],[4,-25],[17,-25],[-2,-14]],'#ffe693',ink,1)
  +rect(-15,-13,13,37,'#ffe5a5',1,'#905229',1.2)+rect(-39,-6,18,17,'#fdf5df',1)
  +path('M-35 6 V-2 M-31 6 V-2 M-28 6 V-2 M-25 6 V-2',ink,1.4)
}
function beltScene(d,{route=0,phase=1}){
 const {first,mid,last,formula,wrong,reverse,divisor,out,speed}=beltPlan(d,route);
 const step=phase<.25?0:phase<.63?1:2,vel=[-4,mid??-4,speed][step],delta=beltTravel(phase,mid,speed)*5;
 const c=wrong?red:mint;
 let s=tag(450,150,formula,deep,813,37,61);
 const stationBox=(i,x,op,res,col)=>{
  const active=i===step;
  return rect(x-122,201,244,134,active?'#092c30fa':'#091e26ea',18,active?col:'#b6e3e54d',active?4:2)
    +text(x,232,op,active?col:white,30,218)
    +text(x,293,res,col,45,215)
    +rect(x-29,194,58,9,active?col:'#567078',5)
 };
 s+=stationBox(0,163,'进料速度','−4',ice)
   +stationBox(1,450,first,wrong?divisor:n(mid),gold)
   +stationBox(2,737,last,out,c)
   +arrow(296,271,319,271,'#ffdf8b',5)+arrow(581,271,605,271,'#ffdf8b',5);
 // Repeating parcels and the rollers share a single displacement.
 s+='<defs><clipPath id="cargoWindow"><rect x="46" y="342" width="808" height="90" rx="13"/></clipPath></defs>'
   +rect(35,398,830,47,'#06191f',22,'#7d9a97',3)
   +seq(19,i=>{
    const x=62+i*43;
    return dot(x,422,16,'steel','#0c1f29',2)
     +group(line(-11,0,11,0,'#a2c5c4',4),'translate('+x+' 422) rotate('+delta*180/(16*pi)+')')
     +dot(x,422,5,ink,'#b0ceca',1)
   })
   +'<g clip-path="url(#cargoWindow)">'+seq(10,i=>{
    const x=450+((i*120+delta+1800)%1200)-600;
    return group(supplyBox(i),'translate('+x+' 374)')
   })+'</g>';
 const left=vel<0,dir=left?-1:1,curr=step===2?out:n(abs(vel)),color=left?gold:c;
 const chevrons=(start)=>seq(3,i=>{
  const x=start+dir*i*36;
  return path('M'+x+' 457 l'+dir*13+' 14 l'+(-dir*13)+' 14',color,7)
 });
 s+=rect(88,447,724,49,ink,21,'#8dbbb5',1)+chevrons(175-dir*38)+chevrons(725-dir*38)
  +text(450,471,(left?'向左  ':'向右  ')+curr+' 格/秒',color,31,390);
 let hint=wrong?'把后两项圈在一起，算出了 '+divisor+'。你让 −4 除以了整个乘积。点“按原式”，看原来只除以谁。':
  reverse?'先反向减速，−4 × (−0.75) 变成 3，再提速 '+d+' 倍。除以 1/'+d+' 就是乘 '+d+'，两个乘数换位，结果不变。':
  '先除以 1/'+d+'，也就是乘 '+d+'。再乘负的四分之三，传送带反向，速度大小变为原来的四分之三。';
 let caption=step===0?'进料带向左，每秒 4 格':
  step===1?wrong?'先把后两项合成一个除数':reverse?'先反向减速，向右每秒 3 格':'先做除法，向左每秒 '+4*d+' 格':
  wrong?'多了一对括号，算成了 '+out:reverse?'交换两道完整工序，还是 '+out:'从左往右，最后向右每秒 '+out+' 格';
 const result=wrong?'(−4) ÷ ('+divisor+') ＝ '+out:reverse?'3 ÷ (1/'+d+') ＝ '+out:'('+n(mid)+') × (−0.75) ＝ '+out;
 if(step===0)hint='向左记负，向右记正。现在传送带向左走。看哪一道工序会让它反向。';
 if(step===1&&!wrong)hint=reverse?'先乘负数，方向就反了。现在向右，每秒 3 格。':'只把除数 1/'+d+' 翻过来。速度大小变成原来的 '+d+' 倍，方向仍向左。';
 const eq=step===0?formula:step===2?result:wrong?'1/'+d+' × (−3/4) ＝ '+divisor:reverse?'(−4) × (−0.75) ＝ 3':'(−4) × '+d+' ＝ '+n(mid);
 return [s,caption,eq,hint,wrong?'这里演示的是改过的算式。原来的除数仅为 1/'+d+'，原式得 '+3*d+'。':
  '乘除同级，按原式从左到右算。交换完整的工序可以先化成连乘。把乘法圈进除数，就改了原式。',String(d)]
}
lab('order',4,'物资仓 · 运料线','base','先乘后除，一定会算错吗？','传送带每秒向左走 4 格。向左记负，向右记正。原题先除以 1/7，再乘以 −0.75。换个接法，结果还一样吗？','分母',[1,10,1,7],[['1/2',2],['1/4',4],['1/7',7]],beltScene);
all.order.routes=['按原式','交换工序','多加括号'];
all.order.motion={duration:beltDuration*1000,name:'运料进度',play:'跑一遍',label:t=>t<.25?'进料':t<.63?'第一步':'第二步'};
all.order.dragHint='点传送带回放';

lab('spread',4,'运算机 · 三路分配','bench','第三路为什么亮了正号？','外面的数要分别乘到三路。切换正负号，观察每一路怎样变化。','外面的数',[-2,2,1,-1],[['原题 −42',-1],['变为 0',0],['换成 42',1]],k=>{
 const f=42*k,p=[7*k,9*k,-12*k];
 return [stamp(163,'输入 '+n(f),'gold',188)+seq(3,i=>line(450,195,200+i*250,265,gold,4)+tag(200+i*250,282,['× 1/6','× 3/14','× (−2/7)'][i],deep,217,32,68)+line(200+i*250,318,200+i*250,361,white,3)+tag(200+i*250,393,sg(p[i]),p[i]<0?'red':'mint',187,42,73)),'合并后得到 '+n(4*k),p.map(br).join(' ＋ ')+' ＝ '+n(4*k),'负号跟着第三个分数一起走。原题第三路是负乘负，得到 ＋12。','写成 −7−9−12 就把末项的负号漏了。',n(f)]
});
lab('power',4,'拼块台 · 谁在平方','bench','负号能跟着平方吗？','原式是 −2²−2×(−3)−1。试着改变第一个 2，比较 −2² 和 (−2)²。','边长',[1,6,1,2],[['边长 1',1],['原题 2',2],['边长 4',4]],v=>{
 const grid=x=>tiles(x-92,195,v,v,x===245?'red':'mint',185/v,185/v-3);
 return [panel(79,146,742,325)+grid(245)+grid(655)+text(245,421,'−'+v+'² ＝ −'+v*v,red,32)+text(655,421,'(−'+v+')² ＝ '+v*v,mint,32),'放回整道式子得 '+n(5-v*v),'−'+v*v+' − 2×(−3) − 1 ＝ '+n(5-v*v),'红格表示先数格子，再取相反数。括号圈住负号，底数才是负数。','把第一项算成正数，整道题会误得 '+n(5+v*v)+'。']
});
const superscript=v=>String(v).replace(/\d/g,c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]);
lab('power10',3,'视频后台 · 播放量','bench','488.5 万次，少算了几个零？','假设播放量是 488.5 万次。保持总数不变，移动小数点，找出规范写法。','左移位数',[0,7,1,2],[['展开',0],['只移 2 位',2],['移 6 位',6]],v=>{
 let k=4885000/(10**v),s=String(k);
 return [panel()+text(450,198,'488.5 万次 ＝ 4 885 000 次',white,36)+text(450,294,s+' × 10'+superscript(v),v===6?mint:gold,63,712)+text(450,397,v===6?'首数在 1 和 10 之间':'继续找　1 ≤ 首数 < 10',white,33),v===6?'正好是科学记数法':'数值一样，写法还要调',s+' × 10'+superscript(v)+' ＝ 4 885 000','先把“万”换成一万个单位。移动后，第一个数至少是 1，又要小于 10。','4.885×10² 只有 488.5，漏掉了乘 10000。',v+' 位']
});
const legs=[5,-2,-9,7,-8,14,-3,-6];
lab('boat',1,'江上 · 返航油表','river','回到附近，油也省了吗？','向东为正。沿原题的八段航线移动，看看里程表和位置为什么不一样。每千米用油 0.5 升。','已走航段',[0,8,1,3],[['出发',0],['第 6 段',6],['返航',8]],v=>{
 let pos=0,d=0,s='';const X=x=>450+x*44;
 for(let k=0;k<v;k++){let a=pos;pos+=legs[k];d+=abs(legs[k]);s+=arrow(X(a),220+k*22,X(pos),220+k*22,legs[k]>0?mint:gold,5)}
 let boat=oval(0,5,50,21,'#0039478b')+path('M-38 -15 L14 -15 Q33 -14 43 0 Q33 14 14 15 L-38 15Z',ink,3,'#ff9a36')+rect(-23,-11,42,22,white,5)+rect(-4,-9,14,18,ink,4);
 const where=pos?'起点'+(pos>0?'东':'西')+'边 '+abs(pos)+' 千米':'就在起点';
 return [line(450,168,450,420,white,4,'7 8')+s+group(boat,'translate('+X(pos)+' '+(v?198+22*v:204)+') scale('+(legs[v-1]<0?-1:1)+' 1)')+tag(206,158,'位置 '+sg(pos),deep,253)+tag(698,158,'里程 '+d+' 千米',deep,288)+cap('已用 '+n(d*.5)+' 升　·　'+where,447,596),where,'总路程 '+d+' × 0.5 ＝ '+n(d*.5)+' 升','绿色向东，黄色向西。方向在位置上相互抵消，用过的油可不会退回来。','按离起点的距离算只有 '+n(abs(pos)*.5)+' 升。只要折返过，就会少算。',v+' 段']
});
lab('cancel',3,'装备店 · 退款记录','club','一笔支出，一笔退款','把原式想成余额变动。原有 237 元，先收 89 又付 89，再收 67，最后买了 92 元的护具。调节退款额。','退款',[0,92,1,92],[['没退',0],['退一半',46],['退全款',92]],v=>[tray('买护具','−92','退款','＋'+v,mint)+cap('这两笔合计 '+n(v-92)+' 元',455),'余额还有 '+(212+v)+' 元','237 ＋ 67 − 92 ＋ '+v+' ＝ '+(212+v),'把每笔钱连同前面的加减号一起看。退回全部时，这两笔加起来等于 0。','把退款也当支出就会多扣。原式最后两项不能写成 −184。',v+' 元']);
lab('a16.1',3,'账单 · 撤销扣款','bench','撤销一次扣款，余额怎么动？','起初余额 −7。撤销一笔扣款，随后再花 5。把撤销额调到原题的 12。','撤销金额',[0,20,1,12],[['不撤销',0],['原题 12',12],['撤销 16',16]],v=>[chain(['−7','撤回 '+n(-v),'再付 5'],'余额 '+n(v-12)+' 元'),'撤销后先回到 '+n(v-7)+' 元','−7 − '+br(-v)+' ＋ (−5) ＝ '+n(v-12),'撤销扣款，让原来减去的金额回到账上。最后的负 5 仍要扣。','两个负号中间隔着括号。减去负数要加回它的相反数。',v+' 元']);
lab('b3',4,'符号拆解台','bench','哪一组负号能成对？','逐个拨过四个选项。先看乘方管到了哪里，再确定结果的正负。','选项',[0,3,1,0],[['看 A',0],['看 C',2],['看 D',3]],v=>{
 const t=['−3²','−|−3|','(−3)³','(−3)²'][v],op=['−(3×3)','−3','(−3)×(−3)×(−3)','(−3)×(−3)'][v],r=[-9,-3,-27,9][v];
 return [chain([t,op],'结果 '+n(r),r>0?'mint':'red'),r>0?'这一组是正数':'这一组仍是负数',t+' ＝ '+op+' ＝ '+n(r),'比较 A 和 D。给 −3 套上括号后，平方才把负号也算上。','绝对值外的负号不会自己消失。','ABCD'[v]]
});

// Chapter 3. Prices and concrete dimensions are tagged as trials in the interface.
// In the sum modes the two rectangular bays each hold x*y studs.
// In the difference modes cut the smaller square out of the larger one;
// the sign for x<y belongs to the comparison, never to a physical area.
function brickPlan(x,kind){
 const y=2,add=kind<2,size=add?x+y:Math.max(x,y),h=abs(x-y);
 const corner=add?x:h,wingArea=corner*(size-corner),solid=kind===1||kind===2;
 const cells=[];
 for(let i=0;i<size;i++)for(let j=0;j<size;j++){
  const ix=i<corner,jy=j<corner;
  const wing=ix!==jy;
  const type=wing?'coral':ix?(add||x>y?'jade':'honey'):(add?'honey':'gap');
  cells.push({i,j,wing,type,on:type!=='gap'&&(!wing||solid)})
 }
 return {cells,size,solid,add,h,wingArea,total:[x*x+y*y,(x+y)**2,x*x-y*y,h*h][kind]}
}
const brickColors={
 jade:['#75f7d1','#14ac92','#0b7d76','#c2ffe7'],honey:['#ffdc72','#df8a33','#b46524','#fff3b3'],
 coral:['#ff947b','#df5745','#ad3c36','#ffd5aa']
};
function buildBricks(plan,yaw,seated){
 const {size,cells}=plan,unit=276/size,pitch=42*rad;
 const cam=project(yaw,42,unit,286,327),projectPoint=cam.draw;
 const slab=(x,y,w,z)=>[[x,y,z],[x+w,y,z],[x+w,y+w,z],[x,y+w,z]];
 const sides=(upper,lower,c1,c2,stroke)=>[0,1,2,3].map(i=>{
  const j=(i+1)%4;
  if([ -cam.forward[1],cam.forward[0],cam.forward[1],-cam.forward[0] ][i]<=0)return '';
  return poly([upper[i],upper[j],lower[j],lower[i]].map(projectPoint),i%2?c1:c2,stroke,1)
 }).join('');
 const half=size/2,base=z=>slab(-half-.07,-half-.07,size+.14,z);
 let s=oval(286,455,184,30,'#06101555')+sides(base(0),base(-17/unit),'#274753','#19353e',ink)+poly(base(0).map(projectPoint),'#34505a','#b9d3ce',2.5);
 const bHeight=Math.min(22,unit*.36),studH=Math.min(6,unit*.1),r=unit*.26;
 cells.sort((a,b)=>(a.i-b.i)*cam.forward[0]+(a.j-b.j)*cam.forward[1]);
 for(const c of cells){
  const tile=slab(c.i-half+.03,c.j-half+.03,.94,0);
  s+=poly(tile.map(projectPoint),c.wing?'#1b343f':'#1a2c31',c.wing?'#f99d76aa':'#647d87',1.4);
  if(c.wing&&!seated){
   const [u,v]=projectPoint([c.i-half+.5,c.j-half+.5,0]);
   s+=oval(u,v,r,r*Math.sin(pitch),'#2f505a','#748e92',1.4)
  }
 }
 for(const {i,j,type,wing} of cells){
  if(type==='gap'||(wing&&seated<=0))continue;
  const [top,sideA,sideB,gloss]=brickColors[type],height=wing?(1-seated)*90:0;
  const level=z=>slab(i-half+.023,j-half+.023,.954,(height+z)/unit);
  const face=level(bHeight),[u,v]=projectPoint([i-half+.5,j-half+.5,(height+bHeight)/unit]);
  const ry=r*Math.sin(pitch);
  let brick=sides(face,level(0),sideA,sideB,ink)+poly(face.map(projectPoint),top,gloss,1.4)
    +oval(u,v,r,ry,sideA,sideB,1)+oval(u,v-studH,r,ry,top,gloss,1.45)
    +oval(u-r*.22,v-studH-ry*.41,r*.42,ry*.22,gloss);
  if(wing&&seated<1)brick='<g opacity="'+Math.min(1,seated*2)+'">'+brick+'</g>';
  s+=brick
 }
 return s
}
const brickKinds=['平方和','和的平方','平方差','差的平方'];
function bricksLab(x,{kind=0,yaw=30,seated}){
 const p=brickPlan(x,kind),a=p.wingArea,extra=2*a,h=p.h,smaller=x<2;
 const formula=[x+'² ＋ 2²','('+x+' ＋ 2)²',x+'² − 2²','('+x+' − 2)²'][kind];
 const bottom=[a+' ＋ '+a+' 格空着','补进 '+a+' ＋ '+a+' 格',x===2?'两块一样大':smaller?'黄块多 '+(-p.total)+' 格':'绿块多 '+p.total+' 格','新边长 '+h+' 格'][kind];
 const art=buildBricks(p,yaw,seated??Number(p.solid))+panel(535,136,331,346)
  +text(701,184,brickKinds[kind],white,35,291)
  +line(568,221,834,221,'#ffffff44',2)+text(701,266,formula,ice,37,290)
  +text(701,342,n(p.total)+(p.total<0?'':' 格'),kind===1?red:mint,61,287)
  +tag(701,431,bottom,kind===1?'gold':'mint',291,30,55);
 const result=[
  '两块共 '+p.total+' 格，缺口还有 '+extra+' 格',
  '补齐两块长方形，多了 '+extra+' 格',
  smaller?'绿色比黄色少 '+(-p.total)+' 格，差是 '+n(p.total):h?'拿走黄色占的 4 格，还剩 '+p.total+' 格':'两个面积一样大，差是 0',
  h?'只留边长 '+h+' 的小正方形，共 '+p.total+' 格':'两条边一样长，相差 0 格'
 ][kind];
 const phrase=[
  '先分别搭 '+x+'×'+x+' 和 2×2 的正方形。点积木把两个缺口补上，再数一次。',
  '红色两片各有 '+x+'×2＝'+a+' 格。先把边长加起来再围正方形，比平方和多了 '+extra+' 格。',
  x===2?'两块刚好重合。改成 3 格，再看看减掉一角后留下什么形状。':
   smaller?'绿块只有 1 格，黄块有 4 格。图中 3 格是黄块多出的部分。按绿色减黄色，结果记 −3。':
   '从绿色大方块中拿走 2×2 的角。余下的是曲尺形。点一下模型，看看只留边长差的小正方形还剩多少。',
  x===2?'边长差为 0，没有砖留下。试着把绿色边长调到 3 格。':
   '先算 '+x+'−2＝'+n(x-2)+'。画出的正方形边长取这个差的绝对值 '+h+'，面积是 '+p.total+'。点模型再对照平方差。'
 ][kind];
 const trap=p.add?'“平方和”先分别平方。写成和的平方，会把两个缺口也铺满。':
  '“差的平方”先作差，整个差都要平方。'+(h===0?'这次两个算式碰巧都得 0，换个边长再看。':'这一组数，平方差是 '+n(x*x-4)+'，差的平方是 '+h*h+'。');
 return [art,result,formula+' ＝ '+n(p.total),phrase,trap,x+' 格']
}
lab('squares',2,'积木基地 · 拆拼','bench','换个顺序，格子怎么变了？','绿块边长 x，黄块边长 2。点积木拆拼，左右拖动旋转。比较下面四个名称，先做哪一步？','边长 x',[1,6,1,3],[['1 格',1],['2 格',2],['3 格',3]],bricksLab);
all.squares.kinds=brickKinds;
all.squares.dragHint='点积木拆拼 · 拖动旋转';
lab('negative',4,'运算机 · 负数输入','bench','把负数放进平方格','把输入的 x 代入 x²−3x−4。移到负数一侧，看看前两项各是什么符号。','输入 x',[-4,4,1,-1],[['原题 −1',-1],['换成 0',0],['换成 1',1]],v=>[chain([br(v)+'²','−3×'+br(v),'− 4'],'输出 '+n(v*v-3*v-4)),v<0?'负数的平方变成正数':'平方这一项不会小于 0',n(v*v)+' ＋ '+br(-3*v)+' − 4 ＝ '+n(v*v-3*v-4),'替换每一个 x 时，把整个数用括号包好。','原题第一项是 (−1)²，写成 −1² 会把 1 算成 −1。']);
lab('block',2,'模块工坊 · 整体代入','base','一块模块，能直接搬几次？','把 x²＋2x 打包成一块，已知这一整块的值是 2。先搬几块，再统一减 3。','模块数',[1,4,1,2],[['搬一块',1],['原题两块',2],['搬四块',4]],v=>{
 const s=seq(v,i=>{const x=450+(i-(v-1)*.5)*191;return rect(x-87,186,174,172,'slate',19,'#ade2e4',3)+text(x,232,'x²＋2x',white,32)+text(x,304,'2',gold,56)});
 return [s+stamp(425,v+' 块合计 '+2*v+'，再减 3','gold',394),'搬 '+v+' 块后结果为 '+n(v*2-3),v+'(x²＋2x)−3 ＝ '+v+'×2−3 ＝ '+n(v*2-3),'原题的 2x² 和 4x 正好都是已知式对应项的 2 倍。','只把 x² 当成 2，就把同一包里的 2x 丢了。',v+' 块']
});
lab('rice',3,'营地厨房 · 配口粮','shop','贵米加得越多，均价变吗？','试配两种米。4 元一千克的放 2 千克，8 元一千克的放几千克？混合前后总价不变。','贵米',[1,8,1,4],[['各 2 千克',2],['贵米 4 千克',4],['贵米 6 千克',6]],v=>{
 const m=(8+8*v)/(2+v),fee=6*(2+v),gap=fee-(8+8*v);
 const bag=(x,y,c)=>group(path('M-26 0 Q-48 -25 -22 -72 L-30 -87H30 L22 -72 Q48 -25 26 0 Z',ink,2,c)+line(-23,-72,23,-72,ink,5)+text(0,-36,'米',ink,29),'translate('+x+' '+y+')');
 return [panel(66,146,768,331)+text(237,204,'4 元 / 千克',mint,33)+text(588,204,'8 元 / 千克',gold,33)+seq(2,i=>bag(190+i*88,434,'mint'))+line(369,193,369,446,white,2)+seq(v,i=>bag(455+i%4*90,434-98*Math.floor(i/4),'gold')),'每千克'+(Number.isInteger(m)?' ':'约 ')+n(+m.toFixed(2))+' 元','总价 '+(8+8*v)+' 元 ÷ 总重 '+(v+2)+' 千克','两堆先各算总价，再合起来除以总重。看看贵米增多时，结果靠近哪边。',gap?'直接取平均价 6 元，总共会'+(gap>0?'多':'少')+'收 '+abs(gap)+' 元。':'恰好一样重，平均单价碰巧可用。改一下重量试试。',v+' 千克']
});
lab('window',2,'建筑模型 · 半圆窗','book','窗框要绕过中间那条线吗？','把半圆窗的半径 a 拉大。玻璃中间的虚线只是拼接位置，沿最外圈量长度。π 取 3.14。','半径 a',[1,3,.5,2],[['1 米',1],['原题 2 米',2],['3 米',3]],v=>{
 const r=v*52;
 return [panel()+path('M'+(280-r)+' 453 v-'+r+' a'+r+' '+r+' 0 0 1 '+2*r+' 0 v'+r+'Z',gold,8,'steel')+line(280-r,453-r,280+r,453-r,red,4,'7 7')+dot(280,453-r,5)+tag(651,228,'直边 '+n(4*v)+' 米','gold',271)+tag(651,306,'圆弧 '+n(3.14*v)+' 米','mint',271)+tag(651,384,'虚线不算',deep,271),'共约 '+(7.14*v).toFixed(1)+' 米','4a ＋ πa ＝ '+n(4*v)+' ＋ '+n(3.14*v)+' ＝ '+n(7.14*v),'两条竖边共 2a，底边也是 2a。半圆弧取整圆周长的一半，最后才按十分位取近似值。','中间的直径在窗户内部，算进去就会多 '+n(2*v)+' 米。',n(v)+' 米']
});
lab('price',3,'装备采购 · 画图工具','base','多买一套，反而更便宜？','社团至少要 100 套。平时每套 2.3 元，超过 100 套时整单每套 2.2 元。','采购套数',[98,110,1,100],[['刚好 100',100],['加一套',101],['买 105',105]],v=>{
 const cost=v*(v>100?2.2:2.3),d=cost-230;
 return [tray('每套单价',v>100?'2.2 元':'2.3 元','结账',n(cost)+' 元')+stamp(460,v<100?'还差 '+(100-v)+' 套':v===100?'已够用，还没打折':'整单享受新价',v===101?'mint':'gold'),v<100?'未满足数量要求':v===100?'再多买一套试试':'比 100 套'+(d>0?'多付 ':'省 ')+n(abs(d))+' 元',v+' × '+(v>100?'2.2':'2.3')+' ＝ '+n(cost)+' 元','折后每多一套就再付 2.2 元。只需对比两个价格区间里满足要求的最小套数。','“超过 100”从第 101 套开始，并且整单改价。',v+' 套']
});
lab('growth',3,'补给店 · 月账','shop','增长 20%，多了多少钱？','改变 8 月营业额。9 月始终比 8 月多 20%，多出的金额是 8 月的五分之一。','8 月',[5,50,5,10],[['5 万',5],['10 万',10],['25 万',25]],v=>[bars('8 月',v,'9 月',v*1.2,'万',60,'多了 '+n(v*.2)+' 万元'),'9 月是 '+n(v*1.2)+' 万元',v+' ＋ '+v+'×20% ＝ '+n(v*1.2)+' 万元','原来的钱是 m 万元，增加 0.2m 万元，合起来是 1.2m 万元。','直接用 m＋20%，就只多出 0.2 万元。',''+v+' 万元']);
lab('a6',2,'加工机 · 两道工序','bench','减 3 和翻倍，能交换吗？','送一个数进机器，先减去 3，再把剩下的整个数翻倍。','投入',[-3,12,1,5],[['放入 3',3],['放入 5',5],['放入 10',10]],v=>[chain(['投入 '+n(v),'减 3','乘 2'],'出料 '+n(2*v-6)),'先减后乘得 '+n(2*v-6),'('+n(v)+'−3)×2 ＝ '+n(v-3)+'×2 ＝ '+n(2*v-6),'括号告诉机器先完成哪一件事。整个结果乘 2，所以输出 2(x−3)。','若先乘再减，就会得到 '+n(2*v-3)+'。每次都多 3。']);
lab('b4',0,'球拍店 · 两次调价','club','涨两成再打八折，回原价吗？','改一改球拍的原价，观察两次调价各用了哪张价签。','球拍原价',[50,500,10,100],[['100 元',100],['250 元',250],['400 元',400]],v=>[group(paddle(0,0),'translate(180 315) scale(1.86)')+tag(588,196,'原价　'+v+' 元',deep,348)+tag(588,296,'涨后　'+n(v*1.2)+' 元','gold',348)+tag(588,396,'现价　'+n(v*.96)+' 元','mint',348),'比原来便宜 '+n(v*.04)+' 元',v+' × 1.2 × 0.8 ＝ '+n(.96*v)+' 元','第一次加 '+n(v*.2)+' 元，第二次减 '+n(v*.24)+' 元。两个百分数对应的价签变了。','两成一加一减就抵消？打八折的基数已经涨到 '+n(1.2*v)+' 元。',v+' 元']);

// Chapter 4. Each counterexample isolates one algebraic property.
lab('degree',4,'零件台 · 拆单项式','bench','系数的 5 要算进次数吗？','保留 −3/5 和 y，只改变 x 的个数。把 x 调到两个，得到原题的 −3x²y/5。','x 的个数',[1,5,1,2],[['一个 x',1],['原题',2],['四个 x',4]],v=>[panel()+tag(188,274,'−3/5','gold',158,43,100)+text(189,389,'系数',gold)+seq(v+1,i=>tag(338+i*82,274,i<v?'x':'y',i<v?'mint':ice,70,45,100))+text(550,389,'字母共 '+(v+1)+' 个',mint,33),'次数为 '+(v+1)+'，系数是 −3/5','x 的指数 '+v+' ＋ y 的指数 1 ＝ '+(v+1),'只把字母的指数加起来。数字部分连同负号一起归入系数。','分母 5 是系数的一部分。y 没写指数，按 1 算。',v+' 个']);
lab('merge',2,'拼装台 · 同规格地砖','bench','合并五块砖，边长变了吗？','把 2 块和 3 块同样的正方形拼成一排。改变每块边长 a，看五块的总面积。','边长 a',[1,5,1,2],[['边长 1',1],['边长 2',2],['边长 5',5]],v=>{
 let d=24*v;
 return [panel()+seq(5,i=>tiles(450+(i-2)*138-d/2,298-d/2,v,v,i<2?'gold':'mint',24,22))+text(243,416,'2a²',gold,37)+text(588,416,'3a²',mint,37),'总面积 '+5*v*v+' 个小格','2a² ＋ 3a² ＝ 5a² ＝ '+5*v*v,'五块的面积单位都是 a²。再看原题第二组，a²b 和 ba² 只是换了排列顺序。','错写成 5a⁴ 会得到 '+5*v**4+'。'+(v===1?'边长 1 时碰巧相同，拉大试试。':'加法只能合并系数。'),v+' 格']
});
lab('distribute',4,'符号拆解台 · 分配律','bench','括号尾巴的 −3 遇到谁？','在 −2a²−2(a²−3) 中，改变 a，分别看 −2 乘进去后得到的两项。','代入 a',[-4,4,1,2],[['试 0',0],['试 2',2],['试 −3',-3]],v=>[tray('−2 × a²',n(-2*v*v),'−2 × (−3)','＋6',mint)+cap('外面的 −2a² 也要带上',457),'原式等于 '+n(6-4*v*v),'−4a² ＋ 6 ＝ '+n(-4*v*v)+' ＋ 6 ＝ '+n(6-4*v*v),'括号里面两项都要乘 −2。第二项是负乘负。','末项若算成 −6，结果会是 '+n(-6-4*v*v)+'，正好少 12。']);
lab('vanish',4,'消去实验 · 两股反向力','bench','怎样让 xy 项刚好消失？','原式中有 −2kxy 和 −3×(−5xy)。调节 k，把这两项刚好抵消。','系数 k',[0,12,.5,5],[['k＝0',0],['试 7',7],['配平',7.5]],v=>[bars('正向 15',15,'反向 2k',2*v,'',24,'净系数 '+n(15-2*v)),v===7.5?'刚好抵消，xy 项消失':'还剩 '+n(15-2*v)+' 个 xy','15 − 2×'+n(v)+' ＝ '+n(15-2*v),'括号里的 −5xy 乘 −3，得到 ＋15xy。让整项的系数等于 0。','只让 k＝0，原式里还留着 15xy。']);
lab('tea',3,'茶园 · 两批茶叶','shop','按两个进价的平均价卖，赚吗？','试设低价 m＝4 元，高价 n＝8 元。共 100 包，每包卖 6 元。改变便宜茶的包数，原题是 60 包。','低价包数',[0,100,5,60],[['各一半',50],['原题比例',60],['对调',40]],v=>{
 const cost=800-4*v,d=600-cost;
 return [panel()+text(450,208,'每格代表 5 包',white,30)+seq(20,i=>rect(104+(i%10)*70,254+Math.floor(i/10)*70,61,61,i<v/5?'mint':'gold',7))+text(450,435,'低价 '+v+' 包　高价 '+(100-v)+' 包',white,32),d>0?'赚了 '+d+' 元':d<0?'亏了 '+abs(d)+' 元':'刚好不赚不亏','600 − ('+v+'×4 ＋ '+(100-v)+'×8) ＝ '+n(d),'便宜茶多进，平均成本就低于 6 元。原题多进 10 包便宜的，少进 10 包贵的，赚 10(n−m) 元。','按两种单价的平均数卖，只有数量相同时才正好保本。',v+' 包']
});
// The white segment always measures 9.5 units per point, even at x=0.
// Pan its midpoint with the shared bonus, keeping both ends on the field.
function teamScores(x,y,strip){
 const left=4*x*x+1,right=3*x*x-6,same=6*x*y,ticket=strip?0:same;
 const a=left+ticket,b=right+ticket,diff=a-b;
 const gap=diff*9.5,slide=x?ticket*(680-gap)/(36*abs(x)):0;
 return {left,right,same,ticket,a,b,diff,gap,slide}
}
function teamBadge(k){
 const color=k?gold:mint;
 return path('M0 -36 L34 -24 L30 9 Q23 27 0 39 Q-23 27 -30 9 L-34 -24Z',ink,5,color)
  +path('M0 -29 L26 -19 L23 6 Q18 21 0 31 Q-18 21 -23 6 L-26 -19Z',white,2,k?'#944725':'#116764')
  +path(k?'M1 -21 L-15 3 H-2 L-7 19 L17 -7 H4 L10 -21 Z':'M-21 -11 L-4 -4 L0 5 L4 -4 L21 -11 L12 3 L0 17 L-12 3Z',color,2,white)
}
function fieldScore(x,{y=1,flip=false,slip=false}){
 const {left,right,same,ticket,a,b,diff,gap,slide}=teamScores(x,y,flip);
 const pass=flip?'已消去 6xy':'6xy ＝ '+n(same);
 const score=(cx,k,base,total)=>{
  const col=k?gold:mint,adj=flip?'':ticket<0?' − '+abs(ticket):' ＋ '+ticket;
  return panel(cx-146,131,292,196)
   +group(teamBadge(k),'translate('+(cx-102)+' 173) scale(.85)')
   +text(cx+26,173,flip?(k?'闪电底分':'飞翼底分'):k?'闪电 · 3B':'飞翼 · A',col,32,197)
   +text(cx,237,n(total),white,63,248)
   +text(cx,295,flip?(k?'3x² − 6':'4x² ＋ 1'):n(base)+adj,col,31,250)
 };
 let s=score(188,0,left,a)+score(712,1,right,b);
 s+=panel(344,131,212,196)+text(450,173,'领先',white,31)
   +text(450,237,diff+' 分',mint,49,183)+text(450,295,'x² ＋ 7',white,30);
 // Both team markers share a horizontal scale. Dotted rings show the
 // scores before the adjustment. The line between the markers is the gap.
 const u=450+slide-gap/2,v=450+slide+gap/2;
 s+=rect(40,343,820,91,'#06272af2',20,'#e7f1ff78',2)
   +seq(19,i=>line(90+i*40,350,90+i*40,i%3?357:366,'#9bc9bc66',2))
   +line(79,389,821,389,'#85aba2',3);
 if(ticket){
  for(const start of [450-gap/2,450+gap/2]){
   s+=oval(start,389,21,21,'none','#c9f2ed9c',2);
   if(abs(slide)>35)s+=arrow(start,419,start+slide,419,'#cce3d7ae',3)
  }
 }
 s+=line(u,389,v,389,'#102224',14)+line(u,389,v,389,'#edfff7',7)
   +dot(u,389,26,'gold',ink,3)+text(u,389,flip?'闪':'3B',ink,25,43)
   +dot(v,389,26,'mint',ink,3)+text(v,389,flip?'翼':'A',ink,29);
 if(flip&&slip){
  const wrong=x*x-5;
  s+=tag(256,471,'误写成 1 − 6','red',349,30,51)+tag(644,471,'错式  x² − 5 ＝ '+n(wrong),'red',350,30,51);
  const prediction=wrong<0?'落后 '+(-wrong):'领先 '+wrong;
  return [s,'误算为'+prediction+' 分，实际领先 '+diff+' 分',
   n(a)+' − '+br(b)+' ＝ '+diff+'，不是 '+n(wrong),
   '对着两队的底分验算。要减去的那一整组是 3x² − 6。减一个负数，要改成加，所以常数部分是 1 − (−6) ＝ 7。',
   '把加 6 算成减 6，分差就少了 12 分。试试 x＝0，连谁领先都会判断反。',n(x)]
 }
 s+=tag(256,471,pass,flip?'gold':deep,349,31,51)
   +tag(644,471,flip?'只比底分':!same?'两队都不变':same>0?'两队各加 '+same:'两队各扣 '+abs(same),'mint',350,30,51);
 const label=flip?'去掉相同的部分，仍差 '+diff+' 分':x===0?'x 为 0，分差最小也有 7 分':!same?'这轮没有加减分，仍差 '+diff+' 分':'两队一起'+(ticket>0?'加':'扣')+'分，仍差 '+diff+' 分';
 const explanation=flip?'两边的 6xy 一起消掉。4x² 减 3x² 剩 x²，常数是 1 − (−6) ＝ 7。平方最小为 0，所以 A 一定更大。':
  x===0?'x 为 0 时，6xy 也只能是 0。两队得 1 分和 −6 分，相差 7 分。换个 x 试试，分差能更小吗？':
  '固定 x，只拖 y。两队的分数一起变，白线的长度却不变。点“消去 6xy”，看看无论怎么变都能留下的部分。';
 const eq=flip?'A − 3B ＝ x² ＋ 7 ＝ '+diff:'A − 3B ＝ '+n(a)+' − '+br(b)+' ＝ '+diff;
 return [s,label,eq,explanation,flip?'减的是整个 3B。末项是 −6，减去它等于加 6。把它写成 −6 会算出错误的 x² − 5。':
  '试几组数只能帮你猜。要说明每次都领先，得把两队的式子相减，看看差能不能小于或等于 0。',n(x)]
}
lab('compare',4,'夜场 · 战队积分赛','stadium','两队同加同扣，能追平吗？','飞翼队积分是 A，闪电队是 3B，允许扣成负分。两队底分是 4x²＋1 和 3x²−6，再同时加上 6xy。白线表示分差。','调 x',[-5,5,1,2],[['x＝−2',-2],['x＝0',0],['x＝2',2]],fieldScore);
all.compare.flip=['消去 6xy','加回 6xy'];
all.compare.dragHint='拖动积分条 · 点记分牌';
all.compare.aux={min:-3,max:3,start:1,stepWidth:x=>teamScores(x,1,false).slide||100};


lab('signed',4,'配对台 · 同类项','bench','七个 −n 能抵掉几个？','上排放 7 个 −n，下排增加 ＋n。灰色的一对合起来为 0。原题下排有 4 个。','下排数量',[0,7,1,4],[['不抵消',0],['原题 4 个',4],['刚好抵完',7]],v=>{
 let s=panel()+seq(7,i=>tag(150+i*100,235,'−n',i<v?'steel':'red',86,34,72)+(i<v?tag(150+i*100,336,'＋n','steel',86,33,72)+line(121+i*100,362,175+i*100,205,gold,4):''));
 return [s+text(450,426,'抵消 '+v+' 对，还剩 '+(7-v)+' 个 −n',mint,31),'带字母的部分剩 '+(v===7?'0':v===6?'−n':n(v-7)+'n'),'−7n ＋ '+v+'n ＝ (−7＋'+v+')n','原题再带上常数 −12−7＝−19。负号属于它后面的那一项。','把 −7n＋4n 写成 −(7＋4)n 会多减掉 8n。',v+' 个']
});
lab('b7',4,'零件台 · 匹配指数','bench','哪个位置还没配上？','左件是 3xᵐy²，右件是 −5x³yⁿ。试着让两边字母的指数都一样。','指数搭配',[0,3,1,0],[['只配 x',1],['只配 y',2],['同时配上',3]],v=>{
 const m=v%2?3:2,k=v>1?2:1;
 return [panel()+seq(2,i=>tag(219,232+i*126,i?'−5':'3','gold',164,35,80)+tag(438,232+i*126,'x'+superscript(i?3:m),m===3?'mint':'red',179,44,80)+tag(659,232+i*126,'y'+superscript(i?k:2),k===2?'mint':'red',179,44,80)),v===3?'两项是同类项':'红色位置的指数不同','m＝'+m+'，n＝'+k+(v===3?'，2m−n＝4':'，还不能代入求答案。'),'x 的指数对 x，y 的指数对 y，分别比较。','只有指数总和相同还不够。m＝2，n＝1 时两项次数都是 4，字母的指数却没配上。','('+m+'，'+k+')']
});
lab('a12',4,'翻牌台 · 去括号','bench','括号前的减号管到哪？','化简 4a−(2a−3b＋5)。一点点翻开三张牌，观察每个符号发生什么变化。','已翻',[0,3,1,1],[['原样',0],['翻两张',2],['全部翻开',3]],v=>[panel()+text(152,287,'4a',white,48)+seq(3,i=>tag(317+i*187,286,(i<v?['−2a','＋3b','−5']:['＋2a','−3b','＋5'])[i],i<v?'mint':'slate',153,44,127))+text(450,416,v===3?'三项都已变号':'深色牌还要变号',white,30),v===3?'合并后为 2a＋3b−5':'还要翻 '+(3-v)+' 张牌','4a − 2a ＋ 3b − 5 ＝ 2a ＋ 3b − 5','绿色是已经变号的项。括号前的 − 相当于给每项都乘上 −1。','只翻第一张就停，会把 ＋3b−5 错写成 −3b＋5。',v+' 张']);

// Equation balance indicates residual sign, not weight. Positions are bounded for legibility.
function balance(a,b){
 const dy=Math.max(-46,Math.min(46,5*(a-b)));
 let s=poly([[450,274],[398,435],[502,435]],'steel',ink,4)+rect(343,424,214,26,'slate',9)+line(180,274+dy,720,274-dy,ink,16)+line(180,274+dy,720,274-dy,gold,8)+dot(450,274,15,white);
 for(let [x,y,v,c] of [[180,274+dy,a,mint],[720,274-dy,b,ice]]){
  s+=line(x,y,x-114,y+122,c,4)+line(x,y,x+114,y+122,c,4)+rect(x-123,y+115,246,15,c,6)+tag(x,y+74,n(v),deep,145,34)+tag(x,155,x<450?'左式':'右式',c,130)
 }
 return s+tag(450,197,abs(a-b)<1e-7?'平衡':a>b?'左边大':'右边大',abs(a-b)<1e-7?'mint':'gold',187)
}
// Each setup uses one x for the scene and for a check against the simplified
// equation. Alternate views never substitute their (sometimes wrong) totals.
function equation(id,flip,left,rhs,formula,hint,trap){
 const q=all[id];
 q.flip=flip;
 q.equation=formula+' ＝ '+rhs;
 q.weigh=x=>{
  const a=+left(x).toFixed(5),gap=abs(a-rhs);
  return [balance(a,rhs),gap<1e-7?'两边相等，x＝'+n(x):'相差 '+n(gap)+'，还没平衡',
   'x＝'+n(x)+' 时，'+formula+' ＝ '+n(a)+'，右式 ＝ '+rhs,hint,trap]
 }
}

// The probe stays still when the zero mark changes. Distances are along a taut cable.
lab('move',1,'江边探测 · 水下相机','river','要靠近岸边，该收线还是放线？','相机起初离岸 11 米，目标离岸 6 米。拉直的缆绳沿一条直线收放，收线记正，放线记负。','收线 x',[-17,7,1,-17],[['放 17 米',-17],['不动',0],['收 5 米',5]],(x,{flip=false})=>{
 const pos=11-x,offset=flip?11:0,X=v=>120+v*23,cx=X(pos),ref=X(11),aim=X(6);
 const s=panel(40,138,820,349)
  +text(91,180,flip?'从原位量':'从岸边量',white,32,255,'start')
  +tag(660,181,'相机位置  '+n(pos-offset)+' 米','gold',311,31)
  +line(74,369,820,369,ice,4)
  +seq(30,i=>line(X(i),369,X(i),[0,6,11,20,28].includes(i)?389:378,i===offset?gold:white,2.8))
  +[0,6,11,20,28].map(j=>text(X(j),409,n(j-offset),j===6?mint:j===offset?gold:white,31)).join('')
  +text(X(0),453,'岸边',white,27)+text(aim,453,'目标',mint,28)+text(ref,453,'原位',ice,28)
  +line(aim,222,aim,369,mint,4,'6 7')+line(ref,222,ref,369,ice,3,'7 7')
  +arrow(ref,236,cx,236,gold,6)
  +rect(76,288,50,78,'steel',6,ink)+dot(109,297,24,'slate',ice,4)+dot(109,297,8,ice)
  +line(115,297,cx,297,gold,5)+rect(cx-39,266,78,62,'gold',13,ink,3)+rect(cx-20,257,40,12,'steel',4,ink)
  +dot(cx,297,25,ink,white,3)+dot(cx,297,16,'steel',ink,2)+dot(cx+5,291,6,white,ink,1)
  +line(cx,332,cx,365,gold,3)+dot(cx,369,9,gold);
 return [s,x===5?'对准目标，两边相等，x＝5':(x<0?'放线后':x>0?'收线后':'没动时')+'离目标还差 '+abs(pos-6)+' 米',
  flip?'−x ＝ '+n(-x)+'，目标 6 − 11 ＝ −5':'11 − '+br(x)+' ＝ '+pos+' 米，目标 6 米',
  flip?'相机没动。把原位当 0，目标就在左边 5 米。所以 −x＝−5，要收线 5 米。':
  x<0?'负号表示往外放。按卷中的 −17 操作，反倒到了 28 米处。点“换零点”，看 6 和 11 一起减去 11。':
  '原题左式合并成 11−x。把 11 米处当成 0，两边的读数都要减去 11。',
  '从 11−x＝6 得到 −x＝6−11。右边写成 6＋11，就把收线变成了放线。',n(x)+' 米']
});
equation('move',['换零点','从岸边量'],x=>11-x,6,'11 − x','3x−4x 合成 −x，9＋2 合成 11。两边同时减 11，得到 −x＝−5。','移到右边还写 ＋9＋2，就会算出 −17。用左盘试一下。');
all.move.dragHint='拖相机 · 点目标';
all.move.onTrack=(u,v)=>v>=215&&v<=470?11-(u-120)/23:null;

// A replay shows exactly which five penalty entries changed sign.
lab('decimal',4,'小队演练 · 救援计分','stadium','五次扣分，怎么多出了 40 分？','倍率是 x。救援 3 次，每次得 20x−3 分。超时 5 次，每次扣 10x＋4 分。最终应得 15 分。','倍率 x',[.2,6,.1,.4],[['试 0.4',.4],['试 4',4],['试 4.4',4.4]],(x,{flip=false})=>{
 const t=Math.round(10*x),win=3*(2*t-3),loss=5*(t+4),total=win-loss;
 let s=panel(48,133,804,355)+text(89,183,'救援 × 3',mint,32,200,'start')+text(805,183,'共得 '+win+' 分',white,34,408,'end')
  +line(87,221,811,221,'#a8dfdf68',2)+text(89,269,flip?'错判 × 5':'超时 × 5',flip?gold:red,32,207,'start')
  +text(805,269,flip?'误把扣 4 记成加 4':'每次扣 '+(t+4)+' 分',white,32,477,'end')
  +seq(5,i=>{
   let l=85+i*148;
   return rect(l,309,135,86,flip?'#54361f':'#50242b',13,flip?gold:red,2)+text(l+67,350,'−'+t+(flip?'＋4':'−4'),flip?gold:white,32,123)
  })
  +text(450,445,'正确 '+n(total)+' 分　　错判 '+n(total+40)+' 分',white,33,698);
 return [s,flip?'错判多算 40 分，实际是 '+n(total)+' 分':total===15?'结算与目标相等，x＝4.4':'结算 '+n(total)+' 分，目标 15 分',
  flip?'每次多算 4 − (−4) ＝ 8，五次多算 40 分':win+' − 5 × ('+t+'＋4) ＝ '+n(total),
  flip?'把一张牌的 −4 错记成 ＋4，一来一回就多了 8 分。点“改回扣分”，五张牌一起纠正。':
  '每次都要把 4 一起扣掉。原题的 −5(10x＋4) 展开就是 −50x−20。点“看错判”对比。',
  '写成 ＋20 时，x＝0.4 看起来能得 15 分，实际是 −25 分。试试 4.4。',n(x)+' 倍']
});
equation('decimal',['看错判','改回扣分'],x=>10*x-29,15,'10x − 29','−5 要乘进括号里的两项。−5×4＝−20，和 −9 合起来是 −29。','若把 −20 写成了 ＋20，求出的 0.4 在正确等式里只能让左边等于 −25。');

// All volumes are tenths of a litre. In pour order no bottle gets water
// until all preceding ones have met the requested fill level.
lab('divide',0,'乒乓球馆 · 训练分水','club','5 升水，够每人倒 2 升吗？','10 位球友要平分 5 升水，每人一只 2 升的空瓶。黄线是每瓶想装的量，蓝色是实际倒进去的水。','每瓶想装',[0,2,.1,2],[['试 2 升',2],['试 1 升',1],['试半升',.5]],(x,{flip=false})=>{
 const each=Math.round(x*10),extra=5-each,y=389-7*each;
 const amounts=Array.from({length:10},(_,i)=>flip?5:Math.min(each,Math.max(0,50-i*each)));
 const full=amounts.filter(a=>a===each).length,partial=!flip&&extra<0&&50%each;
 const s=panel(39,140,822,347)
  +text(76,182,flip?'同时均分':'逐瓶倒水',white,32,214,'start')+text(814,182,'现有 5 升　想装 '+each+' 升',gold,31,500,'end')
  +amounts.map((a,i)=>{
    const l=83+i*75,h=7*a;
    return rect(l+14,224,28,25,'steel',6,ice)+rect(l+10,214,36,15,'gold',5,ink)+rect(l,239,56,158,'#184656',13,'#caf4ff',2.5)
    +rect(l+5,389-h,46,h,'#4ac9fa',6)+line(l+11,259,l+11,372,'#d2fcff70',4)
    +line(l-2,y,l+58,y,gold,5)+text(l+28,443,n(a/10),a?white:ice,29,63)
  }).join('');
 const remark=flip?'每瓶实分 0.5 升。移动黄线，试着对准水面。':extra>0?'蓝色的水到了黄线，可桶里还有水。十个人都要再添一点。':
  extra===0?'每瓶半升。把 0.5 乘回 10，正好把 5 升水分完。':
  '按黄线倒，只有 '+full+' 瓶能达到目标。'+(partial?'第 '+(full+1)+' 瓶只剩 '+n(partial/10)+' 升。':'其余瓶子都空着。')+'点“看均分”试试。';
 return [s,extra===0?'两边相等，十瓶正好分完':flip?'每瓶分得半升，对比黄线':'按计划'+(extra<0?'还缺 '+(-extra):'还剩 '+extra)+' 升',
  flip?'5 升 ÷ 10 人 ＝ 0.5 升/人':'10 × '+n(x)+' ＝ '+each+' 升，现有 5 升',
  remark,'10÷5 算的是一升水能分给几人。要求每个人分几升，要用总水量除以人数。',n(x)+' 升']
});
equation('divide',['看均分','逐个倒'],x=>10*x,5,'10x','把 5 平分成 10 份，5÷10＝0.5。代回原式，7×0.5−3 与 2−3×0.5 都是 0.5。','把 10÷5 当成一份会算出 2，十份就成了 20。');
all.divide.dragHint='点瓶身定水位 · 左右拖动';
all.divide.tapHeight=(u,v)=>u>=80&&u<=820&&v>=228&&v<=407?(389-v)/70:null;

// The two rods share a ruler. Keeping the blueprint unscaled makes
// the deliberately wrong comparison visible without marking it valid.
lab('both',2,'模型桥 · 放大图纸','bench','桥面两头各要切掉多少？','桥面在图上长 1 厘米，实际长度是图上的 24 倍。用一条 24 厘米的木条做桥面，准备从两头各切 x 厘米。','每头切',[0,11.5,.5,11.5],[['切 11.5',11.5],['切 1',1],['不切',0]],(x,{flip=false})=>{
 const len=24-2*x,k=29,l=102+x*k,w=len*k,ref=flip?1:24;
 let s=panel(50,129,800,366)+text(100,173,flip?'漏乘 · 图上的长度':'放大后 · 需要的长度',flip?red:mint,31,485,'start')
  +text(801,173,ref+' 厘米',white,33,196,'end')+rect(102,207,696,36,'#0e2538',5)
  +rect(102,207,k*ref,36,flip?'red':'mint',5,white,2)
  +seq(ref,j=>line(102+j*k,210,102+j*k,229,ink,2))
  +seq(25,j=>line(102+j*k,252,102+j*k,j%6?260:270,white,2))
  +seq(5,j=>text(102+j*k*6,293,6*j,white,27))
  +text(100,344,'木条 · 中间留长',gold,31,415,'start')+text(801,344,n(len)+' 厘米',white,33,198,'end')
  +rect(102,377,696,60,'#c76a4b7a',4,'#ffd4c3',2)+rect(l,377,w,60,'straw',4,white,2)
  +line(l+3,393,l+w-3,393,'#9b611a73',3)+line(l+6,419,l+w-6,419,'#9b611a73',2)
  +[l,l+w].map(p=>line(p,367,p,448,white,4,'7 7')).join('')
  +text(450,465,x?'红色两端都要切掉':'保留整条木料',x?red:mint,27);
 return [s,flip?'漏乘后目标缩水 23 厘米':x===0?'两边相等，整条刚好够长':'木条比桥面短了 '+n(2*x)+' 厘米',
  flip?'错误对照　把目标 1×24 漏写成了 1':'木条 '+n(len)+' 厘米，目标 1×24＝24 厘米',
  flip?'把两头各切 11.5 厘米，木条只剩 1 厘米。对得上图上的数字，却够不到桥的另一头。':
  '去分母后左边是 24−2x，右边的 1 也要乘 24。整根木条已经和目标一样长，x 应该是 0。',
  '漏乘会得到 24−2x＝1，算出每头切 11.5 厘米。两头一共就切掉了 23 厘米。',n(x)+' 厘米']
});
equation('both',['看漏乘','放大图纸'],x=>24-2*x,24,'−2x ＋ 24','右边 1×24＝24。两边同减 24，左边只剩 −2x，右边为 0。','右边还写 1 时会得到 x＝11.5。放到天平上就只剩左 1、右 24。');
all.both.dragHint='沿木条移动切口';
all.both.onTrack=(u,v)=>v>=335&&v<=469?Math.min(u-102,798-u)/29:null;

// Count the four battery slots that stay empty in the outgoing trays.
lab('a17.2',2,'营地补给 · 电池出入库','base','少拿走 4 节，仓库是多还是少？','每盒标准装 x 节电池。送来 3 盒，每盒多装 1 节。领走 2 盒，每盒少装 2 节。库存一共多了 12 节。','每盒标准',[2,14,1,13],[['试 13',13],['试 4',4],['试 5',5]],(x,{flip=false})=>{
 const incoming=3*(x+1),out=2*(x-2),net=incoming-out;
 const rack=(a,y,count,slots,tint)=>{
  const k=Math.min(20,280/slots);
  return rect(a-5,y-4,294,40,'#0c2128',7,'#c1e7e5ad')+seq(slots,i=>{
   let x0=a+i*k;
   return i<count?rect(x0,y+3,k-4,28,tint,3)+rect(x0+(k-4)/2-3,y,6,5,white,1):
    rect(x0,y+3,k-4,28,'#30434c',3,gold,2)+line(x0+3,y+18,x0+k-7,y+18,gold,3)
  })
 };
 const s=panel(56,134,788,356)+text(264,186,'送来 '+incoming+' 节',mint,35,330)
  +text(634,186,flip?'假如领走 '+(2*x)+' 节':'领走 '+out+' 节',flip?red:ice,34,316)
  +seq(3,i=>rack(115,231+55*i,x+1,x+1,'mint'))+seq(2,i=>rack(490,231+55*i,flip?x:x-2,x,flip?'red':'steel'))
  +text(632,357,flip?'多带走了 4 节':'空位 2 ＋ 2',gold,29,296)
  +text(450,441,'装满净增 '+(incoming-2*x)+' 节　按题净增 '+net+' 节',white,32,710);
 return [s,flip?'假如两盒装满，库存会少 4 节':net===12?'两边相等，库存增加 12 节':'库存增加 '+net+' 节，目标增加 12 节',
  flip?'按题意比装满时多 2 × 2 ＝ 4 节':'3 × '+(x+1)+' − 2 × '+(x-2)+' ＝ '+net,
  flip?'看右边两盒。每盒多领 2 节，两盒就多领 4 节。切回“留出空位”，这 4 节又留在仓库里。':
  '领走的两盒合计少拿 4 节，仓库就多留 4 节。所以 −2(x−2) 要展开为 −2x＋4。',
  '原题先把等号两边同乘 6，右边变成 12。把 ＋4 写成 −4 会得到 x＝13，代回去实际增加 20 节。',x+' 节']
});
equation('a17.2',['装满对比','留出空位'],x=>x+7,12,'x ＋ 7','−2×(−2)＝＋4。再加前面的 3，共有 7。','漏掉括号里的变号，会写成 x−1＝12，错算出 13。');
lab('build',2,'搭建营地 · 两队合作','base','甲先建 5 天，还差多少？','把整个任务折成 48 块甲板。甲每天铺 4 块，乙每天铺 3 块。黄色是甲先做的 20 块。','合作天数',[0,4,1,1],[['刚开始',0],['合作 3 天',3],['合作 4 天',4]],v=>{
 const done=20+7*v;
 const s=seq(48,i=>{let x=140+i%8*80,y=146+Math.floor(i/8)*55;
 return rect(x,y,72,48,i<20?'gold':i<done?(i-20)%7<4?'mint':ice:'#13333cac',6,white,1)+text(x+36,y+24,i<20?'甲':i<done?(i-20)%7<4?'甲':'乙':'',ink,22)});
 return [s,done===48?'甲板铺满了':'还剩 '+(48-done)+' 块','20 ＋ (4＋3) × '+v+' ＝ '+done,'12 天和 16 天都是单独做完全程的时间。换算成每天的进度，再把两队相加。','合作天数从乙加入那天开始。前面的 5 天只算甲的进度。',v+' 天']
});
// A workday has two linked staffing counts. Sketched parts on the conveyor
// illustrate a single fitting; quantities always refer to the entire day.
function production(x){
 const frames=100*x,legs=160*(45-x),pairs=Math.min(frames,legs/2);
 return {frames,legs,pairs,extraFrames:frames-pairs,extraLegs:legs-2*pairs}
}
const station=(cx,cy,scale,s,angle=0)=>group(s,'translate('+cx+' '+cy+') rotate('+angle+') scale('+scale+')');
function framePart(){
 const lens=(l)=>rect(l,-32,87,67,'#82e2e8bb',24,'#061923',15)+rect(l,-32,87,67,'#a7e7e863',24,'#74e6d7',8)
  +path('M'+(l+15)+' -4 l16 -14 M'+(l+28)+' 0 l18 -17','#e7fffdc9',5);
 return path('M-26 -4 Q0 -27 26 -4','#0a121d',19)+path('M-26 -4 Q0 -27 26 -4','#74e6d7',11)
  +lens(-102)+lens(15)+[-1,1].map(k=>dot(k*105,-15,7,gold,ink,3)).join('')
}
function armPart(side){
 const s='M0 0 L'+(side*19)+' -55 q'+(side*6)+' -18 '+(side*22)+' -15 l'+(side*16)+' 6';
 return path(s,'#181b22',18)+path(s,'#ffb644',11)+path('M0 0 L'+(side*15)+' -44','#ffeb93',3)+dot(0,0,6,white,ink,2)
}
function operator(color){
 return oval(0,60,50,9,'#03181a99')+rect(-29,25,23,31,'slate',5,ink,3)+rect(6,25,23,31,'slate',5,ink,3)
 +rect(-36,47,30,14,'#152335',6,'#8093a0')+rect(6,47,30,14,'#152335',6,'#8093a0')
 +rect(-43,0,86,32,'steel',16,ink,3)+rect(-31,-4,62,45,color,12,ink,3)
 +line(-18,2,-18,34,white,5)+line(18,2,18,34,white,5)+line(-28,23,28,23,white,4)
 +dot(-38,26,9,'#e5f0d9',ink,2)+dot(38,26,9,'#e5f0d9',ink,2)
 +rect(-31,-56,62,63,'#eaa26c',23,ink,3)+rect(-34,-40,68,28,'#102539',12,'#b3d7e0',3)
 +line(-23,-22,-14,-31,'#b9eaff',4)+line(-12,-21,-3,-30,'#b9eaff',4)
 +path('M-8 -6 Q0 0 8 -6',ink,2)+path('M-34 -44 Q-33 -78 0 -78 Q33 -78 34 -44 Z',ink,3,color)
 +rect(-6,-77,12,29,color,5,'#fbffff99')+rect(-40,-52,80,12,color,5,ink,2)
}
function assemblyLab(x,{phase=1}){
 const {frames,legs,pairs,extraFrames,extraLegs}=production(x),short=2000-pairs;
 const plate=framePart(),one=armPart(1);
 const belt=(y,kind)=>{
  const frame=!kind,col=frame?mint:gold,staff=frame?x:45-x;
  let s=panel(34,y-77,404,157)+station(97,y+4,.95,operator(frame?'mint':'gold'))
   +text(158,y-40,(frame?'镜框 ':'镜腿 ')+staff+' 人',col,30,145,'start')+text(417,y-40,(frame?frames+' 个':legs+' 条'),white,30,134,'end')
   +rect(150,y-5,268,63,'#071a23',19,'#8fabad',3)
   +seq(14,j=>rect(157+((18*j+phase*72)%252),y+1,9,52,'#344854',4))
   +line(168,y-4,402,y-4,'#bfdbd9',2)+line(165,y+60,404,y+60,'#628890',3);
  if(!staff)return s+text(284,y+27,'停线',red,32);
  return s+seq(3,i=>frame?station(198+i*84,y+26,.324,plate):station(178+i*83,y+38,.66,one,29)+station(195+i*83,y+47,.66,one,29))
 };
 const fp=ramp(phase,0,.43),ap=ramp(phase,.32,.9);
 let s=belt(210,0)+belt(396,1)
   +panel(460,133,409,343)+text(665,175,'组装台　1 框 ＋ 2 腿',white,30,370)
   +rect(480,213,370,167,'#17333f',21,'#426675',2)
   +seq(10,i=>line(497+i*37,226,497+i*37,369,'#ceeafb1a',1.6))
   +seq(4,i=>line(492,241+i*36,840,241+i*36,'#ceeafb1a',1.6))
   +oval(664,351,139,17,'#031a2899');
 // One set moves off each line. Temples anchor exactly at the two hinge studs.
 if(legs){
  for(const side of [-1,1]){
   const j=664+105*side,ty=frames?303:325,tx=frames?j:664+side*53;
   const u=400+(tx-400)*ap+side*45*Math.sin(pi*ap);
   const v=427+(ty-427)*ap-63*Math.sin(pi*ap);
   s+=station(u,v,.55+.45*ap,armPart(side),side*45*(1-ap))
  }
 }
 if(frames)s+=station(402+262*fp,233+85*fp-36*Math.sin(pi*fp),.37+.63*fp,plate);
 if(phase>.9&&pairs)for(const j of [559,769])s+=dot(j,303,4,gold,ink,1.3);
 const extra=extraFrames?'剩 '+extraFrames+' 个镜框':extraLegs?'剩 '+extraLegs+' 条镜腿':'两种零件都用完';
 if(extraFrames||extraLegs){
  s+=extraFrames?seq(3,i=>station(516,442-14*i,.32,plate)):
   seq(3,i=>station(481+13*i,441,.72,one,29));
  s+=tag(709,426,extra,'gold',279,30,59)
 }else s+=tag(665,426,extra,'mint',358,31,59);
 const diff=x-20;
 let hint=diff===0?'用手点上排工人，把一人从镜腿调到镜框。多了 100 个框，成品会跟着多吗？':
  diff>0?'和 20 人做框时比，多了 '+diff*100+' 个框，却少了 '+diff*160+' 条镜腿。两条腿配一副，所以少装 '+short+' 副。':
  '镜框只够装 '+pairs+' 副。镜腿再多，也得等框。点上排，把一人调回去做框。';
 return [s,diff?'日产 '+pairs+' 副，比 20 人做框少 '+short+' 副':'刚好配套，每天装好 2000 副',
  '框够 '+frames+' 副，腿够 '+legs+' ÷ 2 ＝ '+legs/2+' 副',hint,
  '目的是配成整副。每副要两条腿，按“镜框数 × 2 ＝ 镜腿数”分工。组装台只演示一副。',x+' 人']
}
lab('glasses',2,'小厂长 · 眼镜装配线','base','多派一人做框，成品反而变少？','45 名工人分两组。每人每天做 100 个镜框或 160 条镜腿。点一排工人，就从另一排调来 1 人。','做框人数',[0,45,1,20],[['19 人',19],['20 人',20],['21 人',21],['25 人',25]],assemblyLab);
all.glasses.motion={duration:2900,play:'看组装',label:(t,x)=>!x?'缺镜框':x===45?'缺镜腿':t<.32?'送入镜框':t<.9?'装两条腿':'装好一副'};
all.glasses.dragHint='点工人调人 · 拖动分组';
all.glasses.transfer=(u,v)=>u>=28&&u<450&&v>=121&&v<=482?(v<=301?1:-1):0;
lab('hotel',2,'集训营 · 分宿舍','base','多出 7 人，还是空出一间？','先改一改房间数。每间 7 人时再加上外面的 7 人，每间 9 人时要先留出一整间。','房间数',[4,10,1,7],[['试 6 间',6],['试 8 间',8],['试 9 间',9]],v=>{
 const a=7*v+7,b=9*(v-1);
 let row=(y,t,c)=>seq(v,i=>rect(108+i*69,y,59,73,i<t?c:'#ffffff12',6,'#ffffff9c')+text(137+i*69,y+35,i<t?(c==='mint'?7:9):'空',i<t?ink:gold,28));
 return [panel()+text(109,184,'住满，另有 7 人等候',mint,29,632,'start')+row(220,v,'mint')+text(109,339,'留空一间，其余住满',gold,29,632,'start')+row(369,v-1,'gold'),a===b?'人数对上了，63 位客人':'两种住法相差 '+abs(a-b)+' 人','7×'+v+'＋7＝'+a+'，9×('+v+'−1)＝'+b,'同一批人，换住法后总人数必须一样。找到房间数，再算客人数。','空一间要少算 9 个床位，不能只在总人数上减 1。',v+' 间']
});
lab('water',3,'家庭用水 · 阶梯账单','track','多用一方水，前面也涨价？','沿用原题的年水价。前 180 方每方 5 元，接下来 80 方每方 7 元，再多才按 9 元。','用水量',[0,360,1,261],[['原题 200',200],['260 方',260],['1838 元',302]],v=>{
 let a=Math.min(180,v),b=Math.min(80,Math.max(0,v-180)),c=Math.max(0,v-260),bill=5*a+7*b+9*c,bad=v*(v>260?9:v>180?7:5);
 let s=panel()+seq(3,i=>{
  const z=[a,b,c][i],x=[102,458,618][i],w=[350,154,190][i],h=z/[180,80,100][i]*170;
  return rect(x,207,w,178,'#082d3c',10,white,2)+rect(x+4,381-h,w-8,h,['mint',ice,'gold'][i],4)+text(x+w/2,176,['5 元/方','7 元/方','9 元/方'][i],white,27,w)+tag(x+w/2,296,z+' 方',deep,130,27,50)+text(x+w/2,426,z*[5,7,9][i]+' 元',white,30,w)
 });
 return [s,'应付 '+bill+' 元',a+'×5 ＋ '+b+'×7 ＋ '+c+'×9 ＝ '+bill,'从 260 加一方到 261，只有最后一方按 9 元算。把滑杆调到 302 方，核对 1838 元。',bad===bill?'还在第一档，全按同一价格算恰好可行。试试跨过 180 方。':'若全部按最后一档计费，会收 '+bad+' 元，多收 '+(bad-bill)+' 元。',v+' 方']
});
lab('hill',1,'山道 · 抄近路','snow','哪种速度能少走 400 米？','上山走 2 小时。下山每小时快 1 千米，走 1.2 小时。调节上山速度，让路程差符合题意。','上山速度',[1,4,.1,1.5],[['试 1.5',1.5],['试 2',2],['试 3',3]],v=>{
 let a=2*v,b=1.2*(v+1),d=Math.round((a-b)*1000);
 return [bars('上山',a,'下山',b,'千米',8,'下山速度 '+n(v+1)+' 千米/时'),d===0?'上下山一样远':'下山比上山'+(d>0?'少':'多')+'走 '+abs(d)+' 米','2×'+n(v)+' − 1.2×'+n(v+1)+' ＝ '+n(d/1000)+' 千米','把 400 米换成 0.4 千米。两条路的长度相差 0.4 时再读速度。','把两段路程写成一样长，只能得到 1.5 千米/时。',n(v)+' 千米/时']
});
lab('b20',0,'球馆 · 两张折扣券','club','哪张券省钱，和原价有关吗？','甲券给整单打八折，乙券只给超过 50 元的部分打六折。改变原价，两张券不能叠用。','原价',[0,200,1,80],[['原题 80',80],['打平 100',100],['改到 150',150]],v=>{
 let a=.8*v,b=Math.min(v,50)+.6*Math.max(v-50,0),diff=+abs(a-b).toFixed(2);
 return [bars('甲券实付',a,'乙券实付',b,'元',160,'乙券打折部分 '+Math.max(0,v-50)+' 元'),diff?(a<b?'甲':'乙')+'券省 '+n(diff)+' 元':'两张券一样贵','甲付 '+n(a)+' 元，乙付 '+n(b)+' 元','原题要求超过 50 元，比较 0.8x 和 50＋0.6(x−50)。哪条短就选哪张。','乙券的前 50 元仍按原价收。只乘 0.6 得到 '+n(.6*v)+' 元。',v+' 元']
});

// Geometry. In the comparisons only the highlighted dial changes; the original remains accessible.
lab('ray',1,'步道 · 两盏探照灯','path','调换起点，光还照向同一边吗？','把光束想成沿直路无限延伸的射线。切换灯的位置，看 A 和 O 外侧还有哪些地方亮着。','方向',[0,2,1,0],[['从 O 出发',0],['从 A 出发',1],['看两条直线',2]],v=>{
 const l=v===0?290:44,r=v===1?610:856;
 let s=rect(42,247,816,108,'#001b20b5',13)+rect(l,275,r-l,51,'#ffdf5784');
 if(v!==0)s+=arrow(610,301,52,301,gold,8);
 if(v!==1)s+=arrow(290,301,847,301,gold,8);
 s+=dot(290,301,12)+dot(610,301,12)+tag(290,210,'O',v===0?'gold':deep)+tag(610,210,'A',v===1?'gold':deep);
 return [s+cap(['从 O 经过 A','从 A 经过 O','两头都无限延伸'][v],422),['射线 OA 向右','射线 AO 向左','直线 OA 与直线 AO 重合'][v],v===2?'直线没有端点。':'首字母 '+(v?'A':'O')+' 是端点，第二个点确定方向。','两束光都经过中间这一段，但两侧亮起的范围不同。','把线段、射线、直线都当成能交换字母，会忽略射线的端点。',['OA','AO','直线'][v]]
});
lab('sticks',2,'手作台 · 两根木条','bench','一端重合，就一定朝同一边？','固定长 20 厘米的木条。翻转另一根 24 厘米的木条，共用端点 O。图中两根木条上下错开，方便看清刻度。','摆法',[0,1,1,0],[['摆在同侧',0],['摆在异侧',1]],v=>{
 const b=v?-1:1;
 let s=panel(34,142,832,335)+line(450,175,450,438,white,3,'6 6')+text(450,182,'O');
 for(let [y,a,c] of [[247,20,'gold'],[353,24*b,'mint']]){
  let x=450+15*a;
  s+=rect(Math.min(x,450),y-23,abs(15*a),46,c,5)+seq(abs(a)+1,i=>line(450+Math.sign(a)*i*15,y+22,450+Math.sign(a)*i*15,y+(i%5?13:4),ink,2))+dot(450+7.5*a,y-9,10,ink,white)
 }
 const x=450+12*15*b;
 return [s+line(600,238,600,423,gold,4,'6 6')+line(x,344,x,423,mint,4,'6 6')+line(x,423,600,423,white,5)+tag(223,193,'中点距 '+(v?22:2)+' 厘米',deep,282),'两个中点相距 '+(v?22:2)+' 厘米',v?'10 ＋ 12 ＝ 22 厘米':'12 − 10 ＝ 2 厘米','两点离 O 分别为 10 和 12 厘米。同侧取差，异侧相加。','只画一张图，就会漏掉另一种摆法。',v?'异侧':'同侧']
});
const angleString=m=>Math.floor(m/60)+'°'+String(m%60).padStart(2,'0')+'′';
lab('minutes',2,'角尺 · 度和分','bench','角尺差多少才摊平？','固定 62 度，改变角度中的“分”。要凑出平角，借来的 1 度能拆成多少分？','调节分',[0,59,1,15],[['整度',0],['原题 15′',15],['59′',59]],v=>{
 let a=62+v/60,o=[282,394],b=angleString(10800-3720-v);
 return [panel(40,143,820,332)+arc(o,188,0,180,'#fff9',4)+seq(19,i=>line(...direction(o,174,10*i),...direction(o,188,10*i),white,3))+line(78,394,486,394,white,5)+ray(o,a,'',gold,188)+arc(o,100,0,a,gold)+arc(o,100,a,180,mint)+dot(...o,8)+tag(661,256,angleString(3720+v),'gold',232,40,77)+tag(661,358,b,'mint',232,40,77),'补角是 '+b,(v?'179°60′':'180°00′')+' − '+angleString(3720+v)+' ＝ '+b,'1°＝60′。分不够减，就从 180 度里借 1 度。','把 1 度换成 100 分，结果就多了 40 分。',v+'′']
});
lab('compass',1,'故宫 · 定向仪','path','两个方向各从哪边起量？','从太和殿 O 看，A 在北偏西 21°18′，B 在南偏东 58°18′。转动指针找 B。背景只作方向演示。','南偏东',[0,90,.1,58.3],[['正南',0],['正好反向',21.3],['指到 B',58.3]],v=>{
 const o=[294,314],a=111.3,b=v-90,delta=180-abs(21.3-v),t=angleString(Math.round(delta*60));
 return [dot(...o,204,'#072328ee','#a6efe4',3)+seq(36,i=>line(...direction(o,189,i*10),...direction(o,196,i*10),mint,2))+line(294,129,294,484,'#a8d4ca',2,'6 5')+line(116,307,472,307,'#a8d4ca',2,'6 5')+seq(4,i=>text(...direction(o,166,i*90),'东北西南'[i],white,28))+ray(o,a,'A',mint,123)+ray(o,b,'',gold,130)+dot(...o,8)+arc(o,87,a,b+(v<21.3?360:0),ice,5)+tag(675,213,'北偏西 21°18′','mint',303)+tag(675,307,'南偏东 '+angleString(Math.round(60*v)),'gold',303)+tag(675,401,'夹角 '+t,deep,303),'较小夹角为 '+t,'180° − '+angleString(Math.round(abs(21.3-v)*60))+' ＝ '+t,'先找 OA 的反向，它在南偏东 21°18′。由反向转到目标 B，转过 37°。','原题两个偏角以不同方向为起点，直接把它们相加会得到 79°36′。',angleString(Math.round(60*v))]
});
lab('outer',1,'路口 · 转动视线','path','偏到路外，角该加还是减？','OA 朝右，OB 朝上，夹角 90°。把 OC 从路口内转到下方。蓝线 OE、OD 分别平分这两个角。','OC 转角',[-70,70,5,-30],[['在里面',30],['重合',0],['题设外部',-30]],v=>{
 const o=[260,313],h=abs(v/2-45);
 let s=panel(41,130,818,365)+ray(o,0,'A',white,202)+ray(o,90,'B',white,133)+ray(o,45,'E',ice,127)+arc(o,78,v/2,45,ice,6);
 if(abs(v)>0)s+=ray(o,v,abs(v)>=21?'C':'',gold,167)+ray(o,v/2,abs(v)>=27?'D':'',ice,105);
 return [s+dot(...o,8)+text(232,327,'O')+tag(667,238,'OC '+(v<0?'在外部':v>0?'在内部':'与 OA 重合'),'gold',290)+tag(667,353,'两条平分线 '+n(h)+'°',deep,326),'相差 '+n(h)+'°','45° '+(v<0?'＋':'−')+' '+n(abs(v/2))+'° ＝ '+n(h)+'°','以 OA 为界。OC 在外部时，两个半角分居两侧。原题要选向下 30°。','套用内部那张图会算成 30°。原题应得到 60°。',n(v)+'°']
});
lab('pair',4,'射线扫描 · 寻找余角','bench','65° 的角只藏了一处吗？','从 OB 开始逆时针扫。OF 在 23°，OE 在 65°，OC 在 130°。找出所有和 25° 互余的角。','扫到',[0,180,1,23],[['到 F',23],['到 E',65],['到 C',130]],v=>{
 let o=[334,427],d=[0,23,65,130,155,180];
 let s=panel(37,135,826,357)+seq(6,i=>ray(o,d[i],'BFECDA'[i],white,233))+arc(o,125,0,Math.min(v,65),mint)+arc(o,125,65,Math.max(65,Math.min(v,130)),gold)+line(...o,...direction(o,213,v),red,6)+dot(...o,9)+text(334,458,'O',white,25);
 return [s+tag(709,223,'∠AOD＝25°',deep,229)+tag(709,308,v>=65?'∠BOE 65°':'扫到 65°','mint',211)+tag(709,393,v>=130?'∠EOC 65°':'再到 130°','gold',211),'已扫过 '+(Number(v>=65)+Number(v>=130))+' 个 65° 角','∠EOF ＝ 65° − 23° ＝ 42°','要和 25° 凑出 90°，就找两条相差 65° 的射线。0° 到 65° 和 65° 到 130° 都算。','只报 ∠BOE，漏了 ∠EOC。',v+'°']
});
lab('leaf',1,'自然观察 · 剪叶实验','path','剪掉叶尖，换掉哪条边？','拖动直切线。沿着边缘绕过叶尖，再直接从 A 走到 B，比比两条路的长度。','下刀处',[0,100,1,40],[['靠里剪',5],['向外移',56],['靠尖剪',95]],v=>{
 const p=Math.PI,x=469+v*2.3,h=xx=>147*Math.sin((xx-97)/700*p),u=h(x);
 const chunk=(l,r)=>Array.from({length:61},(_,i)=>l+(r-l)*i/60);
 const edge=(l,r)=>[...chunk(l,r).map(k=>[k,309-h(k)]),...chunk(r,l).map(k=>[k,309+h(k)])];
 const left=edge(97,x),right=edge(x,797);
 return [panel(48,125,804,379)+poly(left,'#8bcd70','#d6ffc7',3)+poly(right,'#a8833a',gold,6)+line(84,309,x,309,ink,4)+seq(5,i=>{let a=168+i*67;return [1,-1].map(s=>line(a,309,a+34,309+s*h(a)*.76,'#366142',3)).join('')})+line(x,309-u,x,309+u,mint,8)+text(x,309-u-19,'A',mint,27)+text(x,309+u+19,'B',mint,27)+text(230,464,'绿色直切　黄色绕行',white,26),'从 A 到 B，直切更短','新周长 ＝ 旧周长 − 绕行边长 ＋ AB','摸一圈左侧的边缘。没变的部分不必再比，只用比较被换掉的那一段。','“两点确定一条直线”只讲唯一性。比较路的长短要用两点之间线段最短。',v+'%']
});
// Rotate each triangular flap around its own rigid crease. The final
// orthogonal view is the only view used for the numerical angle markings.
function hingePoint(p,axis,f){
 const t=dot3(p,axis)/dot3(axis,axis),foot=axis.map(c=>c*t);
 const h=Math.hypot(p[0]-foot[0],p[1]-foot[1]);
 return [foot[0]+(p[0]-foot[0])*Math.cos(pi*f),
         foot[1]+(p[1]-foot[1])*Math.cos(pi*f),h*Math.sin(pi*f)]
}
const ramp=(p,a,b)=>{const t=Math.max(0,Math.min(1,(p-a)/(b-a)));return t*t*(3-2*t)};
function paperGeometry(v,p){
 const a=1/Math.tan(64*rad),d=1/Math.tan(v*rad),E=[0,0,0];
 const A=[-a,0,0],B=[-a,1,0],C=[d,1,0],D=[d,0,0];
 const left=ramp(p,.04,.44),right=ramp(p,.54,.96);
 const F=hingePoint(A,B,left),G=hingePoint(D,C,right);
 return {a,d,E,A,B,C,D,F,G,left,right,inside:116-v,delta:2*v-52}
}
// Intersect two triangular flaps only in the flat, closed position.
// In particular a shared edge must not be painted as a red area.
function commonPaper(E,B,F,C,G){
 const side=(a,b,p)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
 const sign=Math.sign(side(E,C,G));let region=[E,B,F];
 for(const [a,b] of [[E,C],[C,G],[G,E]]){
  const next=[];
  region.forEach((P,i)=>{
   const Q=region[(i+1)%region.length],u=sign*side(a,b,P),v=sign*side(a,b,Q);
   if(u>=0)next.push(P);
   if(u*v<0)next.push(cross(P,Q,u/(u-v)))
  });
  region=next
 }
 return region
}
function foldLab(v,{phase=1}){
 const {a,d,E,A,B,C,D,F,G,left,right,inside,delta}=paperGeometry(v,phase);
 const done=right===1,goal=delta===18,coincide=delta===0;
 const span=Math.max(1,2*Math.cos(v*rad)**2);
 const k=Math.min(238,448/(a+d),276/span),tilt=26*rad*Math.sin(phase*pi);
 const O=[296+k*(a-d)/2,312-k*span/2+20*Math.sin(phase*pi)];
 const draw=([x,y,z])=>[O[0]+k*x,O[1]+k*(y*Math.cos(tilt)-z*Math.sin(tilt))];
 const tri=(pts,c,edge,w=2)=>poly(pts.map(draw),c,edge,w);
 const corner=(p,s,dx,dy,c=white)=>{
  let [x,y]=draw(p);return dot(x,y,5,c,ink,2)+text(x+dx,y+dy,s,c,28)
 };
 const label=delta<0?'相隔 '+(-delta)+'°':'重叠 '+delta+'°';
 const phaseLabel=phase<.04?'先找折痕':left<1?'沿 EB 折左角':right===0?'左角折好了':'沿 EC 折右角';
 let art=panel(29,126,534,374)+tri([A,B,C,D],'#b1dad413','#bed3ce78',2)
  +tri([E,B,C],'#fff4d3','#fff6d9',3);
 // Soft ground shadows follow the rising tips, not the flat starting corners.
 for(const [edge,p] of [[B,F],[C,G]]){
  art+=tri([E,edge,[p[0]+p[2]*.12,p[1]+p[2]*.15,0]],'#00192333','none',0)
 }
 art+=tri([E,B,F],left<.5?'#fff1b2':'#f7b843','#ffe191',3)
   +tri([E,C,G],right<.5?'#beeaff':'#50bee7d9','#c6f4ff',3);
 if(done&&delta>0)art+=tri(commonPaper(E,B,F,C,G),'#ff694e','#9d2716',2);
 for(const x of [B,C])art+=line(...draw(E),...draw(x),ink,4,'8 6');
 if(coincide){
  const u=B.map(t=>t*.15/Math.hypot(...B)),w=C.map(t=>t*.15/Math.hypot(...C));
  art+=poly([draw(E),draw(u),draw(plus(u,w)),draw(w)],'#ffffffaa',ink,2.8)
 }
 if(done&&coincide)art+=line(...draw(E),...draw(F),white,4,'7 5');
 art+=corner(E,'E',0,-24)+corner(A,'A',-16,-15,gold)+corner(D,'D',15,-15,ice)
   +corner(B,'B',-12,23)+corner(C,'C',12,23);
 for(const [point,name,show,color,dx,dy] of [[F,'A′',left===1,gold,26,-14],[G,'D′',right===1,ice,24,19]]){
  if(!show)continue;
  const [u,w]=draw(point);
  art+=dot(u,w,6,color,ink,2.4)+dot(u+dx,w+dy,20,ink,'none')+text(u+dx,w+dy,name,color,25)
 }
 // The magnifier uses the actual rays leaving E, including the zero-angle case.
 const center=[721,266],basis=-90+(52+2*v)/2;
 const end=deg=>direction(center,95,basis-deg);
 art+=panel(580,126,289,374)+text(724,163,'∠BEC  '+inside+'°',inside===90?gold:white,31,255);
 if(done){
  art+=dot(...center,81,'#102f36','#a2c8ce6b',2)+seq(24,i=>line(...direction(center,74,i*15),...direction(center,80,i*15),'#b1cbd1a8',2));
  if(delta)art+=poly([center,end(52),end(2*v)],delta>0?'#ff6f55':'#fff3c7','none',0);
  art+=line(...center,...end(52),gold,6)+line(...center,...end(2*v),ice,5,coincide?'6 6':'')+dot(...center,7,white)
    +text(722,221,coincide?'两边贴合':'放大看 E',white,24,155);
  art+=text(720,387,label,delta>0?red:white,34,245)
 }else{
  art+=text(722,231,'左角  '+Math.round(left*100)+'%',gold,30)
   +text(722,292,'右角  '+Math.round(right*100)+'%',ice,30)
   +text(722,365,'压平后量角',white,28)
 }
 art+=tag(724,452,done&&goal?'符合题意':'目标重叠 18°',done&&goal?'mint':'gold',231,29,55);
 let tip=!done?'左边以 EB 为轴，右边以 EC 为轴。用下方进度条来回折，等两角压平再量重叠。':
  coincide?'看，折痕垂直时，两条边正好贴在一起。题目要的红色 18° 去哪儿了？把右角调大一点。':
  delta<0?'连边都没有碰到，中间还留着缝。把右角调到 26°，看看缝会不会刚好消失。':
  goal?'红色部分被两边各算一次。左边转过 128°，右边还要转 180°＋18°−128°＝70°。折痕平分这个角，得到 35°。':
  '右角每加 1°，折过去就多转 2°。现在'+(delta<18?'还差 '+(18-delta):'多了 '+(delta-18))+'°，应该往哪边调？';
 return [art,!done?phaseLabel:goal?'重叠 18°，右角是 35°':coincide?'两条折痕垂直，重叠 0°':label+'，目标是重叠 18°',
  !done?'∠BEC ＝ 180° − 64° − '+v+'° ＝ '+inside+'°':
  delta<0?'空隙 ＝ 180° − 128° − '+2*v+'° ＝ '+(-delta)+'°':
  '128° ＋ '+2*v+'° − 180° ＝ '+delta+'°',tip,
  '长方形四个角是直角，E 却在边上。左角 64° 折过来转了 128°，右边也要算两次。',v+'°']
}
lab('fold',2,'折纸台 · 找重叠','bench','两条折痕真的垂直吗？','左边 ∠BEA 固定为 64°。改变纸张宽度，调节右角 ∠DEC，让两层纸重叠 18°。虚线是折痕。','右角',[20,49,1,26],[['猜直角',26],['试 30°',30],['试 35°',35]],foldLab);
all.fold.dragHint='拖动回放 · 点纸折叠';
all.fold.motion={duration:4200,play:'折一遍',label:t=>t<.04?'摊开':t<.44?'折左角':t<.54?'左角压平':t<.96?'折右角':'两角压平'};
lab('a4',2,'纸模工坊 · 包装盒','bench','“东”折起后，和谁面对面？','按住“江”，把左右两翼和前后两面立起来，再让“水”盖上。金色两块随折痕转动。','折起角度',[0,90,1,35],[['摊开',0],['半折',45],['合拢',90]],v=>{
 const f=v*rad,cam=project(8+v*.34,74-v*.44,116,397+v*.68,315+v*.50);
 let s=window.FloatLab.faces(f,Math.max(0,v*2-90)*rad,f).map(([name,vs,type])=>{
 const center=vs.reduce((a,p)=>plus(a,p.map(t=>t/4)),[0,0,0]),face=poly(vs.map(cam.draw),type==='boxSun'?'#ffc55cd9':type==='boxSea'?'#5ed5ee9e':'#a5e6d1ad',white,2.5);
 return {z:cam.depth(center),face,name,xy:cam.draw(center)}
 }).sort((a,b)=>a.z-b.z);
 return [s.map(t=>t.face).join('')+s.filter(t=>v<51||['东','岸','水'].includes(t.name)).map(t=>tag(...t.xy,t.name,deep,51,29,46)).join(''),v===90?'合拢后，东和岸相对':'沿着折痕立起两翼','东 ↔ 岸　风 ↔ 月　江 ↔ 水','盯住江的左右两块。东和岸从相反的两侧立起来，中间隔着江。','展开图上距离最远的字未必在对面。最右边的水盖住的是江。',v+'°']
});
lab('b19.2',2,'装配尺 · 移动中点','bench','从 B 量 4 厘米，有几个位置？','固定 A 在 0，B 在 12。沿直线移动 C，M 始终在 AC 的正中间。找到两个让 BC＝4 的位置。','点 C',[2,18,1,8],[['B 左侧',8],['到 B',12],['B 右侧',16]],v=>{
 const {s,X,pos}=axis(0,18,v,2,[[0,'A',ice],[12,'B',gold]]);
 return [s+tag(pos,177,'C',gold,66)+line(100,251,pos,251,mint,6)+dot(X(v/2),251,10,mint)+tag(X(v/2),418,'M',mint,50)+line(X(v/2),262,X(v/2),387,mint,3,'6 6'),'BC＝'+abs(12-v)+' 厘米，BM＝'+n(12-v/2)+' 厘米','AM ＝ '+v+'÷2 ＝ '+n(v/2)+'，BM ＝ 12−'+n(v/2),abs(12-v)===4?'这处符合条件。再找 B 另一边同样远的点。':'数轴上和 12 相差 4 的位置有两个，8 和 16。','只让 C 落在线段 AB 上会漏掉 16，对应的 BM 是 4 厘米。',v+' 厘米']
});
return {all,topics,sample,voxels};
})();
