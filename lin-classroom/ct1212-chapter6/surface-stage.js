/* 人教版七上 6.1.1 · p.152 练习2。Y 向上，正交投影，面与命中区域共用顶点。
   两个旋转体的侧面各为一整块曲面，轮廓采样线不作为棱。 */
(() => {
'use strict';
const {cos,sin,atan2,PI,hypot,abs,min,max}=Math, TAU=2*PI;
const {lerp}=window.Gallery;
const add=(p,q)=>p.map((v,i)=>v+q[i]),sub=(p,q)=>p.map((v,i)=>v-q[i]),mul=(p,k)=>p.map(v=>v*k);
const dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2];
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x],unit=p=>mul(p,1/(hypot(...p)||1));
const center=p=>mul(p.reduce(add),1/p.length);
const clamp=(t,l=0,r=1)=>max(l,min(r,t)),ease=t=>(t=clamp(t),t*t*(3-2*t));
const loop=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const ring=(y,n,r)=>loop(n,i=>{const a=(i-.5)*TAU/n;return [r*sin(a),y,r*cos(a)]});
const box=y=>[[-1.44,y,1],[1.44,y,1],[1.44,y,-1],[-1.44,y,-1]];
function build(index){
  const faces=[],points=[],round=index<2,pyramid=index===1||index===3,house=index===4;
  const n=[160,160,5,6,4][index],h=[1.04,1.15,.97,1.12,.51][index];
  const ringAt=y=>house?box(y):ring(y,n,[.98,.99,1.08,1.18,1][index]);
  const bot=ringAt(house?-1:-h),top=ringAt(house?.015:h),tip=house?[0,1.04,0]:[0,h,0];
  const plane=(group,label,shape,p,N,part='body')=>{
    const normal=N||unit(cross(sub(p[1],p[0]),sub(p[2],p[0])));
    const mid=center(p);
    const u=N?[1,0,0]:unit(sub(p[1],p[0])),v=cross(normal,u);
    faces.push({group,label,shape,p,normal,mid,u,v,part,id:faces.length});
  };
  const up=[0,1,0],down=[0,-1,0];
  if(!pyramid&&!house)plane(round?'top':'ends','上底面',round?'圆':'五边形',top,up);
  plane(index===2?'ends':'base',!pyramid&&!house?'下底面':'底面',round?'圆':house?'长方形':pyramid?'六边形':'五边形',bot,down);
  if(!round)for(let i=0;i<n;i++){
    const j=(i+1)%n;
    if(pyramid)plane('sides','侧面','三角形',[bot[i],bot[j],tip]);
    else plane('sides',house?'墙面':'侧面','长方形',[bot[i],bot[j],top[j],top[i]]);
  }
  if(house){
    for(let i=0;i<4;i++)plane('roof','屋顶','三角形',[top[i],top[(i+1)%4],tip],null,'roof');
    plane('join','贴合处','长方形',top,up,'joint');
    plane('join','贴合处','长方形',top,down,'roofJoint');
  }
  if(round)faces.push({id:faces.length,label:'弯曲的侧面',group:'curve',shape:null,p:[],part:'curve'});
  points.push(...bot,...(pyramid?[tip]:top));
  if(house)points.push(tip);
  return {index,n,round,pyramid,house,h,bot,top,tip,faces,points,groups:[...new Set(faces.map(f=>f.group).filter(g=>g!=='curve'&&g!=='join'))]};
}
const solids=loop(5,build);
function bounds(p){
  let l=Infinity,t=l,r=-l,b=-t;
  for(const [x,y] of p){l=min(l,x);r=max(r,x);t=min(t,y);b=max(b,y)}
  return {l,t,r,b,x:(l+r)/2,y:(t+b)/2,w:r-l,h:b-t};
}
function frame(w,height,wide){
  const h=max(80,height-48),x=wide?.578*w:w*.5,y=h*.47;
  const size=min(w*(wide?.51:.84),h*.78,722);
  const across=w>=h*1.17;
  return {w,h,height,x,y,wide,size,across};
}
function pose(yaw,tilt){
  const a=cos(yaw),b=sin(yaw),d=cos(tilt),e=sin(tilt);
  return ([x,y,z])=>[a*x+b*z,d*y-e*(a*z-b*x),d*(a*z-b*x)+e*y];
}
const rot=(p,axis,a)=>add(add(mul(p,cos(a)),mul(cross(axis,p),sin(a))),mul(axis,dot(p,axis)*(1-cos(a))));
function hull(points){
  const p=points.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  function half(arr){
    const out=[];
    for(const q of arr){
      while(out.length>1){
        const a=out.at(-2),b=out.at(-1);
        if((b[0]-a[0])*(q[1]-a[1])>(b[1]-a[1])*(q[0]-a[0]))break;
        out.pop()
      }
      out.push(q)
    }
    out.pop();return out
  }
  return [...half(p),...half(p.reverse())]
}
function contains(p,x,y){
  let a=false;
  for(let i=0,j=p.length-1;i<p.length;j=i++){
    const [u,v]=p[i],[b,d]=p[j];
    if((v>y)!==(d>y)&&x<(b-u)*(y-v)/(d-v)+u)a=!a;
  }
  return a
}
function pick(g,x,y){
  for(let i=g.list.length-1;i>=0;i--){
    const f=g.list[i];
    if(contains(f.poly,x,y))return f
  }
  return null
}
// A detached copy first clears the solid, then turns rigidly around the
// normal's line of nodes. Only the display magnification changes uniformly.
function lift(g,f,m,t){
  const n=g.turn(f.normal),U=g.turn(f.u),d=hypot(n[0],n[1]);
  const axis=d>1e-7?[n[1]/d,-n[0]/d,0]:[1,0,0],angle=atan2(d,n[2]);
  const u=rot(U,axis,angle);
  let roll=-atan2(u[1],u[0]);
  if(f.shape==='圆')roll=0;
  else if(f.shape==='长方形'&&abs(roll)>PI/2)roll-=Math.sign(roll)*PI;
  const straight=f.p.map(p=>[dot(sub(p,f.mid),f.u),dot(sub(p,f.mid),f.v)]);
  const bb=bounds(straight);
  const turn=ease((t-.09)/.8),level=ease((t-.42)/.56);
  const local=f.p.map(p=>{
    const q=rot(rot(g.turn(sub(p,f.mid)),axis,turn*angle),[0,0,1],level*roll);
    return [q[0]-bb.x*turn,-q[1]+bb.y*turn]
  });
  const {w,h,wide,across}=m;
  const x=across?(wide?.802:.766)*w:w*.625, y=across?.423*h:h*.218;
  const z=min(w*(across?(wide?.277:.363):.51)/bb.w,h*(across?.54:.322)/bb.h,430/max(bb.w,bb.h));
  const k=ease(t),box=bounds(local),start=g.pt(f.mid);
  // Keep the entire rotating copy in view, even when its diagonal is taller
  // than its final height. The same scale is applied along both axes.
  const size=min(lerp(g.size,z,k),(w-16)/box.w,(h-16)/box.h);
  const dist=sin(PI*t)*min(m.size*.135,68);
  const end=[lerp(start[0],x,k)+dist*(n[0]+.32),lerp(start[1],y,k)-dist*(n[1]+.55)];
  end[0]=clamp(end[0],8-box.l*size,w-8-box.r*size);
  end[1]=clamp(end[1],8-box.t*size,h-8-box.b*size);
  const poly=local.map(v=>add(end,mul(v,size)));
  return {f,start,poly,end,b:bounds(poly),size,t};
}
function project(m,s){
  const obj=solids[s.index],{w,h,across,wide}=m;
  const turn=pose(s.yaw,s.tilt),gap=(s.gap||0)*1.03;
  const raising=p=>add(p,[0,gap,0]);
  const outline=obj.house&&gap?[...obj.bot,...obj.top,...obj.top.map(raising),raising(obj.tip)]:obj.points;
  const natural=outline.map(turn),b=bounds(natural);
  const k=ease(s.lift||0);
  const x=lerp(m.x,w*(across?(wide?.449:.258):.372),k);
  const y=lerp(m.y,h*(across?.477:.69),k);
  const maxW=min(w*(wide?.508:.88),m.size*(obj.house?1.22:1.12));
  const msize=min(maxW/b.w,m.size/b.h,m.size/2.30);
  const sideSize=min(w*(across?(wide?.29:.393):.612)/b.w,h*(across?.58:.414)/b.h,msize);
  const size=lerp(msize,sideSize,k)*(s.enter==null?1:.88+.12*s.enter);
  function pt(p){const q=turn(p);return [x+size*(q[0]-b.x),y-size*(q[1]-b.y)]}
  const list=[],poly=outline.map(pt);
  const g={obj,x,y,pt,size,turn,b:bounds(poly),list,gap};
  if(obj.round){
    const f=obj.faces.at(-1);
    list.push({...f,poly:hull(poly),c:[x,y],depth:-99,cos:1});
  }
  for(const f of obj.faces){
    if(f.group==='curve'||f.group==='join'&&!gap)continue;
    const n=turn(f.normal);if(n[2]<.0003)continue;
    const roof=f.part==='roof'||f.part==='roofJoint',move=p=>roof&&gap?raising(p):p;
    list.push({...f,poly:f.p.map(p=>pt(move(p))),c:pt(move(f.mid)),depth:turn(move(f.mid))[2],cos:n[2],n,roof})
  }
  list.sort((a,b)=>(gap&&a.roof!==b.roof?(s.tilt>=0?1:-1)*(a.roof?1:-1):a.depth-b.depth));
  if(s.face>=0&&s.lift>0)g.copy=lift(g,obj.faces[s.face],m,s.lift);
  return g
}
window.SurfaceGeometry={frame,solids,pose,project,pick,bounds,clamp,center,ease,TAU,add,mul,sub,unit,cross,dot};
})();

