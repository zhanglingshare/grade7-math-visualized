/* Lengths are in cm. +y points down. A cut along a generator opens
   the wall without stretching it. A round end swings about the tangent
   at its actual attachment point on the paper. */
(function(root){
 'use strict';
 const {sin,cos,PI,sqrt,hypot}=Math, tau=2*PI;
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
 const mix=(a,b,t)=>a+(b-a)*t;
 const add=(a,b)=>a.map((x,i)=>x+b[i]), mul=(a,n)=>a.map(x=>x*n);
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 const up=[0,1,0],ballRadius=2;
 function sheet(C,H,curl=1){
   if(!(C>0&&H>0))throw RangeError('Positive circumference and height required');
   const R=C/tau,k=clamp(curl)/R;
   // s is distance along a horizontal edge from its midpoint.
   // The second form of cos(x)-1 avoids cancellation near a flat sheet.
   const at=(s,y=0)=>k?[sin(k*s)/k,y,-2*sin(k*s/2)**2/k]:[s,y,0];
   const normal=s=>[sin(k*s),0,cos(k*s)],tangent=s=>[cos(k*s),0,-sin(k*s)];
   function cap(side,fraction,fold){
     const a=fraction*C,hinge=at(a,side*H/2),u=tangent(a),n=normal(a);
     const phi=clamp(fold)*PI/2;
     const v=add(mul(up,side*cos(phi)),mul(n,-sin(phi)));
     const face=add(mul(n,cos(phi)),mul(up,side*sin(phi)));
     const center=add(hinge,mul(v,R));
     const edge=t=>add(center,add(mul(u,R*sin(t)),mul(v,-R*cos(t))));
     return {center,hinge,u,v,face,edge,side,R,fold}
   }
   return {C,H,R,k,at,normal,tangent,cap}
 }
 function axes([a,b,r]){
   const x=[cos(a),0,-sin(a)],y=[sin(a)*sin(b),cos(b),cos(a)*sin(b)];
   return {x:add(mul(x,cos(r)),mul(y,-sin(r))),y:add(mul(x,sin(r)),mul(y,cos(r))),
     eye:[sin(a)*cos(b),-sin(b),cos(a)*cos(b)]}
 }
 function progress(p){
   // Keep lids perpendicular to the tangent only after the body closes.
   return {curl:clamp(p/.60),a:clamp((p-.60)/.20),b:clamp((p-.80)/.20)}
 }
 function contact(C,t){
   const x=C*t,r=C/tau,a=tau*t;
   return {x,angle:a,r,mark:[x-r*sin(a),r*(cos(a)-1)]}
 }
 // For a vertical drop the centre stops above the circular rim when
 // the horizontal section of the sphere first has the radius of the bore.
 function landing(C,H){
   const r=C/tau,d=ballRadius;
   const fits=r>=d&&H>=2*d;
   const y=r<d?-sqrt(d*d-r*r):H-d;
   return {fits,y,r}
 }
 function pointOnSegment(p,a,b){
   const u=b[0]-a[0],v=b[1]-a[1];
   const t=clamp(((p[0]-a[0])*u+(p[1]-a[1])*v)/(u*u+v*v||1));
   return {t,d:hypot(p[0]-a[0]-t*u,p[1]-a[1]-t*v)}
 }
 root.TubeMath={tau,clamp,mix,add,mul,dot,axes,sheet,contact,progress,landing,ballRadius,pointOnSegment}
})(typeof window==='undefined'?module.exports:window);
