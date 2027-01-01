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
 const yaw=-Math.min(180-a,a),alt=a<90?24*sin(2*a):a-90;
 const faces=[[0,0,0,0],[1,0,0,1],[0,0,1,3]].flatMap(([x,y,z,c])=>prism(x,y,z,.993,.993,.993,c));
 const project=camera(faces,projector(yaw,alt),[360,209,475,318,155]);
 const scene=shadow(360,365,245,44)+paint(faces,project);
 const model=[[[0,1,0],[1,1,1],[0,0,3]],[[0,1,0],[0,0,3]],[[0,0,3],[1,0,1]]].map((layout,i)=>{
  const cx=59+i*111;
  return rect(cx-51,7,102,128,a===i*90?'#d6f2e9':'#e7eeeb',10)+layout.map(([x,y,c])=>rect(cx+(i===1?-17:-34)+x*34,(i===2?39:22)+y*34,33,33,colors[c][0],3,ink)).join('')+T([cx,112],['正面 3 格','左面 2 格','上面 2 格'][i],ink,16)
 }).join('');
 return {scene,model,value:['正面','左面','上面'][a/90]||(a<90?'向左 '+a+'°':'俯看 '+alt+'°'),
 rows:[['底层','2 块并排'],['左边再叠','1 块'],['正面看','2 ＋ 1 ＝ 3 格']],
 tip:a===90?'左边的黄块正好挡住底层绿块。从这个方向只能数到两格。':a===180?'红块在黄块正上方。从上面看，它俩只占一个格。':'转到左面看一看，底下两块怎样重合？'}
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
 scene+=L([x(p),y-67],[x(q),y-67],sun,6)+L([x(m),137],[x(m),361],ivory,2,'5 7')+tag([x(m),110],'相距 '+fmt(g)+' 格',sun,150)+tag([x(m),52],'中点在 '+fmt(m),mint,165);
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
 tip:t===4?'第 4 秒，两人跑到同一刻度。别停表，他们还会继续跑。':g===4?'第 '+t+' 秒，两人相距 4 格。相遇'+(t<4?'后':'前')+'还有一次，拨到第 '+(8-t)+' 秒看看。':'同一条数轴上，中点在两人位置的平均数。起跑时在 2，每秒向右移 1 格，所以永远到不了 0。'}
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

// 子题共用同一组几何数据。照片仅作环境，测量都在叠加的图上完成。
const steps=n=>Array.from({length:n},(_,i)=>i);
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const label=(p,s,c=ivory,size=24)=>T(p,s,c,size,'#112d37',5);
const line=(a,b,c=mint,w=6)=>L(a,b,'#08213296',w+5)+L(a,b,c,w);
const oval=(x,y,rx,ry,fill,stroke=ivory,width=2)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const arc=(o,r,a,b,c,w=4)=>`<path d="M${xy(pt(...o,r,a))} A${r} ${r} 0 ${+(Math.abs(b-a)>180)} ${+(a>b)} ${xy(pt(...o,r,b))}" stroke="${c}" stroke-width="${w}" fill="none"/>`;

function stacks(n){
 // 模拟卷二第 5 题。俯视五个格，前排三格、后排两格。
 const levels=[Math.min(2,n-4),clamp(n-5,1,3),1,clamp(n-7,1,2),clamp(n-8,1,3)];
 const fs=levels.flatMap((h,k)=>steps(h).flatMap(i=>prism(k%3,+(k>=3),i,.985,.985,.985,i===0?4:k<3?1:0)));
 const proj=camera(fs,projector(32,29),[360,183,510,308,106]);
 const scene=shadow(360,317,225,46)+paint(fs,proj)+tag([360,377],n<8?'高度还不够':n===8?'刚好够高':n===11?'每列都填满':'补在后面',sun,198);
 let model=T([80,123],'俯视 · 写高度',teal,16)+T([246,123],'正面 · 看最高',ink,16);
 levels.forEach((h,k)=>{const x=31+(k%3)*33,y=35+33*+(k<3);model+=rect(x,y,32,32,k>=3&&h>1?'#ffc96b':'#aeecdc',3,teal)+T([x+16,y+15],h)});
 [2,3,1].forEach((h,k)=>steps(h).forEach(i=>model+=rect(199+32*k,71-i*32,31,31,i>=levels[k]?'none':'#88cfff',3,ink)));
 return {scene,model,value:n+' 块',rows:[['俯视占位','5 格，先放 5 块'],['正面目标','从左到右 2、3、1'],['当前搭法','5 ＋ '+(n-5)+' ＝ '+n+' 块']],
 tip:n<8?'看板书上的空格。左列要再加一层，中列要再加两层。后排已经放好的两块不能拿走。':n===8?'每个位置都有底块，前排又刚好够高。再少一块，俯视图或正面图就会变。':'后排可以加，最高不能超过前排。两张图都没变，说明同一组视图可以搭出不同的实物。'}
}
function tent(n){
 // 同一个正 n 边形作底，左侧直棱柱，右侧棱锥。背面的棱以虚线标明。
 let scene='',model='';
 for(let k=0;k<2;k++){
  const x=184+351*k,pts=steps(n).map(j=>pt(0,0,129,15+360*j/n));
  const ring=pts.map(([u,v])=>[x+u,276+.39*v]);
  const top=k?[[x,62]]:ring.map(([a,b])=>[a,b-167]);
  const side=i=>top[k?0:i];
  scene+=shadow(x,312,155,44)+poly(ring,'#163f51c9',1);
  const faces=steps(n).map(i=>{const j=(i+1)%n;return {v:k?[ring[i],ring[j],top[0]]:[ring[i],ring[j],top[j],top[i]],front:(ring[i][1]+ring[j][1])>552}});
  for(const {v,front} of faces)if(front)scene+=poly(v,'url(#paint'+(k?0:1)+')',3,ivory);
  if(!k)scene+=poly(top,'#aeffeb',3,ivory);
  for(let i=0;i<n;i++){
   const j=(i+1)%n;
   if(!faces[i].front)scene+=L(ring[i],ring[j],ink,2.5,'6 7');
   if(!faces[i].front&&!faces[(i+n-1)%n].front)scene+=L(ring[i],side(i),ink,2.5,'6 7')
  }
  scene+=tag([x,377],n+' 棱'+(k?'锥':'柱'),k?sun:mint,124);
  const q=k?245:83,ps=steps(n).map(j=>pt(q,50,43,90+360*j/n));
  model+=poly(ps,k?'#ffe4aa':'#b2efdf',2,k?coral:teal)+T([q,49],n+' 边')+T([q,116],k?'一个底 ＋ 顶点':'两个相同的底',ink,16);
 }
 return {scene,model,value:'底面 '+n+' 边',rows:[['对比','棱柱　　　棱锥'],['顶点与棱',2*n+' 点 '+3*n+' 棱　'+(n+1)+' 点 '+2*n+' 棱'],['面数',n+'＋2＝'+(n+2)+'　'+n+'＋1＝'+(n+1)]],
 tip:n===10?'反过来想。柱有 20 个顶点，上下底各一半，底面就是十边形。再数棱，上下两圈加侧棱共 30 条。':'从底面一条边往上找。柱子每边接一个长方形，尖顶每边接一个三角形。虚线藏在后面，也要数。'}
}
function spinner(a){
 const r=111,y=306,h=200;
 let scene='',model='';
 for(let k=0;k<=1;k++){
  const x=183+350*k,loc=(deg,up=0)=>[x+r*cos(deg),y-up+r*.33*sin(deg)];
  const bottom=[x,y],top=[x,y-h],end=loc(a);
  scene+=shadow(x,y+20,154,50)+oval(x,y,r,r*.33,'#09293985','#ffffff7d');
  for(let i=0;i<a;i+=5){
   const j=Math.min(i+5,a);
   scene+=poly(k?[loc(i),loc(j),top]:[loc(i),loc(j),loc(j,h),loc(i,h)],k?'#ffbd5485':'#41e1c684',1,k?'#ffc26070':'#73ffe55e')
  }
  if(!k)scene+=oval(x,y-h,r,r*.33,'#98ffe434','#ffffff88');
  scene+=L([x,50],[x,351],ivory,4,'9 6')+poly(k?[bottom,end,top]:[bottom,end,loc(a,h),top],k?'#ef853ac7':'#139584bf',3,ivory)+dot(top,6,sun)+dot(end,6,sun);
  scene+=tag([x,386],a===360?(k?'圆锥':'圆柱'):(k?'直角三角形':'长方形'),k?sun:mint,162);
 }
 model=rect(19,34,59,75,'#a3ecdc',1,teal,2)+poly([[202,109],[261,109],[202,34]],'#ffe1a4',2,coral);
 for(const x of [19,202])model+=L([x,14],[x,128],ink,3,'5 4');
 model+=T([133,45],'两端',teal)+T([133,74],'一样宽',teal)+T([297,45],'上端',coral)+T([297,74],'收成点',coral);
 return {scene,model,value:'转 '+a+'°',rows:[['转轴','竖直的一条边'],['底边扫过',a===360?'整个圆面':a?'扇形':'还没转动'],['转满一周','长方形成柱，三角形成锥']],
 tip:a===360?'纸片扫过的所有位置合起来才是体。右边的顶点在轴上，一直没动，所以收成一个尖顶。':'盯住外侧那条边。长方形的外边从上到下一样远，三角形的斜边越往上越靠近轴。'}
}
function cap(v){
 // 母线为 210，扇形圆心角为 180°。弧长不变，用变化的锥顶半角保证展开不拉伸。
 const h=210,f=.5+.005*v,r=f*h,z=h*Math.sqrt(1-f*f),eye=23+.67*v;
 const at=t=>[r*sin(t/f*90),r*cos(t/f*90),0],tip=[0,0,z];
 const slices=steps(60).map(i=>({v:[tip,at(i/30-1),at((i+1)/30-1)]}));
 const project=camera(slices,projector(0,eye),[360,191,545,290,1.42]);
 const view=p=>project(p).slice(0,2);
 const groups=slices.map(s=>s.v.map(project)).sort((a,b)=>mean(a)[2]-mean(b)[2]);
 let scene=shadow(360,328,242,40);
 for(const g of groups){
  const [p,a,b]=g.map(p=>p.slice(0,2));
  scene+=poly([p,a,b],'#ffbe51',1,'#ffbe51')+L(a,b,mint,6)
 }
 for(let j=-10;j<=10;j++)scene+=L(view(tip),view(at(j/10)),j%10?'#b06b2d55':ivory,j%10?1.5:4);
 scene+=tag([360,381],'这条弧卷成帽口',mint,222);
 const model=sector(87,26,73,180,360,coral,.15)+arc([87,26],73,180,360,teal,5)+T([87,122],'侧面展开',teal)+dot([253,61],39,'#baebdd',teal,3)+T([253,122],'另加底面',ink);
 return {scene,model,value:v+'%',rows:[['侧面摊开','扇形'],['帽口一圈','对应扇形的弧'],['封住帽口','还得加一个圆面']],
 tip:v<60?'从正面看轮廓像三角形。沿着白色接缝打开，再看下边是直的还是弯的。':'弧形边卷起来刚好围成帽口。这顶帽子摊开恰好是半圆，换一顶更尖的帽子，扇形会更窄。'}
}


