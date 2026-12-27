/* The printed artwork lives on the flat stock. The renderer maps it
   to the curved surface in material coordinates. */
window.TubeArt=(()=>{
 'use strict';
 const {PI,cos,sin,min,max}=Math;
 const {disk,line,paint,rect,oval,linear,grad,glow,gleam}=Gallery;
 const gold='#ffd061',ice='#68ffef',white='#fff8dd',red='#ff8563',navy='#06192f',tau=PI*2;
 function rand(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
 function stroke(c,path,color,w=1,dash=[]){
   c.save();c.setLineDash(dash);line(c,path,color,w);c.restore()
 }
 function round(c,x,y,w,h,r){
   c.beginPath();
   if(c.roundRect)c.roundRect(x,y,w,h,r);
   else c.rect(x,y,w,h)
 }
 function font(c,size,weight=660){
   c.font=weight+' '+size+'px system-ui,"PingFang SC","Microsoft YaHei",sans-serif';
   c.textAlign='center';c.textBaseline='middle'
 }
 function txt(c,t,x,y,s,col=white,weight){
   font(c,s,weight);c.fillStyle=col;c.fillText(t,x,y)
 }
 function tag(c,t,x,y,s,col=white,bg='#04182ff0'){
   font(c,s);const w=c.measureText(t).width+s*1.35;
   round(c,x-w/2,y-s*.96,w,s*1.92,s*.71);
   c.fillStyle=bg;c.fill();c.strokeStyle=col+'55';c.lineWidth=1;c.stroke();
   txt(c,t,x,y-.5,s,col);return w
 }
 function star(c,x,y,r,col){
   paint(c,Array.from({length:10},(_,i)=>{
     const d=i%2?r*.47:r;
     return [x+d*sin(i*tau/10),y-d*cos(i*tau/10)]
   }),col)
 }
 function ball(c,x,y,r,marks=true){
   c.save();c.translate(x,y);c.scale(r,r);
   const light=grad(c.createRadialGradient(-.38,-.51,.03,-.03,-.03,1.08),
     ['#fff8cb','#ffd578','#ffb328','#f58014','#d8490d','#ffad33']);
   disk(c,0,0,1,light,'#ffd282',.016);
   glow(c,-.46,-.56,.34,'#fffce0c0');
   c.rotate(-.17);
   if(marks&&r>17){
     for(let i=-1;i<=1;i++)star(c,i*.205,.01+Math.abs(i)*.025,.095,'#812c1b');
     c.beginPath();c.ellipse(0,0,.98,.14,.24,0,PI);
     c.strokeStyle='#fff4c563';c.lineWidth=.023;c.stroke()
   }
   c.restore()
 }
 function shadow(c,x,y,w,h,opacity=1){
   c.save();c.globalAlpha*=opacity;c.translate(x,y);c.scale(max(1,w),max(1,h));
   glow(c,0,0,1,'#020919ea');c.restore()
 }
 function racket(c,x,y,r,angle){
   c.save();c.translate(x,y);c.rotate(angle);c.scale(r/100,r/100);
   const handle=[[ -23,74],[-16,118],[-21,204],[21,204],[16,118],[23,74]];
   for(let i=9;i>=0;i-=3){
     c.save();c.translate(3,i);
     paint(c,handle,i===0?linear(c,-21,118,21,118,'#fbab55','#ffe8a2','#e69345'):'#6a2918');
     if(!i){
       rect(c,-10,109,20,95,'#103664');rect(c,-5,110,10,94,'#21cdd9');
       disk(c,0,184,8,gold)
     }
     oval(c,0,0,99,108,i===9?'#0a1935':i===6?'#da7828':i===3?'#fff2af':'#600f21');
     c.restore()
   }
   oval(c,0,-3,98,106,linear(c,-54,-94,59,102,'#ffb164','#ff6744','#f12d26','#ac0224'),'#ffca82',3);
   oval(c,0,-3,88,95,null,'#fcc0868c',1);
   for(let i=-11;i<=11;i++)for(let j=-11;j<=11;j++)if(i*i+j*j<123)disk(c,7.8*i,8.4*j-3,1.68,'#8d09292a');
   c.restore()
 }
 function canvas(w,h){
   const el=document.createElement('canvas');el.width=w;el.height=h;return el.getContext('2d')
 }
 function print(){
   const w=1500,h=1200,c=canvas(w,h),rng=rand(101);
   rect(c,0,0,w,h,linear(c,0,0,0,h,'#071539','#103d88','#087ac0','#08367c','#061b42'));
   for(let i=-18;i<67;i++){
     const x=i*38;
     line(c,[[x,0],[x-505,h]],i%4?'#92dafa16':'#c1fdfa36',i%4?2:4)
   }
   for(let y=0;y<41;y++)for(let x=0;x<54;x++){
     const r=3+2.4*sin((x+y)*.14);
     disk(c,29*x+(y%2)*14,31*y,r,'#59eaff39')
   }
   // The arcs wrap around the back to the cut.
   for(const [shift,t,hue] of [[-35,5,'#99fbff'],[0,24,'#47e2f7'],[76,104,'#00bfc6'],[155,20,'#fff4c8'],[233,108,'#ff6b25'],[310,16,'#ffd027']]){
     c.beginPath();c.moveTo(-90,725+shift);c.bezierCurveTo(310,1320+shift,1090,110+shift,1620,460+shift);
     c.lineWidth=t;c.strokeStyle=hue;c.stroke()
   }
   for(let i=0;i<68;i++){
     const x=rng()*w,y=100+rng()*945;
     line(c,[[x,y],[x+rng()*135,y-22]],i%3?'#9afcff43':'#e7ffff62',rng()*4+1)
   }
   racket(c,744,421,192,-.49);
   c.save();c.translate(722,434);c.rotate(-.41);
   oval(c,0,0,337,119,null,'#f4ffffd9',5);
   oval(c,0,0,351,134,null,'#ffd884a0',3);c.restore();
   ball(c,621,549,100);
   gleam(c,864,212,48,'#fff3bd');gleam(c,516,436,25,'#ffffff');
   c.save();c.translate(750,826);c.transform(1,-.11,-.14,1,0,0);
   font(c,213,1000);c.lineJoin='round';
   for(const [off,hue,sw] of [[14,'#030f31',34],[9,'#047fa6',21],[0,'#05275e',19],[0,'#fffbea',4]]){
     c.strokeStyle=hue;c.lineWidth=sw;c.strokeText('旋风',0,off)
   }
   c.fillStyle=linear(c,0,-78,0,119,'#ffffff','#fffbdf','#81fffa');c.fillText('旋风',0,0);
   round(c,-142,133,284,70,35);c.fillStyle='#ffb82e';c.fill();
   txt(c,'乒 乓 球',0,165,48,'#031e4b',850);c.restore();
   for(let x of [234,1266]){
     for(let i=-1;i<=1;i++)star(c,x+i*72,313+Math.abs(i)*10,30-Math.abs(i)*7,gold);
     for(let i=-1;i<=1;i++)paint(c,[[x-93,490+i*62],[x,543+i*62],[x+93,490+i*62],[x+93,516+i*62],[x,569+i*62],[x-93,516+i*62]],i?'#80ede8':'#ffdf8d')
   }
   for(let d of [1,-1]){
     c.save();if(d<0){c.translate(0,h);c.scale(1,-1)}
     rect(c,0,0,w,79,'#081f4f');
     rect(c,0,0,w,48,linear(c,0,0,0,48,'#c5fdff','#24d6eb','#0985ab','#035b80','#012345'));
     for(let x=0;x<w;x+=12)rect(c,x,7,4,27,'#001d465e');
     rect(c,0,57,w,6,'#ffd374');rect(c,0,69,w,3,'#ffd374');c.restore()
   }
   for(let i=0;i<22500;i++)rect(c,rng()*w,rng()*h,2,2,rng()>.4?'#00031c10':'#effff829');
   return c.canvas
 }
 let image;
 function texture(){return image||(image=print())}
 function cover(c,cool=false){
   const rim=cool?ice:gold;
   const colours=cool?['#a3fff3','#23cbd5','#048cae','#075280']:['#fff6b7','#ffdb6b','#ff951f','#c34a14'];
   disk(c,0,0,100,linear(c,-60,-95,95,74,...colours),rim,2);
   for(let i=0;i<72;i++){
     const a=i*tau/72;
     line(c,[[90*sin(a),90*cos(a)],[98*sin(a),98*cos(a)]],i%3?'#3f2b2b69':'#ffffdfaa',1.1)
   }
   disk(c,0,0,88,linear(c,-30,-90,20,85,...colours.slice().reverse()),'#fff6da',1.4);
   disk(c,0,0,80,linear(c,-30,-90,20,85,...colours),'#53371488',2);
   disk(c,0,0,68,null,'#fff9dd9e',1.3);
   const hue=cool?'#063e65':'#853815';
   star(c,0,0,37,hue);star(c,0,0,24,rim);
   for(let j of [-1,1])star(c,49*j,0,11,hue)
 }
 function scissors(c,p,q,t,s){
   const x=p[0]+(q[0]-p[0])*t,y=p[1]+(q[1]-p[1])*t;
   c.save();c.translate(x,y);c.rotate(Math.atan2(q[1]-p[1],q[0]-p[0]));c.scale(s,s);
   for(let k of [-1,1]){
     c.save();c.rotate(k*(.21+.09*cos(t*PI*20)));c.lineCap='round';
     line(c,[[.88,0],[-.83,0]],'#032838',.22);line(c,[[.88,0],[-.83,0]],'#f8f5dc',.13);
     disk(c,-.84,0,.31,navy,'#ff9946',.21);c.restore()
   }
   disk(c,0,0,.17,ice,navy,.07);c.restore()
 }
 return {stroke,tag,txt,star,cover,ball,shadow,scissors,texture,ice,gold,red,white,navy}
})();
