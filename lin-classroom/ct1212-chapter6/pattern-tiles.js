/* 人教版七上 第152页 图6.1-4. One polygon per tile. The camera, hit areas,
   edge tracers, square checks and the magnifier share these coordinates. */
(function(){
'use strict';
const {cos,sin,PI,abs,min,max,hypot,sqrt}=Math;
const {ctx,paint,path,line,disk,oval,grad,linear,glow,gleam,rect,point,lerp}=window.Gallery;
const {sky,enamel,palettes}=window.MoonDesk;
const d=Math.SQRT1_2;
const tangram=[
  [[-2,-1],[-1,-1],[-2,0]],
  [[-2,0],[-1,-1],[0,0]],
  [[0,0],[1,-1],[2,-1],[1,0]],
  [[1,0],[2,-1],[2,0]],
  [[-2,0],[0,0],[-2,2]],
  [[0,0],[d,d],[0,2*d],[-d,d]],
  [[0,0],[2,0],[2,2]]
];
// Four congruent right triangles with legs in the ratio 2:3.
// On a 13 by 13 board their right angles are (4,6), (7,4), (9,7), (6,9).
const map13=([x,y])=>[4*x/13-2,4*y/13-2];
const quarter=([x,y],i)=>i===0?[x,y]:i===1?[-y,x]:i===2?[-x,-y]:[y,-x];
const blades=Array.from({length:4},(_,i)=>[[0,0],[13,0],[4,6]].map(t=>quarter(map13(t),i)));
const voidSquare=blades.map(p=>p[2]);
const angle=Math.atan2(2,3);
const clamp=(x,a=0,b=1)=>min(b,max(a,x));
const cross=(a,b,t)=>(b[0]-a[0])*(t[1]-a[1])-(b[1]-a[1])*(t[0]-a[0]);
const mean=p=>[0,1].map(i=>p.reduce((v,q)=>v+q[i],0)/p.length);
const norm=([x,y])=>{const r=hypot(x,y)||1;return [x/r,y/r]};
const sub=(u,v)=>[u[0]-v[0],u[1]-v[1]];
const add=(u,v,k=1)=>[u[0]+k*v[0],u[1]+k*v[1]];
const closed=p=>[...p,p[0]];
const distance=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]);
function bounds(p){
 const lo=[0,1].map(k=>min(...p.map(v=>v[k]))),hi=[0,1].map(k=>max(...p.map(v=>v[k])));
 return {x:lo[0],y:lo[1],w:hi[0]-lo[0],h:hi[1]-lo[1],mid:point(lo,hi,.5)}
}
function inset(p,depth){
 return p.map((v,j)=>{
   const a=norm(sub(p[(j+p.length-1)%p.length],v)),b=norm(sub(p[(j+1)%p.length],v)),u=norm(add(a,b));
   const den=abs(u[0]*a[1]-u[1]*a[0]);
   return add(v,u,depth/den)
 })
}
function frame(w,h,wide){
  const span=h-(wide?12:48);
  return {w,h,wide,span,cx:w*(wide?.597:.5),cy:span*.486}
}
function project(m,s){
  const {cx,cy,w,wide,span}=m,fan=s.fan;
  const A=fan?blades:tangram;
  const tilt=s.tilt,cs=cos(s.spin),sn=sin(s.spin),ct=cos(tilt),st=sin(tilt);
  const origin=fan?[0,0]:[0,.5];
  const rot=(v,z=0)=>{
    const x=v[0]-origin[0],y=v[1]-origin[1],k=x*sn+y*cs;
    return [x*cs-y*sn,k*ct-z*st,k*st+z*ct]
  };
  const lift=i=>s.found[i]&&!fan&&s.style!=='pair'?.056:0;
  const focus=s.focus,fly=s.fly;
  const spread=A.map((p,i)=>{
    const u=mean(p);
    const a=fan?quarter([0,-1],i):sub(u,origin);
    return p.map(v=>add(v,a,s.split*(fan?.59:.23)))
  });
  const thick=.216;
  const all=spread.flatMap((p,i)=>p.flatMap(v=>[rot(v,lift(i)),rot(v,-thick+lift(i))]));
  const r=bounds(all);
  const maxW=w*(wide?.629:.864),maxH=span*(fan?.809:.797);
  const unit=min(maxW/r.w,maxH/r.h);
  const at=(v,z=0)=>{
    const u=rot(v,z);return [cx+(u[0]-r.mid[0])*unit,cy+(u[1]-r.mid[1])*unit,u[2]*unit]
  };
  const project2=(a,z=0)=>at(a,z).slice(0,2);
  const t=spread.map((v,i)=>{
    const full=A[i],sel=focus===i,fl=sel?fly:0;
    const center=mean(full),pos=mean(v);
    const k=sel?lerp(unit,min(w*(wide?.486:.82),span*.737)/(i===5?Math.SQRT2:2.34),fl):unit;
    const roll=s.spin+fl*(i===5?s.turn*PI/4:0);
    const c=cos(roll),b=sin(roll);
    const mid=point(project2(pos,lift(i)),[cx,cy],fl);
    function proj(x,z=0){
      const [u,v]=sub(x,center);
      return [mid[0]+k*(c*u-b*v),mid[1]+k*((b*u+c*v)*ct-z*st)]
    }
    const poly=full.map(x=>proj(x)),under=full.map(x=>proj(x,-thick));
    const front=full.map(x=>proj(x,-.026));
    const roof=inset(full,.028).map(x=>proj(x));
    const faces=[];
    let margin=0;
    for(let j=0;j<poly.length;j++){
      const n=(j+1)%poly.length;
      const side=[front[j],under[j],under[n],front[n]];
      if(cross(...side)>0.0001)faces.push(side);
      margin=min(margin||Infinity,abs(cross(poly[j],poly[n],mid))/distance(poly[j],poly[n]))
    }
    return {i,full,k,proj,mid,poly,front,under,roof,faces,margin,
      layer:fl*1e4+lift(i)*1e3+at(pos)[2]/unit,material:fan?7+i:i}
  }).sort((a,b)=>a.layer-b.layer);
  const hole=voidSquare.map(v=>project2(v));
  const R=min(maxW*.486,span*.417),lensK=R*1.04;
  const look=v=>[cx+lensK*(v[0]*cs-v[1]*sn),cy+lensK*(v[0]*sn+v[1]*cs)];
  const inside=voidSquare.map(look);
  return {m,t,unit,at,project2,fan,tilt,hole,R,look,inside,finger:t.find(g=>g.i===focus)}
}
function contains(p,v){return p.every((a,i)=>cross(a,p[(i+1)%p.length],v)>=-.003)}
function hit(g,x,y){
  const t=[x,y];
  if(g.fan&&contains(g.hole,t))return 7;
  for(const p of [...g.t].reverse()){
    if(contains(p.poly,t)||p.faces.some(f=>contains(f,t)))return p.i
  }
  return -1
}
function edge(c,a,col,w){
 c.save();c.shadowBlur=9;c.shadowColor=col;line(c,closed(a),col,w);c.restore()
}
function side(c,p){
 const {k,material:i,faces,front,under}=p;
 const a=palettes[i],u=clamp(k*.009,.9,2.4);
 for(const v of faces){
   const n=norm(sub(v[2],v[1]));
   paint(c,v,linear(c,...v[0],...v[1],a[2],a[3],a[2],a[3]));
   paint(c,v,n[1]>0?'#290b1251':'#030b1868');
   line(c,[point(v[0],v[1],.77),point(v[3],v[2],.77)],'#ffc472bc',u);
   line(c,[v[0],v[1],v[2]],'#0b142063',u*1.5)
 }
}
function tile(c,p,tex,s){
 const {i,k,poly,front,full,roof,mid,material,proj}=p,a=palettes[material];
 const B=bounds(full),T=bounds(poly);
 const w=clamp(.010*k,.86,2.16);
 for(let j=0;j<poly.length;j++){
   const n=(j+1)%poly.length;
   paint(c,[front[j],poly[j],poly[n],front[n]],a[3])
 }
 const light=linear(c,T.x,T.y,T.x+T.w,T.y+T.h,'#fff3c8','#fbc958','#ac6827','#ffe6a4','#cb791e');
 paint(c,poly,light);
 for(let j=0;j<poly.length;j++){
   const n=(j+1)%poly.length,D=norm(sub(poly[n],poly[j]));
   const bright=D[0]-.65*D[1];
   paint(c,[poly[j],poly[n],roof[n],roof[j]],bright>.34?'#fff5c9':bright<-.6?'#693d1c99':'#ffdc944b')
 }
 c.save();path(c,roof);c.closePath();c.clip();
 // The enamel pattern stays attached to the tile while it turns.
 const l=proj([B.x,B.y]),dx=sub(proj([B.x+B.w,B.y]),l),dy=sub(proj([B.x,B.y+B.h]),l);
 c.save();c.transform(...dx,...dy,...l);c.drawImage(tex,0,0,1,1);c.restore();
 const off=T.w*(.1+.21*cos(s.spin*2+material*.3));
 paint(c,poly,linear(c,T.x+off,T.y-T.h*.4,T.x+off+.31*T.w,T.y+T.h*1.06,'#f9ffef00','#fefffc14','#fff8dc32','#fffdec00','#ffffff00','#1720370f','#04102438'));
 const edgeShade=linear(c,T.x,T.y,T.x+.24*T.w,T.y+T.h,'#ffefd24e','#ffffff00','#000b1e39');
 line(c,closed(roof),edgeShade,clamp(.07*k,2,14));
 c.restore();
 line(c,closed(roof),'#fff0c795',w*.77);
 line(c,closed(poly),'#ffedbbba',w);
 if(k>52){
  const trim=inset(full,.062).map(v=>proj(v));
  line(c,closed(trim),'#fff9d45e',w*.7)
 }
 if(s.style==='pair'&&i!==2&&i!==5){
   paint(c,poly,'#07192ed4');line(c,closed(poly),'#7fb8c977',1)
 }else if(s.style==='counted'&&!s.found[i]){
   paint(c,poly,'#041830bb')
 }
}
function trail(c,p,frac,color){
  c.save();c.shadowColor=color;c.shadowBlur=9;
  const n=p.length;
  paint(c,p,color+'18');
  for(let i=0;i<n;i++){
    const a=p[i],t=clamp(frac*n-i),b=point(a,p[(i+1)%n],t);
    if(t<=0)break;
    line(c,[a,b],color,3.2);
    disk(c,...a,4.2,color,'#fffdf5',1.1);
    if(t<1)gleam(c,...b,14,'#fff3b3')
  }
  c.restore()
}
function badge(c,p,no,counted){
 const [x,y]=p.mid,r=clamp(p.margin*.59,8.6,17);
 disk(c,x,y,r,'#06344fe8','#befff9',1.5);
 if(counted){
   c.font='bold '+Math.round(r*1.26)+'px system-ui,sans-serif';c.fillStyle='#f8fffe';c.textAlign='center';c.textBaseline='middle';c.fillText(''+no,x,y+.4)
 }else line(c,[[x-r*.42,y],[x-r*.081,y+r*.32],[x+r*.4,y-r*.32]],'#edfffd',2.3)
}
function marks(c,p,v,color){
 c.save();
 for(let j=0;j<4;j++){
   const a=p[j],b=p[(j+1)%4],prev=p[(j+3)%4],len=distance(a,b);
   const u=norm(sub(b,a)),w=norm(sub(prev,a)),m=point(a,b,.5);
   const l=clamp(.099*len,9,32),h=clamp(.045*len,5,13);
   const width=clamp(len*.016,1.8,3.2);
   c.globalAlpha=clamp(v*6-j);
   line(c,[add(a,u,l),add(add(a,u,l),w,l),add(a,w,l)],color,width);
   c.globalAlpha=clamp(v*6-j-1);
   line(c,[add(m,w,-h),add(m,w,h)],color,width+.18)
 }
 c.restore()
}
function parallelPairs(c,p){
 // Mark the two pairs with one and two arrowheads, respectively.
 const r=clamp(p.k*.073,4.5,10);
 for(let j=0;j<4;j++){
   const a=p.poly[j],b=p.poly[(j+1)%4],mid=point(a,b,.5);
   const t=norm(sub(b,a)),normal=[-t[1],t[0]];
   const u=j>1?[-t[0],-t[1]]:t;
   const center=add(mid,normal,r*.62);
   for(const d of j%2===0?[0]:[-.58,.58]){
     const loc=add(center,u,d*r),tip=add(loc,u,r*.5),base=add(loc,u,-.43*r);
     const arrow=[add(base,normal,r*.73),tip,add(base,normal,-r*.73)];
     line(c,arrow,'#fffbd7',4);line(c,arrow,'#663008',2.1)
   }
 }
}
function compareAngle(c,p,f){
 const [a,b,,d]=p.poly,r=distance(a,d)*.43;
 const x=norm(sub(d,a)),y=[x[1],-x[0]],z=norm(sub(b,a));
 c.save();c.globalAlpha=f;
 const X=add(a,x,r),Y=add(a,y,r);
 paint(c,[a,Y,add(a,z,r)],'#ff915f59');
 line(c,[X,a,Y],'#ffffff',3.2);
 line(c,[add(a,x,r*.42),add(add(a,x,r*.42),y,r*.42),add(a,y,r*.42)],'#ffffff',2.6);
 line(c,[a,add(a,z,r*1.12)],'#622c13',3.25);disk(c,...a,5,'#ff9366','#ffeec9',1.9);
 c.restore()
}
function lens(c,g,s){
 const {m:{cx,cy},R,inside,look}=g,v=s.lens;
 c.save();c.globalAlpha=v;
 const r=R*(.64+.36*v);
 glow(c,cx,cy,r*1.31,'#02101ff0');
 disk(c,cx,cy,r+7,'#101f2c','#edcc82',1.8);
 c.save();c.beginPath();c.arc(cx,cy,r,0,PI*2);c.clip();
 rect(c,cx-r,cy-r,2*r,2*r,'#f5f4df');
 for(let j=0;j<4;j++){
   const a=blades[j].map(look);
   paint(c,a,['#df7834','#ffa842','#d7632f','#ffac52'][j]);
   line(c,closed(a),'#8d4727',1.8)
 }
 disk(c,cx,cy,r,grad(c.createRadialGradient(cx,cy,.51*r,cx,cy,r),['#091d3300','#35172614','#120e227c']));
 edge(c,inside,'#60ffe6',3.8);
 line(c,closed(inside),'#075462',1.9);
 marks(c,inside,s.marks,'#075462');
 c.restore();
 disk(c,cx,cy,r+1,null,'#ffe7ab',1.3);
 gleam(c,cx-.707*r,cy-.707*r,14,'#fff5c6');c.restore()
}
function create(scene,back){
 const texture=palettes.map((_,i)=>enamel(i));let last='';
 function backdrop(W,H,x,y,m){
   const sig=[W,H,x,y,m.w,m.h,m.wide,window.devicePixelRatio].join('/');
   if(last===sig)return;
   last=sig;sky(back,W,H,{...m,cx:m.cx+x,cy:m.cy+y})
 }
 function draw(m,s){
   const c=ctx(scene,m.w,m.h),g=project(m,s);
   c.lineJoin='round';c.lineCap='round';
   const {t,unit,fan,hole}=g;
   if(!s.icon){
     for(const p of t){
       const a=p.i===s.focus?1:1-s.fly;
       if(a<.01)continue;
       c.save();c.globalAlpha=a*.57;c.shadowColor='rgba(1,9,24,'+a*.84+')';c.shadowBlur=unit*.12;c.shadowOffsetY=unit*.093;
       paint(c,p.under,'#020819');c.restore()
     }
   }
   if(fan&&s.split<=.001)paint(c,hole,'#fff8dc');
   for(const p of t){
     const active=s.focus===p.i;
     if(s.fly===1&&!active)continue;
     c.save();c.globalAlpha=active?1:1-s.fly;
     side(c,p);tile(c,p,texture[p.material],s);
     c.restore()
   }
   if(!fan){
     for(const p of t){
       if(s.found[p.i]&&s.style!=='pair'&&s.style!=='whole'){
         edge(c,p.poly,'#8cfff1',2.7);badge(c,p,s.found[p.i],s.style==='counted')
       }
       if(s.hover===p.i&&s.fly===0&&!s.found[p.i])edge(c,p.poly,'#fff6b7',2.6);
       if(s.probe===p.i)trail(c,p.poly,s.stroke,s.error?'#ff926b':'#fff5aa')
     }
     if(s.names){
       parallelPairs(c,t.find(a=>a.i===2));
       marks(c,t.find(a=>a.i===5).poly,1,'#034959')
     }
     if(s.focus===5&&s.fly>.82){
       const a=g.finger.poly;
       edge(c,a,'#98fff8',2.6);
       marks(c,a,s.marks,'#063e51')
     }
     if(s.focus===2&&s.fly>.82)compareAngle(c,g.finger,s.marks)
   }else{
     if(s.stroke>0&&s.split<=.001)trail(c,hole,s.stroke,'#8ffff4');
     if(s.lens>0)lens(c,g,s)
   }
   return g
 }
 return {draw,backdrop}
}
window.PatternTiles={project,frame,hit,create,tangram,blades,voidSquare,angle};
})();
