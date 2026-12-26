window.HatStage=(()=>{
 'use strict';
 const M=HatMath,{PI,TAU,clamp,axes,tip,dot,segment}=M;
 const {min,max,cos,sin,abs,sqrt,hypot}=Math;
 const {white,gold,ink,ice,paper,label,stroke}=HatArt;
 const {path,fill,line,disk,text,glow}=ChalkArt;
 const home=[2.24,-.235],flat=[0,PI/2],below=[.47,-.79],cutView=[2.33,-.17];
 const arc=(start,end,n,fn)=>Array.from({length:n+1},(_,i)=>fn(start+(end-start)*i/n));
 const delta=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]);
 function edged(c,pts,col,w=3,dashes=[]){
   stroke(c,pts,'#060e29a8',w+2.6);stroke(c,pts,col,w,dashes)
 }
 function draw(c,area,v,cover=false){
   const {x,y,w,h}=area,F=v.f,open=v.open,cam=v.camera;
   const sheet=M.cone(F,open),{half,point,normal}=sheet;
   const {x:X,y:Y,cam:eye}=axes(cam);
   const raw=p=>[dot(p,X),dot(p,Y)];
   const O=[0,0],fx=t=>raw(point(t*half));
   const foot=v.disc==='loose'?M.loose(F,v.ratio||1,v.drop||0):
     v.disc?sheet.bottom(v.disc,v.fold||0):null;
   const boundary=(D,n=80)=>arc(0,TAU,n,t=>raw(D.at(t)));
   const points=[O,...arc(-1,1,104,fx)];
   if(foot)points.push(...boundary(foot));
   const edge=sheet.bottom('edge'),base=sheet.bottom('arc');
   if(v.guide)points.push(...boundary(edge),...boundary(base));
   if(v.pom)points.push([0,-.11*v.pom],[-.09,0],[.09,0],[0,.085*v.pom]);
   const sx=points.map(p=>p[0]),sy=points.map(p=>p[1]);
   const W=max(...sx)-min(...sx),H=max(...sy)-min(...sy);
   const cx=(max(...sx)+min(...sx))/2,cy=(max(...sy)+min(...sy))/2;
   const short=min(w,h),pad=cover?3:clamp(short*.062,10,34);
   const L=area.unit||max(8,min((w-2*pad)/max(W,.72),(h-2*pad)/max(H,.64)));
   const origin=[x-cx*L,y-cy*L];
   const proj=q=>[origin[0]+q[0]*L,origin[1]+q[1]*L];
   const scene=p=>proj(raw(p)),P=(t,r=1)=>scene(point(t*half,r));
   const thick=clamp(short/124,2.7,5.4);
   c.save();c.lineJoin=c.lineCap='round';
   if(!cover){
     c.save();c.translate(x,y+H*L*.5+pad*.35);c.scale(max(W*L*.59,20),clamp(H*L*.057,6,30));
     glow(c,0,0,1,'#020921bc');c.restore()
   }
   function paintBase(D,ghost=false){
     const center=scene(D.center),rim=boundary(D,120).map(proj);
     const R=D.radius*L;
     if(ghost){
       fill(c,rim,'#6efede16');stroke(c,rim,ice,2.5,[6,6]);
       text(c,'放这里',...center,clamp(R*.29,11,17),ice);
       return
     }
     const bad=v.error&&v.disc!=='loose',off=v.drag||[0,0],light=bad?'#ff876c':ice;
     c.save();c.translate(...off);
     const ramp=c.createLinearGradient(center[0]-R,center[1]-R,center[0]+R,center[1]+R);
     [bad?'#faac68':'#76efdb',bad?'#ab3b56':'#158f9d',bad?'#51274b':'#193774'].forEach((col,i)=>ramp.addColorStop(i/2,col));
     fill(c,rim,ramp);
     const loop=(k,t0=0,t1=TAU)=>arc(t0,t1,96,t=>scene(D.at(t,k)));
     stroke(c,rim,light,thick);
     stroke(c,loop(.9),'#fffbd6d9',1.2);stroke(c,loop(.84),'#fffbd694',.9);
     for(let i=0;i<36;i++)line(c,[scene(D.at(i*PI/18,.68)),scene(D.at(i*PI/18,i%3===0?.49:.57))],'#c8fbf092',1.2);
     if(!v.guide&&!v.drag&&abs(dot(D.n,eye))>.38&&R>29){
       label(c,v.disc==='loose'?v.ratio===1?'刚好':'圆片':bad?'圆片':'底面',...center,clamp(R*.18,11,16),white,'#122845cb')
     }
     if(v.guide){
       const u=clamp(R*.22,10,16);
       disk(c,...center,u*1.22,ink,white,1.5);
       for(const k of [-1,1]){
         stroke(c,[[center[0]+u*.73*k,center[1]],[center[0]-u*.73*k,center[1]]],white,2);
         stroke(c,[[center[0]+u*.32*k,center[1]-.36*u],[center[0]+u*.73*k,center[1]],[center[0]+u*.32*k,center[1]+.36*u]],white,2)
       }
     }
     c.restore()
   }
   if(v.guide)paintBase(base,true);
   const onTop=foot&&(dot(foot.n,eye)>=0||v.guide);
   if(foot&&!onTop)paintBase(foot);
   // Cut only at true silhouettes. Inside sheets paint first, then the outside.
   const cuts=[-1],span=half/sheet.s;
   if(sheet.h>1e-8&&abs(cos(cam[1]))>1e-7){
     const k=sheet.s*eye[1]/(sheet.h*cos(cam[1]));
     if(abs(k)<1){
       const a=Math.acos(k);
       for(const z of [-a,a])for(let j=-2;j<=2;j++){
         const t=(z+cam[0]+TAU*j)/span;
         if(t>-1+1e-6&&t<1-1e-6)cuts.push(t)
       }
     }
   }
   cuts.push(1);cuts.sort((a,b)=>a-b);
   const parts=cuts.slice(1).map((b,i)=>{
     const a=cuts[i];return {a,b,inner:dot(normal((a+b)*half/2),eye)<0}
   });
   const halo=(a,b)=>arc(a,b,max(4,Math.ceil((b-a)*78)),t=>P(t));
   for(const layer of [true,false]){
     for(const {a,b,inner} of parts){
       if(layer!==inner)continue;
       paper(c,a,b,open,P,L,F,inner,v.plain);
       if(!cover&&(v.trace||v.error||v.lit)){
         edged(c,halo(a,b),v.error&&!onTop?'#ff8a72':gold,thick);
         if(v.trace&&open>.012)for(const t of [a,b]){
           if(abs(t)>.99999)edged(c,[origin,P(t)],ice,thick)
         }
       }
     }
   }
   if(foot&&onTop)paintBase(foot);
   if(v.disc==='loose'&&v.drop===0&&v.ratio!==1&&onTop)edged(c,halo(-1,1),gold,thick*.95,[7,5]);
   if(v.disc==='arc'&&v.fold===1&&onTop)edged(c,halo(-1,1),gold,thick);
   if(v.error&&v.disc==='edge'&&cam[1]<-.22){
     edged(c,halo(-1,1),'#ff9372',thick,[7,5]);
     const center=scene([0,sheet.h,0]);
     label(c,'空着的帽口',...center,clamp(short*.034,11,16),white,'#692b3cee')
   }
   if(v.mark&&open>.98){
     for(const t of [-1,1])disk(c,...P(t),thick*1.25,white,ink,1.6);
     disk(c,...origin,thick*1.2,white,ink,1.6);
     if(v.mark==='arc'){
       const mid=P(0);label(c,'弧边',mid[0],mid[1]-clamp(L*.10,18,38),clamp(short*.04,12,18),gold)
     }
   }
   const end=P(1),seamVisible=open>.01||dot(normal(half),eye)>-.001;
   if(!cover&&seamVisible&&v.trace&&open<=.012&&!v.dual&&!v.disc)edged(c,[origin,end],ice,thick);
   if(v.seam&&seamVisible){
     const p=P(1,1-v.cut);
     edged(c,[origin,end],gold,thick*.92,[8,6]);
     if(v.cut>0)edged(c,[end,p],ice,thick*1.2);
     if(v.cut===0)disk(c,...end,thick*1.02,white,ink,1);
     if(v.seam==='cut')HatArt.shears(c,end,origin,p,clamp(short*.064,15,28))
   }
   if(v.pom)HatArt.pom(c,origin[0],origin[1]-L*.017,L*.086*v.pom);
   c.restore();
   return {L,origin,end,arc:halo(-1,1),straight:[P(-1),P(1)],ring:scene(base.center),side:scene(edge.center),
     radius:F*L,disc:foot?scene(foot.center):null,seamVisible}
 }
 // Three independently rotated drawings for the matching exercise.
 function diagrams(c,area,rot=0){
   const {w,h,x,y}=area,stack=w<h*1.28;
   const u=min(w/(stack?2.25:3.55),h/(stack?2.42:1.35));
   const frame=u*.5,keys=['甲','乙','丙'],hit=[];
   const pts=stack?[[x-.54*u,y-.48*u],[x+.54*u,y-.48*u],[x,y+.53*u]]:[[x-u*1.13,y],[x,y],[x+u*1.13,y]];
   const alpha=PI/3,R=1/3;
   pts.forEach(([a,b],i)=>{
     const kind=(i+rot)%3,ang=[-.29,.28,-.46][i];
     const base=kind===2?[.5*sin(alpha)+R*cos(alpha),.5*cos(alpha)-R*sin(alpha)]:[0,1+R];
     const sides=kind===0?[[0,0],[.77,.94],[-.77,.94],[0,0]]:
       [[0,0],...arc(-alpha,alpha,64,t=>[sin(t),cos(t)]),[0,0]];
     if(kind===0)base[1]=.94+R;
     const tf=([x,y])=>[x*cos(ang)-y*sin(ang),x*sin(ang)+y*cos(ang)];
     const diskpts=HatArt.ring(...base,R,72).map(tf),poly=sides.map(tf);
     const all=poly.concat(diskpts),xx=all.map(p=>p[0]),yy=all.map(p=>p[1]);
     const ox=(max(...xx)+min(...xx))/2,oy=(max(...yy)+min(...yy))/2;
     const scale=.79*u/max(...[max(...xx)-min(...xx),max(...yy)-min(...yy)]);
     const fit=([x,y])=>[a+(x-ox)*scale,b+(y-oy)*scale-u*.089];
     fill(c,poly.map(fit),'#396ed1');stroke(c,poly.map(fit),'#acc7ff',2);
     fill(c,diskpts.map(fit),'#249e99');stroke(c,diskpts.concat([diskpts[0]]).map(fit),ice,2);
     label(c,keys[i],a,b+u*.452,clamp(u*.10,11,18));
     hit.push({a,b,r:frame})
   });
   return hit
 }
 function create(stage){
   const canvas=document.getElementById('scene'),sky=document.getElementById('sky');
   let w,h,area,geo;
   function resize(){
     w=stage.clientWidth;h=stage.clientHeight;
     const wide=getComputedStyle(document.getElementById('intro')).position==='absolute';
     const H=max(66,document.getElementById('tools').offsetTop-5);
     area={x:wide?w*.64:w*.5,y:H*.5,w:wide?w*.65:w*.975,h:H,wide};
     HatArt.board(sky,sky.clientWidth,sky.clientHeight,{...area,x:area.x+stage.offsetLeft,y:area.y+stage.offsetTop})
   }
   function render(v){
     if(!area)resize();
     const c=Gallery.ctx(canvas,w,h);
     if(v.quiz!=null){geo={hit:diagrams(c,area,v.quiz)};return}
     if(v.dual){
       const {x,y,w:W,h:H}=area,vertical=W<H*1.1;
       const span=vertical?W:W*.49,tall=vertical?H*.495:H;
       const u=min((span-14)/2.04,(tall-46)/1.12);
       for(let i=0;i<2;i++){
         const a=x+(vertical?0:(i-.5)*W*.5),b=y+(vertical?(i-.5)*H*.5:0);
         const f=(i?v.amount:12)/48;
         const circle=v.open>.995;
         const m={x:a,y:b-11,w:span,h:tall-29,unit:max(u,12)};
         const g=draw(c,m,{...v,f,plain:true});
         if(circle){
           const [A,B]=g.origin;
           for(let j=1;j<4;j++){
             const t=-f*PI+PI*j/2;
             if(t<f*PI-1e-4)stroke(c,[g.origin,[A+u*sin(t),B+u*cos(t)]],'#fff7ceaa',1.4,[4,4])
           }
         }
         const n=i?v.amount:12;
         label(c,(i?'乙':'甲')+' · '+(v.reveal?n+' 厘米':i?'半圆':'四分之一圆'),a,b+tall*.5-18,clamp(u*.12,11,17),i?gold:ice)
       }
       geo=null;return
     }
     geo=draw(c,area,v)
   }
   return {resize,render,get view(){return geo}}
 }
 return {create,draw,home,cutView,flat,below,delta}
})();