function wrapper(v){
 // 同一条螺线，先随纸面按弧长展平一圈，再平移一份，拼成两周。v=140 是两段共线的位置。
 const turns=Math.min(1,v/100),unfold=turns===1,join=unfold?8-(v-100)/10:8;
 let scene='',model='';
 const a=[60,313],b=[660,113],m=[360,313-join*25];
 if(!unfold){
  const theta=2*Math.PI*(1-turns),radius=300/theta;
  const loc=(x,y)=>[360+radius*Math.sin(theta*(x-.5)),213-y*25+0.27*radius*(1-Math.cos(theta*(x-.5)))];
  scene=shadow(360,312,225,34);
  const sorted=steps(60).map(i=>[i/60,(i+1)/60]).sort(([u],[w])=>Math.abs(u+1/120-.5)-Math.abs(w+1/120-.5));
  for(const [u,z] of sorted){
   const p=loc(u,-4),q=loc(z,-4),r=loc(z,4),s=loc(u,4);
   const front=Math.cos(theta*((u+z-1)/2))<0;
   const fill=front?'#187e79':'#1e4d5c';
   scene+=poly([p,q,r,s],fill,1,fill)+L(p,q,mint,4)+L(s,r,mint,4);
   for(const [base,color] of [[-4,sun],[0,'#fe9473']])scene+=L(loc(u,base+4*u),loc(z,base+4*z),color,4);
  }
  for(const u of [0,1])scene+=L(loc(u,-4),loc(u,4),ivory,3,'6 5');
  scene+=dot(loc(0,-4),7,sun,ink)+dot(loc(1,4),7,ivory,ink);
  scene+=tag([360,377],'绕 1 圈的宽度是 12 厘米',mint,302);
 }else{
  scene=shadow(360,319,324,40)+rect(60,113,300,200,'#0a555bf0',2,ivory,3)+rect(360,113,300,200,'#12444bf0',2,ivory,3);
  for(let x=60;x<=660;x+=25)scene+=L([x,113],[x,313],'#affff41b',1);
  for(let y=138;y<313;y+=25)scene+=L([60,y],[660,y],'#affff42b',1);
  for(const x of [60,360,660])scene+=L([x,113],[x,313],mint,4,'8 6');
  scene+=L(a,b,ivory,3,'9 6')+line(a,m,sun)+line(m,b,sun)+dot(a,8,ivory)+dot(b,8,ivory)+dot(m,11,sun,ink,3);
  scene+=label([58,343],'A')+label([661,83],'B')+label([33,213],'8')+tag([360,52],'过缝高度 '+fmt(join)+' 厘米',sun,228);
  for(const [i,x] of [210,510].entries())scene+=tag([x,371],'第 '+(i+1)+' 圈 · 12 厘米',mint,204)
 }
 const c=[26,117],d=[314,21],n=[170,117-join*12];
 model=rect(26,21,288,96,'#d7eeea',0,teal,2)+L([170,21],[170,117],teal,2,'5 4')+L(c,d,teal,2,'4 4')+T([26,132],'A')+T([327,18],'B')+
  (unfold?L(c,n,coral,3)+L(n,d,coral,3)+dot(n,6,coral):T([96,44],'第一圈',ink,16)+T([244,88],'第二圈',ink,16));
 return {scene,model,value:unfold?'高 '+fmt(join)+' 厘米':'展开 '+v+'%',rows:[['展开一圈','宽 12 厘米，高 8 厘米'],['限定两圈','横着走 12＋12＝24 厘米'],['两圈上升',unfold?fmt(join)+' ＋ '+fmt(8-join)+' ＝ 8 厘米':'终点在第二张的右上角']],
 tip:!unfold?'彩带先绕一周，再绕一周。点“两圈”，把两段分别摊在两张纸上，试试从不同高度过缝。':join===4?'拉直了！两点之间线段最短。两张纸一样宽，直线过接缝时刚好升到一半，也就是 4 厘米。':'白虚线直接连起点和终点。拖动接缝上的黄点，让两段黄线不打弯。只连到第一张右上角，就少绕了一圈。'}
}
function posts(n){
 const names='ABCDEF',X=i=>90+i*540/(n-1);
 let scene=line([54,315],[666,315],ivory,3),model='';
 for(let i=0;i<n;i++){
  const x=X(i);
  scene+=shadow(x,323,48,10)+L([x,314],[x,260],ivory,8)+dot([x,250],12,mint,ink,2)+label([x,358],names[i]);
  for(let j=i+1;j<n;j++){
   const h=230-38*(j-i-1);
   scene+=`<path d="M${x} 245 Q${(x+X(j))/2} ${2*h-245} ${X(j)} 245" fill="none" stroke="${i%2?mint:sun}" stroke-width="4"/>`
  }
  const k=n-i-1;if(!k)continue;
  model+=T([29,18+26*i],names[i],ink,16);
  for(let j=0;j<k;j++)model+=rect(50+j*56,7+26*i,51,23,i%2?'#b5eddf':'#ffe2a5',5)+T([75+j*56,18+26*i],names[i]+names[i+j+1],ink,15);
 }
 const sum=n*(n-1)/2;
 return {scene,model,value:n+' 根桩',rows:[['同一直线','两点确定一条直线'],['只数相邻',(n-1)+' 条'],['按左端点',steps(n-1).map(i=>n-i-1).join('＋')+'＝'+sum+' 条']],
 tip:'弧线只配对，真正的线段在直跑道上。A 能连右边 '+(n-1)+' 个点，B 少一个。BA 和 AB 是同一条，别往回数。'}
}
function crossings(v){
 // 固定四条，再让第五条经过旧交点或与某一条平行。
 // 前三档逐条增加，后三档比较五条直线的不同摆法。
 const n=v<3?v+2:5,all=[[0,0],[.94,-82],[-.86,-69],[.39,52],v===4?[0,84]:[-.48,v===5?.48*82/.94:91]].slice(0,n);
 const points=[];
 for(let i=0;i<n;i++)for(let j=0;j<i;j++){
  const [a,b]=all[i],[c,d]=all[j];if(a===c)continue;
  const x=(d-b)/(a-c),y=a*x+b;
  if(!points.some(([u,w])=>Math.hypot(x-u,y-w)<1e-5))points.push([x,y])
 }
 const max=n*(n-1)/2;
 const scale=Math.min(1.1,264/Math.max(...points.map(p=>Math.abs(p[0]))),145/Math.max(...points.map(p=>Math.abs(p[1]))));
 const draw=small=>{
  const view=([x,y])=>[small?170+scale*x*.41:360+scale*x,small?72-scale*y*.41:188-scale*y];
  const box=small?[12,2,316,140]:[43,12,634,345],key=small?'crossM':'crossL';
  let s=`<clipPath id="${key}"><rect x="${box[0]}" y="${box[1]}" width="${box[2]}" height="${box[3]}" rx="16"/></clipPath><g clip-path="url(#${key})">`;
  for(const [i,[a,b]] of all.entries()){
   const p=view([-1600,-1600*a+b]),q=view([1600,1600*a+b]);
   s+=L(p,q,small?(i===n-1?coral:teal):'#062781e0',small?2:18);
   if(!small)s+=L(p,q,i===n-1?sun:mint,5)
  }
  for(const p of points)s+=dot(view(p),small?3:8,small?coral:sun,small?'#fff':ink,small?1:3);
  return s+'</g>'
 };
 return {scene:draw(false)+tag([360,386],points.length+' 个不同交点',sun,190),model:draw(true),value:n+' 条线',rows:[['每次新添',steps(n-1).map(i=>i+1).join('＋')],['最多交点',max+' 个'],['这张图',points.length+' 个']],
 tip:v===4?'最后两条水平线互相平行，少了一个交点。':v===5?'三条线在同一点相遇，原本三处交点挤成一处，少了两处。':'从第二条线开始数。新来的一条最多碰到前面每条线各一次，还得躲开老交点。'}
}
function divider(v){
 const a=[112,95],b=[384,95],c=[112,307],d=[384,307],u=Math.min(1,v/45),t=Math.max(0,(v-45)/55);
 const o=[112,95+u*212],ang=25*u-42*t,f=pt(...o,272,ang),peak=pt(...pt(...o,136,ang),66,ang+90);
 let scene=rect(59,36,603,349,'#fff9e8ed',16)+L(a,b,teal,6)+L(c,[604,307],ink,3)+poly([[598,300],[613,307],[598,314]],ink,0);
 for(const [p,n] of [[a,'A'],[b,'B'],[c,'C']])scene+=dot(p,6,ink)+T([p[0],p[1]+35],n,ink,23);
 if(v>=45)scene+=arc(c,272,25-42*t,25,coral,5);
 if(v>=78)scene+=dot(d,7,coral)+T([359,343],'D',coral,24);
 scene+=L(o,peak,ink,11)+L(f,peak,ink,11)+L(o,peak,'#bfd7df',4)+L(f,peak,sun,5)+dot(peak,14,sun,ink,4);
 if(v<45)scene+=L(o,f,coral,3,'7 6');
 const model=L([38,32],[240,32],teal,4)+L([38,108],[296,108],ink,2)+L([38,32],[38,108],pale,2,'4 5')+L([240,32],[240,108],pale,2,'4 5')+T([38,15],'A')+T([240,15],'B')+T([38,127],'C')+T([240,127],'D')+T([140,70],'开口不变',teal);
 return {scene,model,value:v<45?'搬圆规':v<78?'画弧':'截取完成',rows:[['第一步','在射线上定起点 C'],['第二步','圆规两脚对准 A 和 B'],['第三步',v<78?'以 C 为圆心画弧':'交点为 D，CD ＝ AB']],
 tip:v===0?'直尺没有刻度也能作出一样长的线段。用圆规两脚记住 AB 的长度。':'开口不能变。射线只朝右延伸，弧和它只有一个交点。若换成整条直线，C 的左边还会有一个。'}
}


