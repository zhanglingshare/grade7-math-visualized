(()=>{
'use strict';
const $=id=>document.getElementById(id),stage=$('stage'),actions=$('actions'),slider=$('height'),flip=$('flip');
const {min,max,abs,round}=Math;
const {ctx,paint,line,disk,glow,linear,gallery}=Gallery;
const qs=new URLSearchParams(location.search), lab=qs.get('from')==='lab';
const topic=Object.keys(ReasonLessons).includes(qs.get('topic'))?qs.get('topic'):'cases';
const book=ReasonLessons[topic], count=book.tasks.length, motion=topic==='motion', mid=topic==='mid',wrap=topic==='wrap';
const back=(lab?'../ct1217-chapter6-3d/':'./')+'#reasonLesson';
const key='lin6-reason-'+topic+'-v1';
const get=()=>{try{let n=Number(localStorage.getItem(key));return Number.isInteger(n)&&n>0&&n<=count?n:0}catch(_){return 0}};
const save=k=>{try{localStorage.setItem(key,String(max(get(),k)))}catch(_){}};
const icon=id=>'<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#'+id+'"/></svg>';
const voice=makeLinNarrator(),say=(txt,play=true)=>voice.line(txt,[7],play);
let auto=lab;
try{auto=auto||sessionStorage.getItem('lin6-start-form')==='1';sessionStorage.removeItem('lin6-start-form')}catch(_){}
$('exit').href=back;
if(lab)$('exit').querySelector('span').textContent='实验室';
$('topic').textContent=book.title;
document.title=book.chapter+' · '+book.title+' · 林老师数学教室';
$('portrait').querySelector('img').onerror=e=>e.target.hidden=true;
function leave(href){stop();voice.stop();try{sessionStorage.setItem('lin6-start-form','1')}catch(_){}location.href=href}
const ice='#73ffed',blue='#99c8ff',gold='#ffd17d',white='#f3faff',dull='#acc4d9',faint='#7aabd64a';
let n,q,lo,hi,pos,solved,drag=null,marks=new Set(),frame=0;
let W,H,room,cx,breadth,c,L,R,U,F,axisLo,axisHi;
const clamp=(x,a,b)=>max(a,min(b,x)),nice=x=>String(x).replace('-','−');
function fit(){
 W=stage.clientWidth;H=stage.clientHeight;
 const wide=$('intro').offsetLeft>0&&getComputedStyle($('intro')).position==='absolute';
 room=max(1,H-$('tools').offsetHeight-12);
 breadth=min(W*(wide?.59:.99),1020);cx=W*(wide?.65:.5);if(!W||!H)return;
 gallery($('sky'),$('lesson').clientWidth,$('lesson').clientHeight,
 {cx,deck:$('lesson').clientHeight*2,cy:stage.offsetTop+room/2,span:max(room,W*.52),wide});draw()
}
function txt(str,x,y,col=white,size=1,w=680,align='center'){
 c.font=round(w/100)*100+' '+max(10,round(F*size))+'px system-ui,"Noto Sans CJK SC","Microsoft YaHei",sans-serif';
 c.textBaseline='middle';c.textAlign=align;c.lineJoin='round';c.lineWidth=4;c.strokeStyle='#071932dc';
 c.strokeText(str,x,y);c.fillStyle=col;c.fillText(str,x,y)
}
function dash(x,y,u,v,color=faint,sw=1){
 c.save();c.setLineDash([3,4]);line(c,[[x,y],[u,v]],color,sw);c.restore()
}
function lamp(x,y,col,r=1){
 let s=F*.46*r;
 glow(c,x,y,s*3.1,col+'69');disk(c,x,y,s+1.5,'#072039',col,1.5);disk(c,x,y,s*.72,col);disk(c,x-1,y-1,s*.29,white)
}
function beam(a,b,y,col,sw=3){
 if(a===b)return;
 line(c,[[a,y],[b,y]],col+'29',sw*3);line(c,[[a,y],[b,y]],col,sw)
}
function arrow(x,y,d,col){
 const s=F*.68;paint(c,[[x,y],[x-d*s,y-s*.53],[x-d*s,y+s*.53]],col)
}
function dim(a,b,y,label,col,side=-1){
 line(c,[[a,y],[b,y]],col,1.5);
 for(let x of [a,b])line(c,[[x,y-4],[x,y+4]],col,1.5);
 const sideW=label.length*.33*F+8;
 txt(label,clamp((a+b)/2,L+sideW-F*1.6,R-sideW+F*1.6),y+side*F*1.12,col,1)
}
function X(x){return L+(R-L)*(x-axisLo)/(axisHi-axisLo)}
function draw(){
 if(!W||!H||!q)return;
 c=ctx($('scene'),W,H);c.lineCap='round';c.lineJoin='round';
 U=min(room,breadth*.98,590);F=clamp(min(breadth/23,U/15),11,23);
 L=cx-breadth*.5+F*2.05;R=2*cx-L;
 c.save();c.translate(0,(room-U)*.5);
 const w=breadth*.96,h=U*.96; c.beginPath();c.roundRect(cx-w/2,U*.02,w,h,Math.min(25,.08*h));
 c.fillStyle=linear(c,0,0,0,U,'#081c35db','#102d43e6','#081b33ef');c.fill();
 c.strokeStyle='#7cd9e632';c.lineWidth=1;c.stroke();c.clip();
 const inc=max(18,(R-L)/14);for(let x=cx-Math.ceil(w/(2*inc))*inc;x<cx+w/2;x+=inc)
 for(let y=U*.5-Math.ceil(h/(2*inc))*inc;y<U;y+=inc)disk(c,x,y,1,'#9ce9fc23');
 if(wrap){if(q.find)route();else rolled()}else if(motion)travel();else statics();c.restore()
}
function statics(){
 const b=q.length||12,hide=q.mask&&!solved;
 axisLo=book.lo;axisHi=max(book.hi,hi);
 const a0=X(0),b0=X(b),p=X(pos),y=U*(mid?.43:.5),py=U*(mid?.205:.28);
 const ray=mid?0:n===2?1:n===4?-1:0;
 const good=!ray||(ray===1?pos>=0:pos<=b);
 if(mid){
   txt('AP',L,U*.098,ice,.88,650,'left');txt(q.fixed?'AB':'BP',R,U*.098,blue,.88,650,'right');
   txt('MN = '+nice(abs((q.fixed?b:b+pos)/2-pos/2)),cx,U*.098,gold,1.2)
 }else{
   txt('AP = '+abs(pos),L,U*.113,ice,1.22,700,'left');txt('BP = '+abs(b-pos),R,U*.113,blue,1.22,700,'right')
 }
 const t1=ray===1?a0:L,t2=ray===-1?b0:R;
 line(c,[[L-8,y],[R+8,y]],'#51718b',2);beam(t1,t2,y,ice,2.5);
 if(ray!==1)arrow(L-10,y,-1,ice);
 if(ray!==-1)arrow(R+10,y,1,ice);
 if(!hide)for(let j=axisLo;j<=axisHi;j++){
    const x=X(j),r=(j%4===0||j===b)?7:4;
    line(c,[[x,y-r],[x,y+r]],(x<t1||x>t2)?'#68879c':'#bceff4',1.25);
    if(!mid&&j%4===0&&j!==0&&j!==b)txt(nice(j),x,y+F*1.45,dull,.78,550)
 }
 for(const [a,str,col] of [[a0,'A',ice],[b0,'B',blue]]){
   lamp(a,y,col,.78);txt(str+(hide?'':'  '+(a===a0?'0':b)),a,y+F*1.52,col,.96)
 }
 if(mid){
   const m=pos/2,r=(q.fixed?b:b+pos)/2,my=U*.705;
   beam(a0,p,y-U*.062,ice,2.4);beam(b0,q.fixed?a0:p,y-U*.118,blue,2.4);
   for(const [x,v,col] of [[X(m),y-U*.062,ice],[X(r),y-U*.118,blue]]){
    dash(x,v,x,my,col+'8c',1.5);disk(c,x,v,3,col)
   }
   beam(X(m),X(r),my,gold,3.5);
   for(const [x,z,col] of [[X(m),m,ice],[X(r),r,blue]]){
     lamp(x,my,col,.83)
   }
   const same=m===r,near=abs(X(m)-X(r))<F*4.5;
   if(same)txt('M = N'+(hide?'':' = '+nice(r)),X(r),U*.852,white);
   else for(let [id,x,v,col] of [['M',X(m),m,ice],['N',X(r),r,blue]]){
    const j=(x<(X(m)+X(r))*.5)?-1:1;
    const xx=near?x+j*F*1.7:x;
    if(near)line(c,[[x,my+8],[xx,U*.815]],col+'b0',1.2);
    txt(id+(hide?'':'  '+nice(v)),clamp(xx,L,R),U*.866,col)
   }
 }else{
   if(n===0||n===1||n===2)dim(a0,p,U*.756,'AP = '+abs(pos),gold,1);
   else dim(b0,p,U*.756,'BP = '+abs(b-pos),gold,1);
   if(ray)txt(good?'在射线上':'在射线外',cx,U*.105,good?ice:'#ffab94',.88);
   for(const z of marks){const x=X(z);disk(c,x,y,F*.73,'#11243d',gold,2);line(c,[[x-4,y],[x-1,y+3],[x+4,y-3]],gold,2)}
 }
 dash(p,py,p,y,gold,1.4);lamp(p,y,gold,.58);
 const px=clamp(p,L+.48*F,R-.48*F);
 txt('P'+(hide?'':'  '+nice(pos)),px,py,gold,1.06)
}
const positions=t=>[min(24,3*t),24-t];
function measure(t){
 const [p,v]=positions(t);return q.center?(p+v)/2:abs(p-v)
}
function travel(){
 axisLo=0;axisHi=24;
 const [a,b]=positions(pos),p=X(a),v=X(b),m=X((a+b)/2),yp=U*.246,yq=U*.41;
 const value=measure(pos),metric=q.center?'AM':'PQ';
 txt(metric+' = '+value+' 厘米',cx,U*.096,gold,1.15);
 
 txt('A  0',L,U*.098,dull,.86,590,'left');txt('B  24',R,U*.098,dull,.86,590,'right');
 for(let j=0;j<=24;j+=3)dash(X(j),yp-6,X(j),yq+6,'#6f8fac80');
 for(const [x,y,id,z,col,d,done] of [[p,yp,'P',a,ice,1,pos>=8],[v,yq,'Q',b,blue,-1,pos>=24]]){
  line(c,[[L,y],[R,y]],'#506d8b',2);
  beam(d===1?L:R,x,y,col,2.7);
  lamp(x,y,col,.88);
  if(!done&&x+d*F*1.7>=L&&x+d*F*1.7<=R)arrow(x+d*F*1.7,y,d,col);
  txt(id+'  '+z+(done?'  停':''),clamp(x,L+F*1.15,R-F*1.15),y-F*1.23,col,.88)
 }
 if(q.center){
   line(c,[[p,yp],[v,yq]],gold+'a1',1.5);lamp(m,(yp+yq)/2,gold,.68);
   if(abs(m-v)>3*F)txt('M',m+(m>cx?-1:1)*F*1.2,(yp+yq)/2,gold,.86)
 }else if(p===v)dash(p,yp,v,yq,gold,1.6);
 const base=U*.838,T=U*.53,Y=z=>base-z/24*(base-T);
 const target=[0,4,12,12,17][n];
 for(let j of [0,12,24]){
   dash(L,Y(j),R,Y(j));txt(String(j),L-F*.5,Y(j),dull,.71,500,'right')
 }
 for(let j of [0,6,8,24]){
   dash(X(j),T,X(j),base+3);txt(j===24?'24 秒':String(j),X(j),base+F*1.05,dull,.77,580)
 }
 const knots=[0,6,8,24],plot=t=>[X(t),Y(measure(t))];
 dash(L,Y(target),R,Y(target),gold+'bf',1.4);
 line(c,knots.map(plot),'#57778e',2.2);
 const done=[...knots.filter(t=>t<pos),pos].map(plot);
 if(done.length>1){
   paint(c,[[L,base],...done,[X(pos),base]],linear(c,0,T,0,base,'#68ffee38','#73fac905'));line(c,done,ice,2.8)
 }
 for(const z of marks)lamp(...plot(z),gold,.62);
 dash(X(pos),U*.497,X(pos),base,white+'9c',1.4);lamp(...plot(pos),white,.58);
 if(target!==0&&target!==12)txt(String(target),R+F*.9,Y(target),gold,.76)
}
// Bend the developed surface isometrically. At zero separation both turns
// overlay one cylinder. A length of twelve corresponds to one complete turn.
let zoneTop,zoneBottom;
function rolled(){
 const turns=n===0?1:2,d=12*turns,ratio=pos/100;
 axisLo=0;axisHi=100;
 const k=(1-ratio)*Math.PI/6,tilt=.35*(1-ratio);
 const point=(s,z)=>k?[Math.sin(k*s)/k,-z*Math.cos(tilt)-(1-Math.cos(k*s))/k*Math.sin(tilt)]:[s,-z];
 let xs=[],ys=[];
 for(let j=0;j<=d*10;j++){const [x,y]=point(j/10,8);xs.push(x);ys.push(y)}
 const right=max(...xs),left=min(...xs),top=min(...ys);
 const size=min((R-L-1.7*F)/(right-left),U*.65/(-top));
 const P=(s,z)=>{const [x,y]=point(s,z);return [cx+size*(x-(right+left)/2),U*.5+size*(y-top/2)]};
 const end=k?min(d,2*Math.PI/k):d;
 const curve=(a,b,fn,col,width)=>{let arr=[];for(let j=0;j<=100;j++){const s=a+(b-a)*j/100;arr.push(P(s,fn(s)))}line(c,arr,col,width)};
 const step=.05;
 glow(c,cx,U*.5,U*.56,'#319eff2a');
 // Translucent rear wall and occlusion-aware front. Join the two half-turns in screen space.
 for(const rear of [true,false]){
   for(let j=0;j<end-step/4;j+=step){
    const b=min(j+step+.012,end),dt=Math.cos(k*(j+b)/2);
    if((dt<0)!==rear)continue;
    const poly=[P(j,0),P(b,0),P(b,8),P(j,8)];
    const power=dt*.43+.45+.12*Math.cos(9*Math.sin(k*j)+.7);
    const t=clamp(round(85*power),0,90);
    const base=rear?'rgba(40,105,148,.44)':'rgba('+(13+round(t*.15))+','+(65+t)+','+(102+t)+',.92)';
    paint(c,poly,base);
    line(c,[poly[0],poly[1]],rear?'#69bacd':ice,2.5);
    line(c,[poly[2],poly[3]],rear?'#6598bb':'#c3f7ff',2)
   }
   for(let j=0;j<end;j+=1){
    if((Math.cos(k*j)<0)===rear)line(c,[P(j,0),P(j,8)],j%12===0?'#ffdd97ac':'#bdeeff29',j%12===0?2:1)
   }
 }
 for(let h=1;h<8;h++)curve(0,end,()=>h,'#ccf6ff20',.85);
 line(c,[P(0,0),P(0,8)],gold,2.3);
 if(end===d)line(c,[P(d,0),P(d,8)],gold,1.9);
 if(turns===1){
   const ax=min(...xs.map(x=>cx+size*(x-(right+left)/2)))-F*1.4;
   const ty=U*.5-4*size*Math.cos(tilt),by=U*.5+4*size*Math.cos(tilt);
   line(c,[[ax,ty],[ax,by]],dull,1);for(let y of [ty,by])line(c,[[ax-4,y],[ax+4,y]],dull);
   txt('8',ax,(ty+by)*.5,white,.95);
   txt(ratio===1?(solved?'12 厘米':'宽 ？'):'底面一周 12 厘米',cx,U*.918,ice);
   txt(!ratio?'沿接缝打开':ratio===1?'侧面已摊平':'展开 '+pos+'%',cx,U*.092,gold,.95)
 }else{
   for(let j=0;j<240;j++){
    const s=j/10,z=s/3,back=Math.cos((s+.05)*k)<0;
    if(back&&j%5>2)continue;
    line(c,[P(s,z),P(s+.1,(s+.1)/3)],back?'#eccb90a3':gold,back?1.8:3.5)
   }
   for(const [s,z,id,col,dy] of [[0,0,'A',ice,1.19],[12,4,'',gold,0],[24,8,'B',ice,-1.25]]){
    const [x,y]=P(s,z);lamp(x,y,col,.85);if(id)txt(id,x,y+F*dy,col,.98)
   }
   if(pos<9||pos>91)txt('4',P(12,4)[0]+1.32*F,P(12,4)[1],gold,.93);
   if(pos<1||pos>99)txt(!pos?'两周 · 卷回侧面':'两周 · 展开图',cx,U*.094,white,.93)
 }
}
function route(){
 axisLo=0;axisHi=2;
 const h=min(U*.5,(R-L)/3),w=h*3;
 const T=U*.49-h/2,B=T+h,Y=z=>B-z*h/8;
 L=cx-w/2;R=cx+w/2;
 zoneTop=(room-U)*.5+T;zoneBottom=zoneTop+h;
 for(let i of [0,1]){
   paint(c,[[X(i),T],[X(i+1),T],[X(i+1),B],[X(i),B]],linear(c,0,T,0,B,i?'#245475':'#236374',i?'#112d4e':'#153e53'));
   dim(X(i),X(i+1),B+F*1.35,'12',i?blue:ice,1)
 }
 for(let z=1;z<8;z++)dash(L,Y(z),R,Y(z),'#a7ecff35');
 for(let i=1;i<12;i++)dash(X(i/6),T,X(i/6),B,'#a7ecff30');
 line(c,[[L,T],[R,T],[R,B],[L,B],[L,T]],ice,1.7);
 dash(cx,T,cx,B,gold,2);txt('8',L-F*.98,Y(4),white,.94);
 if(n===2){
   const p=[cx,Y(pos)];
   line(c,[[L,B],p,[R,T]],'#ffc15833',9);line(c,[[L,B],p,[R,T]],gold,3);
   if(pos!==4&&!solved){
     const dir=pos>4?1:-1;line(c,[[cx-5,p[1]+dir*14],[cx,p[1]+dir*19],[cx+5,p[1]+dir*14]],white,2);
   }
   lamp(...p,gold,1.22);txt(pos+' 厘米',cx,T-F*1.35,gold,.96);
   lamp(R,T,ice,.82);txt('B',R,T-F*1.32,ice)
 }else{
   for(let j of [0,1,2]){if(j!==pos)dash(L,B,X(j),T,'#b4ccdc8a',1.4)}
   line(c,[[L,B],[X(pos),T]],gold,3.5);
   for(let j of [0,1,2]){
    const col=pos===j?gold:blue;lamp(X(j),T,col,pos===j?1:.76);
    txt(['左端','中间','右端'][j],X(j),T-F*1.4,col,.96)
   }
 }
 lamp(L,B,ice,.9);txt('A',L-F*.89,B,ice,.98)
}
function note(s,cls='note'){$('legend').innerHTML='<span class="'+cls+'">'+s+'</span>'}
function update(){
 slider.value=pos;slider.style.setProperty('--pos',100*(pos-lo)/(hi-lo)+'%');
 const hide=q.mask&&!solved;
 $('angle').textContent=wrap?(n===2?pos+' 厘米':q.find?['左端','中间','右端'][pos]:pos+'%'):hide?'P':(motion?'':'P ')+nice(pos)+book.unit;
 let desc=wrap?$('angle').textContent:motion?pos+' 秒，P 在 '+positions(pos)[0]+'，Q 在 '+positions(pos)[1]+'，'+(q.center?'AM':'PQ')+' 等于 '+measure(pos):
  hide?'P 的位置已改变，MN 等于 9':'P 在 '+nice(pos)+(mid?'，M 在 '+nice(pos/2)+'，N 在 '+nice((q.fixed?12:(q.length||12)+pos)/2):'，AP 等于 '+abs(pos)+'，BP 等于 '+abs(12-pos));
 slider.setAttribute('aria-valuetext',desc);
 flip.textContent=q.stops?'换位置':frame?'暂停':wrap?(q.find?(n===2?'调高度':'换位置'):n===3?(pos?'卷回':'展开'):(pos===100?'卷回':'展开')):pos===hi?'重播':motion&&pos>0?'继续':'演示';
 if(solved)note(q.result,'mark');else if(marks.size)note('已标记 '+[...marks].map(nice).join('、')+book.unit+'。再找一个。','mark');
 else note(q.rule);
 draw()
}
function stop(){if(frame)cancelAnimationFrame(frame);frame=0}
function move(v){
 pos=clamp(round(v),lo,hi);
 if(q.stops)pos=q.stops.reduce((best,t)=>abs(t-pos)<abs(best-pos)?t:best);
 update()
}
function manual(v){stop();move(v)}
function toggle(){
 if(q.stops){manual(q.stops[1-q.stops.indexOf(pos)]);return}
 if(frame){stop();update();return}
 if(wrap&&q.find){manual(pos===hi?lo:pos+1);return}
 if(!wrap&&pos===hi)move(lo);
 const target=wrap?(n===3?(pos?0:100):pos===100?0:100):motion?[6,8,24].find(t=>t>pos):hi;
 if(matchMedia('(prefers-reduced-motion:reduce)').matches){move(target);return}
 const dir=target<pos?-1:1;const delay=wrap?23:motion?680:270;let prev=0;
 function tick(t){
  if(!prev)prev=t;
  if(t-prev>=delay){
   prev=t;if(pos+dir===target){frame=0;move(target);return}move(pos+dir)
  }
  frame=requestAnimationFrame(tick)
 }
 frame=requestAnimationFrame(tick);update()
}
flip.onclick=toggle;
slider.oninput=()=>manual(+slider.value);
$('reset').onclick=()=>{if(!solved)marks.clear();manual(q.at);if(!solved)say(q.ask);fit()};
stage.onpointerdown=e=>{
 if(e.button!==0||drag!==null||e.target.closest('#tools'))return;
 stage.setPointerCapture(e.pointerId);drag=e.pointerId;stage.onpointermove(e)
};
stage.onpointermove=e=>{
 if(e.pointerId!==drag)return;
 const rect=stage.getBoundingClientRect(),x=e.clientX-rect.left;
 if(wrap&&n===2){manual((zoneBottom-e.clientY+rect.top)*8/(zoneBottom-zoneTop));return}
 manual(axisLo+(axisHi-axisLo)*(x-L)/(R-L))
};
stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=()=>drag=null;
stage.onkeydown=e=>{
 if(e.target!==stage)return;
 if(e.key===' '){e.preventDefault();toggle()}
 if(/^Arrow/.test(e.key)){e.preventDefault();manual(pos+(['ArrowRight','ArrowUp'].includes(e.key)?1:-1)*(q.stops?slider.step*1:1))}
};
function button(id,label,fn,cls='cta'){
 const b=document.createElement('button');b.type='button';b.id=id;b.className=cls;b.innerHTML=label;
 b.onclick=fn;actions.append(b);return b
}
const go=(label,fn)=>button('go',label+icon('arrow'),fn,'cta gold');
function feedback(t){
 stop();update();say(t);fit()
}
function mark(){
 if(solved)return;
 if(!q.find.includes(pos)){
   const actual=wrap?(n===2?'你选了 '+pos+' 厘米。':'这一条绕了 '+pos+' 周。'):motion?(q.center?'此时 AM 为 ':'此时相距 ')+measure(pos)+' 厘米。':
     mid?'此时 M 在 '+nice(pos/2)+'。':(n===3?'到 B 的距离是 '+abs(12-pos):'到 A 的距离是 '+abs(pos))+'。';
   feedback(actual+q.hint);return
 }
 if(marks.has(pos)){feedback('这个位置已经标过了。'+q.hint);return}
 marks.add(pos);
 if(marks.size===q.find.length){finish();return}
 feedback('已记下 '+nice(pos)+book.unit+'。'+(motion?(q.center?'中点折返时还会经过同一个位置。':'相遇前和相遇后分别检查一次。'):'从同一个起点出发，往相反方向再量一次。'))
}
function finish(){
 stop();solved=true;drag=null;save(n+1);
 $('phase').textContent=n+1===count?'已完成':'验证通过';
 update();say(q.why);actions.replaceChildren();
 if(n+1<count){
  button('again','再试一次',()=>enter(n));
  go(book.tasks[n+1].tag,()=>enter(n+1))
 }else{
  if(wrap)button('angles','进入 6.3',()=>leave('./angles.html?topic=count&resume=1'+(lab?'&from=lab':'')));
  else button('repeat','重做本课',()=>enter(0));
  if(book.next)go(book.nextTitle,()=>leave('./reason.html?topic='+book.next+'&resume=1'+(lab?'&from=lab':'')));
  else go('同步训练',()=>leave('./#train-'+book.train));
 }
 fit()
}
function enter(i,read=true){
 stop();voice.stop();n=i;drag=null;solved=false;marks.clear();
 q=book.tasks[n];lo=q.stops?min(...q.stops):q.lo??book.lo;hi=q.stops?max(...q.stops):q.hi??book.hi;pos=q.at;
 slider.min=lo;slider.max=hi;slider.step=q.stops?hi-lo:1;
 stage.setAttribute('aria-label',wrap&&n===2?'上下拖动金点或按上下键改变接缝高度。':'左右拖动图形或用方向键调整，按空格演示。');
 stage.dataset.axis=wrap&&n===2?'vertical':'horizontal';
 slider.setAttribute('aria-label',wrap?(n===2?'接缝高度':q.find?'终点位置':'展开程度'):motion?'经过的秒数':'点 P 的位置');
 $('question').innerHTML=q.q[0]+'<em>'+q.q[1]+'</em>';
 $('step').textContent='推理 '+(n+1)+' / '+count;
 $('phase').textContent=q.tag;
 document.querySelectorAll('#progress i').forEach((e,k)=>e.classList.toggle('lit',k<=i));
 actions.replaceChildren();
 if(q.find){button('help','给点提示',()=>feedback(q.hint));go(wrap?(n===2?'核对高度':'选这个终点'):motion?'记录时刻':'标记位置',mark)}
 else q.options.forEach((label,k)=>{
  const b=button('opt'+k,label,()=>{
   if(k===q.key){finish();return}
   actions.querySelectorAll('button').forEach(e=>e.classList.toggle('rethink',e===b));feedback(q.hint)
  },'answer')
 });
 update();say(q.ask,read);fit()
}
addEventListener('pagehide',()=>{stop();voice.stop()});addEventListener('resize',fit);addEventListener('pageshow',()=>{update();fit()});
if(window.ResizeObserver)new ResizeObserver(fit).observe(stage);
enter(qs.has('resume')&&get()<count?get():0,auto)
})();
