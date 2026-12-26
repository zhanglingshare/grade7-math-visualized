/* A developable paper cone. Distances from the tip are measured in units
   of one slant length. a is the angle on the unrolled paper, in radians. */
(function(root){
 'use strict';
 const {PI,sin,cos,asin,hypot}=Math,TAU=2*PI;
 const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
 const add=(p,q)=>[p[0]+q[0],p[1]+q[1],p[2]+q[2]];
 const mul=(p,n)=>[p[0]*n,p[1]*n,p[2]*n];
 const sub=(p,q)=>add(p,mul(q,-1));
 const dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2];
 const tip=[0,0,0],right=[1,0,0];
 function cone(fraction,opening){
   if(!(fraction>0&&fraction<1))throw RangeError('The sheet must be a proper sector');
   const beta=asin(fraction)+(PI/2-asin(fraction))*clamp(opening);
   const s=sin(beta),h=cos(beta),angle=fraction*TAU,half=angle/2;
   // A ring at distance r from the tip has radius r*s. Its azimuth is a/s,
   // so a strip of paper always has length r*da, even halfway through.
   const point=(a,r=1)=>[r*s*sin(a/s),r*h,r*s*cos(a/s)];
   const along=a=>[cos(a/s),0,-sin(a/s)];
   const normal=a=>[h*sin(a/s),-s,h*cos(a/s)];
   function bottom(where='arc',swing=0,ratio=1){
     const radius=fraction*ratio;
     let joint,u,v,n;
     if(where==='edge'){
       joint=point(half,.54);u=point(half);v=along(half);n=normal(half);
     }else{
       // The base turns about the tangent at the midpoint of the arc.
       // A full turn down is allowed only once the two cut edges meet.
       const g=beta-(beta+PI/2)*clamp(swing);
       joint=point(0);u=right;v=[0,cos(g),sin(g)];n=[0,-sin(g),cos(g)]
     }
     const center=add(joint,mul(v,radius));
     const at=(t,k=1)=>add(center,add(mul(u,k*radius*sin(t)),mul(v,-k*radius*cos(t))));
     return {joint,center,u,v,n,radius,at}
   }
   return {s,h,angle,half,beta,point,along,normal,bottom}
 }
 // A loose comparison disc is centred on the axis for a size test.
 function loose(fraction,ratio,drop=0){
   const radius=fraction*ratio;
   const center=[0,Math.sqrt(1-fraction*fraction)+drop,0];
   return {center,radius,n:[0,1,0],at:(a,k=1)=>add(center,[k*radius*sin(a),0,k*radius*cos(a)])}
 }
 function axes([yaw,pitch]){
   return {x:[cos(yaw),0,-sin(yaw)],y:[sin(yaw)*sin(pitch),cos(pitch),cos(yaw)*sin(pitch)],
     cam:[sin(yaw)*cos(pitch),-sin(pitch),cos(yaw)*cos(pitch)]}
 }
 function segment(p,a,b){
   const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy;
   const t=clamp(l?((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l:0);
   return {distance:hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dy*t),t}
 }
 root.HatMath={PI,TAU,clamp,add,mul,sub,dot,cone,loose,tip,axes,segment}
})(typeof window==='undefined'?module.exports:window);
