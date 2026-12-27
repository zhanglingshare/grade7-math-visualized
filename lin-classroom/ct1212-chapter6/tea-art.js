/* Original paper prints. Distances inside a print are fixed to the paper,
   independent of the camera, fold angle and aspect ratio. */
window.TeaArt=(()=>{
 'use strict';
 const {L,H}=TeaMath,{PI,sin,cos,min,max}=Math;
 const {path,line,fill,disk,rect,text,ramp,glow}=ChalkArt;
 const paper='#ffe8ac',pale='#fff6cf',deep='#082d32',jade='#3fe2c6',rose='#ff8668',gold='#ffd268';
 const tau=2*PI;
 function random(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
 function ellipse(c,x,y,rx,ry,col,turn=0){
   c.beginPath();c.ellipse(x,y,rx,ry,turn,0,tau);c.fillStyle=col;c.fill()
 }
 function panel(c,x,y,w,h,col,s=1){
   c.lineWidth=s;c.strokeStyle=col;c.strokeRect(x,y,w,h)
 }
 function mountain(c,rnd,w,h,col,edge,phase){
   let drift=0;const ridge=[];
   for(let i=-2;i<=244;i++){
     drift=.87*drift+.07*(rnd()-.5);
     let x=i/240,level=.45+.19*cos(8*x+phase)+.14*sin(15*x+phase)+.06*sin(32*x)+.04*cos(51*x+phase)+drift;
     ridge.push([w*x,-h*level])
   }
   fill(c,[[0,h],...ridge,[w,h]],col);
   if(edge)line(c,ridge,edge,max(.65,w*.00125))
 }
 function branch(c,x,y,size,rotate,ink,inner){
   c.save();c.translate(x,y);c.scale(size,size);c.rotate(rotate);
   const stroke=(col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.stroke()};
   c.beginPath();c.moveTo(-.06,.71);c.quadraticCurveTo(-.185,.16,.126,-.55);stroke(ink,.048);
   for(const [u,v,a,k] of [[-.066,.44,-.95,.97],[-.10,.11,1.04,.88],[.0,-.09,-.42,.77],[.055,-.29,.42,.58]]){
     c.save();c.translate(u,v);c.rotate(a);c.scale(k,k);c.beginPath();c.moveTo(0,0);
     c.bezierCurveTo(-.24,-.26,-.18,-.58,.055,-.94);c.bezierCurveTo(.2,-.61,.28,-.34,0,0);
     c.fillStyle=ink;c.fill();c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(.0,-.32,.04,-.70);stroke(inner,.025);
     c.restore()
   }
   c.restore()
 }
 function flower(c,x,y,r,ink,inner){
   c.save();c.translate(x,y);c.scale(r,r);
   for(let j=0;j<5;j++){
     ellipse(c,0,-.48,.36,.47,ink);
     c.beginPath();c.moveTo(0,-.22);c.lineTo(0,-.49);c.lineWidth=.026;c.strokeStyle=inner;c.stroke();
     disk(c,0,-.52,.052,inner);
     c.rotate(tau/5)
   }
   disk(c,0,0,.29,inner);disk(c,0,0,.19,ink);c.restore()
 }
 function side(c,id){
   c.save();c.translate(0,L);c.transform(0,-1,1,0,0,0);c.scale(.002,.002);
   const rnd=random(62094+id),w=800;
   rect(c,0,0,w,500,ramp(c,0,0,0,500,'#062932','#086865','#44bdaa','#dae29d','#13786a'));
   glow(c,182,182,172,'#fff8b362');
   disk(c,173,166,65,ramp(c,177,109,177,231,'#fff8c2','#ffd464','#ec9a40'));
   for(let i=0;i<8;i++){
     const x=65+rnd()*720,y=48+rnd()*149;
     ellipse(c,x,y,20+rnd()*68,1.1+rnd()*1.6,'#fff9c474')
   }
   c.save();c.translate(0,310);
   for(const [h,col,ed] of [[172,'#70b69c','#ffde88'],[128,'#398e80','#ede4a5'],[161,'#0b6965','#acdbaa'],[134,'#154d52','#85b197'],[206,'#073e40','#dfbe6e']]){
     mountain(c,rnd,w,h,col,ed,rnd()*6);c.translate(0,38)
   }
   c.restore();
   for(let j=0;j<13;j++){
     const y=306+j*13;
     c.beginPath();c.moveTo(0,y+22);
     c.bezierCurveTo(200,305+j*9,192,463+j*5,425,415+j*9);c.bezierCurveTo(538,392+j*7,660,218+j*20,813,264+j*15);
     c.strokeStyle=j%3?'#62ac87':'#ffda78';c.lineWidth=j%3?1.3:2.3;c.stroke()
   }
   for(let i=0;i<8;i++){
     const x=456+rnd()*211,y=89+rnd()*76,s=6+rnd()*9;
     c.beginPath();c.moveTo(x-s,y-s*.54);c.quadraticCurveTo(x-5,y-s*.49,x,y);
     c.quadraticCurveTo(x+4,y-s*.75,x+s,y-s*.6);c.strokeStyle='#fff4c5';c.lineWidth=2;c.stroke()
   }
   for(const x of [0,752]){
     rect(c,x,0,48,500,ramp(c,x,0,x+48,0,'#753518','#fdd578','#b5793b','#fff6b5','#efa948','#854519'));
     rect(c,x+7,0,33,500,'#052f32');rect(c,x+10,0,27,500,'#126255');
     for(let i=-1;i<20;i++){
       const y=i*31;line(c,[[x+23,y],[x+34,y+15],[x+23,y+30],[x+12,y+15],[x+23,y]],'#f9d582',1.1);
       disk(c,x+23,y+15,2.9,'#ffe897')
     }
   }
   panel(c,4,6,792,488,'#ffe499',3);panel(c,55,17,690,466,'#f5d491',1.5);
   if(id===1){
     const frame=[[313,67],[332,49],[468,49],[487,67],[487,433],[468,451],[332,451],[313,433]];
     fill(c,frame,'#102e27bf');line(c,[...frame,frame[0]],paper,4);
     panel(c,326,62,148,376,'#d7b766',2);
     branch(c,400,114,38,.14,paper,'#1c6357');
     c.save();c.font='bold 118px "STKaiti","Kaiti SC","Noto Serif CJK SC",serif';c.textAlign='center';c.textBaseline='middle';
     c.fillStyle=ramp(c,335,130,456,386,pale,'#e5b95a','#fffad5','#ffc975');
     c.fillText('山',400,204);c.fillText('茶',400,332);c.restore();
     rect(c,502,337,50,94,'#a33925');panel(c,506,341,42,86,'#ffe6ad',1.4);
     text(c,'春',527,363,32,pale);text(c,'摘',527,402,32,pale)
   }else{
     branch(c,446,238,151,.4,'#092e30a8','#82c196');branch(c,436,232,151,.4,'#fbdf97','#0b574a');
     flower(c,553,280,38,pale,'#cf6835')
   }
   c.restore()
 }
 function cap(c,id){
   const red=id===3;
   c.save();c.scale(.002,.002);
   const h=H*500,y=h/3;
   const metal=red?'#ffdc8d':'#ffefb6',shade=red?'#8d2030':'#7e380d';
   rect(c,0,0,500,500,red?ramp(c,0,0,495,h,'#8b1929','#f26944','#dc422d','#991731'):ramp(c,0,0,500,h,'#ae460f','#ffd663','#ffb129','#d5670e'));
   for(let i=-5;i<15;i++)for(let j=0;j<13;j++){
     const x=i*52+(j%2?26:0);
     for(let k=0;k<3;k++){
       c.beginPath();c.arc(x,j*28,25-k*7,PI,2*PI);
       c.lineWidth=1.5;c.strokeStyle='#fff2c94d';c.stroke()
     }
   }
   for(let f of [.96,.92,.84]){
     const tri=[[250-250*f,y*(1-f)],[250+250*f,y*(1-f)],[250,y*(1+f*2)]];
     line(c,[...tri,tri[0]],f===.92?shade:metal,f===.96?6:3)
   }
   disk(c,250,y,98,shade,metal,5);
   disk(c,250,y,88,red?'#a52c2c':'#134640',paper,2);
   if(red)flower(c,250,y,73,'#fff4d1','#b13723');
   else branch(c,250,y+15,70,.43,pale,'#194741');
   c.restore()
 }
 function texture(id){
   const cv=document.createElement('canvas'),d=500;
   cv.width=d;cv.height=id<3?L*d:Math.ceil(H*d);
   const c=cv.getContext('2d');c.scale(d,d);
   if(id<3)side(c,id);else cap(c,id);
   const rnd=random(71+id);c.resetTransform();
   for(let i=0;i<18000;i++)rect(c,rnd()*d,rnd()*cv.height,1,1,i%2?'#fff8c439':'#00181838');
   return cv
 }
 const prints=new Map();
 function sample(id){if(!prints.has(id))prints.set(id,texture(id));return prints.get(id)}
 function backdrop(canvas,W,B,area){
   const c=Gallery.ctx(canvas,W,B),{x,y,w,h}=area;
   const u=min(w,h),rnd=random(733);
   rect(c,0,0,W,B,ramp(c,0,0,0,B,'#041421','#0c3440','#205756','#0a3740','#051823'));
   glow(c,x+.07*u,y+.08*u,.91*u,'#45b39a82');
   const horizon=y+.54*h;
   c.save();c.translate(0,horizon);
   for(let i=0;i<4;i++){
     mountain(c,rnd,W,(.47-i*.044)*B,['#30665c70','#1d554f99','#113d40d9','#072c36ef'][i],i===2?'#e0d5a626':null,.66+i*1.6);
     c.translate(0,.064*B)
   }
   c.restore();
   for(let i=0;i<37;i++){
     const X=rnd()*W,Y=y+(.7*rnd()-.35)*h;
     ellipse(c,X,Y,u*(.07+.11*rnd()),.55,'#c4ffe518')
   }
   const R=u*.485;
   c.save();c.translate(x,y);
   for(let i=0;i<2;i++){
     c.beginPath();c.arc(0,0,R-5*i,0,tau);c.strokeStyle=i?'#f4d5942b':'#f5d4914d';c.lineWidth=1;c.stroke()
   }
   for(let i=0;i<120;i++){
     c.rotate(tau/120);const main=i%10===0;
     line(c,[[0,-R],[0,-R+(main?12:3)]],main?'#efdb9790':'#c8f9d149',main?2:1)
   }
   c.restore();
   for(let i=0;i<75;i++){
     const X=rnd()*W,Y=rnd()*B;
     if(rnd()>.68)glow(c,X,Y,9,'#ffe18b34');
     disk(c,X,Y,.4+rnd()*.95,'#fff1af88')
   }
   if(area.wide)rect(c,0,0,.53*W,B,ramp(c,0,0,.53*W,0,'#031526f2','#061e2cc4','#05213200'));
   rect(c,0,0,W,.24*B,ramp(c,0,0,0,.24*B,'#061322cf','#06132200'))
 }
 return {sample,backdrop,branch,flower,paper,pale,deep,jade,rose,gold}
})();
