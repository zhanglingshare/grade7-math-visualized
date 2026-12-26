/* 纸盒的每一面都用独立纸张坐标绘制。正面图案在折叠时随纸旋转。 */
window.ChalkArt=(()=>{
 'use strict';
 const {sin,cos,PI,min,max,round}=Math;
 const tau=PI*2, family='"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
 function rng(seed){return ()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296}
 function path(c,points,close=false){
   c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(close)c.closePath()
 }
 function fill(c,a,color){path(c,a,true);c.fillStyle=color;c.fill()}
 function line(c,a,color,width=1){path(c,a);c.lineWidth=width;c.strokeStyle=color;c.stroke()}
 function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function disk(c,x,y,r,col,stroke,w=1){
   c.beginPath();c.arc(x,y,r,0,tau);
   if(col){c.fillStyle=col;c.fill()}
   if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
 }
 function grad(g,colors){colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g}
 function ramp(c,x,y,u,v,...stops){return grad(c.createLinearGradient(x,y,u,v),stops)}
 function glow(c,x,y,r,col){disk(c,x,y,r,grad(c.createRadialGradient(x,y,0,x,y,r),[col,col.slice(0,7)+'00']))}
 function text(c,s,x,y,size,color,weight=700){
   c.fillStyle=color;c.font=weight+' '+size+'px '+family;
   c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y)
 }
 function outline(c,x,y,w,h,r,col,lw){
   c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);
   c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();c.strokeStyle=col;c.lineWidth=lw;c.stroke()
 }
 function star(c,x,y,r,col){
   fill(c,Array.from({length:8},(_,i)=>{
     const t=PI*i/4,l=r*(i%2?.24:1);return [x+l*cos(t),y+l*sin(t)]
   }),col)
 }
 function chalk(c,x,y,w,h,light='#fff8d7',dark='#b6b69e'){
   c.save();c.translate(x,y);c.shadowColor='#07182a77';c.shadowBlur=w*.55;c.shadowOffsetY=w*.32;
   rect(c,0,0,w,h,ramp(c,0,0,w,0,dark,light,light,dark));c.shadowColor='transparent';
   c.beginPath();c.ellipse(w*.5,0,w*.5,w*.19,0,0,tau);c.fillStyle=light;c.fill();c.restore()
 }
 const cache={};
 function print(f,inside){
   const name=inside?'lining'+f.w:f.i;
   if(cache[name])return cache[name];
   const cv=document.createElement('canvas'),c=cv.getContext('2d');
   const w=cv.width=f.w*105,h=cv.height=f.h*105,rand=rng(f.i*62);
   const gold='#ffcf75',cream='#fff2cf',navy='#06334a',fired='#e66136';
   if(inside){
     rect(c,0,0,w,h,ramp(c,0,0,w,h,'#ffe8c0','#cba87a','#ecd2a6'));
     outline(c,10,10,w-20,h-20,2,'#6e502e66',3)
   }else if(f.i===1||f.i===3){
     rect(c,0,0,w,h,ramp(c,0,0,0,h,'#075169','#118e8f','#51b6a4'));
     const x=w*.5,y=h*.455,r=h*.375;
     for(let k=0;k<68;k++){
       const t=k*tau/68;
       const at=l=>[x+cos(t)*l,y+sin(t)*l];
       line(c,[at(r*.89),at(r*(k%2?1.34:1.72))],'#efda954d',k%2?1.8:4)
     }
     disk(c,x,y,r,cream,gold,9);disk(c,x,y,r-11,null,fired,3);
     if(f.i===1){
       c.save();c.translate(x,y-18);c.rotate(-.095);
       c.shadowColor='#f3b66c';c.shadowOffsetY=6;c.shadowOffsetX=3;
       text(c,'粉 笔',0,0,146,'#b94726',900);c.restore();
       for(let i=-1;i<=1;i++)star(c,x+i*37,y-128,i?10:16,'#b64b2c');
       line(c,[[x-100,y+86],[x+100,y+86]],'#c36c30',4);
       disk(c,x,y+88,10,'#b74728',cream,4)
     }else{
       for(let k=0;k<5;k++){
         c.save();c.translate(x,y+36);c.rotate((k-2)*.23);
         chalk(c,-17,-174,34,263,['#ef8560','#fac468','#86d4c6','#75afcb','#bd8ba8'][k],'#906c52');c.restore()
       }
     }
     function mountain(y,hue,pts){
       fill(c,[[0,h],...pts.map(([a,b])=>[a*w,(y+b)*h]),[w,h]],hue)
     }
     mountain(.7,'#e9af57',[[0,-.30],[.14,-.10],[.18,-.19],[.36,.1],[.58,.17],[.82,-.16],[.88,-.10],[1,-.27]]);
     mountain(.72,'#19848a',[[0,-.26],[.08,-.20],[.31,.06],[.45,.11],[.68,.07],[.92,-.19],[1,-.15]]);
     mountain(.77,'#11536b',[[0,-.13],[.17,-.2],[.46,.15],[.85,-.18],[1,-.03]]);
     mountain(.87,navy,[[0,-.16],[.09,-.18],[.25,-.09],[.36,-.05],[.58,-.13],[.78,-.06],[1,-.2]]);
     for(let k=0;k<5;k++){
       c.beginPath();c.moveTo(0,h*.848+k*13);c.bezierCurveTo(w*.35,h*.74+k*13,w*.6,h*.98+k*13,w,h*.798+k*13);
       c.strokeStyle=k%2?'#56adae':gold;c.lineWidth=k?3:6;c.stroke()
     }
     for(const x0 of [82,w-82])star(c,x0,h*.28,21,cream)
   }else if(f.i===2||f.i===4){
     rect(c,0,0,w,h,ramp(c,0,0,w,h,'#062e49','#095971','#0b384c'));
     for(let i=-10;i<18;i++)line(c,[[i*55,0],[i*55+h,h]],'#a4efda20',7);
     c.save();c.translate(w*.5,h*.5);c.rotate(.31);
     for(let k=-1;k<=1;k++)chalk(c,k*79-31,-146+k*21,62,298,[cream,'#ffca7e','#92dedc'][k+1],['#9eafa6','#b35837','#457c89'][k+1]);
     c.restore();
     for(let j of [-1,1])for(let i of [-1,0,1])star(c,w*.5+i*52,h*.5+j*.365*h,i?10:17,gold)
   }else{
     rect(c,0,0,w,h,ramp(c,0,0,w,h,...(f.i===5?['#fd8041','#ee5835','#b63220']:['#15868d','#0d606f','#05394d'])));
     const r=min(w,h)*.31;
     for(let i=0;i<48;i++){
       const t=i*tau/48;
       const at=l=>[w/2+cos(t)*l,h/2+sin(t)*l];
       line(c,[at(r*.92),at(r*(i%2?1.2:1.42))],'#ffe6a29c',i%2?2:5)
     }
     disk(c,w/2,h/2,r*.85,null,cream,7);
     disk(c,w/2,h/2,r*.76,null,cream,3);
     // Opposing lids carry different emblems so that a hidden overlap is visible.
     if(f.i===5){
       for(const k of [-1,1])line(c,[[w*.5,h*.567],[w*.5+k*83,h*.51],[w*.5+k*83,h*.352],[w*.5,h*.411],[w*.5,h*.56]],cream,9);
       star(c,w*.50,h*.353,14,cream)
     }else{
       star(c,w*.5,h*.5,89,gold);disk(c,w/2,h/2,25,cream)
     }
   }
   if(!inside){
     outline(c,14,14,w-28,h-28,5,'#ffdb8f',5);
     outline(c,27,27,w-54,h-54,5,'#ffdf9eab',1.8);
     for(const x of [32,w-32])for(const y of [32,h-32])star(c,x,y,11,gold)
   }
   // Matte board fibers, glints along folded edges.
   for(let i=0;i<11000;i++)rect(c,rand()*w,rand()*h,rand()*5+1,rand()*2+.7,rand()>.5?'#fff6d329':'#092b4226');
   for(let k=0;k<8;k++)outline(c,2+k,2+k,w-4-2*k,h-4-2*k,2,k<3?'#fff8e1a1':'#330e151f',1);
   cache[name]=cv;return cv
 }
 function blackboard(canvas,W,H,m){
   const c=Gallery.ctx(canvas,W,H),rand=rng(431762),{x,y,size,wide,floor}=m;
   rect(c,0,0,W,H,ramp(c,0,0,0,H,'#031723','#103e46','#082c39','#061729'));
   glow(c,x,y,max(size*.94,H*.59),'#3d929198');
   for(let i=0;i<1050;i++){
     const px=rand()*W,py=rand()*floor;
     line(c,[[px,py],[px+rand()*170-85,py+rand()*12-6]],rand()>.5?'#f3ffdc06':'#041a3810',rand()*2)
   }
   const pitch=max(30,min(62,W/21));
   for(let x=0;x<W;x+=pitch)line(c,[[x,0],[x,floor]],'#cefff11a');
   for(let y=0;y<floor;y+=pitch)line(c,[[0,y],[W,y]],'#cefff11a');
   // Drafting arcs and reference marks on the blackboard.
   const radius=min(size*.61,H*.435);
   for(let r of [radius*.86,radius*.935,radius]){
     c.beginPath();c.arc(x,y,r,-2.77,1.23);c.lineWidth=1.25;c.strokeStyle='#f9edb43a';c.stroke()
   }
   for(let i=-155;i<66;i++){
     const t=i*PI/180;
     const at=r=>[x+r*cos(t),y+r*sin(t)];
     line(c,[at(radius),at(radius-(i%10?i%5?3:6:12))],i%5?'#cdfffa30':'#ffd99466',1.1)
   }
   for(let k=0;k<120;k++){
     const ax=x+(rand()-.5)*size*1.69,ay=y+(rand()-.5)*size;
     const r=rand()*1.6;
     if(r>1.26)glow(c,ax,ay,6,'#f2cb773d');
     disk(c,ax,ay,r,'#fff3cd6f')
   }
   // Maple tray, reflected light, two sticks of chalk and a felt eraser.
   rect(c,0,floor,W,H-floor,ramp(c,0,floor,0,H,'#56402e','#233037','#0b1929','#061223'));
   rect(c,0,floor-2,W,9,ramp(c,0,floor-2,0,floor+7,'#291b1a','#efbb75','#544032'));
   for(let i=0;i<95;i++){
     const py=floor+rand()*70;
     rect(c,rand()*W,py,rand()*W*.42,rand()*2,rand()>.5?'#f9cc870c':'#030e1b2a')
   }
   const u=clampSize(size/470,.53,1.26);
   c.save();c.translate(x+size*.32,floor-6*u);c.scale(u,u);
   for(const i of [0,1]){
     c.save();c.translate(i*12,-i*11);c.rotate(-1.58-i*.065);
     chalk(c,-5,-29,10,60,i?'#f4d79c':'#f8f4de','#88796c');c.restore()
   }
   c.restore();
   c.save();c.translate(x-size*.37,floor+1);c.scale(u,u);c.rotate(-.024);
   rect(c,-35,-18,70,17,'#112130');rect(c,-36,-24,72,10,ramp(c,-36,0,36,0,'#ce9554','#ffcc80','#896331'));
   rect(c,-36,-23,72,1,'#ffeeae');c.restore();
   rect(c,0,0,W,H,grad(c.createRadialGradient(x,y,radius*.32,x,y,max(size*.98,H*.76)),['#02112c00','#01122250','#021325d4']));
   rect(c,0,0,W,H,ramp(c,0,0,0,max(60,y),'#021324e9','#0215294a','#02182d00'));
   if(wide)rect(c,0,0,W*.51,H,ramp(c,0,0,W*.51,0,'#031525f7','#041c2bc5','#02122500'))
 }
 const clampSize=(a,l,r)=>min(r,max(l,a));
 return {line,path,fill,rect,disk,text,outline,glow,ramp,blackboard,print}
})();
