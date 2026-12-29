(()=>{
'use strict';
const {ctx,line,disk,paint,linear,glow,oval}=Gallery;
const {max,min,abs,cos,sin,round,PI}=Math,D=PI/180;
const G='#ffd084',I='#69efe0',B='#8fc8ff',R='#ffab99',W='#f3f9ff',L='#a1b9cc',V='#d2afff',grid='#7bbddd40',dark='#07192b';
const bound=(x,a,b)=>min(b,max(a,x)),deg=x=>+x.toFixed(1)+'°';
const views={};
function draw(canvas,w,h,state){
 if(w<2||h<2)return {};
 const c=ctx(canvas,w,h);c.lineCap='round';c.lineJoin='round';
 const {id,n,q,v,mini=false,reveal=false,hint=0,marks=[],hands=[],yaw=0}=state;
 const size=min(h,w*1.15),F=mini?max(9,min(w/21,h/13)):bound(min(w/21,h/14.5),11,24);
 const cx=w/2,cy=h/2;
 const txt=(str,x,y,col=W,f=1,align='center',bold=600)=>{
   c.font=bold+' '+max(mini?8:10,round(F*f))+'px system-ui,"Noto Sans CJK SC","Microsoft Yahei",sans-serif';
   c.textAlign=align;c.textBaseline='middle'; c.lineWidth=3;c.strokeStyle='#07192bdd';c.strokeText(String(str),x,y);c.fillStyle=col;c.fillText(String(str),x,y)
 };
 const path=(a,col,t=2)=>line(c,a,col,t);
 const dash=(a,col=grid,t=1.3)=>{c.save();c.setLineDash([4,5]);path(a,col,t);c.restore()};
 const beam=(a,b,col,t=3)=>{path([a,b],col+'24',t*3);path([a,b],col,t)};
 const lamp=(p,col=G,k=1)=>{const r=F*.41*k;glow(c,...p,r*3.7,col+'7a');disk(c,...p,r+1.4,dark,col,1.5);disk(c,...p,r*.7,col);disk(c,p[0]-r*.15,p[1]-r*.15,r*.22,W)};
 const angle=(o,a,r)=>[o[0]+r*cos(a*D),o[1]-r*sin(a*D)];
 const arc=(o,r,a,b,col,f=.18,t=2)=>{
   let l=max(2,Math.ceil(abs(a-b)/2)),p=Array.from({length:l+1},(_,i)=>angle(o,a+i*(b-a)/l,r));
   if(f){c.save();c.globalAlpha=f;paint(c,[o,...p],col);c.restore()}path(p,col,t)
 };
 const ray=(o,a,r,col,s,extra=1)=>{
   const e=angle(o,a,r-F*.65);path([o,e],col,F*.135);
   paint(c,[angle(o,a,r),angle(e,a+90,F*.26),angle(e,a-90,F*.26)],col);
   if(s)txt(s,...angle(o,a,r+F*extra),col,.93)
 };
 const bar=(a,b,y,col)=>{path([[a,y-4],[a,y+4],[a,y],[b,y],[b,y-4],[b,y+4]],col,1.65)};
 const header=(s,col=G)=>{if(!mini)txt(s,cx,max(F*1.3,h*.095),col,1.03)};
 const footer=(s,col=I)=>{if(!mini)txt(s,cx,h-max(F*1.15,h*.081),col,.9)};
 const rect=(x,y,width,height,fill,stroke='')=>{c.fillStyle=fill;c.fillRect(x,y,width,height);if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.strokeRect(x,y,width,height)}};
 const unit=max(17,min(42,w/13)),event={};
 if(!mini){
  rect(0,0,w,h,linear(c,0,0,w,h,'#0b263e','#0b2034','#06182c'));glow(c,cx,cy,max(w,h)*.68,'#158aab26')
 }
 for(let x=cx%unit;x<w;x+=unit)for(let y=cy%unit;y<h;y+=unit)disk(c,x,y,1,'#c6ecff22');
 const left=F*1.92,right=w-left;
 function plot(xs,vals,lim,shown,caption){
  const y0=h*.79,y1=h*.54,x=t=>left+(right-left)*t/xs.at(-1),y=z=>y0-(y0-y1)*z/lim;
  path([[left,y1],[left,y0],[right,y0]],'#55758d',1.3);
  if(shown){const pp=xs.map((t,j)=>[x(t),y(vals[j])]);paint(c,[[left,y0],...pp,[right,y0]],linear(c,0,y1,0,y0,'#20b89944','#20b89908'));path(pp,I,2.1)}
  for(let t of new Set([0,...(shown?xs:[]),xs.at(-1)])){dash([[x(t),y1],[x(t),y0]]);txt(t,x(t),y0+F*.91,L,.74)}
  txt(caption,left,y1-F*.76,B,.72,'left');
  return {x,y,y0,y1}
 }
 views[id]({c,w,h,cx,cy,size,F,left,right,state,v,q,n,mini,reveal,hint,marks,txt,path,dash,beam,lamp,arc,angle,ray,bar,header,footer,rect,event,plot})
 return event
}
views.turn=({w,h,cx,F,left,right,v,q,n,state,mini,reveal,hint,marks,txt,path,dash,beam,lamp,bar,header,footer,event,plot})=>{
 const far=state.compare||q.c,t=v,p=q.position?v:CapMath.motion(t,far),x=a=>left+(right-left)*a/far;
 const y=h*(mini?.47:q.position?.50:.315),pa=p,pb=abs(12-p),out=t<=far/2,detail=reveal||hint>=2;
 header(q.position?'PA = '+pa+' 厘米':t+' 秒    ·    '+(t===0?'出发':t===far?'回到 A':t===far/2?'折返':out?'去程':'返程'));
 for(let j=0;j<=far;j++){const z=j%2?3:5;path([[x(j),y-z],[x(j),y+z]],'#789cb6',1)}
 beam([left,y],[x(12),y],I);beam([x(12),y],[right,y],B);
 for(let [s,j,col] of [['A',0,I],['B',12,I],['C',far,B]]){
  lamp([x(j),y],col,.65);txt(s+' '+j,x(j),y+F*1.28,col,.83)
 }
 const yp=y-F*(mini?1.35:1.25);dash([[x(p),yp],[x(p),y]],G);lamp([x(p),y],G,.93);
 txt('P',x(p),yp,G,1.03);
 if(mini){txt('PA = 2PB',cx,h*.83,G,.91);return}
 if(q.position){
  for(let a of marks)lamp([x(a),y],G,.65);
  if(detail){
   bar(x(0),x(p),h*.68,I);bar(x(12),x(p),h*.78,B);
   footer('PA = '+pa+'     2PB = '+2*pb)
  }else footer('拖动 P，记录 PA 的长度',L)
  event.drag=(u)=>far*(u-left)/(right-left);return
 }
 if(!detail){
   const y0=h*.713;
   const xt=x(t);
   // The upper scale measures position, the lower scale measures elapsed time.
   dash([[x(p),y+F*1.99],[xt,y0-F*.62]],'#efbc7366',1.65);
   beam([left,y0],[xt,y0],I,2.6);
   path([[xt,y0],[right,y0]],grid,3.4);
   for(let a=0;a<=far;a+=2)path([[x(a),y0-5],[x(a),y0+5]],L,1);
   for(let m of marks)lamp([x(m),y0],I,.76);
   lamp([x(t),y0],G);txt('0 秒',left,y0+F*1.53,L,.82);txt(far+' 秒',right,y0+F*1.53,L,.82);
   txt('时间',cx,y0+F*1.53,L,.82);
   if(h>220)txt('拖 P 改位置，拖下方时间轴选时刻',cx,h*.929,L,.79)
 }else{
   const a=plot([0,far/2,far],[0,far,0],far,true,'PA');
   if(n>0){
    for(let z of [8,24])if(z<=far)dash([[left,a.y(z)],[right,a.y(z)]],G+'98');
    if(reveal)for(let j of CapMath.clocks([8,24],far))lamp([a.x(j),a.y(CapMath.motion(j,far))],G,.65)
   }
   dash([[a.x(t),a.y0],[a.x(t),a.y(p)]],W);lamp([a.x(t),a.y(p)],W,.61);
   txt('PA '+pa+'    PB '+pb,right,a.y1-F*.73,B,.73,'right');
   if(state.compare)txt('时刻  '+CapMath.clocks([8,24],far).join('、')+' 秒',cx,h-F*.8,G,.78)
 }
 event.drag=(u,b,grab)=>{
  const z=bound((u-left)/(right-left),0,1);
  const start=grab||{y:b,v:t};
  if(start.y<h*.46){
   // At C, a new drag follows the returning branch. Do not change branches mid-gesture.
   return (start.v<far/2?z:2-z)*far/2
  }
  return z*far
 }
};

views.rays=({w,h,cx,F,v,q,n,mini,reveal,hint,txt,path,dash,beam,lamp,arc,angle,ray,header,footer,event})=>{
 const a=q.aperture,p=q.time(v),m=p/2,k=(p+a)/2,detail=reveal||hint>=2;
 const r=min(w/(a===120?2.05:1.86),h*(mini?.69:.50));
 const o=[cx-r*(1+cos(a*D))*.5,h*(mini?.835:.765)];
 header(v+' 秒   ·   '+(p===0?v?'回到 OA':'从 OA 出发':p===a?q.back?'转回':'到达 OB':q.back&&v>q.max/2?'返程':'去程'));
 arc(o,r*.93,0,a,B,.06,1.1);
 if(p&&p<a){
  arc(o,r*.54,0,m,I,.10);arc(o,r*.54,m,p,I,.36);
  arc(o,r*.63,p,k,B,.39);arc(o,r*.63,k,a,B,.08);
  if(detail)arc(o,r*.75,m,k,G,.025,3);
  ray(o,m,r*.78,I,'M',.76);ray(o,k,r*.81,B,'N',.75)
 }
 ray(o,0,r,W,p===0?'A、P':'A');ray(o,a,r,W,p===a?'B、P':'B');
 if(p&&p<a){ray(o,p,r*1.10,G,'P',.68);lamp(angle(o,p,r*.99),G,.73)}
 lamp(o,W,.63);txt('O',o[0]-F*.7,o[1]+F*.79,W,.85);
 if(!p||p===a)footer('OP 与边重合，只研究内部位置',L);
 else footer(detail?'∠MOP '+deg(m)+'    ∠PON '+deg(k-p)+(reveal?'    ∠MON '+deg(k-m):''):'∠AOP '+deg(p)+'      ∠POB '+deg(a-p),detail?I:L);
 event.drag=(x,y,grab)=>{
  const t=bound(Math.atan2(Math.max(0,o[1]-y),x-o[0])/D,0,a)/5;
  return q.back&&(grab?.v??v)>=q.max/2?q.max-t:t
 }
};

views.board=({c,w,h,cx,F,v:x,q,mini,reveal,hint,txt,path,dash,beam,lamp,arc,angle,header,footer,event})=>{
 const r=min(w*.416,h*(mini?.74:.516)),o=[cx,h*(mini?.88:.756)];
 const s=q.s,a=max(x,30),b=min(x+s,90),common=max(0,b-a),detail=reveal||hint>=2;
 const plate=(start,s,L,col)=>{
  const p=angle(o,start,L),z=angle(o,start+s,L*cos(s*D)),A=[o,p,z,o];
  paint(c,A,linear(c,...o,...p,col+'1c',col+'67'));
  path(A,col,2.1);
  const t=F*.5,u=angle(z,start+s,-t),d=angle(u,start+s-90,t),e=angle(z,start+s-90,t);
  path([u,d,e],col,1.4);
  if(!mini)for(let i=1;i<16;i++){
   const z=angle(o,start,L*i/17);path([z,angle(z,start+90,i%4?3:6)],col,1)
  }
 };
 header('蓝板 30°—90°       黄板 '+deg(x)+'—'+deg(x+s),W);
 arc(o,r,0,180,'#6286a7',.04,1.2);
 path([[cx-r,o[1]],[cx+r,o[1]]],L,1.3);
 for(let j=0;j<=180;j+=5){
  const k=j%30;path([angle(o,j,r),angle(o,j,r-(k?4:10))],k?'#6895b4':W,1);
  if(!mini&&(!k&&(!((j===60||j===120)&&h<200))))txt(j+'°',...angle(o,j,r+F*.95),L,.7)
 }
 plate(30,60,r*.92,B);plate(x,s,r*.85,G);
 if(common){
  arc(o,r*.37,a,b,I,.64,2.3);for(let j of [a,b])beam(o,angle(o,j,r*.37),I,1.7)
 }
 lamp(angle(o,x,r*.85),G,.74);lamp(o,W,.62);if(!mini)txt('O',cx,o[1]+F*.79,W,.75);
 footer(detail?'公共部分  '+(common?deg(a)+' 至 '+deg(b)+'    重叠 '+deg(common):'重叠角为 0°'):'拖动黄板，观察绿色的重叠角',detail?I:L);
 event.drag=(u,y)=>bound(Math.atan2(max(0,o[1]-y),u-cx)/D,0,180-s)
};

views.blocks=({c,w,h,cx,cy,F,v,q,n,state,mini,reveal,hint,txt,path,dash,beam,lamp,header,footer,rect,event})=>{
 const a=v*D,U=cos(a),V=sin(a),H=.48,Z=.87,hh=state.hands;
 const scale=min(w*(mini?.246:.19),h*(mini?.20:.157)),ox=mini?cx:w*.326,oy=h*(mini?.755:.72);
 const xy=(x,y,z)=>[ox+scale*((x-1)*U+(y-1)*V),oy+scale*((x-1)*V*H-(y-1)*U*H-z*Z)];
 const face=(arr,k)=>{paint(c,arr,k);path([...arr,arr[0]],'#092440',1.4)};
 header('共 '+hh.reduce((a,b)=>a+b,0)+' 块'+(q.fixed?'    ·    前左锁定 2 层':''),W);
 const hits=[];
 for(let i of [2,3,0,1]){
  const x=i%2,y=i>>1,z=hh[i],locked=q.fixed&&i===0;
  const palette=locked?['#b37139','#74432d','#ffc881']:x?['#4276c0','#234781','#98ceff']:['#1d9294','#126278','#73f3da'];
  for(let k=0;k<z;k++){
    const l=xy(x,y,k),r=xy(x+1,y,k),s=xy(x+1,y+1,k),t=xy(x,y,k+1),u=xy(x+1,y,k+1),p=xy(x+1,y+1,k+1),b=xy(x,y+1,k+1);
    const faces=[[l,r,u,t],[r,s,p,u],[t,u,p,b]];
    faces.forEach((pts,j)=>{face(pts,palette[j]);hits.push([i,pts])});
    path([t,u,p],'#faffff77',1)
  }
  if(!mini)txt(z,...xy(x+.5,y+.5,z),W,.8)
 }
 if(mini)return;
 const front=xy(1,-.29,0);
 path([xy(0,-.11,0),xy(1,-.11,0),xy(2,-.11,0)],G,2);txt('前',front[0],front[1]+F*.5,G,.8);
 const [l,r,b,d]=hh,cell=min(h*.061,w*.067),space=cell*.14;
 const panel=(title,values,targets,yy)=>{
  const x=w*.8;
  txt(title,x,yy-cell*3.55,L,.82);
  for(let j=0;j<2;j++){
    const tx=x+(j-1)*cell+space*.5;
    for(let z=0;z<3;z++){
      const ty=yy-cell*(z+1),yes=z<targets[j],have=z<values[j];
      rect(tx,ty,cell-space,cell-space,have?(yes?'#32b7b3':'#cc745d'):'#163752',yes?G:'#355069');
    }
  }
 };
 panel('正面 · 左到右',[max(l,b),max(r,d)],[3,q.right],h*.47);
 panel('侧面 · 前到后',[max(l,r),max(b,d)],[2,3],h*.79);
 footer('金框是目标，点柱子循环加层',L);
 event.click=(x,y,cycle)=>{
  for(let j=hits.length-1;j>=0;j--){
   const [i,p]=hits[j],cross=p.map(([u,v],k)=>(x-u)*(p[(k+1)%4][1]-v)-(y-v)*(p[(k+1)%4][0]-u));
   if(cross.every(v=>v<=0)||cross.every(v=>v>=0)){cycle(i);return true}
  }
  return false
 }
};

views.net=({c,w,h,cx,cy,F,v,q,n,state,mini,reveal,hint,txt,path,dash,beam,lamp,header,footer,event})=>{
 const a=v*D,co=cos(a),si=sin(a),l=q.layout,back=state.flip,turn=(back?180:0)+v*.36;
 const u=turn*D,k=v*.318*D*(back&&l===2?-1:1);
 const side=(s,i,j)=>[s*(.5+i*co),j-.5,i*si];
 const lid=(s,i,j)=>s===0?[i-.5,.5+j*co,j*si]:
   [s*(.5+i*co-j*si*si),.5+j*co,i*si+j*si*co];
 const A=(i,j)=>side(-1,i,j),C=(i,j)=>side(1,i,j),B0=(i,j)=>[i-.5,j-.5,0];
 const D0=(i,j)=>[.5+co+i*cos(2*a),j-.5,si+i*sin(2*a)];
 const E=(i,j)=>lid([0,1,-1][l],i,j),F0=(i,j)=>l===2?lid(1,i,j):[i-.5,-.5-j*co,j*si];
 const polys=[['A',A,'#337689'],['B',B0,'#167d83'],['C',C,'#395a99'],['D',D0,'#675696'],['E',E,'#ab6641'],['F',F0,'#3172ad']];
 const P=([x,y,z])=>{let f=z*cos(u)-x*sin(u);return [x*cos(u)+z*sin(u),-y*cos(k)-f*sin(k),f*cos(k)-y*sin(k)]};
 const panels=polys.map(([s,p,col])=>({s,p,col,corners:[[0,0],[0,1],[1,1],[1,0]].map(x=>P(p(...x))),center:P(p(.5,.5))}));
 const dots=panels.flatMap(p=>p.corners),l0=min(...dots.map(p=>p[0])),r0=max(...dots.map(p=>p[0])),t0=min(...dots.map(p=>p[1])),b0=max(...dots.map(p=>p[1]));
 const size=min(w*.85/(r0-l0),h*(mini?.88:.63)/(b0-t0)),to=([x,y])=>[cx+(x-(l0+r0)/2)*size,cy+(y-(t0+b0)/2)*size],pt=p=>to(P(p));
 panels.sort((p,q)=>q.center[2]-p.center[2]);
 for(const {s,p,corners,col,center} of panels){
  const points=corners.map(to),[x,y]=to(center);
  const area=abs(points.reduce((a,[x,y],i)=>a+x*points[(i+1)%4][1]-y*points[(i+1)%4][0],0))/2;
  if(area<.002*size*size)continue;
  paint(c,points,linear(c,...points[0],...points[2],col,'#183554'));path([...points,points[0]],'#bbdefa',1.5);
  const doubled=l===2&&v===90&&(s==='E'||s==='F');
  if(area>.225*size*size)txt(doubled?'E / F':s,x,y,W,min(1.16,size/F*.45));
  if((n===3&&(reveal||hint>1))&&s==='E')beam(pt(E(0,0)),pt(E(0,1)),G,3.3);
 }
 if((n===1||n===3)&&(!back||v<67))lamp(pt(B0(1,1)),G,.86);
 if(n===2&&reveal&&v===90&&back)lamp(pt(A(1,1)),G,.97);
 header(v===0?'展开图':v===90?'折起 90°':'沿折痕转动  '+deg(v));
 footer(v===0?'以 B 为基准，拖动滑杆折起':back?(l===2?'从下方看':'从背面看'):'从正面看',L)
};

views.ratio=({c,w,h,cx,F,v:p,q,n,mini,reveal,hint,marks,left,right,txt,path,dash,beam,lamp,bar,header,footer,event})=>{
 const x=t=>left+(right-left)*(t-q.min)/(q.max-q.min),d=abs(p),e=abs(p-12),y=h*(mini?.64:.47),detail=hint>=2||reveal;
 const xp=x(p),a=x(0),b=x(12);
 header('P 表示 '+p+'    ·    '+(p<0?'在 A 左边':p===0?'与 A 重合':p<12?'在 A、B 之间':p===12?'与 B 重合':'在 B 右边'));
 path([[left-7,y],[right+9,y]],'#86abbf',1.7);
 paint(c,[[right+12,y],[right+4,y-4],[right+4,y+4]],W);
 for(let i=q.min;i<=q.max;i++){
  const z=i%6?3:7;path([[x(i),y-z],[x(i),y+z]],L,1);
  if(!mini&&i%6===0&&i!==0&&i!==12)txt(i,x(i),y+F*1.18,L,.68)
 }
 beam([a,y],[b,y],I,2.6);if(n===4&&reveal)beam([b,y],[right+9,y],G,3.4);
 for(let [j,s] of [[a,'A 0'],[b,'B 12']]){lamp([j,y],I,.83);txt(s,j,y+F*1.18,I,.78)}
 for(let i of marks)lamp([x(i),y],V,.57);
 const l0=h*(mini?.21:.24),l1=h*(mini?.39:.352);
 for(let [to,y1,label,color] of [[a,l0,'PA',I],[b,l1,'PB',B]]){
   dash([[to,y],[to,y1]],color+'80');bar(xp,to,y1,color);
   if(abs(xp-to)>2*F)txt(label,(xp+to)/2,y1,color,.76)
 }
 dash([[xp,l0],[xp,y]],G);lamp([xp,y],G,1);txt('P',xp,y-F*1.27,G,.92);
 if(mini)return;
 const unit=(right-left-3*F)/42;
 for(let [s,z,t,col] of [['PA',d,h*.697,I],['PB',e,h*.794,B]]){
  txt(s,left,t,col,.76);beam([left+F*1.5,t],[left+F*1.5+unit*z,t],col,4.6);
  if(detail)txt(z,right,t,col,.85)
 }
 footer(detail?(n===3?'和为 '+(d+e):n===4?'差为 '+(d-e):'PA = '+d+'       PB = '+e):'拖动金点，比较两段的长度',detail?G:L);
 event.drag=u=>q.min+(u-left)*(q.max-q.min)/(right-left)
};

views.mid=({c,w,h,cx,F,v:p,q,n,mini,reveal,hint,marks,left,right,txt,path,dash,beam,lamp,bar,header,footer,event})=>{
 const f=q.f,m=p/2,k=f?9:m+9,x=j=>left+(right-left)*(j-q.min)/(q.max-q.min),detail=reveal||hint>=2;
 const y=h*.49,y1=h*(mini?.21:.278),y2=h*(mini?.77:.70);
 header('P 表示 '+p+'    ·    N 是 '+(f?'AB':'BP')+' 的中点');
 for(const [a,b,j,Y,s,col] of [[0,p,m,y1,'M',I],[f?0:p,18,k,y2,'N',B]]){
  dash([[x(a),y],[x(a),Y],[x(b),Y],[x(b),y]],col+'98');beam([x(a),Y],[x(b),Y],col,2.8);
  for(const i of [(a+j)/2,(b+j)/2])if(abs(x(a)-x(b))>F*3)path([[x(i)-2,Y+4],[x(i)+2,Y-4]],W,1.45);
  lamp([x(j),Y],col,.87);txt(s+(detail?' '+j:''),x(j),Y+F*(s==='M'?-1:1),col,.88)
 }
 path([[left,y],[right+6,y]],L,1.35);paint(c,[[right+10,y],[right+3,y-4],[right+3,y+4]],L);
 for(let i=q.min;i<=q.max;i++){const z=i%2?2:4;path([[x(i),y-z],[x(i),y+z]],'#a2bdce',1)}
 if(reveal||n===1||n>2){
  const y3=h*.57;
  dash([[x(m),y1],[x(m),y3]],G+'a5');dash([[x(k),y2],[x(k),y3]],G+'a5');
  bar(x(m),x(k),y3,G);
 }
 for(let [i,s] of [[0,'A'],[18,'B']]){lamp([x(i),y],W,.58);txt(s,x(i),y+F*1.09,W,.85)}
 for(let i of marks)lamp([x(i),y],V,.58);lamp([x(p),y],G,.92);txt('P',x(p),y-F*1.04,G,.94);
 footer(detail?'AM '+abs(m)+'     BN '+abs(k-18)+'     MN '+abs(k-m):'拖动 P，跟踪 M 和 N 的位置',detail?G:L);
 event.drag=u=>q.min+(u-left)*(q.max-q.min)/(right-left)
};

views.sum=({c,w,h,cx,F,v,q,n,mini,reveal,hint,txt,path,dash,beam,lamp,arc,angle,ray,bar,left,right,header,footer,event})=>{
 const a=q.angle(v),b=90-a,d=180-a,detail=hint>=2||reveal;
 const r=min(w*.417,h*(mini?.714:.401)),o=[cx,h*(mini?.88:.59)];
 header((q.timed?v+' 秒    ·    '+(v===14?'转向':v<14?'增大':'减小')+'    ':'')+'∠A = '+deg(a));
 arc(o,r*.54,0,a,G,.32);arc(o,r*.68,a,90,I,.30);arc(o,r*.89,a,180,B,.15);
 for(let t of [0,90,180])ray(o,t,r,W);
 ray(o,a,r*1.03,G);lamp(angle(o,a,r*.94),G,.78);
 path([angle(o,90,r*.13),[cx+r*.13,o[1]-r*.13],angle(o,0,r*.13)],L,1.1);
 txt('A',...angle(o,a/2,r*.68),G,.91);txt('B',...angle(o,(a+90)/2,r*.78),I,.91);
 txt('C',...angle(o,137,r*.75),B,.94);lamp(o,W,.6);
 if(mini)return;
 const x=left+F*1.6,u=(right-x-F*2)/180;
 for(let [s,z,k,col] of [['∠B',b,h*.698,I],['∠C',d,h*.797,B]]){
  txt(s,left,k,col,.82);beam([x,k],[x+z*u,k],col,F*.4);if(detail)txt(deg(z),right,k,col,.8)
 }
 if(detail){dash([[x+u*b,h*.68],[x+u*b,h*.842]],W);bar(x+u*b,x+d*u,h*.853,G)}
 footer(detail?'∠C − ∠B = 90°':'绿色是余角，蓝色外弧表示补角',detail?G:L);
 event.drag=(u,y,grab)=>{
  if(q.timed&&((grab?.y??y)>o[1]+F))return q.max*u/w;
  const x=bound(Math.atan2(Math.max(0,o[1]-y),u-cx)/D,10,80);
  if(!q.timed)return x;
  const t=(x-10)/5;
  return (grab?.v??v)>=q.max/2?q.max-t:t
 }
};
window.CapView={draw,views};
})();
