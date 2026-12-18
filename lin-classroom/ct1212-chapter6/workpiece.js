/* 七上 6.1.1, pp.152–153. One solid swept from an L profile.
   Coordinates reproduce the proportions of Fig.6.1-5; they are not measurements.
   +x goes right, +y up, +z toward the front of the object. */
(() => {
'use strict';
const {PI,cos,sin,min,max,abs,hypot}=Math;
const {lerp}=window.Gallery;
const clamp=(t,a=0,b=1)=>max(a,min(t,b));
const smooth=t=>(t=clamp(t),t*t*(3-2*t));
const range=(a,b,p)=>smooth((p-a)/(b-a));
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
const unit=v=>v.map(x=>x/(hypot(...v)||1));
const mix=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
const W=3.72,H=3.40,D=1.60,A=2.12,B=1.66;
const outline=[[0,0],[W,0],[W,H],[A,H],[A,B],[0,B]];
const points=[0,-D].flatMap(z=>outline.map(([x,y])=>[x,y,z]));
const front=[0,1,2,3,4,5],back=front.map(i=>i+6);
const planes=[
  ['low',[5,4,10,11],[0,1,0]],['riser',[4,3,9,10],[-1,0,0]],
  ['high',[3,2,8,9],[0,1,0]],['foot',[0,1,7,6],[0,-1,0]],
  ['left',[0,5,11,6],[-1,0,0]],['right',[1,2,8,7],[1,0,0]],
  ['front',front,[0,0,1]],['back',back,[0,0,-1]]
].map(([id,idx,n])=>({id,idx,n}));
const edges=front.flatMap(i=>{const j=(i+1)%6;return [[i,j],[i+6,j+6],[i,i+6]]});
const feature=[front.map(i=>[i,(i+1)%6]),[[5,11],[4,10]],[[4,10],[3,9]]];
const targets=[[0,0],[PI/2,0],[0,PI/2]];
const home={yaw:-.57,tilt:.42,skew:1};
function route(d,t){
  t=clamp(t);
  const [yaw,tilt]=targets[d];
  if(d===1){
    // Turn past the front to expose the low shelf before coming down to eye level.
    const a=range(0,.56,t),b=range(.49,1,t);
    return {yaw:lerp(lerp(home.yaw,.91,a),yaw,b),tilt:lerp(lerp(home.tilt,.47,a),tilt,b),skew:1-range(0,.4,t)}
  }
  if(d===2){
    // Move to the low side before looking down. From the high side the
    // vertical riser hides one of the two edges we want the child to follow.
    const a=range(0,.54,t),b=range(.54,1,t);
    return {yaw:lerp(lerp(home.yaw,.53,a),yaw,b),tilt:lerp(lerp(home.tilt,.87,a),tilt,b),skew:1-range(0,.38,t)}
  }
  return {yaw:lerp(home.yaw,yaw,smooth(t)),tilt:lerp(home.tilt,tilt,smooth(t)),skew:1-smooth(t)}
}
function basis({yaw,tilt,skew}){
  const c=cos(yaw),s=sin(yaw),a=cos(tilt),b=sin(tilt);
  // The printed drawing uses a receding oblique axis. Orbit and the three
  // end positions use an orthographic camera. All rays remain parallel.
  const u=mix([c,0,s],[1,0,-.82],skew);
  const v=mix([s*b,a,-c*b],[0,1,-.49],skew);
  return {u,v,n:unit(cross(u,v))}
}
function bounds(p){
  let l=Infinity,t=l,r=-l,b=-t;
  for(const [x,y] of p){l=min(l,x);t=min(t,y);r=max(r,x);b=max(b,y)}
  return {l,t,r,b,w:r-l,h:b-t,x:(l+r)/2,y:(t+b)/2}
}
function frame(w,height,wide){
  const h=max(86,height-49),x=w*(wide?.573:.5),y=h*.447;
  const size=min(w*(wide?.529:.872),h*.896,820);
  const across=w>h*1.28;
  let sheet,review;
  if(across){
    const a=min(w*(wide?.392:.453),h*.927,510);
    sheet={x:w*(wide?.776:.74),y:h*.48,size:a};
    review={x:w*(wide?.405:.25),y:h*.47,size:min(w*(wide?.30:.423),h*.76,542)}
  }else{
    const a=min(w*.91,h*.508,440);
    sheet={x:w*.50,y:h-a*.5-2,size:a};
    review={x:w*.50,y:(h-a)*.45,size:min(w*.73,(h-a)*.84)}
  }
  return {w,h,height,x,y,wide,across,size,sheet,review}
}
function project(m,s){
  const {u,v,n}=basis(s),q=points.map(pt=>[dot(pt,u),-dot(pt,v)]);
  const b=bounds(q),box=s.review?m.review:m;
  const cap=s.review?box.size*.894:m.h*.744;
  const scale=min(box.size/b.w,cap/b.h,box.size/3.55)*(s.enter==null?1:.89+.11*s.enter);
  const pt=([a,b1])=>[box.x+(a-b.x)*scale,box.y+(b1-b.y)*scale];
  const p=q.map(pt),vp=a=>pt([dot(a,u),-dot(a,v)]);
  const visible=planes.filter(f=>dot(f.n,n)>.000001)
    .map(f=>({...f,poly:f.idx.map(i=>p[i]),facing:dot(f.n,n)}));
  return {u,v,n,p,vp,scale,b:bounds(p),visible,x:box.x,y:box.y,size:box.size}
}
// The solid equals the union of two rectangular prisms for occlusion tests
// ONLY. The contact rectangle and the imaginary split across the front are
// never drawn. Test an open ray to the observer against the two interiors.
const volumes=[[[0,W],[0,B],[-D,0]],[[A,W],[0,H],[-D,0]]];
function behind(p,n){
  for(const box of volumes){
    let a=0,b=Infinity;
    for(let k=0;k<3;k++){
      const lo=box[k][0]+1e-6,hi=box[k][1]-1e-6;
      if(abs(n[k])<1e-9){if(p[k]<=lo||p[k]>=hi){b=-1;break}}
      else{
        const r=(lo-p[k])/n[k],s=(hi-p[k])/n[k];
        a=max(a,min(r,s));b=min(b,max(r,s))
      }
    }
    if(b>a)return true
  }
  return false
}
function portions(g,i,j){
  // Projected silhouette crossings are the only possible visibility changes.
  const a=g.p[i],b=g.p[j],dx=b[0]-a[0],dy=b[1]-a[1];
  if(hypot(dx,dy)<.035)return [];
  const divisions=[0,1];
  for(const [k,l] of edges){
    if(k===i||l===i||k===j||l===j)continue;
    const x=g.p[k],z=g.p[l],ux=z[0]-x[0],uy=z[1]-x[1],den=dx*uy-dy*ux;
    if(abs(den)<1e-7)continue;
    const ax=x[0]-a[0],ay=x[1]-a[1];
    const t=(ax*uy-ay*ux)/den,r=(ax*dy-ay*dx)/den;
    if(r>=-1e-7&&r<=1+1e-7&&t>0&&t<1)divisions.push(t)
  }
  divisions.sort((a,b)=>a-b);
  const parts=[];
  for(let k=1;k<divisions.length;k++){
    const l=divisions[k-1],r=divisions[k];
    if(r-l<1e-6)continue;
    const hidden=behind(mix(points[i],points[j],(l+r)/2),g.n);
    const prev=parts.at(-1);
    if(prev&&prev.hidden===hidden)prev.line[1]=mix(a,b,r);
    else parts.push({hidden,line:[mix(a,b,l),mix(a,b,r)]})
  }
  return parts
}
// Fig.6.1-6 diagrams are computed from the same vertices as the 3D scene.
function diagram(d){
  const {u,v}=basis(route(d,1));
  const p=points.map(pt=>[dot(pt,u),-dot(pt,v)]),b=bounds(p);
  const at=i=>[p[i][0]-b.l,p[i][1]-b.t].map(k=>Math.round(k*1000)/1000);
  const ids=[front,[0,6,9,3],[5,2,8,11]][d];
  return {width:b.w,height:b.h,poly:ids.map(at),line:d?feature[d][0].map(at):null}
}
window.Workpiece={W,H,A,B,D,points,planes,edges,feature,home,targets,route,frame,project,portions,diagram,clamp,smooth,range,bounds,dot,mix,unit};
})();

