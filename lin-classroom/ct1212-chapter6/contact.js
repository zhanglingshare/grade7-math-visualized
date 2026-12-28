/* 6.1.2 • Orthographic contact experiment. World y is up, the desk is y=0.
   Each primitive keeps its own base and height. Only coplanar end disks
   disappear when two solids with equal radii are joined. */
(()=>{
'use strict';
const $=id=>document.getElementById(id), stage=$('stage'), actions=$('actions');
const {min,max,sin,cos,PI,hypot}=Math, tau=PI*2;
const {ctx,paint,line,disk,linear,grad,gallery}=Gallery;
const voice=makeLinNarrator(), reduce=matchMedia('(prefers-reduced-motion:reduce)');
const qs=new URLSearchParams(location.search), lab=qs.get('from')==='lab';
const back=(lab?'../ct1217-chapter6-3d/':'./')+'#contactLesson';
const key='lin6-contact-156-v1';
const get=()=>{try{let n=Number(localStorage.getItem(key));return Number.isInteger(n)&&n>0&&n<=8?n:0}catch(_){return 0}};
const save=n=>{try{localStorage.setItem(key,String(max(get(),n)))}catch(_){}};
const icon=id=>'<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#'+id+'"/></svg>';
let auto=lab;
try{auto=auto||sessionStorage.getItem('lin6-start-form')==='1';sessionStorage.removeItem('lin6-start-form')}catch(_){}
$('exit').href=back;
if(lab)$('exit').querySelector('span').textContent='实验室';
$('portrait').querySelector('img').onerror=e=>e.target.hidden=true;
function leave(href){voice.stop();if(href!==back)try{sessionStorage.setItem('lin6-start-form','1')}catch(_){}location.href=href}
const say=(txt,play=true)=>voice.line(txt,[7],play);
const touch=['一个点','一条线段','一个圆面'];
const counts=['0 个','1 个','2 个'];
const quiz=[
 ['看底面','球筒立着，','哪里碰到桌面？',touch,2,
  '把两端封平的球筒看成圆柱。先猜一猜，再抬起球筒，看看桌面上会留下什么印迹。',
  '金色印迹中间也涂满了。圆柱的整个下底面都贴着桌面，上底面也是平的。',
  '留意圆里面。球筒底面封平了，中间有没有碰到桌面？','整个圆面贴住桌面'],
 ['换方向','同一个球筒横放，','印迹变成了什么？',touch,1,
  '假设球筒和桌面都不会变形。现在是侧面朝下，沿着筒身看，哪一部分贴住了桌面？',
  '圆柱的侧面绕了一圈，是曲面。横放时只有最下面的一条线段贴住桌面。',
  '从球筒的一端往另一端看。底下的接触位置能一直连到另一头吗？','侧面弯曲，接触成线'],
 ['看轮廓','乒乓球轻放，','会留下什么印迹？',touch,0,
  '把乒乓球看成不会变形的球。你看到的圆形轮廓，和真正碰到桌面的地方一样大吗？',
  '球面向各个方向弯曲，只有最低点碰到桌面。图上把这个点放大了，方便你看清。',
  '从侧面看球的最低处。离开最低点一点点，球面就离开了桌面。','接触点已放大示意'],
 ['辨平曲','圆锥的表面中，','有几个平面？',counts,1,
  '把训练标志锥看成底面封平的圆锥。尖端、底面和侧面，哪些是平的面？',
  '尖端只是一个点。底面是一个平面，侧面是一个曲面，两个面沿一条圆周相交。',
  '圆锥的尖端能像底面一样铺开一片吗？再看蓝色的侧面，它绕着尖端弯了一圈。','1 个平面 ＋ 1 个曲面'],
 ['找交线','圆柱的平面和曲面，','交出几条圆周？',['1 条','2 条','3 条'],1,
  '平面和曲面相接的地方也是线。转动视角，看两个底面各和侧面在哪里相接。',
  '上、下底面各和侧面交出一条圆周。圆周只指外面那一圈，圆面还包括里面的部分。',
  '只数平面和曲面相接的边界。上面一圈，翻过来看下面还有没有。','2 个平面 ＋ 1 个曲面'],
 ['拼合','圆锥盖住圆柱，','还露出几个平面？',counts,1,
  '两块圆形底面一样大，正好完全贴合。只数拼好后外面能摸到的平面。可以先拆开看。',
  '圆柱有两个平面，圆锥有一个。贴合时两块圆面一起藏到里面，只剩圆柱下底面。',
  '每个接缝藏住两个面。拆开时看一眼，是哪两块金色圆面贴在了一起？','2 ＋ 1 − 2 ＝ 1'],
 ['两头封口','两端各接一个圆锥，','还露出几个平面？',counts,0,
  '每个圆锥都正好盖住圆柱的一个底面。两条接缝看起来是圆，它们里面还露着平面吗？',
  '原来共有四个平面。两处接缝各藏住两个，外面只剩两块圆锥侧面和一块圆柱侧面。',
  '圆周是一条线。沿接缝摸一圈，再想想，手能摸到圆周里面的底面吗？','4 − 2 × 2 ＝ 0'],
 ['反推','只拆掉上面的圆锥，','两件合计露出几个平面？',['1 个','2 个','4 个'],1,
  '下面保持粘合，上面的圆锥取下后也要算。两件分开摆，合计有几个外露的平面？',
  '上面的接缝打开了。圆锥底面露出一个，圆柱上底面也露出一个。下面的接缝还藏着两个。',
  '别漏了拿下来的那件。上半件底下有一个圆面，下半件顶上还有什么？','只打开一处，露出 2 个']
];
let n=0,solved=false,angle=.39,lift=0,target=0,raf=0,drag=null;
let W,H,c,scale,ox,oy;
const amber='#ffcf78',ice='#89fff1',r=.93,half=1.38;
const spin=.47;
let h,k,a,b;
function project(x,y,z){return [a*x-b*z, -k*y+h*(b*x+a*z)]}
function ring(y,R){return Array.from({length:121},(_,i)=>project(R*cos(tau*i/120),y,R*sin(tau*i/120)))}
function base(){
  const R=2.06;
  for(let j=3;j>=0;j--){
    let p=ring(-j*.057,R);
    paint(c,p,j?'#0b253a':linear(c,-1,-1,1,1,'#195069','#124456','#081f35'));
    line(c,p,j===1?'#51decf':j?'#326276':'#91fff2',.016)
  }
  for(let i=-8;i<=8;i++){
    const x=i*.22, t=Math.sqrt(1.87**2-x*x);
    for(const s of [0,1])line(c,[-t,t].map(z=>s?project(x,0,z):project(z,0,x)),'#96fff523',.007)
  }
  line(c,ring(0,1.89),'#c2fdf581',.009);
  for(let i=0;i<60;i++){
    const t=tau*i/60;line(c,[1.95,i%5?1.98:2.035].map(v=>project(v*cos(t),0,v*sin(t))),'#b3f6ff92',.011);
  }
}
function contact(){
  c.save();c.shadowBlur=14;c.shadowColor='#ffae38';c.lineCap='round';
  if(n===2)disk(c,0,0,.057,'#fff3b0',amber,.018);
  else if(n===1)line(c,[project(-half,0,0),project(half,0,0)],'#ffdc80',.039);
  else{paint(c,ring(0,r),'#ffc464');line(c,ring(0,r),'#ffedd0',.024)}
  c.restore()
}
function ball(y){
 const [x,v]=project(0,y+r,0);
 const gradient=grad(c.createRadialGradient(x-.36,v-.46,.03,x,v,r),
 ['#fffef3','#fff7db','#ffeac0','#ecb477','#a24f31','#f3b478']);
 disk(c,x,v,r,gradient,'#ffe0a9',.012);
 // Subtle seam on the sphere, with the hidden arc removed.
 let pts=[];
 for(let i=0;i<=200;i++){
  const t=i*tau/200, Y=sin(t)*.28,Z=sin(t)*.96;
  if(k*(b*cos(t)+a*Z)+h*Y>0)pts.push(project(r*cos(t),y+r+r*Y,r*Z))
 }
 line(c,pts,'#aa632b57',.012)
}
// Draw the visible strips of a surface of revolution using its outward normals.
function solid(y0,y1,r0,r1,side=false,peach=false){
 const length=y1-y0, slope=(r1-r0)/length;
 const p=(t,y,R)=>side?project(y,r+lift*2+R*cos(t),R*sin(t)):project(R*cos(t),y,R*sin(t));
 const axis=side?b*k:h, N=240;
 // Fill the convex silhouette first, so seams between lit strips stay opaque.
 const points=[];
 for(const [y,R] of [[y0,r0],[y1,r1]])for(let j=0;j<(R?96:1);j++)points.push(p(tau*j/96,y,R));
 points.sort((u,v)=>u[0]-v[0]||u[1]-v[1]);
 function hull(points){
  const arc=[];
  for(const w of points){
   while(arc.length>=2){
    const u=arc[arc.length-2],v=arc[arc.length-1];
    if((v[0]-u[0])*(w[1]-u[1])>(v[1]-u[1])*(w[0]-u[0]))break;
    arc.pop()
   }
   arc.push(w)
  }
  arc.pop();return arc
 }
 paint(c,hull(points).concat(hull(points.reverse())),peach?'#db7235':'#167582');
 for(let i=0;i<N;i++){
  const t=tau*(i+.5)/N;
  const normal=(side?h:b*k)*cos(t)+k*a*sin(t)-axis*slope;
  if(normal<=0)continue;
  const start=tau*i/N,end=tau*(i+1.16)/N;
  const light=.5+.5*cos(t-2.43),glint=Math.pow(light,23),rim=Math.pow(1-min(1,normal/hypot(1,slope)),3);
  const lum=peach?28+32*light+18*glint+16*rim:18+31*light+21*glint+24*rim;
  const color=peach?'hsl('+ (17+light*17)+' 89% '+lum+'%)':'hsl('+(206-light*32)+' 69% '+lum+'%)';
  const strip=(v,w,col)=>{
   const u=y0+v*length,z=y0+w*length,R=r0+v*(r1-r0),S=r0+w*(r1-r0);
   const pts=[p(start,u,R),p(end,u,R),p(end,z,S),p(start,z,S)];
   paint(c,pts,col);line(c,pts,col,.006)
  };
  strip(0,1,color);
  if(!slope){strip(.085,.102,'#eafffc95');strip(.118,.124,'#a4fffba1');strip(.917,.932,'#cffefa9c')}
 }
 for(const [Y,R,top] of [[y0,r0,-1],[y1,r1,1]]){
  if(!R)continue;
  const points=Array.from({length:121},(_,i)=>p(tau*i/120,Y,R));
  if(axis*top>0){
    const [X,V]=p(0,Y,0);
    paint(c,points,linear(c,X-R,V-.2,X+R,V+.3,'#f49b38','#ffda84','#fff3bb','#ffb242'));
    line(c,points,'#ffe7a6',.022);
    line(c,Array.from({length:121},(_,i)=>p(tau*i/120,Y,R*.9)),'#c981387a',.01)
  }else{
    let curve=[];
    for(let i=0;i<=160;i++){
      const t=i*tau/160;
      if((side?h:b*k)*cos(t)+k*a*sin(t)-axis*slope>=0)curve.push(p(t,Y,R));
      else {if(curve.length)line(c,curve,'#bcfff7',.014);curve=[]}
    }
    if(curve.length)line(c,curve,'#bcfff7',.014)
  }
 }
}
function draw(){
 if(!W||!H)return;
 c=ctx($('scene'),W,H);
 h=sin(angle);k=cos(angle);a=cos(spin);b=sin(spin);
 c.save();c.translate(ox,oy);c.scale(scale,scale);
 if(n<4){
   base();
   if(lift>.01)contact();
   const y=lift*2;
   if(n===2)ball(y);
   else if(n===1)solid(-half,half,r,r,true);
   else solid(y,y+(n===3?2.28:2.12),r,n===3?0:r);
 }else{
   const gap=lift*1.42,top=n===5?.13:n===4?1.32:.72;
   const items=[()=>solid(n===5?-1.66:-top,top,r,r)];
   if(n>=5)items.push(()=>solid(top+gap,top+gap+1.24,r,0,false,true));
   const bottomGap=n===7?0:gap;
   if(n>=6)items.unshift(()=>solid(-top-bottomGap-1.24,-top-bottomGap,0,r,false,true));
   if(h<0)items.reverse();
   if(n>=5)for(const sign of n===6?[-1,1]:[1]){
     c.setLineDash([.045,.055]);
     for(const x of [-.92,.92])line(c,[project(x,sign*top,0),project(x,sign*(top+gap),0)],'#fff5c6b5',.014);
     c.setLineDash([])
   }
   items.forEach(f=>f());
   if(n===4){
    for(const Y of [-top,top]){
     const hidden=h*Y<0;
     if(hidden){
      const arc=sign=>Array.from({length:81},(_,i)=>project(r*cos(sign*i*PI/80-spin),Y,r*sin(sign*i*PI/80-spin)));
      c.setLineDash([.061,.047]);line(c,arc(-1),'#ffe9a8bd',.032);c.setLineDash([]);
      line(c,arc(1),'#fff0a5',.032)
     }else line(c,ring(Y,r),'#fff0a5',.032)
    }
   }
 }
 c.restore()
}
function fit(){
 W=stage.clientWidth;H=stage.clientHeight;
 if(!W||!H)return;
 const wide=$('intro').offsetLeft>0&&getComputedStyle($('intro')).position==='absolute';
 const room=H-($('tools').offsetHeight+12);
 ox=W*(wide?.635:.5);
 const size=n<4?6.14:n===4?3.7:n===5?5.2:7.24;
 scale=min((wide?.64:1)*W/(n<4?4.52:2.45),room/size);
 oy=room*.5+(n<4?1.39:n===5?.51:n===7?.58:0)*scale;
 gallery($('sky'),$('lesson').clientWidth,$('lesson').clientHeight,
   {cx:ox,deck:$('lesson').clientHeight*2,cy:stage.offsetTop+room*.5,span:max(room,W*.52),wide});
 draw()
}
function orbit(t){
 angle=min(n<4?.8:1.12,max(n<4?.12:-1.12,t));draw()
}
function view(v){
 cancelAnimationFrame(raf);
 const start=performance.now(),from=lift;target=v;
 $('flip').textContent=n===4?'翻过来':n<4?(v?'放回桌面':'抬起看印迹'):(v?'拼回去':n===7?'取下圆锥':'拆开看看');
 $('flip').setAttribute('aria-expanded',String(!!v));
 function frame(now){
   const t=reduce.matches?1:min(1,max(0,(now-start)/780));
   lift=from+(v-from)*t*t*(3-2*t);draw();
   if(t<1)raf=requestAnimationFrame(frame)
 }
 frame(start)
}
function toggle(){
 if(n===4)orbit(angle>0?-.64:.64);else{if(!target&&n<4)orbit(.41);view(1-target)}
}
$('flip').onclick=toggle;
$('reset').onclick=()=>{orbit(.39);view(0)};
$('extra').hidden=false;
$('extra').onclick=()=>orbit(n<4?(angle<.4?.76:.14):(angle>0?-.68:.68));
function button(id,label,fn,cls='cta'){
 const el=document.createElement('button');el.id=id;el.type='button';el.className=cls;
 el.innerHTML=label;el.onclick=fn;actions.append(el);return el
}
const go=(name,fn)=>button('go',name+icon('arrow'),fn,'cta gold');
function legend(text,cls='mark'){$('legend').innerHTML='<span class="'+cls+'">'+text+'</span>'}
function solve(){
 const q=quiz[n];solved=true;save(n+1);actions.replaceChildren();
 $('phase').textContent=n===4?'基础完成':n===7?'提高完成':'答对了';
 legend(q[8]);say(q[6]);
 if(n!==4){if(n<4)orbit(.41);view(n===7||n<4?1:0)}
 if(n===4){
   button('train','同步训练',()=>leave('./#train-4'));
   button('basic','两题快练',()=>leave('./foundation.html?topic=surface'));
   go('拼合提高',()=>enter(5))
 }else if(n===7){
   button('again','重新实验',()=>enter(0));
   button('train','同步训练',()=>leave('./#train-4'));
   go('下一课',()=>leave('./sweep-lab.html'+(lab?'?from=lab&':'?')+'resume=1'))
 }else{
   button('again','再试一次',()=>enter(n));go(['横过来','换乒乓球','换圆锥','数交线','','两头都接','反过来想'][n],()=>enter(n+1))
 }
 fit()
}
function enter(i,read=true){
 n=i;solved=false;drag=null;voice.stop();cancelAnimationFrame(raf);
 const q=quiz[n],j=n<5?n:n-5;
 angle=n<4?.41:.36;target=lift=0;
 $('question').innerHTML=q[1]+'<em>'+q[2]+'</em>';
 $('step').textContent=(n<5?'基础 ':'提高 ')+(j+1)+(n<5?' / 5':' / 3');
 $('phase').textContent=q[0];
 document.querySelectorAll('#progress i').forEach((e,k)=>{e.hidden=n>=5&&k>=3;e.classList.toggle('lit',k<=j)});
 $('tip').innerHTML=icon('turn')+'上下拖动';
 $('extra').hidden=n===4;$('extra').textContent=n<4?'换视角':'看另一面';
 legend(n<3?'忽略变形，只看接触部分':n===3?'圆锥底部封平':n===4?'虚线表示被挡住的部分':n===7?'下端不拆，取下的也算':'底面等大，完全贴合','note');
 actions.replaceChildren();
 q[3].forEach((label,i)=>{
   const el=button('opt'+i,label,()=>{
     if(solved)return;
     if(i===q[4]){solve();return}
     actions.querySelectorAll('button').forEach(b=>b.classList.toggle('rethink',b===el));
     say(q[7]);legend(n<4?'看印迹，再选一次':n===4?'换个角度再数':'看看接缝的两边','warn');
     if(n===4)toggle();else{orbit(.41);view(1)}
     fit()
   },'answer')
 });
 view(0);say(q[5],read);fit()
}
stage.onpointerdown=e=>{
 if(e.button!==0||drag||e.target.closest('#tools'))return;
 stage.setPointerCapture(e.pointerId);drag={id:e.pointerId,y:e.clientY,at:angle}
};
stage.onpointermove=e=>{
 if(drag?.id===e.pointerId)orbit(drag.at+(e.clientY-drag.y)*.009)
};
stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=()=>drag=null;
stage.onkeydown=e=>{
 if(e.target!==stage)return;
 if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();orbit(angle+(e.key==='ArrowUp'?-.12:.12))}
 if(e.key===' '){e.preventDefault();toggle()}
};
addEventListener('pagehide',()=>{voice.stop();cancelAnimationFrame(raf)});
addEventListener('resize',fit);addEventListener('pageshow',fit);
if(window.ResizeObserver)new ResizeObserver(fit).observe(stage);
enter(qs.has('resume')&&get()<8?get():0,auto)
})();
