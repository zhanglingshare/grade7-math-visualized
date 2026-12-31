/* 同一组量驱动实景、板书、刻度和文字。角度在数学图中从右往逆时针量。 */
window.GeometrySix=(()=>{
'use strict';
const rad=Math.PI/180,sin=a=>Math.sin(a*rad),cos=a=>Math.cos(a*rad);
const fmt=x=>String(Math.round(x*100)/100);
const teal='#087766',coral='#c1451b',ink='#203b42',pale='#a3bab5',mint='#6bffe3',sun='#ffd166',ivory='#fffbe8';
const xy=p=>p.map(fmt).join(','),pt=(x,y,r,a)=>[x+r*cos(a),y-r*sin(a)];
const L=(a,b,c=ink,w=3,d='')=>`<path d="M${xy(a)} L${xy(b)}" stroke="${c}" stroke-width="${w}" fill="none" ${d?'stroke-dasharray="'+d+'"':''}/>`;
const poly=(ps,c,w=2,edge=ivory)=>`<polygon points="${ps.map(xy).join(' ')}" fill="${c}" stroke="${edge}" stroke-width="${w}"/>`;
const dot=(p,r,c=teal,edge='none',w=2)=>`<circle cx="${fmt(p[0])}" cy="${fmt(p[1])}" r="${r}" fill="${c}" stroke="${edge}" stroke-width="${w}"/>`;
const rect=(x,y,w,h,c,r=0,edge='none',sw=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${edge}" stroke-width="${sw}"/>`;
const T=([x,y],s,c=ink,size=17,stroke='none',w=0)=>`<text x="${fmt(x)}" y="${fmt(y)}" dy=".34em" text-anchor="middle" font-size="${size}" font-weight="750" fill="${c}" stroke="${stroke}" stroke-width="${w}" paint-order="stroke">${s}</text>`;
const tag=([x,y],s,c=ivory,w=90)=>rect(x-w/2,y-19,w,38,'#091d28ed',12,'#ffffff40')+T([x,y],s,c,22);
const sector=(x,y,r,a,b,c,opacity=.25)=>{
 if(a===b)return '';
 if(a>b)[a,b]=[b,a];
 const p=pt(x,y,r,a),q=pt(x,y,r,b);
 return `<path d="M${x},${y} L${xy(p)} A${r} ${r} 0 ${+(b-a>180)} 0 ${xy(q)} Z" fill="${c}" fill-opacity="${opacity}" stroke="${c}" stroke-width="2"/>`
};
const shadow=(x,y,rx,ry)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#shade)"/>`;
const colors=[['#ffd369','#f39923'],['#77fada','#15b59e'],['#88cfff','#2f85c4'],['#ff9c78','#ee5437'],['#f7f5dc','#c9b897'],['#d3bbff','#8c6ce6']];
const defs=`<defs><radialGradient id="shade"><stop stop-color="#020711" stop-opacity=".7"/><stop offset="1" stop-color="#020711" stop-opacity="0"/></radialGradient>
<radialGradient id="ball" cx="30%" cy="25%"><stop stop-color="white"/><stop offset=".7" stop-color="#fff5d6"/><stop offset="1" stop-color="#c3a781"/></radialGradient>
${colors.map(([c,d],j)=>`<linearGradient id="paint${j}" x2=".35" y2="1"><stop stop-color="${c}"/><stop offset="1" stop-color="${d}"/></linearGradient>`).join('')}</defs>`;
const wrap=(s,small=false)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${small?'340 144':'720 420'}" width="100%" height="100%" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${small?'':defs}${s}</svg>`;
function projector(yaw,alt){
 return ([x,y,z])=>{
  const side=x*sin(yaw)-y*cos(yaw);
  return [x*cos(yaw)+y*sin(yaw),side*sin(alt)-z*cos(alt),side*cos(alt)+z*sin(alt)]
 }
}
function mean(ps){return ps.reduce((a,p)=>a.map((x,i)=>x+p[i]/ps.length),[0,0,0])}
function camera(faces,project,box){
 const [cx,cy,w,h,max]=box,pts=faces.flatMap(f=>f.v.map(project));
 const x=pts.map(p=>p[0]),y=pts.map(p=>p[1]),left=Math.min(...x),right=Math.max(...x),top=Math.min(...y),bottom=Math.max(...y);
 const scale=Math.min(w/(right-left),h/(bottom-top),max);
 return p=>{const [a,b,z]=project(p);return [cx+(a-(left+right)/2)*scale,cy+(b-(top+bottom)/2)*scale,z]}
}
function paint(faces,project,small=false){
 const sorted=faces.map(f=>({...f,v:f.v.map(project)})).sort((a,b)=>mean(a.v)[2]-mean(b.v)[2]);
 return sorted.map(({v,color,code,shade})=>{
  const ps=v.map(p=>p.slice(0,2)),m=mean(v);
  const [a,b,c,d]=ps,area=Math.abs((b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]));
  if(area<.3)return '';
  let s=poly(ps,small?colors[color][0]:'url(#paint'+color+')',small?1:2.8,small?'#46656a':ivory);
  if(shade)s+=poly(ps,'rgba(2,24,46,'+shade+')',0);
  if(code&&area>2300&&!(code===1&&faces.length===6&&faces[1].v[2][2]>.865)){
   const ratio=Math.min(1,(area-2300)/2500);
   s+=`<g opacity="${fmt(ratio)}">${dot(m,19,'#142c3d',ivory,1.5)+T(m,code,ivory,25)}</g>`
  }
  return s
 }).join('')
}
function prism(x,y,z,w,l,h,color){
 const p=[[x,y,z],[x+w,y,z],[x+w,y+l,z],[x,y+l,z]],q=p.map(([a,b,c])=>[a,b,c+h]);
 return [0,1,2,3].map(j=>{const k=(j+1)%4;return {color,v:[p[j],p[k],q[k],q[j]],shade:[.12,.31,.28,.22][j]}}).concat([{v:q,color}])
}
function boxFaces(f){
 const a=f*.9,c=cos(a),s=sin(a),X=.5+c,Y=X+cos(2*a),Z=s+sin(2*a),p=.5;
 return [
 [[-p,-p,0],[p,-p,0],[p,p,0],[-p,p,0]],
 [[-p,p,0],[p,p,0],[p,X,s],[-p,X,s]],
 [[-p,-p,0],[p,-p,0],[p,-X,s],[-p,-X,s]],
 [[-p,-p,0],[-p,p,0],[-X,p,s],[-X,-p,s]],
 [[p,-p,0],[p,p,0],[X,p,s],[X,-p,s]],
 [[-p,X,s],[p,X,s],[p,Y,Z],[-p,Y,Z]]
 ].map((v,i)=>({v,color:i,code:i+1}))
}
function box(f){
 const fs=boxFaces(f),project=camera(fs,projector(23+f*.14,53-f*.24),[360,204,554,345,186]);
 const scene=shadow(365,345,253,45)+paint(fs,project)+tag([128,369],'折起 '+f+'%',sun,146);
 const xy=[[0,0],[0,-1],[0,1],[-1,0],[1,0],[0,-2]];
 let model=xy.map(([x,y],i)=>rect(70+x*33,72+y*33,32,32,colors[i][0],4,ink)+T([86+x*33,88+y*33],i+1)).join('');
 model+=L([151,68],[192,68],pale,2,'4 5')+T([253,28],'共用一条棱',teal,16)+T([253,58],'2、3、4、5',ink,21)+T([253,99],'隔着盒子相对',coral,16)+T([253,126],'1 ↔ 6',ink,20);
 return {scene,model,value:f+'%',rows:[['相邻面','2、3、4、5 号'],['相对面','1 号和 6 号'],['数一数','6 − 1 − 1 ＝ 4 个']],
  tip:f<15?'把 1 号当盒底。用手指沿着它的四条边走一圈，分别会碰到谁？':f<90?'盯住紫色的 6 号。它跟着 2 号翻了两次，最后会盖在哪里？':'6 号成了盖子。它和盒底隔空相对，没有共用的棱。'}
}
function blocks(a){
 const yaw=Math.min(90,a),alt=a<90?24*sin(2*a):a-90;
 const faces=[[0,0,0,0],[1,0,0,1],[0,0,1,3]].flatMap(([x,y,z,c])=>prism(x,y,z,.993,.993,.993,c));
 const project=camera(faces,projector(yaw,alt),[360,209,475,318,155]);
 const scene=shadow(360,365,245,44)+paint(faces,project);
 const model=[[[0,1,0],[1,1,1],[0,0,3]],[[0,1,1],[0,0,3]],[[0,0,3],[0,1,1]]].map((layout,i)=>{
  const cx=59+i*111;
  return rect(cx-51,7,102,128,a===i*90?'#d6f2e9':'#e7eeeb',10)+layout.map(([x,y,c])=>rect(cx+(i? -17:-34)+x*34,22+y*34,33,33,colors[c][0],3,ink)).join('')+T([cx,112],['正面 3 格','右面 2 格','上面 2 格'][i],ink,16)
 }).join('');
 return {scene,model,value:['正面','右面','上面'][a/90]||(a<90?'右转 '+a+'°':'俯看 '+alt+'°'),
 rows:[['底层','2 块并排'],['左边再叠','1 块'],['正面看','2 ＋ 1 ＝ 3 格']],
 tip:a===90?'右边的绿块正好挡住底层黄块。从这个方向只能数到两格。':a===180?'红块在黄块正上方。从上面看，它俩只占一个格。':'转到右面看一看，底下两块怎样重合？'}
}
function printer(v){
 const p=projector(29,31),project=([x,y,z])=>{const [a,b,d]=p([x,y,z]);return [360+a*94,282+b*94,d]};
 const layer=Math.max(0,(v-60)/40),width=Math.min(1,v/20),depth=Math.min(1,Math.max(0,(v-20)/40));
 const x=-1.54,y=-.93;
 let scene=shadow(360,334,280,78)+paint(prism(-2.05,-1.4,-.15,4.1,2.8,.15,4),project);
 const z=layer*1.65;
 if(layer>0)scene+=paint(prism(x,y,0,3.08,1.86,z,1),project);
 if(v>=20)scene+=poly([[x,y,z],[1.54,y,z],[1.54,y+depth*1.86,z],[x,y+depth*1.86,z]].map(t=>project(t).slice(0,2)),'#38e5be',3,ivory);
 const A=project([x,y+depth*1.86,z]).slice(0,2),B=project([x+3.08*width,y+depth*1.86,z]).slice(0,2);
 if(v>0)scene+=L(A,B,sun,6);
 scene+=dot(B,10,sun,ivory,3)+`<g transform="translate(${xy(B)})">${rect(-7,-400,14,360,'#94a8ad')+rect(-28,-77,56,45,'#223847',7,ivory,2)+rect(-17,-62,34,8,mint,4)}<path d="M-18 -31H18L6 -9H-6Z" fill="#ffbc46"/></g>`;
 const kind=v===0?0:v<=20?1:v<=60?2:3;
 const model=[dot([34,65],7,teal),L([80,65],[144,65],teal,6),poly([[165,84],[187,46],[240,46],[218,84]],'#9be2cc',2,teal),paint(prism(0,0,0,1,1,1,1),p=>{const [a,b,d]=projector(30,24)(p);return [263+a*48,88+b*48,d]},true)].map((a,i)=>a+T([[34,111,202,296][i],120],['点','线','面','体'][i],kind===i?coral:ink,19)).join('');
 return {scene,model,value:['点','线','面','体'][kind]+' · '+v+'%',rows:[['沿直线走','点留下线段'],['横向平移','线段扫出长方形'],['竖起叠层','长方形扫出长方体']],
 tip:v<21?'先忽略喷头大小，只盯住喷嘴下的亮点。它走过的痕迹有长度。':v<=60?'线段向旁边扫，铺出一层薄片。若只顺着线段自身移动，仍然只会得到一条线。':'这里把每一层看成一个面。沿垂直于面的方向叠高，才有体积。'}
}
function beam(v){
 const dir=v===2?-1:1,from=dir<0?478:242;
 const labels=['线段 AB','射线 AB','射线 BA','直线 AB'];
 function guide(s){
  const a=s?111:242,b=s?229:478,y=s?69:223,lo=s?12:42,hi=s?328:678;
  const c=s?teal:mint,other=s?coral:sun,fg=s?ink:ivory,l=v===2||v===3,r=v===1||v===3;
  const start=l?lo:a,end=r?hi:b;
  let h='';
  if(!s){
   h+=L([a,y],[a,344],ivory,9)+L([b,y],[b,344],ivory,9);
   for(const axis of [a,b])h+=shadow(axis,346,57,14)+rect(axis-29,333,58,12,'#2a4149',6,'#deeeec',2);
   if(v===1||v===2)h+=poly([[from,y-7],[dir<0?lo:hi,y-54],[dir<0?lo:hi,y+54],[from,y+7]],'#fdd37444',0)
  }
  h+=L([start,y],[end,y],s?pale:'#071722d4',s?7:18)+L([start,y],[end,y],c,s?3:7);
  for(const [visible,x,m] of [[l,lo,-1],[r,hi,1]]){
   if(visible)h+=poly([[x,y],[x-m*(s?14:27),y-(s?7:14)],[x-m*(s?14:27),y+(s?7:14)]],c,0)
  }
  for(const [x,n,isEnd] of [[a,'A',!l],[b,'B',!r]]){
   if(!s&&isEnd&&v)h+=rect(x-32,y-24,64,48,'#173342',9,ivory,3);
   h+=dot([x,y],s?6:12,isEnd?other:c,fg,s?1.5:3);
   h+=T([x,y-(s?30:59)],n,fg,s?19:30,s?'none':ink,4);
   h+=T([x,y+(s?34:59)],isEnd?'端点':'经过',isEnd?other:c,s?14:21,s?'none':ink,5)
  }
  return h
 }
 return {scene:guide(false),model:guide(true),value:labels[v],rows:[['图形',labels[v]],['端点',['2 个','只有 A','只有 B','没有'][v]],['延伸',['两端都不延伸','从 A 经过 B','从 B 经过 A','向两端无限延伸'][v]]],
 tip:['把两个灯架间的横杆看作线段。换个顺序写 BA，仍是同一段。','把光束理想化成射线。B 只是经过的点，画面边缘也不是终点。','灯搬到了 B。这次光朝左发出，和射线 AB 只重合线段 AB。','两头的箭头都表示继续延伸。直线的名字可以写 AB，也可以写 BA。'][v]}
}
function midpoint(c){
 const m=c/2,d=Math.abs(12-c),bm=12-m;
 function draw(s){
  const y=s?77:242,a=s?18:63,g=s?16.8:33,X=n=>a+n*g;
  let h=s?'':shadow(356,285,340,65)+rect(22,y-9,674,85,'#ebcd96',11,'#694529',4);
  for(let i=0;i<=18;i++){
   h+=L([X(i),y],[X(i),y+(s?7:i%2?16:30)],ink,s?1:2);
   if(!s&&i%2===0)h+=T([X(i),y+50],i,ink,21)
  }
  h+=L([X(0),y],[X(18),y],ink,3);
  for(const [left,right,color] of [[0,m,s?teal:mint],[m,c,s?coral:sun]]){
   const top=y-(s?50:118);
   h+=L([X(left),top],[X(right),top],color,s?2:5)+L([X(left),top],[X(left),y],color,s?2:4,'5 6')+L([X(right),top],[X(right),y],color,s?2:4,'5 6');
   h+=T([X((left+right)/2),top-(s?13:28)],fmt(m),color,s?15:25,s?'none':ink,5)
  }
  for(const [n,k] of [[0,'A'],[m,'M'],[12,c===12?'B、C':'B'],[c,'C']]){
   if(k==='C'&&c===12)continue;
   h+=dot([X(n),y],s?5:10,k==='M'?teal:coral,ivory,2)+T([X(n),y-(s?19:38)],k,s?ink:ivory,s?15:24,s?'white':ink,5)
  }
  const low=s?110:343;
  h+=L([X(m),low],[X(12),low],s?teal:mint,s?3:6)+T([X((m+12)/2),low+(s?18:29)],'BM ＝ '+fmt(bm),s?teal:mint,s?15:24,s?'white':ink,4);
  return h
 }
 return {scene:draw(false),model:draw(true),value:'C 在 '+c+' 厘米',rows:[['BC',d+' 厘米'+(d===4?' · 符合原题':' · 试一试')],['AM',c+' ÷ 2 ＝ '+fmt(m)+' 厘米'],['BM','12 − '+fmt(m)+' ＝ '+fmt(bm)+' 厘米']],
 tip:d===4?'C 在 B '+(c===8?'左':'右')+'侧，BM 是 '+bm+' 厘米。把 C 换到 B 的另一侧，BC 仍是 4 厘米，BM 却变了。':'先让 C 与 B 相距 4 厘米。M 跟着 AC 移动，别把它当成 AB 的中点。'}
}
function corner(v){
 function draw(s){
  const x=s?170:360,y=s?117:329,R=s?88:219,o=[x,y],end=(k,a)=>pt(x,y,k*R,a),edge=s?ink:ivory;
  let h='';
  if(!s)h+=rect(61,57,598,272,'#125580eb',2,ivory,5)+L([360,57],o,ivory,6);
  h+=sector(x,y,R*.91,0,v,s?teal:mint,.4)+sector(x,y,R*.91,v,90,s?coral:sun,.43)+sector(x,y,R*.91,90,180,s?'#7896bb':'#b9d9ff',.2);
  h+=L(end(1.35,0),end(1.35,180),edge,4)+L(o,end(1.18,90),edge,3)+L(o,end(1.12,v),s?teal:mint,s?3:6);
  h+=poly([o,end(.19,180),end(.19*Math.SQRT2,135),end(.19,90)],'none',2,edge);
  h+=dot(o,s?4:8,edge)+dot(end(1.12,v),s?5:13,s?coral:'url(#ball)',edge,1);
  for(const [t,a] of [['90°',135],[v+'°',v/2],[(90-v)+'°',(90+v)/2]]){
   h+=T(end(.68,a),t,edge,s?13:23,s?'#fff':ink,5);
  }
  return h+T([x,y+(s?15:40)],'O',edge,s?16:23,s?'white':ink,4)
 }
 return {scene:draw(false),model:draw(true),value:v+'°',rows:[['余角','90° − '+v+'° ＝ '+(90-v)+'°'],['补角','180° − '+v+'° ＝ '+(180-v)+'°'],['两者相差',(180-v)+'° − '+(90-v)+'° ＝ 90°']],
 tip:'从右边的白线起量。补到中线就凑成 90°，补到左边还要多走一个直角。'}
}

function park(v){
 const A=[96,210],B=[624,210],C=[360,210-v*1.4],same=v===0;
 let scene=`<path d="M96 210 Q360 474 624 210" fill="none" stroke="#091f34" stroke-width="14"/><path d="M96 210 Q360 474 624 210" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="9 12"/>`;
 scene+=L(A,B,'#0a2034',17)+L(A,B,mint,9)+L(A,C,'#0a2034',12)+L(B,C,'#0a2034',12)+L(A,C,sun,6,same?'8 13':'')+L(B,C,sun,6,same?'8 13':'');
 for(const [p,n] of [[A,'A 起点'],[B,'B 球场'],[C,'C']])scene+=dot(p,12,'#163f50',ivory,5)+tag([p[0],p[1]-37],n,ivory,n==='C'?52:104);
 scene+=tag([360,377],'弯道',ivory);
 const a=[27,96],b=[313,96],c=[170,96-v*.64];
 const model=L(a,b,teal,5)+L(a,c,coral,3)+L(b,c,coral,3)+T([27,120],'A')+T([313,120],'B')+T([170,c[1]-17],'C',coral)+dot(c,5,coral);
 return {scene,model,value:same?'三点成一直线':'偏离度 '+v+'%',rows:[['直达','AB'],['经过 C','AC ＋ CB'],['比较',same?'AB ＝ AC ＋ CB':'AB ＜ AC ＋ CB']],
 tip:same?'现在 C 落在线段 AB 上，经 C 走也是直达。把 C 挪开一点，再看等号。':'比较路程要固定两个端点。两点之间线段最短，弯道和绕开的折线都多走了路。'}
}
function runners(t){
 const p=-6+3*t,q=10-t,m=(p+q)/2,g=Math.abs(q-p);
 const x=n=>66+(n+6)*24.5;
 const y=224;
 let scene='';
 for(let j=0;j<3;j++)scene+=L([42,y+j*70],[680,y+j*70],ivory,3);
 for(let n=-6;n<=18;n+=2)scene+=L([x(n),y],[x(n),y+140],'#ffffff70',2,'6 7')+T([x(n),390],n,ivory,19,ink,4);
 scene+=L([x(p),y-67],[x(q),y-67],sun,6)+L([x(m),137],[x(m),361],ivory,2,'5 7')+tag([x(m),110],'相距 '+fmt(g)+' 格',sun,150);
 function person(X,Y,dir,color,code){
  const d=sin(t*300)*11;
  return `<g transform="translate(${X} ${Y}) scale(${dir},.77)">${shadow(0,0,29,7)}
  <path d="M-6 -33 l${12+d} 14 l${-8+d} 17 M-6 -33 l${-7-d} 18 l${-12-d} 11" fill="none" stroke="#132a42" stroke-width="10"/>
  <path d="M-6 -34 L1 -60" stroke="${color}" stroke-width="20"/>
  <path d="M0 -57 l${12-d} 12 l10 -10 M-3 -57 l${-13+d} 4 l-6 11" fill="none" stroke="${color}" stroke-width="6"/>
  ${dot([5,-78],9,'#ffdaae')}<path d="M-4 -81 Q4 -99 16 -81Z" fill="${color}"/></g>`+
  T([X,Y-53],code,ink,13)
 }
 scene+=person(x(p),286,1,mint,'P')+person(x(q),359,-1,sun,'Q');
 const a=n=>20+(n+6)*12.5;
 let model=L([14,72],[327,72],pale,2);
 for(let i=-6;i<=18;i+=2)model+=L([a(i),68],[a(i),77],ink,1.5);
 model+=L([a(p),72],[a(q),72],ink,4)+dot([a(p),72],7,teal)+dot([a(q),72],4,coral)+T([Math.max(25,Math.min(313,a(p))),38],'P '+fmt(p),teal)+T([Math.max(25,Math.min(311,a(q))),107],'Q '+fmt(q),coral);
 return {scene,model,value:fmt(t)+' 秒',rows:[['P 向右','−6 ＋ 3×'+t+' ＝ '+fmt(p)],['Q 向左','10 − '+t+' ＝ '+fmt(q)],['相距',fmt(Math.max(p,q))+' − ('+fmt(Math.min(p,q))+') ＝ '+fmt(g)]],
 tip:t===4?'第 4 秒，两人跑到同一刻度。别停表，他们还会继续跑。':g===4?'第 '+t+' 秒，两人相距 4 格。相遇'+(t<4?'后':'前')+'还有一次，拨到第 '+(8-t)+' 秒看看。':'两条跑道只为看清两个人。题里算的是同一条数轴上的距离，用右边的数减左边的数。'}
}
function compass(v){
 const a=55,b=v-90,d=a-b;
 function map(s){
  const x=s?154:353,y=s?72:212,R=s?55:159,f=s?.45:1,center=[x,y],end=(r,t)=>pt(x,y,r,t);
  const c=s?ink:ivory,c1=s?teal:mint,c2=s?coral:sun;
  let h=dot(center,R,s?'#eef5ec':'#062b39d9',s?pale:'#e1fff5aa',2);
  for(let j=0;j<360;j+=10)h+=L(end(R-9*f,j),end(R,j),s?pale:'#ffffff88',1.6);
  for(const [i,n] of ['东','北','西','南'].entries())h+=L(center,end(R,i*90),c,1.5,'4 6')+T(end(R+(s?9:24),i*90),n,c,s?13:22);
  h+=sector(x,y,R*.49,a,90,c1)+sector(x,y,R*.49,-90,b,c2)+sector(x,y,R*.29,b,a,c);
  for(const [t,n,color] of [[a,'A',c1],[b,'B',c2]]){
   h+=L(center,end(R*.9,t),color,s?3:5)+dot(end(R*.9,t),s?4:8,color,c,2);
   h+=T(end(R+(s?13:23),t),n,color,s?16:25,s?'white':ink,4)
  }
  if(!s)h+=tag([116,105],'北偏东 35°',mint,164)+tag([116,313],'南偏东 '+v+'°',sun,164)+tag([608,211],d+'°',ivory,112);
  else h+=T([279,45],'35°',teal,18)+T([279,98],v+'°',coral,18);
  return h+dot(center,s?4:8,c)
 }
 return {scene:map(false),model:map(true),value:'南偏东 '+v+'°',rows:[['北到南','180°'],['两头扣掉','35° 和 '+v+'°'],['中间夹角','180° − 35° − '+v+'° ＝ '+d+'°']],
 tip:v===25?'卷二原题。A 从北量，B 从南量。把东边这半圈分成三块，中间才是两条视线的夹角。':'看短弧贴着哪条线。南偏东要先面朝南，再往东转。'}
}
function clock(v){
 const m=6*v,h=90+.5*v,d=Math.abs(h-m),wrong=Math.abs(90-m);
 function dial(s){
  const x=s?84:357,y=s?72:206,R=s?64:179,center=[x,y],end=(r,a)=>pt(x,y,R*r,90-a);
  let art=s?'':shadow(x,376,248,29);
  art+=dot(center,R,s?'#fffef7':'#fbf8e9',s?pale:'#d6af6c',s?2:9);
  for(let i=0;i<60;i++)art+=L(end(.96,i*6),end(i%5?.92:.87,i*6),i%5?pale:ink,i%5||s?1.2:3);
  for(let j=1;j<=12;j++)if(!s||j%3===0)art+=T(end(.77,30*j),j,ink,s?13:23);
  art+=sector(x,y,R*.53,90-m,90-h,'#e88821')+L(center,end(.74,90),coral,2,'4 5')+L(center,end(.69,m),teal,s?3:7)+L(center,end(.63,h),ink,s?5:11)+dot(center,s?5:10,sun,ink,2);
  if(s)art+=T([242,43],'时针也走了',teal,16)+T([242,83],fmt(h-90)+'°',coral,30)+T([242,120],'每分钟 0.5°',ink,15);
  else art+=tag([99,207],'3:'+String(v).padStart(2,'0'),mint,114)+tag([614,207],fmt(d)+'°',sun,112);
  return art
 }
 return {scene:dial(false),model:dial(true),value:'3:'+String(v).padStart(2,'0'),rows:[['分针',v+' × 6° ＝ '+m+'°'],['时针','90° ＋ '+fmt(v/2)+'° ＝ '+fmt(h)+'°'],['夹角',fmt(Math.max(h,m))+'° − '+fmt(Math.min(h,m))+'° ＝ '+fmt(d)+'°']],
 tip:v?'红虚线是假设时针不动，算出 '+fmt(wrong)+'°。看短针，它已经越过 3，真实夹角是 '+fmt(d)+'°。':'现在时针正对 3。往后拨半小时，留意它会不会一直指着 3。'}
}
function lights(v){
 const x1=v/2,x2=(180+v)/2,half=(180-v)/2;
 function draw(s){
  const x=s?170:360,y=s?124:336,R=s?94:257,o=[x,y],end=(r,a)=>pt(x,y,r*R,a),base=s?ink:ivory;
  let h=sector(x,y,R,0,v,s?teal:mint,.15)+sector(x,y,R,v,180,s?coral:sun,.18)+L(end(1.14,0),end(1.14,180),base,s?2:5);
  for(const [a,n,c] of [[v,'C',base],[x1,'M',s?teal:mint],[x2,'N',s?coral:sun]]){
   h+=L(o,end(1,a),c,s?3:6,n==='C'?'8 7':'')+T(end(1.15,a),n,c,s?15:23,s?'#fff':ink,4);
   if(!s)h+=dot(end(1,a),9,c,ivory,2)
  }
  h+=poly([end(.18,x1),end(.18*Math.SQRT2,x1+45),end(.18,x2),o],'none',2,base);
  for(const [a,n] of [[0,'A'],[180,'B']])h+=T([end(1.13,a)[0],y+(s?12:26)],n,base,s?15:21,s?'#fff':ink,4);
  return h+dot(o,s?4:11,base)+T([x,y+(s?11:29)],'O',base,s?14:19)
 }
 return {scene:draw(false),model:draw(true),value:'∠AOC '+v+'°',rows:[['∠MOC',v+'° ÷ 2 ＝ '+x1+'°'],['∠CON',(180-v)+'° ÷ 2 ＝ '+half+'°'],['∠MON',x1+'° ＋ '+half+'° ＝ 90°']],
 tip:'让白线 OC 转动。绿灯和黄灯始终照向各自区域的正中间，两半加起来正好是半个平角。'}
}
function ruler(t){
 const m=t*5,n=m+30,d=Math.abs(60-n),sum=d+Math.abs(60-m),inside=m<=60&&n>=60;
 function draw(s){
  const x=s?121:283,y=s?125:355,R=s?95:280,o=[x,y],end=(r,a)=>pt(x,y,r*R,a),base=s?ink:ivory;
  let h=sector(x,y,R,0,120,s?teal:mint,.08);
  for(let i=0;i<=120;i+=5)h+=L(end(i%15?.96:.91,i),end(1,i),base,1.7);
  for(const [a,text] of [[0,'A'],[120,'B'],[60,'C']]){
   h+=L(o,end(1.03,a),base,s?1.8:3,a===60?'6 6':'');
   if(s&&[m,n].some(j=>Math.abs(j-a)<12))continue;
   h+=T(end(1.16,a),text,base,s?14:23,s?'white':ink,4)
  }
  h+=poly([o,end(.83*cos(30),m),end(.83,n)],'#ffbd41a8',s?2:4,s?coral:sun);
  h+=L(o,end(.93,m),s?coral:sun,s?3:6)+L(o,end(.93,n),s?teal:mint,s?3:6);
  h+=T(end(.69,m),'M',s?coral:sun,s?14:23,s?'white':ink,4)+T(end(.8,n),'N',s?teal:mint,s?14:23,s?'white':ink,4);
  h+=dot(o,s?5:11,base)+T([x,y+(s?12:24)],'O',base,s?14:22);
  return s?h+T([282,47],'夹角',ink,16)+T([282,86],d+'°',teal,27):h+tag([595,93],t+' 秒',sun,120)+tag([595,148],'∠CON '+d+'°',mint,162)
 }
 return {scene:draw(false),model:draw(true),value:t+' 秒',rows:[['OM 刻度','5° × '+t+' ＝ '+m+'°'],['ON 刻度',m+'° ＋ 30° ＝ '+n+'°'],['∠CON',Math.max(n,60)+'° − '+Math.min(n,60)+'° ＝ '+d+'°']],
 tip:d===20?'ON 在 '+n+'°，距 60° 正好 20°。跨过 OC 前后各有一次，第 2 秒和第 10 秒都得算。':inside?'第 6 秒到第 12 秒，OC 落在三角板内或与一边重合。两小角相加恰好是 30°。':'OC 在三角板外面，两角和是 '+sum+'°。ON 到 120° 就停，只看 0 到 18 秒。'}
}
// 改编自本章原同步训练、同册模拟题。锚点既可以点选，也供分段演示停靠。
const scenes=[
 ['box','球馆','折球盒','6.1.1','折起纸盒，谁会挨着 1 号？','把 1 号面当作盒底。拖动纸板，看 6 号面最后落在哪儿。','club',0,100,1,47,[[0,'铺平'],[50,'折一半'],[100,'合上盖']],box,'展开图','原同步训练 · 正方体的展开图','a4','1-4'],
 ['blocks','积木台','转积木','6.1.1','明明有三块，怎么只看见两格？','底层并排两块，左边再叠一块。正面、右面、上面各能看到几格？','bench',0,180,1,32,[[0,'正面'],[90,'右面'],[180,'上面']],blocks,'从不同方向看','原同步训练 · 从不同方向看立体图形','cube','2-5'],
 ['printer','创客室','打印零件','6.1.2','一个亮点，怎么变出立体零件？','把喷嘴看作一个点。慢慢拖过三个阶段，观察每次多了哪个方向。','base',0,100,1,78,[[0,'点'],[20,'拉线'],[60,'铺面'],[100,'叠层']],printer,'点、线、面、体','原同步训练 · 点动成线、线动成面、面动成体','cube','2-5'],
 ['beam','训练场','调灯架','6.2.1','把灯换到另一头，还是原来的射线吗？','黄点是端点。分别看横杆、从 A 发光、从 B 发光和两端延长的情况。','stadium',0,3,1,1,[[0,'横杆'],[1,'从 A 照'],[2,'从 B 照'],[3,'两头延长']],beam,'直线、射线、线段','原同步训练 · 直线、射线、线段','ray','2-19'],
 ['park','公园','选近路','6.2.2','先去 C 点，再到球场，会绕远吗？','把弯道、折线和直路叠起来。试着把 C 移到直路上。','path',0,100,1,68,[[100,'远离直路'],[45,'靠近直路'],[0,'走到线上']],park,'两点之间的距离','原同步训练 · 两点之间线段最短','leaf','2-19'],
 ['mid','木工台','移夹子','6.2.2','离 B 四厘米，夹子能放在哪儿？','A 到 B 长 12 厘米，夹子 C 可沿直线移动。M 始终在 AC 的正中间。求 BM。','bench',6,18,1,8,[[8,'B 左侧 4 厘米'],[12,'移到 B'],[16,'B 右侧 4 厘米']],midpoint,'中点与分类','模拟卷二 · 第 19 题（2）','sticks','2-19'],
 ['run','田径场','追踪间距','6.2.2','两个人相距 4 格，只出现一次吗？','P 从 −6 每秒向右跑 3 格，Q 从 10 每秒向左跑 1 格。相遇后都不停。','stadium',0,8,.25,1,[[0,'起跑'],[3,'3 秒'],[4,'相遇'],[5,'5 秒'],[8,'8 秒']],runners,'动点与距离','模拟卷一 · 第 23 题的距离问题','b19.2','2-19'],
 ['clock','训练室','拨钟表','6.3.1','三点半，两根针真的成直角吗？','从 3 点开始拨动分针。看短针和红虚线之间的空隙。','book',0,30,1,30,[[0,'3:00'],[15,'3:15'],[30,'3:30']],clock,'钟面上的角','原同步训练 · 钟表上 3 点 30 分的夹角','minutes','1-8'],
 ['compass','江边','找灯塔','6.3.1','两束灯光之间有多大的角？','从同一点看，灯塔 A 在北偏东 35°，B 在南偏东 25°。试着改变 B 的方向。','river',15,75,1,25,[[15,'偏东 15°'],[25,'原题 25°'],[65,'偏东 65°']],compass,'方位角','模拟卷二 · 第 12 题','compass','2-12'],
 ['lights','球场','分灯光','6.3.2','两盏灯一起转，夹角会变吗？','A、O、B 在一条直线上。沿 OC 分区，OM、ON 各平分一边。拖动白线。','stadium',30,150,2,68,[[30,'30°'],[68,'原题 68°'],[90,'90°'],[150,'150°']],lights,'平角与平分线','模拟卷一 · 第 20 题','pair','1-20'],
 ['corner','乒乓球台','调落点','6.3.3','同一个角，余角和补角差多少？','从球台底边中点 O 看落点。向右的底边和中线垂直，拖动落点看夹角。','club',30,60,1,37,[[30,'30°'],[37,'原题 37°'],[45,'45°'],[60,'60°']],corner,'余角与补角','原同步训练 · 余角与补角','pair','2-11'],
 ['ruler','手作台','转三角板','6.3.2','转到哪一秒，ON 离中线差 20°？','OC 平分 120°。三角板两边相差 30°，OM 从 OA 出发，每秒转 5°，ON 到 OB 就停。','bench',0,18,1,4,[[0,'起点'],[2,'2 秒'],[6,'6 秒'],[10,'10 秒'],[18,'终点']],ruler,'动态角的分类','模拟卷二 · 第 23 题','outer','2-23']
].sort((a,b)=>a[3].localeCompare(b[3])).map(([id,place,name,unit,title,how,bg,min,max,step,start,marks,compute,topic,source,review,exam])=>({id,place,name,unit,title,how,bg,min,max,step,start,marks,compute,topic,source,review,exam}));
function frame(s,input){
 const v=Math.max(s.min,Math.min(s.max,s.min+Math.round((input-s.min)/s.step)*s.step));
 const ans=s.compute(v);
 return {...ans,v,scene:wrap(ans.scene),model:wrap(ans.model,true)}
}
return {scenes,frame}
})();