function twin(p){
 const m=p/2,n=(p+12)/2;
 const draw=s=>{
  const x=k=>(s?170:360)+(k-6)*(s?11.3:24),Y=s?67:180,dy=s?33:96;
  const a=s?teal:mint,b=s?coral:sun,c=s?ink:ivory,w=s?4:10;
  let g=L([x(-7),Y],[x(19),Y],s?pale:'#082631d9',w)+L([x(0),Y],[x(12),Y],c,w)+L([x(p),Y-dy],[x(p),Y+dy],c,2,'4 5');
  for(let [i,j,k,letter,color,h] of [[0,p,m,'M',a,Y-dy],[12,p,n,'N',b,Y+dy]]){
   if(!s)g+=L([x(i),Y],[x(i),h],color,2,'5 5');
   g+=L([x(i),h],[x(j),h],color,w)+dot([x(k),h],s?5:11,color,s?'white':ink,2)+T([x(k),h+(h===Y-dy?-1:1)*(s?18:37)],letter,color,s?16:26,s?'white':ink,4)
  }
  g+=L([x(m),Y-dy],[x(m),Y],a,2,'4 6')+L([x(n),Y],[x(n),Y+dy],b,2,'4 6');
  for(const [u,name,h] of [[0,'A',1],[12,'B',1],[p,'P',-1]])g+=dot([x(u),Y],s?4:10,u===p?'#ff8854':c)+T([x(u),Y+h*(s?16:32)],name,c,s?14:23,s?'white':ink,4);
  if(!s)g+=tag([360,379],'两枚滑扣相距 '+fmt(n-m)+' 厘米',mint,270);
  return g
 };
 return {scene:draw(false),model:draw(true),value:'P 在 '+p,rows:[['以 A 为 0','B 在 12，P 在 '+p],['两处正中','M 在 '+fmt(m)+'，N 在 '+fmt(n)],['间距','('+fmt(n)+') − ('+fmt(m)+') ＝ 6']],
 tip:p===0||p===12?'滑扣碰到端点时，有一段缩成了零，两个标记仍相距 6。':'P 每往右移 2 厘米，两个中点都只往右移 1 厘米。它们同速同向，间距一直是 AB 的一半。'}
}
function stops(t){
 const p=Math.min(24,3*t),q=24-t,m=(p+q)/2,d=Math.abs(p-q);
 const x=v=>86+v*23;
 let scene=rect(54,84,615,226,'#0c3341c4',24,ivory,2);
 for(const [i,k,color] of [[0,p,mint],[1,q,sun]]){
  const y=142+102*i;
  scene+=L([x(0),y],[x(24),y],ivory,4,'6 9')+L([x(i?24:0),y],[x(k),y],color,6)+rect(x(k)-21,y-27,42,54,color,9,ink,3)+T([x(k),y],i?'Q':'P',ink,24);
 }
 for(let i=0;i<=24;i+=2)scene+=label([x(i),337],i,ivory,20);
 scene+=L([x(m),166],[x(m),217],ivory,3,'4 5')+dot([x(m),193],9,ivory)+label([x(m)-24,192],'M')+tag([360,42],t<6?'正在靠近':t===6?'两点相遇':t<8?'背向而行':t<24?'P 到站停下':'两点都停下',mint,182);
 const u=v=>31+v*11.5;
 let model=L([31,73],[307,73],pale,3)+L([u(p),73],[u(q),73],ink,4);
 for(const [k,h,n,c] of [[p,21,'P',teal],[q,122,'Q',coral]])model+=L([u(k),h<70?35:105],[u(k),73],c,2)+dot([u(k),73],6,c)+T([u(k),h],n+' '+k,c);
 model+=dot([u(m),73],4,'white',ink,2);
 return {scene,model,value:t+' 秒',rows:[['P 的位置',t<8?'3 × '+t+' ＝ '+p:'停在 24 厘米'],['Q 的位置','24 − '+t+' ＝ '+q],['距离 / 中点','PQ＝'+d+'　AM＝'+fmt(m)]],
 tip:t===9?'用 3×9 会让 P 跑出终点。它第 8 秒已经停下，第 9 秒两点相距 24−15＝9 厘米。':t===7||t===14?'此时中点离 A 正好 17 厘米。在 P 停下前和停下后各有一次，试试第 '+(21-t)+' 秒。':t===3||t===12?'相距 12 厘米出现两次。第 3 秒两点都在跑，第 12 秒只有 Q 在跑。':'相遇时两点都继续走。谁先跑完 24 厘米，谁就先停。观察中点 M 在第 8 秒后往哪边走。'}
}
function turn(c){
 const xs=[9,18].filter(x=>x<=c),hits=[...new Set(xs.concat(xs.map(x=>2*c-x)))].sort((a,b)=>a-b),X=x=>77+x*25;
 let scene='';
 for(const [y,k] of [[117,0],[260,1]]){
  const col=k?sun:mint;
  scene+=line([X(0),y],[X(c),y],col,7)+label([49,y],k?'回':'去',col);
  for(let z=3;z<c;z+=3)scene+=poly([[X(z)-7,y-8],[X(z)+7,y],[X(z)-7,y+8]].map(([a,b])=>[k?2*X(z)-a:a,b]),ink,1,col);
  if(c>=18)scene+=L([X(18),y-43],[X(18),y+43],ivory,2,'5 6');
  for(const pos of xs.filter(z=>z<c))scene+=dot([X(pos),y],12,col,ink,4)+tag([X(pos),y+(k?1:-1)*51],fmt((k?2*c-pos:pos)/3)+' 秒',col,85)
 }
 scene+=L([X(c),117],[X(c),260],ivory,5,'7 6')+tag([X(c),188],c===18?'转身 6 秒':'C＝'+c,ivory,144);
 for(const [j,word] of [[0,'A  0'],[9,'9'],[12,'B  12'],[18,'18']])scene+=label([X(j),369],word,j===9||j===18?sun:ivory);
 const u=x=>30+x*14;
 let model='';
 for(const [i,x] of [9,18].entries()){
  const y=30+73*i;
  model+=L([u(0),y],[u(18),y],pale,2)+L([u(0),y],[u(x),y],teal,6)+L([u(12),y+10],[u(x),y+10],coral,4)+dot([u(x),y],5,ink)+T([160,y+29],i?'18 ＝ 3 × (18 − 12)':'9 ＝ 3 × (12 − 9)',ink,16)
 }
 return {scene,model,value:'C 在 '+c,rows:[['PA＝3PB','P 在 9 或 18'],['满足时刻',hits.map(k=>fmt(k/3)).join('、')+' 秒'],['不同时间',hits.length+' 次']],
 tip:c<18?'9 在去程和回程各踩一次。折返点没到 18，就缺了第三次。':c===18?'掉头的那一刻既是去程终点，也是回程起点。秒表只有一个 6 秒，不能算两次。':'超过 18 再返回，9 和 18 都会各踩两次。要恰好三次，试着让其中一次落在转身那一刻。'}
}
function lineParts(p){
 const gap=Math.abs(10-p),x=k=>196+k*33;
 let scene=line([64,209],[676,209],ivory,4);
 for(let i=-2;i<=14;i++)scene+=L([x(i),197],[x(i),221],ivory,3);
 const X=k=>90+k*15;
 let model=L([17,72],[324,72],pale,2);
 for(const [i,k,color] of [[0,10,mint],[1,p,sun]]){
  const y=i?292:125;
  scene+=line([x(0),y],[x(k),y],color,7)+tag([(x(0)+x(k))/2,y+(i?44:-44)],(i?'AC＝':'AB＝')+Math.abs(k),color,116);
  model+=L([X(0),i?95:46],[X(k),i?95:46],i?coral:teal,5)
 }
 for(const [k,n,h] of [[0,'A',0],[10,'B',-1],[p,'C',1]]){
  scene+=dot([x(k),209],10,h===1?sun:mint,ink,2)+label([x(k),209+(h||-1)*36],n);
  model+=dot([X(k),72],5,ink)+T([X(k),h===1?122:21],n,ink,17)
 }
 return {scene,model,value:'C 在 '+p,rows:[['已知 AB','10 厘米'],['当前 AC',Math.abs(p)+' 厘米'],['求 BC',p<0?'10 ＋ '+(-p)+' ＝ '+gap:p<=10?'10 − '+p+' ＝ '+gap:p+' − 10 ＝ '+gap]],
 tip:Math.abs(p)===4?'C 到 A 都是 4 厘米。C 在 A 左边要加，C 在 A、B 之间要减。题目只说在同一直线上，两种都能放。':p>10?'C 到了 B 的右边，最长的是 AC。用 AC 减 AB 得到 BC。':'先找谁在中间，再看哪两段能拼出最长的一段。把 C 移到 −4 和 4，对比两次的结果。'}
}


