'use strict';
const stage=el('life'), pen=stage.getContext('2d'), portrait=matchMedia('(max-aspect-ratio: 9/10)');
let raf=0,lastTick=0;
function student(x,y,k,color,dir,step,style){
 pen.save();pen.translate(x,y);pen.scale(k*dir,k);pen.lineCap='round';
 function spot(x,y,w,h,c){pen.beginPath();pen.ellipse(x,y,w,h,0,0,Math.PI*2);pen.fillStyle=c;pen.fill()}
 function stroke(x,y,u,v,w,c){pen.beginPath();pen.moveTo(x,y);pen.lineTo(u,v);pen.lineWidth=w;pen.strokeStyle=c;pen.stroke()}
 const hair='#29213a',skin='#ffcb89',boot='#41334b',swing=Math.sin(step);
 spot(0,0,10,2.7,'#5e301d61');
 pen.translate(0,-Math.abs(swing)*1.3);
 for(const side of [-1,1]){
  const dx=side*swing*5,dy=-2-Math.max(0,side*Math.cos(step))*2;
  stroke(0,-13,dx,dy,4,boot);stroke(dx-1,dy,dx+3,dy,3,'#fff3d8');
 }
 spot(0,-15,6.5,7.5,color);spot(-6,-14,3.8,6,'#a54229');
 stroke(-1,-18,-1-swing*4,-12,4,color);spot(-1-swing*4,-11,2,2,skin);
 if(style)spot(-9,-27,5.5,6,hair);
 spot(0,-27,10,10,hair);spot(3,-26,7.3,7.8,skin);spot(6.5,-26,1.1,1.5,hair);
 spot(-1,-32,9.6,5.9,hair);spot(-5,-27,4.3,6,hair);
 if(!style){spot(-1,-35,9.5,5,color);stroke(-1,-33,11,-34,3,color)}
 pen.restore();
}
function renderMap(time){
 const w=stage.clientWidth,h=stage.clientHeight,t=time/1000;
 const vertical=portrait.matches;
 const W=vertical?1024:1774,H=vertical?1536:887;
 pen.setTransform(stage.width/W,0,0,stage.height/H,0,0);
 pen.clearRect(0,0,W,H);
 const paths=vertical?[
  [[430,493],[537,532],[550,591],[528,646]],[[515,850],[427,880],[395,946],[414,1010]]
 ]:[
  [[508,512],[560,485],[588,487],[645,496]],[[1150,493],[1199,488],[1244,490],[1310,513]]
 ];
 paths.forEach((path,i)=>{
  const phase=t*(i?.36:.45)+i*2.7+.7,progress=.5-.5*Math.cos(phase);
  const coord=axis=>path.reduce((sum,p,j)=>sum+p[axis]*[1,3,3,1][j]*Math.pow(progress,j)*Math.pow(1-progress,3-j),0);
  student(coord(0),coord(1),vertical?1.32:1.42,i?'#ff7059':'#4eb9ff',(i&&vertical?-1:1)*Math.sign(Math.sin(phase)||1),progress*36,i);
 });
 const [cx,cy,px,py]=vertical?[704,620,324,1160]:[860,235,1461,355];
 pen.globalCompositeOperation='lighter';
 for(let i=0;i<18;i++){
  const a=i*2.4+t*.77,r=10+(i*11+t*12)%60;
  pen.fillStyle='rgba(232,160,255,'+(.45*(1-r/75))+')';pen.beginPath();pen.arc(px+r*Math.cos(a)*.78,py+r*Math.sin(a),1.9,0,7);pen.fill()
 }
 function shine(x,y,r){
  pen.beginPath();pen.moveTo(x,y-r);pen.lineTo(x+r*.16,y-r*.17);pen.lineTo(x+r*.85,y);pen.lineTo(x+r*.15,y+r*.14);pen.lineTo(x,y+r);pen.lineTo(x-r*.15,y+r*.14);pen.lineTo(x-r*.85,y);pen.lineTo(x-r*.15,y-r*.17);pen.closePath();pen.fillStyle='#fff8c8';pen.fill()
 }
 for(let i=0;i<12;i++)shine(cx+Math.cos(i*13)*105,cy+Math.sin(i*13)*89,Math.max(0,Math.sin(t*2+i*4))**9*13);
 for(let i=0;i<38;i++){
  const x=(i*743.33)%W,y=vertical?180+(i*211)%1200:654+(i*83)%175;
  if(vertical&&((y<550||y>990)?x<571:x>401))continue;
  shine(x+Math.sin(t+i)*3,y,Math.max(0,Math.cos(i*35+2*t))**8*9)
 }
 pen.globalCompositeOperation='source-over';
}
function tick(t){
 if(!sheet.open&&t-lastTick>40){renderMap(t);lastTick=t}
 raf=requestAnimationFrame(tick)
}
function animateMap(){
 cancelAnimationFrame(raf);
 const d=Math.min(window.devicePixelRatio||1,2);
 stage.width=Math.round(stage.clientWidth*d);stage.height=Math.round(stage.clientHeight*d);
 if(playMotion&&!reduced.matches&&!document.hidden){renderMap(performance.now());raf=requestAnimationFrame(tick)}
}
new ResizeObserver(animateMap).observe(stage);
document.addEventListener('visibilitychange',animateMap);
reduced.addEventListener('change',animateMap);
animateMap();
