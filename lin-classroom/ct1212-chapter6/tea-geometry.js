/* 6.1.1, p.154 exercise 2. All positions use the length of one short edge.
   In the flat strip 0,1,2 mark the upper rim, 3,4,5 mark the lower rim. */
(function(root){
 'use strict';
 const {sin,cos,PI,sqrt,abs,min,max}=Math;
 const H=sqrt(3)/2,L=1.60,wrap=.52,first=.76;
 const clamp=(t,a=0,b=1)=>max(a,min(b,t));
 const mix=(a,b,t)=>a+(b-a)*t;
 const add=(a,b)=>a.map((x,i)=>x+b[i]);
 const sub=(a,b)=>a.map((x,i)=>x-b[i]);
 const mul=(a,t)=>a.map(x=>x*t);
 const dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0);
 const step=(a,b,t)=>clamp((t-a)/(b-a));
 const side=k=>k<3?-1:1;
 const fits=([a,b])=>a!==b&&side(a)!==side(b);
 const sign=[0,1,0];
 function face(id,base,u,v,n,cap=false){
   const at=(x,y)=>add(base,add(mul(u,x),mul(v,y)));
   const verts=cap?[base,at(1,0),at(.5,H)]:[base,at(1,0),at(1,L),at(0,L)];
   return {id,base,u,v,n,verts,at,mid:at(.5,cap?H/3:L/2)}
 }
 function pose(slots,p){
   const sides=[0,1,2].map(i=>{
     const angle=(i-1)*2*PI/3*step(0,wrap,p);
     const u=[cos(angle),0,-sin(angle)],n=[sin(angle),0,cos(angle)];
     const base=i===0?sub([-.5,-L/2,0],u):[i-1.5,-L/2,0];
     return face(i,base,u,sign,n)
   });
   function lid(k,a,id){
     const edge=sides[k%3],s=side(k),b=edge.at(0,s===1?L:0);
     const v=sub(mul(sign,s*cos(a)),mul(edge.n,sin(a)));
     const n=add(mul(edge.n,cos(a)),mul(sign,s*sin(a)));
     return face(id,b,edge.u,v,n,true)
   }
   const lids=slots.map((k,i)=>lid(k,PI/2*(i?step(first,1,p):step(wrap,first,p)),3+i));
   const rim=s=>sides.map(a=>[a.at(0,s>0?L:0),a.at(1,s>0?L:0)]);
   return {sides,lids,faces:sides.concat(lids),rim,slot:k=>lid(k,0,4)}
 }
 function view([yaw,pitch,spin]){
   const a=[cos(yaw),0,-sin(yaw)],b=[-sin(yaw)*sin(pitch),cos(pitch),-cos(yaw)*sin(pitch)];
   const X=sub(mul(a,cos(spin)),mul(b,sin(spin))),Y=add(mul(b,cos(spin)),mul(a,sin(spin)));
   const eye=[sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)];
   return {eye,X,Y,project:p=>[dot(p,X),dot(p,Y)]}
 }
 // Sort at the actual plane of each hinge, so a lid can be seen through
 // the hollow prism. At the duplicate end, the second flap sits outside.
 function painter(faces,eye){
   const eps=1e-7;
   function visit(parts){
     if(parts.length<2)return parts;
     const [pivot,...rest]=parts,front=[],back=[],on=[pivot],f=pivot.face;
     for(const part of rest){
       const poly=part.poly,ds=poly.map(x=>dot(f.n,sub(x,f.base)));
       if(max(...ds)<eps&&min(...ds)>-eps){on.push(part);continue}
       if(min(...ds)>-eps){front.push(part);continue}
       if(max(...ds)<eps){back.push(part);continue}
       const pos=[],neg=[];
       for(let i=0;i<poly.length;i++){
         const v=poly[i],j=(i+1)%poly.length,a=ds[i],b=ds[j];
         if(a>=-eps)pos.push(v);
         if(a<=eps)neg.push(v);
         if((a>eps&&b<-eps)||(a<-eps&&b>eps)){
           const x=add(v,mul(sub(poly[j],v),a/(a-b)));
           pos.push(x);neg.push(x)
         }
       }
       front.push({face:part.face,poly:pos});back.push({face:part.face,poly:neg})
     }
     return dot(f.n,eye)>=0?[...visit(back),...on,...visit(front)]:[...visit(front),...on.reverse(),...visit(back)]
   }
   return visit(faces.map(face=>({face,poly:face.verts})))
 }
 root.TeaMath={H,L,wrap,first,clamp,mix,add,sub,mul,dot,step,side,fits,pose,view,painter}
})(typeof window==='undefined'?module.exports:window);