function ports(v){
 // 东西两站同高，向北看。背向时只有两条反向延长线相交。
 const a=v===4?-45:45,b=[null,-30,0,45,45][v],A=[243,275],B=[477,275];
 const field=(o,t,c)=>L(o,[o[0],o[1]-134],ivory,2,'7 6')+label([o[0],o[1]-155],'北')+sector(...o,64,90-t,90,c,.5)+line(o,pt(...o,t===0?250:298,90-t),c,5);
 let scene=field(A,a,mint);
 if(b!==null)scene+=field(B,b,sun);
 const locate=v===1||v===2;
 if(locate){
  const h=234/(1-Math.tan(b*rad)),p=[243+h,275-h];
  scene+=`<g transform="translate(${xy(p)})">${shadow(0,10,42,9)}<path d="M-27 -4 H30 L15 11 H-15Z" fill="#f26442" stroke="white" stroke-width="2"/><path d="M-5 -8 V-41 L21 -8Z" fill="#fff9d5" stroke="#183848" stroke-width="2"/></g>`;
 }else if(!v)for(const d of [90,170,265])scene+=dot(pt(...A,d,45),10,mint,ink,4);
 else if(v===4){
  const p=[360,392];for(const o of [A,B])scene+=L(o,p,'#ff9472',3,'8 7');
  scene+=label(p,'×','#ff9a77',36);
 }
 for(const [o,n,col] of [[A,'甲',mint],[B,'乙',sun]])scene+=poly([[o[0]-16,303],[o[0]-9,274],[o[0]+9,274],[o[0]+16,303]],ivory,3,ink)+dot(o,10,col,ink,3)+tag([o[0],339],n+'站',col,87);
 const desc=t=>t===null?'未报告':t===0?'正北':'北偏'+(t>0?'东':'西')+Math.abs(t)+'°';
 const X=v===2?118:106,Y=v===2?115:v===4?60:105;
 let model=L([X,Y],[340-X,Y],pale,2);
 for(const [x,name,t,c] of [[X,'甲',a,teal],[340-X,'乙',b,coral]]){
  model+=T([x,Y+16],name,c,15)+dot([x,Y],4,c)+L([x,9],[x,Y],pale,1,'3 3');
  if(t!==null){
   const ray=pt(x,Y,(Y-9)/cos(t),90-t);
   model+=L([x,Y],ray,c,3)
  }
 }
 if(locate){
  const h=(340-2*X)/(1-Math.tan(b*rad));
  model+=dot([X+h,Y-h],5,ink)+T([X+h+23,Y-h+3],'船',ink,15)
 }
 if(v===4)model+=L([X,Y],[170,124],coral,2,'4 4')+L([340-X,Y],[170,124],coral,2,'4 4')+T([170,124],'×',coral,22);
 return {scene,model,value:['只看甲','两站合看','乙看正北','同向','背向'][v],rows:[['从甲看',desc(a)],['从乙看',desc(b)],['能定位吗',locate?'能，两射线相交':!v?'还差一个方向':v===3?'不能，光束平行':'不能，交点在身后']],
 tip:['沿同一束光，船可能近也可能远。再打开乙站，看看哪一点能同时被照到。','从乙看船是北偏西 30°。换到船上回看乙，南北、东西都要换，变成南偏东 30°。','船在乙正北方。乙站的观测线和正北线重合，直接从乙向上找。','两站都朝北偏东 45° 看，方向相同却不在一条线上，光束不会相遇。','虚线是向身后延长的。两站都看北边，南边的交点怎么会是船呢？'][v]}
}
function gauge(a){
 const o=[360,343];
 let scene=sector(...o,300,0,180,'#eefcfb',.88)+sector(...o,125,0,a,'#ffaf21',.5);
 for(let i=0;i<=180;i++){
  scene+=L(pt(...o,299,i),pt(...o,i%10===0?273:i%5===0?282:291,i),ink,i%5===0?2.5:1);
  if(i%10===0)scene+=T(pt(...o,248,i),i,teal,19)+T(pt(...o,204,i),180-i,ink,17)
 }
 scene+=L(o,[672,343],teal,6)+L(o,pt(...o,314,a),coral,4)+dot(o,9,ink,ivory,2)+label([360,381],'O')+label([683,343],'A')+label(pt(...o,328,a),'B',sun);
 for(const t of [0,180,a]){
  const p=pt(...o,248,t),q=pt(...o,204,t);
  scene+=T(p,t,teal,20,'#e9f7ec',6)+T(q,180-t,ink,17,'#e9f7ec',6)
 }
 const model=sector(168,107,68,0,a,teal,.26)+L([168,107],[311,107],teal,4)+L([168,107],pt(168,107,93,a),coral,4)+T([166,128],'O')+T([323,107],'A')+T(pt(168,107,99,a),'B');
 return {scene,model,value:a+'°',rows:[['顶点在中间','∠AOB 或 ∠BOA'],['起始边 OA','看右端从 0 起的那圈'],['张口大小',a+'°　'+(a<90?'锐角':a===90?'直角':'钝角')]],
 tip:a===90?'两圈都指 90°，这次看不出读反了。再转到斜着的那条边试试。':'同一条刻度印着 '+a+' 和 '+(180-a)+'。看 OA 指向哪边的 0，再看张口比直角大还是小。'}
}
function fans(v){
 const a=[0,30,90,120,150].slice(0,Math.min(5,v+3));
 if(v===3)a[4]=120;
 const list=[...new Set(a)],pairs=[];
 list.forEach((m,i)=>list.slice(i+1).forEach((n,j)=>pairs.push([i,i+j+1,n-m])));
 const o=[330,321];
 let scene='';
 for(const [i,t] of list.entries()){
  scene+=sector(...o,264,t-1.3,t+1.3,mint,.32)+line(o,pt(...o,264,t),i===0?sun:mint,4)+label(pt(...o,294,t),v===3&&i===3?'D、E':'ABCDE'[i])
 }
 scene+=dot(o,9,sun)+label([330,361],'O')+tag([512,70],pairs.length+' 个角',sun,146);
 let model='';
 for(let i=0;i<pairs.length;i++){
  const [j,k,d]=pairs[i],x=15+(i%4)*79,y=13+41*Math.floor(i/4);
  model+=rect(x,y,72,36,d===90?'#ffdda1':'#d8efe7',5)+T([x+36,y+17],'∠'+'ABCDE'[j]+'O'+'ABCDE'[k],ink,16)
 }
 return {scene,model,value:list.length+' 条射线',rows:[['相邻小角',list.length-1+' 个'],['两边配对',steps(list.length-1).map(i=>list.length-i-1).join('＋')+' ＝ '+pairs.length+' 个'],['其中直角',pairs.filter(p=>p[2]===90).length+' 个']],
 tip:v===3?'OE 和 OD 方向重合，只算一条边。字母多了，角的个数没变。':'以 OA 开头，先配 OB，再配 OC。大角包着小角，也要算一次。共用顶点时只写 ∠O，别人猜不出是哪一个。'}
}
function hands(u){
 // 一格＝1/11 分，角速度差 11/2 度每分钟。两次 45° 都能精确停靠。
 const m=u/11,short=120+m/2,long=6*m,d=Math.abs(u/2-120),a=Math.min(d,360-d),o=[351,206],s=90-short,l=90-long;
 const time=u%11?'第 '+u+'/11 分':u===660?'5:00':'4:'+String(u/11).padStart(2,'0');
 let scene=shadow(360,383,197,24)+dot(o,189,'#17333c',ivory,4)+dot(o,181,'#fff9e8',sun,3);
 for(let i=0;i<60;i++){
  const b=90-i*6;
  scene+=L(pt(...o,170,b),pt(...o,i%5?162:154,b),ink,i%5?1:4);
  if(i%5===0)scene+=T(pt(...o,132,b),i/5||12,ink,24)
 }
 const e=s+((l-s+540)%360-180);
 scene+=sector(...o,88,s,e,coral,.25)+L(o,pt(...o,103,s),teal,13)+L(o,pt(...o,153,l),coral,7)+dot(o,12,ink);
 const x=n=>26+n*288/660,model=L([26,116],[314,116],pale,2)+L([26,56],[x(240),116],teal,3)+L([x(240),116],[x(600),26],teal,3)+L([x(600),26],[314,41],teal,3)+L([26,93.5],[314,93.5],coral,2,'4 6')+T([37,78],'45°',coral,14)+dot([x(u),116-a*.5],6,coral,ink,1)+T([58,131],'4 时')+T([291,131],'5 时');
 return {scene,model,value:time,rows:[['每分追近','6° − 0.5° ＝ 5.5°'],['走过差值','|5.5t − 120| ＝ '+d+'°'],['较小夹角',d>180?'360° − '+d+'° ＝ '+a+'°':a+'°']],
 tip:a===45?'相差 45° 时，分针可能落后，也可能领先。两次分别要追 75° 和 165°，各除以 5.5，得到 150/11 分和 30 分。':d>180?'两针相差超过半圈，要从另一边量。t 是从 4 点起经过的分钟数。':'刚到 4 点，时针领先 120°。图上橙色虚线和绿线碰了两次，分针先追上再超过，夹角都能是 45°。'}
}


