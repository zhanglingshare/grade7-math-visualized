/* p.151, Fig. 6.1-2 and Fig. 6.1-3. All geometry, picking and guided
   overlays share exactly the same rotated vertices and orthographic camera. */
(function(){
'use strict';
const {PI,sin,cos,sqrt,min,max,abs,hypot}=Math;
const {ctx,gallery,boxArt,pencilArt,paint,path,line,disk,oval,grad,linear,glow,gleam,rect,point,lerp}=window.Gallery;
const clamp=(v,a,b)=>min(b,max(a,v));
const mean=p=>[0,1].map(i=>p.reduce((n,q)=>n+q[i],0)/p.length);
const closed=p=>[...p,p[0]];
const cross=(a,b,d)=>(b[0]-a[0])*(d[1]-a[1])-(d[0]-a[0])*(b[1]-a[1]);
const area=p=>p.reduce((x,a,i)=>x+cross([0,0],a,p[(i+1)%p.length]),0)*.5;
const ROOT3=sqrt(3);
function prism(face,length){
 const n=face.length,verts=[],caps=[],sides=[];
 for(const z of [length/2,-length/2])for(const [x,y] of face)verts.push([x,y,z]);
 for(let i=0;i<n;i++){
   const j=(i+1)%n;caps.push(i);sides.push([i,i+n,j+n,j])
 }
 return {n,verts,faces:[caps,caps.map(i=>i+n).reverse(),...sides]}
}
const solids={
  box:prism([[-1,-ROOT3/2],[1,-ROOT3/2],[0,ROOT3/2]],3.46),
  tower:{n:4,verts:[[-1,-ROOT3/2,-1],[1,-ROOT3/2,-1],[1,-ROOT3/2,1],[-1,-ROOT3/2,1],[0,ROOT3/2,0]],
  faces:[[0,1,2,3],[0,4,1],[1,4,2],[2,4,3],[3,4,0]]},
  pen:prism(Array.from({length:6},(_,i)=>[.485*cos(PI*(i/3+.5)),.485*sin(PI*(i/3+.5))]),5.31)
};
function frame(w,h,wide){
 const span=h-(wide?6:48);
 return {cx:w*(wide?.589:.5),cy:span*.427,deck:span*.843,span,wide,w,h}
}
function project(m,s,slot=0){
 const {az,el,roll=0,kind}=s,shape=solids[kind];
 const ca=cos(az),sa=sin(az),ce=cos(el),se=sin(el),cr=cos(roll),sr=sin(roll);
 function rotate([x,y,z]){
   const X=x*ca-z*sa,Z=x*sa+z*ca,Y=y*ce-Z*se;
   return [X*cr-Y*sr,-(X*sr+Y*cr),Z*ce+y*se]
 }
 const verts=shape.verts.map(rotate);
 const {w,h,span,wide}=m,dual=slot!==0;
 const cx=dual?m.cx+slot*(wide?.164:.239)*w:m.cx,cy=m.cy;
 const lo=[0,1].map(k=>min(...verts.map(v=>v[k]))),hi=[0,1].map(k=>max(...verts.map(v=>v[k])));
 const maxW=w*(dual?(wide?.298:.426):wide?.642:.86),maxH=span*(dual?.583:.695);
 let unit=min(maxW/(hi[0]-lo[0]),maxH/(hi[1]-lo[1]));
 // When comparing, show both objects at equal scale from the matching ends.
 if(dual)unit=min(unit,maxW/(2+1.55*abs(sa)),maxH/(ROOT3+.84*abs(se)));
 if(kind==='pen'&&!dual)unit=min(unit,span*.54,w*.618);
 const toPx=([x,y])=>[cx+(x-(lo[0]+hi[0])/2)*unit,cy+(y-(lo[1]+hi[1])/2)*unit];
 const p=verts.map(toPx),faces=shape.faces.map((ids,i)=>{
   const poly=ids.map(k=>p[k]),v=area(poly),meanZ=ids.reduce((a,k)=>a+verts[k][2],0)/ids.length;
   const [a,b,c]=ids.slice(0,3).map(k=>verts[k]);
   const u=a.map((e,j)=>b[j]-e),q=a.map((e,j)=>c[j]-e);
   // Screen Y points down. Undo the reflection to obtain outward camera normals.
   const N=[u[1]*q[2]-u[2]*q[1],u[2]*q[0]-u[0]*q[2],u[0]*q[1]-u[1]*q[0]],len=hypot(...N);
   return {i,ids,poly,visible:v<-.005,normal:[-N[0]/len,N[1]/len,-N[2]/len],depth:meanZ,center:mean(poly)}
 });
 const visible=faces.filter(f=>f.visible).sort((a,b)=>a.depth-b.depth);
 const nearest=visible.reduce((a,b)=>a.normal[2]>b.normal[2]?a:b);
 const selected=kind==='box'&&visible.find(f=>f.i<2&&f.normal[2]>.44)||nearest;
 const largest=(hi[0]-lo[0])*unit;
 return {p,faces,unit,verts,cx,cy,visible,selected,kind,n:shape.n,dual,largest,toPx,rotate,top:cy-(hi[1]-lo[1])*unit/2,bottom:cy+(hi[1]-lo[1])*unit/2}
}
function hit(g,x,y){
 const pt=[x,y],dist=p=>hypot(p[0]-x,p[1]-y);
 if(g.kind==='tower'){
   const order=g.p.map((p,i)=>({i,d:dist(p),z:g.verts[i][2]})).filter(o=>g.visible.some(f=>f.ids.includes(o.i))).sort((a,b)=>a.d-b.d);
   const r=clamp(.166*g.unit,23,39);
   if(order[0].d<=r){
     const close=order.filter(o=>o.d<=order[0].d+2);
     return {vertex:close.sort((a,b)=>b.z-a.z)[0].i}
   }
 }
 for(const face of [...g.visible].reverse()){
   if(face.poly.every((p,j)=>cross(p,face.poly[(j+1)%face.poly.length],pt)<=.16))return {face:face.i}
 }
 return null
}
function decal(c,img,t0,t1,t2){
 const v=[t1[0]-t0[0],t1[1]-t0[1]],u=[t2[0]-t0[0],t2[1]-t0[1]];
 c.save();c.transform(...v,...u,...t0);c.drawImage(img,0,0,1,1);c.restore()
}
function triangular(c,img,left,right,peak){
 const start=[peak[0]-(right[0]-left[0])*.5,peak[1]-(right[1]-left[1])*.5];
 decal(c,img,start,[start[0]+right[0]-left[0],start[1]+right[1]-left[1]],left)
}
function caseFace(c,f,g,texture){
 const {p,unit}=g;
 if(f.i<2){
  const i=f.i*3;
  triangular(c,texture.end,p[i+f.i],p[i+1-f.i],p[i+2])
 }else if(f.i===3)decal(c,texture.long,p[2],p[5],p[1]);
 else if(f.i===4)decal(c,texture.long,p[5],p[2],p[3]);
 else decal(c,texture.long,p[0],p[3],p[1]);
 const t=clamp(.19*f.normal[0]-.45*f.normal[1]+.25*f.normal[2],0,.76);
 paint(c,f.poly,'rgba(0,13,27,'+(.43-.52*t)+')');
 const x=f.center[0]+f.normal[0]*unit*.82,d=unit*1.5;
 paint(c,f.poly,linear(c,x-d,g.cy-d,x+d,g.cy+d,'#c9fcff03','#c6fff503','#e0fff826','#b7fffa04','#e4aa570c'));
 line(c,closed(f.poly),'#f9d382',clamp(unit*.013,1.2,2.8))
}
function penFace(c,f,g,texture){
 const {unit,p}=g;
 if(f.i<2){
   paint(c,f.poly,linear(c,...f.poly[0],...f.poly[3],'#d68b44','#ffdea3','#d78b48'));
   const mid=f.center;
   for(let k=0;k<6;k++){
     const a=f.poly[k],b=f.poly[(k+1)%6];
     for(let j=0;j<17;j++)line(c,[mid,point(a,b,(j+.5)/17)],j%3?'#a251221f':'#aa532834',.9)
   }
   const core=[];
   for(let i=0;i<80;i++){
     const a=PI*i/40;
     core.push(g.toPx(g.rotate([.15*cos(a),.15*sin(a),f.i?-2.655:2.655])))
   }
   paint(c,core,'#282734');line(c,closed(core),'#69412c',1);
   line(c,closed(f.poly),'#ffd37e',2.1);return
 }
 const [a,b,d,e]=f.poly;
 // The left end of the barrel always shows the unpainted wood.
 if((f.i-2)<3)decal(c,texture.pen,b,a,d);else decal(c,texture.pen,e,d,a);
 const t=clamp(-.85*f.normal[1]+.11*f.normal[2],0,1);
 paint(c,f.poly,'rgba(75,19,10,'+(.45-.448*t)+')');
 if(t>.7)paint(c,f.poly,'#fff4c239');
 line(c,[a,b],'#ffdd7cb0',clamp(unit*.014,.8,2));
 line(c,[a,e],'#ffd078',1.1)
}
function glass(c,f,g){
 if(f.i===0){paint(c,f.poly,'#1d4772');line(c,closed(f.poly),'#f4d293',2);return}
 const [a,v,b]=f.poly;
 const tone=clamp(-f.normal[0]*1.2+.53,0,1),mid=point(a,b,.5);
 const bg=tone>.6?['#f8eed4','#70cddd','#0c5491','#0b4276','#f5b567']:['#71c9ed','#267ab3','#18518f','#142e59','#ba6b34'];
 paint(c,f.poly,linear(c,...v,...mid,...bg));
 const map=(x,y)=>[v[0]+(a[0]-v[0])*x+(b[0]-v[0])*y,v[1]+(a[1]-v[1])*x+(b[1]-v[1])*y];
 const n=9,ww=clamp(g.unit*.0065,1,2.4);
 // Diamonds meet at the apex; two families of muntins follow the side edges.
 for(let i=0;i<n;i++)for(let j=0;i+j<n;j++){
   const p0=map(i/n,j/n),p1=map((i+1)/n,j/n),p2=map((i+1)/n,(j+1)/n),p3=map(i/n,(j+1)/n);
   const t=sin((i+2)*(j+7)*679.42+f.i);
   const col=t>0?'rgba(255,235,184,'+(t*.35)+')':'rgba(4,26,63,'+(-t*.44)+')';
   paint(c,i+j===n-1?[p0,p1,p3]:[p0,p1,p2,p3],col)
 }
 const M=point(v,mid,.94);
 glow(c,...M,g.unit*.81,'#ffd78ebe');
 for(let i=0;i<=20;i++){
   const o=point(a,b,i/20);
   line(c,[o,point(o,v,.105)],'#301f2fba',ww);
   glow(c,...point(o,v,.06),g.unit*.062,'#ffe3a5f2')
 }
 for(let j=1;j<n;j++){
  const t=j/n;
  for(const pts of [[map(t,0),map(t,1-t)],[map(0,t),map(1-t,t)]]){
   line(c,pts,'#112e45c2',ww*2.6);
   line(c,pts,tone>.5?'#f4e0afdb':'#9ad9f7ce',ww)
  }
 }
 const stripe=[map(.25,0),map(.41,0),map(.01,.85),map(0,.66)];
 paint(c,stripe,'#e1fcff20');
 line(c,closed(f.poly),'#452b2c',ww*3);line(c,closed(f.poly),'#ffe094',ww*1.62)
}
function rim(c,p,col,sw=2.4){
 c.save();c.lineJoin='round';c.shadowBlur=12;c.shadowColor=col;
 line(c,closed(p),col,sw);c.restore()
}
function bead(c,p,col,r){
 glow(c,...p,3*r,col+'bb');disk(c,...p,r,col,'#fffbef',1.5)
}
function target(c,p,g){
 const r=clamp(g.unit*.045,6.5,9);
 disk(c,...p,r+6,'#4325018c','#ffe6ae',1.45);bead(c,p,'#ffb83c',r)
}
function wire(c,g,s){
 const {p,faces,n,kind}=g;
 const tower=kind==='tower',gold='#ffd579',mint='#70ffeb',sw=g.dual?1.7:2.3;
 // Shared edges inherit the visibility of either adjacent face.
 const edges=new Map();
 for(const f of faces)f.ids.forEach((id,i)=>{
   const b=f.ids[(i+1)%f.ids.length],k=min(id,b)+'-'+max(id,b);
   if(f.visible||!edges.has(k))edges.set(k,{a:id,b,visible:f.visible})
 });
 // Follow the textbook convention even on the colored base outlines.
 // The moving overlay is a separate copy, so its full outline stays visible.
 function strokeEdge(i,j,to,color,width){
   const edge=edges.get(min(i,j)+'-'+max(i,j));
   c.save();
   if(!edge.visible)c.setLineDash(g.dual?[4,3]:[6,5]);
   if(color!==undefined){c.shadowColor=color;c.shadowBlur=7}
   line(c,[p[i],to],color||(edge.visible?'#d2f4fd':'#badff9b0'),width||(edge.visible?sw:1.55));
   c.restore()
 }
 function baseOutline(f,color,width){
   paint(c,f.poly,color+'46');
   const ids=f.ids;
   ids.forEach((v,k)=>{
     const next=ids[(k+1)%ids.length];
     strokeEdge(v,next,p[next],color,width)
   })
 }
 if(tower){
   baseOutline(faces[0],mint,sw);
   for(let i=0;i<4;i++){
     let val=s.trace??1;
     const end=point(p[i],p[4],val);
     if(val<1){
       strokeEdge(i,4,p[4]);strokeEdge(i,4,end,gold,sw+1.2);bead(c,end,'#ffc24a',3.8)
     }else{
       strokeEdge(i,4,p[4],gold,sw+.6)
     }
     bead(c,p[i],mint,g.dual?2.7:3.8)
   }
   if(s.trace>=.995||g.dual){gleam(c,...p[4],min(g.unit*.23,34),'#ffe594');bead(c,p[4],gold,g.dual?4.4:7)}
 }else{
   const lhs=p.slice(0,n),rhs=p.slice(n,2*n);
   for(let i=0;i<n;i++)strokeEdge(i,i+n,p[i+n]);
   for(const [face,col] of [[faces[0],mint],[faces[1],gold]]){
     baseOutline(face,col,sw+1.15);
     for(const z of face.poly)bead(c,z,col,g.dual?2.8:3.7)
   }
   if(s.travel>=0&&s.travel<=1){
     const copy=lhs.map((q,i)=>point(q,rhs[i],s.travel));
     paint(c,copy,'#71ffed80');rim(c,copy,'#e6fff5',sw+2.1);
     for(const a of copy)gleam(c,...a,14,'#d5fff0')
   }
 }
}
function drawModel(c,g,s,tex){
 const {kind:k,visible,p,faces}=g;
 const mix=s.mix||0;
 c.lineJoin='round';c.lineCap='round';
 if(mix<1)for(const f of visible){
   c.save();c.globalAlpha*=1-mix;
   path(c,f.poly);c.closePath();c.clip();
   if(k==='box')caseFace(c,f,g,tex);else if(k==='tower')glass(c,f,g);else penFace(c,f,g,tex);
   c.restore()
 }
 if(mix>0){
   c.save();c.globalAlpha*=mix;
   for(let f of visible){
     const L=clamp(.46+.42*f.normal[0]-.26*f.normal[1],.05,.98);
     paint(c,f.poly,linear(c,g.cx,g.top,g.cx,g.bottom,L>.5?'#7eeae299':'#6d9fe773',L>.5?'#18b29b5e':'#396d9d53'))
   }
   wire(c,g,s);c.restore()
 }
 if(g.dual||mix>.01||s.pass||s.icon)return;
 if(k==='box'){
   const head=faces[0];
   if(head.visible)rim(c,head.poly,'#85ffef',3.5);
   if(s.miss>=0&&faces[s.miss].visible){
      paint(c,faces[s.miss].poly,'#ff713742');rim(c,faces[s.miss].poly,'#ffab76',3)
   }
   target(c,g.selected.center,g)
 }else if(k==='tower'){
   if(s.miss>=0){
     const no=s.miss;
     for(const f of faces.slice(1))if(f.visible&&f.ids.includes(no)){
       paint(c,f.poly,'#ffb23248');rim(c,f.poly,'#ffcd70',2.4)
     }
   }
   for(let i=0;i<5;i++){
     if(!visible.some(f=>f.ids.includes(i)))continue;
     const r=clamp(g.unit*.039,6,9);
     disk(c,...p[i],r+4,'#0d182c85','#fff0bfab',1.3);bead(c,p[i],i===s.miss?'#ff8a54':'#ffc04f',r)
   }
 }else if(k==='pen'&&s.miss>=0)for(let i=0;i<2;i++)if(faces[i].visible)rim(c,faces[i].poly,'#99ffef',3.3)
}
function create(scene,sky){
 const tex={long:boxArt(false),end:boxArt(true),pen:pencilArt()};let bg='';
 function draw(w,h,s){
  const m=frame(w,h,s.wide),c=ctx(scene,w,h);
  const items=s.duo?[project(m,{...s,kind:'box'},-1),project(m,{...s,kind:'tower'},1)]:[project(m,s)];
  for(const g of items){
    c.save();
    if(!s.icon){
      const size=min(g.largest*.51,m.span*.47);
      c.save();c.translate(g.cx,m.deck);c.scale(1,.13);glow(c,0,0,size,'#020713fd');c.restore()
    }
    c.translate(g.cx,g.cy);c.scale(s.scale??1,s.scale??1);c.translate(-g.cx,-g.cy);c.globalAlpha=s.alpha??1;
    drawModel(c,g,s,tex);c.restore()
  }
  return items
 }
 function backdrop(W,H,w,h,x,y,wide){
   const sig=[W,H,w,h,x,y,wide].join('/');
   if(sig===bg)return;bg=sig;
   const m=frame(w,h,wide);
   gallery(sky,W,H,{...m,cx:m.cx+x,cy:m.cy+y,deck:m.deck+y})
 }
 return {draw,backdrop}
}
window.SolidRoom={create,project,frame,hit,solids};
})();