function sideAngles(v){
 const first=v<2?80:130,other=v<2?25:70;
 const same=v%2===0,signed=same?other:-other,d=first-signed,small=Math.min(d,360-d);
 function draw(mini){
  const o=mini?[157,72]:[354,212],r=mini?57:162;
  let h=dot(o,r*1.13,mini?'#e1f1e9':'#08222edb',mini?pale:ivory,2);
  for(let i=0;i<36;i++)h+=L(pt(...o,r*1.02,i*10),pt(...o,r*1.09,i*10),mini?pale:ivory,1.5);
  h+=sector(...o,r*.62,0,first,mini?teal:mint,.21)+sector(...o,r*.38,0,signed,mini?coral:sun,.4)+arc(o,r*.86,first,signed+(d>180?360:0),mini?coral:'#ff956e',mini?4:8);
  for(let [i,a] of [0,first,signed].entries()){
   const c=(mini?[ink,teal,coral]:[ivory,mint,sun])[i];
   h+=L(o,pt(...o,r*1.01,a),c,mini?3:6)+T(pt(...o,r*(mini?1.08:1.21),a),'ABC'[i],c,mini?15:24,mini?'white':ink,4)
  }
  h+=dot(o,mini?4:11,mini?ink:ivory)+T([o[0]-r*.19,o[1]+r*.17],'O',mini?ink:ivory,mini?14:21);
  return h
 }
 return {scene:draw(false)+tag([116,62],same?'同侧':'两侧',sun,99)+tag([596,365],'较小角 '+small+'°',ivory,173),model:draw(true),value:same?'同侧':'两侧',rows:[['读两角',first+'° 和 '+other+'°'],[same?'同侧相减':'两侧相加',first+'° '+(same?'−':'＋')+' '+other+'° ＝ '+d+'°'],['∠BOC',d>180?'360° − '+d+'° ＝ '+small+'°':small+'°']],
 tip:d>180?'红弧走的是较短的一边。130° 加 70° 得 200°，所以较小角还要用一整圈减去 200°。':'把 OA 当分界线。题目只给两个角的度数，没说 B、C 在哪一边。挪到另一侧，看看答案变不变。'}
}
function rules(v){
 const [a,b]=[[45,30],[45,-30],[45,-60],[45,60]][v],o=[317,205];
 const tip1=pt(...o,202,a),tip2=pt(...o,200,b),side2=pt(...o,200*cos(b),0);
 // 第一把直角在弧边投影处，第二把的直角在底边上。
 const side1=[tip1[0],o[1]];
 let scene=poly([o,side1,tip1],'#55f2dfbb',4,mint)+poly([o,side2,tip2],'#ffbd45a9',4,sun);
 scene+=L(o,[622,205],ivory,3,'6 6')+L(o,tip1,mint,6)+L(o,tip2,sun,6)+dot(o,8,ivory);
 scene+=arc(o,81,a,b,ivory,5)+label([227,205],Math.abs(a-b)+'°')+label([o[0]-28,o[1]+31],'O');
 for(const [p,color,txt] of [[tip1,mint,'45°'],[tip2,sun,Math.abs(b)+'°']])scene+=label([p[0]+29,p[1]],txt,color,22);
 const model=sector(160,79,54,a,b,coral,.22)+L([160,79],[289,79],pale,2,'5 4')+L([160,79],pt(160,79,84,45),teal,4)+L([160,79],pt(160,79,73,b),coral,4)+T([84,74],b>0?'相减':'相加');
 return {scene,model,value:Math.abs(a-b)+'°',rows:[['两块三角尺','45° 和 '+Math.abs(b)+'°'],['对齐后',b>0?'同侧，量差':'两侧，求和'],['两斜边夹角',Math.max(a,Math.abs(b))+'° '+(b>0?'−':'＋')+' '+Math.min(a,Math.abs(b))+'° ＝ '+Math.abs(a-b)+'°']],
 tip:v===0||v===3?'15° 可以有两种拼法。把 30° 换成 60°，这次谁的张口更大？':'两把尺的顶点要重合，各取一条边对准白色虚线。另一条边分列两侧，把两块角加起来。'}
}
function splitLight(a){
 // OA、OB 固定为 120°。OP 先在内，越过 OB 后转到外部。
 const b=120,m=a/2,n=(a+b)/2,d=Math.abs(a-b),diff=Math.abs(m-n);
 const draw=mini=>{
  const p=mini?[157,103]:[350,300],r=mini?84:247;
  let h=sector(...p,r*.78,0,a,mini?teal:mint,.25)+sector(...p,r*.93,a,b,mini?coral:sun,.28);
  for(let [i,deg] of [0,b,a,m,n].entries()){
   const color=(mini?[ink,ink,ink,teal,coral]:[ivory,ivory,ivory,mint,sun])[i];
   h+=L(p,pt(...p,r*(i===2?1.02:.89),deg),color,i===2?(mini?3:6):(mini?2:4),i===2?'6 5':'');
   const dist=(i===2?1.09:(i===4?.73:.97))*r;
   if(!(a===120&&(i===2||i===4)))h+=T(pt(...p,dist,deg),a===120&&i===1?'B、P、N':'ABPMN'[i],color,mini?13:23,mini?'white':ink,4);
  }
  return h+dot(p,mini?4:9,mini?ink:ivory)+arc(p,r*.34,m,n,mini?coral:'#ff915e',mini?3:6)+T([p[0],p[1]+(mini?18:36)],'O',mini?ink:ivory,mini?16:23)
 };
 return {scene:draw(false),model:draw(true),value:'OP 转 '+a+'°',rows:[['∠MOP',a+'° ÷ 2 ＝ '+m+'°'],['∠PON',d===0?'两边重合，按 0° 画':d+'° ÷ 2 ＝ '+d/2+'°'],['∠MON',m+'° '+(a<=b?'＋':'−')+' '+d/2+'° ＝ '+diff+'°']],
 tip:a===b?'OP 和 OB 重合时，第二束光缩到零。看它前后两个位置，夹角仍是 60°。':a<b?'两条平分线在 OP 两侧，两个半角要相加。总角是 120°，所以夹角一直是 60°。':'OP 已经转到 OB 外，两条平分线都在 OP 同一侧。两个半角重叠了，要用大半角减小半角。'}
}
function adjust(v){
 // 每格是 1′ 或 1″，进位、退位前后保持总量相同。
 const [question,total,split,unit,top,low,tip]=[
  ['0.4° ＝ ？′',24,'0.4 × 60 ＝ 24','度换分','0.4°','24′','把一度分成 60 格。0.4 度是整条的十分之四，占 24 格。'],
  ['12″ ＝ ？′',12,'12 ÷ 60 ＝ 0.2','秒换分','12″','0.2′','12 秒只占 1 分的五分之一。注意角的分和秒也要按 60 进位。'],
  ['35°28′ ＋ 24°47′',75,'28′ ＋ 47′ ＝ 75′','相加','59°75′','60°15′','先把 75 分里的 60 分打成一包，送到度那一栏。59 度要跟着变成 60 度。'],
  ['32°18′ − 14°46′',78,'32°18′＝31°78′','借位','78′ − 46′','17°32′','18 分不够减。从 32 度借走 1 度换成 60 分，原来的 18 分也要留着。'],
  ['21°17′ × 5',85,'17′ × 5 ＝ 85′','乘法','105°85′','106°25′','度和分都要乘 5。85 分换成 1 度 25 分，还得把 1 度加回去。'],
  ['360° ÷ 7',180,'余 3° ＝ 180′','除法','每份 51° 多','约 51°26′','360 除以 7，商 51 余 3。余下的 180 分再分成七份，约 25.71 分，精确到分要进一。']
 ][v];
 const unit2=v===1?'″':'′',num=total%60,n=Math.floor(total/60);
 let scene=rect(63,29,595,360,'#0d2e36eb',20,ivory,2)+T([360,77],question,ivory,32);
 for(let k=0;k<3;k++){
  const base=136+59*k;
  for(let j=0;j<60;j++)scene+=rect(111+j*8.35,base,6.5,31,j+60*k<total?(k<n?mint:sun):'#39575d',1.5);
  scene+=T([360,base-12],Math.min(60,Math.max(0,total-60*k))+' '+unit2,ivory,19);
 }
 scene+=T([360,340],split,sun,27);
 let model=dot([76,70],50,'#d5efe5',teal,2)+(num?sector(76,70,49,90-6*num,90,teal,.45):dot([76,70],49,'#79c6ac'));
 for(let i=0;i<60;i++)model+=L(pt(76,70,49,i*6),pt(76,70,i%5===0?42:46,i*6),ink,1.3);
 model+=T([76,70],(num||60)+unit2,ink,19)+T([230,36],'1° ＝ 60′',teal,19)+T([230,71],'1′ ＝ 60″',teal,19)+T([230,106],n?'满了 '+n+' 整行':'还没满一行',coral,16);
 return {scene,model,value:unit,rows:[['看单位',question],['先算',top],['整理后',low]],tip}
}


function equalTurn(v){
 const half=v>=3,full=half?180:90,a=[32,52,70][v%3];
 const rem=full-a;
 function draw(s){
  let h='';
  for(let j=0;j<2;j++){
   const x=s?86+164*j:190+336*j,y=s?92:259,r=s?62:144;
   const from=j?180:0,sign=j?-1:1,edge=from+sign*a,to=from+sign*full;
   const p=[x,y],c=s?teal:mint,g=s?coral:sun;
   h+=sector(x,y,r,from,edge,c,.5)+sector(x,y,r,edge,to,g,.43);
   for(let deg of [from,edge,to])h+=L(p,pt(x,y,r*1.05,deg),s?ink:ivory,s?2:4);
   h+=dot(p,s?3:8,s?ink:ivory)+T(pt(x,y,r*.73,(from+edge)/2),a+'°',s?ink:ivory,s?13:23,s?'#ffffffac':ink,s?2:5)+T(pt(x,y,r*.75,(edge+to)/2),j?'②':'①',s?ink:ivory,s?15:24,s?'white':ink,s?2:4);
   h+=T([x,y+(s?25:54)],j?'右侧':'左侧',s?ink:ivory,s?15:23,s?'none':ink,4)
  }
  return h
 }
 return {scene:draw(false),model:draw(true),value:half?'补角':'余角',rows:[['两块绿色角','都是 '+a+'°'],['两边各剩',full+'° − '+a+'° ＝ '+rem+'°'],['所以','∠1 ＝ ∠2']],
 tip:'把两张图翻个面再比较。两边都是从'+(half?'平角':'直角')+'里拿走同样大的角，剩下的当然一样大。换成一个直角、一个平角就不行了。'}
}
function ratio(a){
 const c=90-a,s=180-a,gap=4*c-s;
 const g=small=>{
  const x=small?46:98,k=small?1.48:3.04,w=small?27:52,y=small?27:115,z=small?92:240;
  let b='';
  for(const [Y,n,l] of [[y,s,'补角'],[z,c*4,'4 份']]){
   b+=T([x-(small?24:50),Y+w/2],l,small?ink:ivory,small?15:22,small?'none':ink,5);
   b+=rect(x,Y,n*k,w,Y===y?'#ffc467':'#82edd0',small?4:9,small?ink:ivory,2);
   b+=L([x+s*k,y-18],[x+s*k,z+w+15],small?coral:'#ff9871',small?2:4,'5 4');
  }
  b+=T([x+s*k/2,y+w/2],s+'°',ink,small?15:24);
  for(let i=0;i<4;i++)b+=L([x+i*c*k,z],[x+i*c*k,z+w],ink,2)+T([x+(i+.5)*c*k,z+w/2],small?(c<20?'':c):c+'°',ink,small?12:19);
  if(!small)b+=tag([360,368],!gap?'刚好一样长':gap>0?'四份余角多了 '+gap+'°':'四份余角少了 '+(-gap)+'°',sun,236);
  return b
 };
 return {scene:g(false),model:g(true),value:a+'°',rows:[['一份余角','90° − '+a+'° ＝ '+c+'°'],['四份余角','4 × '+c+'° ＝ '+4*c+'°'],['一个补角','180° − '+a+'° ＝ '+s+'°']],
 tip:gap?'拖到两条纸带一样长。这里的“一份”是余角，别拿原角去乘 4。想一想，补角比余角多多少度？':'补角比余角多 90°，正好多出三份。90° ÷ 3 ＝ 30° 是余角。原角还得再算一步，90° − 30° ＝ 60°。'}
}
function stars(v){
 const count=v<2?5:6,jump=v===0?1:2,seq=v===0?[0,1,2,3,4,0]:v===1?[0,2,4,1,3,0]:[0,2,4,0];
 const draw=s=>{
  const x=s?170:352,y=s?72:207,r=s?60:169;
  const at=k=>pt(x,y,r,90-360*k/count),o=[x,y],g=s?teal:mint,b=s?coral:sun;
  let h=dot(o,r,s?'#e4f2ed':'#092c3cba',s?pale:ivory,2);
  for(let i=0;i<count;i++){
   h+=L(o,at(i),s?pale:'#fdfff88c',s?1:2,'4 6');
   if(!s)h+=label(pt(x,y,r+24,90-360*i/count),i+1)
  }
  h+=sector(x,y,r*.34,90-360/count,90,g,.5);
  for(const j of v===3?[0,1]:[0])for(let i=1;i<seq.length;i++)h+=L(at(seq[i-1]+j),at(seq[i]+j),j?g:b,s?2.5:6);
  for(let i=0;i<count;i++)h+=dot(at(i),s?4:9,s?ink:ivory,ink,1);
  return h
 };
 return {scene:draw(false),model:draw(true),value:count+' 个点',rows:[['平均分一圈','360° ÷ '+count+' ＝ '+360/count+'°'],['每次跨过',jump+' 个间隔'],['连线顺序',seq.map(n=>n+1).join('→')+(v===3?'，2→4→6→2':'')]],
 tip:['挨着连，得到的是五边形。试试每次跳过一个点，直到回到起点。','72° 是相邻两点在圆心处的夹角。画星星时一次走两格，跨过 144°。','怎么才画三条边就回来了？偶数号的点都没碰过。','从 2 号点再走一次，两组三角形就都齐了。想想看，为什么五个点时能一次连完？'][v]}
}


function tetra(f){
 // The equilateral base has circumradius 1. Each apex rotates about the opposite edge, never stretching the paper.
 const alpha=f*Math.acos(-1/3)/100;
 const base=steps(3).map(i=>[cos(270+120*i),sin(270+120*i),0]);
 const faces=[{v:base,color:4}],tips=[];
 for(let i=0;i<3;i++){
  const [x,y]=base[i],q=-.5-1.5*Math.cos(alpha);
  const top=[x*q,y*q,1.5*Math.sin(alpha)];tips.push(top);
  faces.push({v:[base[(i+1)%3],base[(i+2)%3],top],color:i})
 }
 const project=camera(faces,projector(12+f*.005,87-f*.58),[360,178,510,299,176]);
 const view=p=>project(p).slice(0,2);
 let scene=shadow(360,321,240,33);
 const shown=faces.map(face=>({...face,v:face.v.map(project)})).sort((a,b)=>mean(a.v)[2]-mean(b.v)[2]);
 for(const face of shown)scene+=poly(face.v.map(p=>p.slice(0,2)),'url(#paint'+face.color+')',3,ivory);
 for(let i=0;i<3;i++)scene+=L(view(base[i]),view(base[(i+1)%3]),ink,2.5,'7 6');
 for(const p of tips)scene+=dot(view(p),9,'#f56037',ivory,3);
 scene+=tag([360,382],f===100?'三个角碰在同一点':'沿三道折痕向上折',sun,250);
 const a=[170,7],b=[96,135],c=[244,135],p=mean([a,b]).slice(0,2),q=mean([b,c]).slice(0,2),r=mean([a,c]).slice(0,2);
 let model=poly([a,p,r],'#ffd369',2,ink)+poly([p,b,q],'#77fada',2,ink)+poly([q,c,r],'#88cfff',2,ink)+poly([p,q,r],'#f7f5dc',2,ink)+T([170,92],'底',ink,16);
 for(const z of [a,b,c])model+=dot(z,5,coral);
 return {scene,model,value:'折起 '+f+'%',rows:[['压出折痕','连接三边的中点'],['三角形的面','1 ＋ 3 ＝ 4 个'],['合拢后','4 个顶点，6 条棱']],
 tip:f<80?'把中间倒着的三角形留下做底。外侧三片各沿着一条边折起来，追踪三个小红点。':'红点最终合成一个顶点。底下有三条棱，往上再接三条，总共六条。别把合起来的边数两次。'}
}
function cutting(v){
 const f=100-v,fs=boxFaces(f);
 const cam=camera(fs,projector(27,29+.50*v),[360,185,526,306,185]);
 const point=p=>cam(p).slice(0,2);
 let scene=shadow(360,335,245,30)+paint(fs,cam);
 const hinges=fs[0].v.map((p,i)=>[p,fs[0].v[(i+1)%4]]).concat([[fs[1].v[2],fs[1].v[3]]]);
 for(const [a,b] of hinges)scene+=L(point(a),point(b),ink,9)+L(point(a),point(b),mint,5,'8 6');
 scene+=tag([360,380],'绿虚线是保留的折缝',mint,265);
 let model='';
 const positions=[[0,0],[0,-1],[0,1],[-1,0],[1,0],[0,-2]];
 for(const [i,[x,y]] of positions.entries())model+=rect(54+32*x,72+32*y,32,32,colors[i][0],1,ink);
 for(const [x,y] of [[0,-1],[0,1],[-1,0],[1,0],[0,-3]])model+=dot([70+x*16,88+y*16],4.5,teal,'white',1);
 model+=T([232,35],'六面连成一片')+T([232,72],'留 5 条折缝',teal,19)+T([232,111],'剪开 7 条棱',coral,19);
 return {scene,model,value:'展开 '+v+'%',rows:[['原有棱数','4 ＋ 4 ＋ 4 ＝ 12'],['保留折缝','6 − 1 ＝ 5 条'],['剪开','12 − 5 ＝ 7 条']],
 tip:'把 1 号当第一块。四面各留一条折缝接上，6 号再靠一条接到 2 号。每多接一面，恰好多留一条折缝。'}
}
function parts(v){
 const four=v>=2,n=four?4:3,start=four?1:0,right=v%2===1?start+2:n,total=four?15:18;
 const unit=total/(n-start),names=four?'AMNPB':'AMNB';
 function draw(s){
  const y=s?71:210,x=i=>(s?32:86)+i*(s?276:548)/n,w=s?2.5:6;
  let h=rect(x(0)-12,y-(s?14:28),x(n)-x(0)+24,s?28:56,'#ffde98',6,ink,2);
  for(let j=0;j<=n;j++){
   h+=L([x(j),y-(s?20:37)],[x(j),y+(s?20:37)],ink,w);
   h+=T([x(j),y-(s?29:62)],names[j],s?ink:ivory,s?15:26,s?'none':ink,4);
   if(j<n)h+=T([(x(j)+x(j+1))/2,y],unit+(s?'':' 厘米'),ink,s?15:22)
  }
  for(const [j,at,g,val] of [[n,y-(s?46:113),s?teal:mint,total],[right,y+(s?33:80),s?coral:sun,unit*(right-start)]]){
   h+=L([x(start),at],[x(j),at],g,w);
   for(const i of [start,j])h+=dot([x(i),at],s?4:9,g);
   h+=T([(x(start)+x(j))/2,at+(at<y?-1:1)*(s?16:36)],names[start]+names[j]+'＝'+val,g,s?15:25,s?'white':ink,4)
  }
  return h
 }
 return {scene:draw(false),model:draw(true),value:n+' 等分',rows:[['已知长度',names[start]+'B＝'+total+' 厘米'],['一份',total+' ÷ 3 ＝ '+unit+' 厘米'],['取两份',names[start]+names[start+2]+' ＝ '+unit+' × 2 ＝ '+unit*2]],
 tip:four?'整条木料分四份，可 15 厘米量的是 MB，只有三份。MP 只占其中两份。':'M、N 是三等分点。先数相邻两点之间的空格，从 A 到 N 经过两格。'}
}
function duel(t){
 const a=t*10,b=120-t*5,d=Math.abs(a-b);
 function draw(s){
  const o=s?[139,114]:[302,334],r=s?87:265;
  const p=(angle,f=1)=>pt(...o,r*f,angle);
  const g=s?teal:mint,k=s?coral:sun,c=s?ink:ivory;
  let h=sector(...o,r,0,120,s?teal:ivory,.13)+sector(...o,r*.56,a,b,k,.4);
  h+=L(o,p(0),c,s?2:4)+L(o,p(120),c,s?2:4)+arc(o,r*.96,0,a||.001,g,s?2:5)+arc(o,r*.86,120,b===120?119.999:b,k,s?2:5);
  for(const [deg,col,rr,n] of [[a,g,.98,'P'],[b,k,.7,'Q']]){
   h+=L(o,p(deg,rr),col,s?3:6)+dot(p(deg,rr),s?4:9,col)+T(p(deg,rr+(s?-.16:.09)),n,col,s?14:24,s?'white':ink,5)
  }
  h+=dot(o,s?4:8,c)+T([o[0],o[1]+(s?15:33)],'O',c,s?15:24);
  return h+(s?T([271,49],'夹角')+T([271,81],d+'°',teal,25):tag([578,85],d+'°',sun,127))
 }
 return {scene:draw(false),model:draw(true),value:t+' 秒',rows:[['OP 逆时针','10° × '+t+' ＝ '+a+'°'],['OQ 顺时针','120° − '+5*t+'° ＝ '+b+'°'],['较小夹角',Math.max(a,b)+'° − '+Math.min(a,b)+'° ＝ '+d+'°']],
 tip:t===8?'两束光重合了。题目说 OP 转到 120° 才停，两束光还要继续转 4 秒。':d===30?'每秒相对转过 15°，相遇前 2 秒、相遇后 2 秒都相差 30°。所以是第 6 秒和第 10 秒。':'两束光迎面转，合起来每秒转 15°。先找重合时刻，再向前和向后各拨两秒。'}
}

const sequence='box blocks stacks tent hat pyramid printer spin beam posts cross copy park wrap sum parts mid twin run stop turn gauge fans units clock hands compass ports side tools lights split duel ruler corner equal ratio star cut'.split(' ');
const scenes=[
 ['box','球馆','折球盒','6.1.1','折起纸盒，谁会挨着 1 号？','把 1 号面当作盒底。拖动纸板，看 6 号面最后落在哪儿。','club',0,100,1,47,[[0,'铺平'],[50,'折一半'],[100,'合上盖']],box,'展开图','原同步训练 · 正方体的展开图','a4','1-4'],
 ['blocks','积木台','转积木','6.1.1','明明有三块，怎么只看见两格？','底层并排两块，左边再叠一块。正面、左面、上面各能看到几格？','bench',0,180,1,32,[[0,'正面'],[90,'左面'],[180,'上面']],blocks,'从不同方向看','原同步训练 · 从不同方向看立体图形','cube','2-5'],
 ['printer','创客室','打印零件','6.1.2','一个亮点，怎么变出立体零件？','把喷嘴看作一个点。慢慢拖过三个阶段，观察每次多了哪个方向。','base',0,100,1,78,[[0,'点'],[20,'拉线'],[60,'铺面'],[100,'叠层']],printer,'点、线、面、体','原同步训练 · 点动成线、线动成面、面动成体','',''],
 ['beam','训练场','调灯架','6.2.1','把灯换到另一头，还是原来的射线吗？','黄点是端点。分别看横杆、从 A 发光、从 B 发光和两端延长的情况。','stadium',0,3,1,1,[[0,'横杆'],[1,'从 A 照'],[2,'从 B 照'],[3,'两头延长']],beam,'直线、射线、线段','原同步训练 · 直线、射线、线段','ray','2-19'],
 ['park','公园','选近路','6.2.2','先去 C 点，再到球场，会绕远吗？','把弯道、折线和直路叠起来。试着把 C 移到直路上。','path',0,100,1,68,[[100,'远离直路'],[45,'靠近直路'],[0,'走到线上']],park,'两点之间的距离','原同步训练 · 两点之间线段最短','leaf',''],
 ['mid','木工台','移夹子','6.2.2','离 B 四厘米，夹子能放在哪儿？','A 到 B 长 12 厘米，夹子 C 可沿直线移动。M 始终在 AC 的正中间。求 BM。','bench',6,18,1,8,[[8,'B 左侧 4 厘米'],[12,'移到 B'],[16,'B 右侧 4 厘米']],midpoint,'中点与分类','模拟卷二 · 第 19 题（2）','b19.2','2-19'],
 ['run','田径场','追踪间距','6.2.2','两个人相距 4 格，只出现一次吗？','P 从 −6 每秒向右跑 3 格，Q 从 10 每秒向左跑 1 格。相遇后都不停。','stadium',0,8,.25,1,[[0,'起跑'],[3,'3 秒'],[4,'相遇'],[5,'5 秒'],[8,'8 秒']],runners,'动点与距离','模拟卷一 · 第 23 题','','1-23'],
 ['clock','训练室','拨钟表','6.3.1','三点半，两根针真的成直角吗？','从 3 点开始拨动分针。看短针和红虚线之间的空隙。','book',0,30,1,30,[[0,'3:00'],[15,'3:15'],[30,'3:30']],clock,'钟面上的角','原同步训练 · 钟表上 3 点 30 分的夹角','',''],
 ['compass','江边','找灯塔','6.3.1','两束灯光之间有多大的角？','从同一点看，灯塔 A 在北偏东 35°，B 在南偏东 25°。试着改变 B 的方向。','river',15,75,1,25,[[15,'偏东 15°'],[25,'原题 25°'],[65,'偏东 65°']],compass,'方位角','模拟卷二 · 第 12 题','compass','2-12'],
 ['lights','球场','分灯光','6.3.2','两盏灯一起转，夹角会变吗？','A、O、B 在一条直线上。沿 OC 分区，OM、ON 各平分一边。拖动白线。','stadium',30,150,2,68,[[30,'30°'],[68,'原题 68°'],[90,'90°'],[150,'150°']],lights,'平角与平分线','模拟卷一 · 第 20 题','pair','1-20'],
 ['corner','乒乓球台','调落点','6.3.3','同一个角，余角和补角差多少？','从球台底边中点 O 看落点。向右的底边和中线垂直，拖动落点看夹角。','club',30,60,1,37,[[30,'30°'],[37,'原题 37°'],[45,'45°'],[60,'60°']],corner,'余角与补角','原同步训练 · 余角与补角','pair',''],
 ['ruler','手作台','转三角板','6.3.2','转到哪一秒，ON 离中线差 20°？','OC 平分 120°。三角板两边相差 30°，OM 从 OA 出发，每秒转 5°，ON 到 OB 就停。','bench',0,18,1,4,[[0,'起点'],[2,'2 秒'],[6,'6 秒'],[10,'10 秒'],[18,'终点']],ruler,'动态角的分类','模拟卷二 · 第 23 题','outer','2-23'],
 ['stacks','仓库','搭货架','6.1.1','两张图没变，怎么能多放三箱？','俯视有五个位置，正面三列高 2、3、1。每个位置先放一箱，往上加，不能悬空。','base',5,11,1,7,[[5,'铺底层'],[8,'刚够高'],[9,'藏一箱'],[11,'填满']],stacks,'由视图倒推','模拟卷二 · 第 5 题（拓展最多）','cube','2-5'],
 ['tent','露营地','数支架','6.1.1','搭平顶和尖顶，各要多少根杆？','每条棱用一根杆，每个顶点装一个接头。换底面，看看两种帐篷的骨架怎么变。','path',3,10,1,4,[[3,'三边'],[4,'四边'],[6,'六边'],[10,'十边']],tent,'棱柱和棱锥','原同步训练 · 三棱柱与十棱柱','',''],
 ['hat','手作台','拆派对帽','6.1.1','尖帽子剪开，真会变成三角形？','沿帽尖到帽口的一条直线剪开，在桌上慢慢摊平。看绿色的帽口能不能拉直。','bench',0,100,1,25,[[0,'戴起来'],[50,'剪开'],[100,'摊平']],cap,'圆锥侧面展开','本章课件 · 生日帽与圆锥','',''],
 ['spin','创客室','转纸片','6.1.2','同一根转轴，为什么一边有尖顶？','用竖直的边做轴，转动长方形和直角三角形。看两张纸片分别扫过了怎样的空间。','bench',0,360,5,105,[[0,'纸片'],[90,'四分之一圈'],[180,'半圈'],[360,'一周']],spinner,'面动成体','原同步训练 · 旋转纸片','',''],
 ['posts','田径场','连标桩','6.2.1','四根标桩之间，只有三条线段？','标桩排成一条直线。起点和终点可以隔着几根桩，弧线帮你看清选了哪两个端点。','stadium',3,6,1,4,[[3,'三根'],[4,'四根'],[5,'五根'],[6,'六根']],posts,'数线段','原同步训练 · 同一直线上的点','ray',''],
 ['cross','创客室','交叉光线','6.2.1','五条光线一定有十个交点吗？','把每条光轨看成一条向两头延伸的直线。先逐条加，再试试平行或三线穿过同一点。','base',0,5,1,2,[[0,'两条'],[2,'四条'],[3,'五条'],[4,'平行'],[5,'共点']],crossings,'直线交点','模拟卷二 · 第 10 题','','2-10'],
 ['copy','木工台','搬长度','6.2.2','没有刻度，怎么截出一样长的木条？','在射线上从 C 开始截一段 CD，让它和 AB 一样长。圆规负责搬长度，直尺负责画直线。','bench',0,100,1,0,[[0,'量 AB'],[45,'落在 C'],[74,'画弧'],[100,'找 D']],divider,'尺规作线段','原同步训练 · 作一条线段等于已知线段','sticks','1-19'],
 ['sum','木工台','滑卡扣','6.2.2','卡扣离 A 四厘米，离 B 多远？','A、B 相距 10 厘米。卡扣 C 在直线 AB 上，试着放在 A 的两边，再移到 B 以外。','bench',-4,14,1,4,[[-4,'A 左边'],[4,'AB 之间'],[10,'碰到 B'],[14,'越过 B']],lineParts,'线段和差','原同步训练 · 同一直线上的三点','b19.2','1-19'],
 ['twin','装备间','拉双扣','6.2.2','拉着 P 跑，两个中点会靠近吗？','A、B 在直尺的 0 和 12。上扣 M 始终平分 AP，下扣 N 始终平分 BP。拖动拉环 P。','bench',-6,18,1,5,[[-6,'A 左边'],[0,'到 A'],[6,'正中'],[12,'到 B'],[18,'B 右边']],twin,'两个中点','原推理课 · 两个中点的间距','sticks','2-19'],
 ['stop','创客室','到站停车','6.2.2','第 9 秒，快车还在往前走吗？','一条 24 厘米的导轨。P 从左每秒走 3 厘米，Q 从右每秒走 1 厘米，各自到对端就停。M 是两车的中点。','base',0,24,1,6,[[3,'3 秒'],[6,'相遇'],[8,'P 停'],[9,'9 秒'],[12,'12 秒']],stops,'动点与停时','原推理课 · 相遇之后谁先停','','1-23'],
 ['turn','田径场','折返跑','6.2.2','同一个脚印，为什么要看两次表？','从 A（0）出发，每秒跑 3 格，到 B（12）右边的 C 折返。要让 PA＝3PB 恰好出现三次，C 放哪儿？','stadium',15,24,3,15,[[15,'没到 18'],[18,'刚好到'],[21,'超过 18'],[24,'再跑远点']],turn,'折返与计次','模拟卷二 · 第 22 题','','2-22'],
 ['wrap','球馆','绕彩带','6.2.2','绕纸筒两圈，怎样贴彩带最省？','纸筒高 8 厘米，底面周长 12 厘米。从 A 沿侧面同向绕两圈，到正上方 B。先摊开，再上下移接缝上的黄点。','club',0,180,1,40,[[0,'卷起来'],[100,'两圈'],[120,'过 6 厘米'],[140,'过 4 厘米'],[160,'过 2 厘米']],wrapper,'展开与最短路径','原推理课 · 蚂蚁绕圆柱两周','leaf',''],
 ['gauge','手作台','量角器','6.3.1','同一条刻度，读 60° 还是 120°？','量角器中心对准 O，底边 OA 向右。拖动 OB，试着从 OA 指向的 0 开始读。','bench',10,170,10,60,[[30,'30°'],[60,'60°'],[90,'90°'],[120,'120°'],[150,'150°']],gauge,'角的读写与度量','原基础课 · 角的读写、量角器','',''],
 ['fans','训练馆','数灯束','6.3.1','四束光，真的只能夹出三个角？','从同一点 O 出发，取两条不同射线组成一个角。最后把 E 移到 D 上，看看还能数几个。','stadium',0,3,1,1,[[0,'三束'],[1,'四束'],[2,'五束'],[3,'重合']],fans,'数角与重合','原角度课 · 把漏掉的角找回来','',''],
 ['hands','训练室','追时针','6.3.1','四点到五点，夹角 45° 有几次？','时针在前，分针追上再超过它。图上的绿线记录较小夹角，拖动滑条找两次 45°。','book',0,660,1,200,[[0,'4:00'],[150,'第一次'],[240,'重合'],[330,'第二次'],[616,'4:56']],hands,'钟面上的两个解','原角度课 · 钟面上还有一个解','',''],
 ['ports','江边','两站找船','6.3.1','看到两束光交叉，就能找到船？','甲在乙的正西方。两站同时看同一艘船，图上方是北。试试只开一站、两站合看，再换方向。','river',0,4,1,0,[[0,'只开甲'],[1,'开乙'],[2,'乙看北'],[3,'同向'],[4,'背向']],ports,'双观测点方位','原角度课 · 两座灯塔找船','compass','2-12'],
 ['units','测量台','换刻度','6.3.1','换算角度，为什么要凑满 60？','每行 60 小格，单位跟着题目换。先看一整行能换什么，再把余下的格子留下。','book',0,5,1,2,[[0,'度→分'],[1,'秒→分'],[2,'加'],[3,'减'],[4,'乘'],[5,'除']],adjust,'度分秒与运算','原同步训练、角度乘除与卷二第 11 题','minutes','2-11'],
 ['side','训练馆','转探照灯','6.3.2','只给两个角，灯光夹角能确定吗？','从白线 OA 看，OB、OC 离它各有多远？让 C 换边，观察红弧表示的较小角。','stadium',0,3,1,0,[[0,'同侧'],[1,'两侧'],[2,'换大角'],[3,'跨半圈']],sideAngles,'角的位置分类','原角度课 · 角的和差先看位置','outer','2-23'],
 ['tools','手作台','拼三角尺','6.3.2','手里没有 15° 的尺，怎样画出来？','把两把三角尺的一个顶点都放在 O，一边沿白线重合。换个摆法，看另外两边张开多大。','bench',0,3,1,0,[[0,'45 和 30'],[1,'翻到下方'],[2,'换成 60'],[3,'再找 15°']],rules,'用三角尺拼角','原角度课 · 用三角尺拼角','outer','2-23'],
 ['split','球场','过界的灯','6.3.2','光束越过边界，平分线还差 60° 吗？','固定 ∠AOB＝120°。OP 从 OA 转向 OB 再越过去。OM 平分 ∠AOP，ON 平分 ∠POB。','stadium',20,160,2,70,[[40,'角内'],[90,'90°'],[120,'到边上'],[140,'越过边'],[160,'角外']],splitLight,'动态角平分线','原同步训练 · 角平分线（向外延伸）','outer','1-20'],
 ['equal','训练馆','对齐灯架','6.3.3','灯架左右装反，剩下的角还相等吗？','两束绿色光的角度相等。先各自补成直角，再各自补成平角，比比两块黄色区域。','stadium',0,5,1,1,[[0,'余角①'],[1,'余角②'],[2,'余角③'],[3,'补角①'],[4,'补角②'],[5,'补角③']],equalTurn,'等角的余角和补角','原基础课 · 等角的余角和补角','pair',''],
 ['ratio','手作台','拼角度条','6.3.3','补角是余角的四倍，原角多大？','用纸带长短表示角的大小。金色是一整个补角，绿色是四份余角。拖动原角，让两排对齐。','bench',45,78,1,50,[[45,'45°'],[55,'55°'],[60,'60°'],[70,'70°']],ratio,'余角与补角综合','原角度课 · 余角和补角一起推','pair',''],
 ['star','手作台','绕线星徽','数学活动','同样隔一点连线，怎么只绕出三角形？','在圆周上等距放钉子。先试五颗，隔一个连一个，再换成六颗。盯住每次回到起点前经过的钉子。','bench',0,3,1,1,[[0,'挨个连'],[1,'隔一个'],[2,'换六颗'],[3,'再绕一次']],stars,'等分周角','原数学活动 · 五角星与拓展','',''],
 ['pyramid','手作台','折三棱锥','6.1.1','三片纸角合拢，会多出几个顶点？','从等边三角形纸片开始，连接三边中点。让中间那块不动，把另外三块往上折。','bench',0,100,1,28,[[0,'找中点'],[46,'折起来'],[85,'快合上'],[100,'合拢']],tetra,'折叠与顶点','本章折纸课 · 正方形折出三棱锥（后半段）','',''],
 ['parts','木工台','量木条','6.2.2','木条分四份，就一定除以四吗？','看清绿色的已知长度从哪儿量起。试试 AB 三等分，再把 AB 四等分，比较两次的黄色长度。','bench',0,3,1,0,[[0,'三等分'],[1,'看 AN'],[2,'四等分'],[3,'看 MP']],parts,'线段的等分点','原基础课 · 三等分与四等分','','1-19'],
 ['duel','训练场','两束光相遇','6.3.2','两束光夹 30°，会出现几次？','从相差 120° 的两端相向转。OP 每秒逆时针转 10°，OQ 每秒顺时针转 5°。OP 转满 120° 才一起停。','stadium',0,12,1,4,[[0,'出发'],[6,'6 秒'],[8,'重合'],[10,'10 秒'],[12,'停止']],duel,'相向旋转','原同步训练 · 角的比较与运算','','2-23'],
 ['cut','手作台','剪纸魔方','数学活动','沿棱剪开纸魔方，至少剪几条？','要摊成一张连在一起的展开图。看绿色折缝，数一数哪些棱要留，哪些棱得剪开。','book',0,100,1,38,[[0,'纸魔方'],[50,'打开一半'],[100,'数折缝']],cutting,'剪棱与展开图','原数学活动 · 五角星与纸魔方','a4','1-4']
].sort((a,b)=>sequence.indexOf(a[0])-sequence.indexOf(b[0])).map(([id,place,name,unit,title,how,bg,min,max,step,start,marks,compute,topic,source,review,exam])=>({id,place,name,unit,title,how,bg,min,max,step,start,marks,compute,topic,source,review,exam}));
function frame(s,input){
 if(!Number.isFinite(input))input=s.start;
 const v=Math.max(s.min,Math.min(s.max,s.min+Math.round((input-s.min)/s.step)*s.step));
 const ans=s.compute(v);
 return {...ans,v,scene:wrap(ans.scene),model:wrap(ans.model,true)}
}
return {scenes,frame}
})();
