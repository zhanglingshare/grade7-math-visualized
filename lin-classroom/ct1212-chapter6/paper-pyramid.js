(()=>{
'use strict';
const $=id=>document.getElementById(id), stage=$('stage'), actions=$('actions');
const {min,max,sin,cos,PI}=Math, tau=PI*2;
const {ctx,paint,line,disk,oval,glow,linear,grad,gallery}=Gallery;
const voice=makeLinNarrator();
const qs=new URLSearchParams(location.search), lab=qs.get('from')==='lab';
const back=(lab?'../ct1217-chapter6-3d/':'./')+'#pyramidLesson';
const key='lin6-pyramid-159-v1';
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
// The square has side 2. Side AB is the opening of the compass.
// Paper is treated as having zero thickness. Coincident layers fold together.
const quiz=[
 ['定位置','两道圆弧交于 C，','哪几条边等长？','圆规张开到正方形的边长',['只有 AB 和 AC','三条都相等','只有 AC 和 BC'],1,
 '取正方形的下边ＡＢ作底。圆规张开到两点之间的距离，先以左端为圆心画弧，再以右端为圆心画弧。看两道弧在纸上哪里相交。',
 '圆规没变开口。左边到交点，右边到交点，都跟底边一样长。我们在正方形里找到了一个等边三角形。',
 '两次圆规开口都等于底边长。两条腰分别是哪个圆的半径？','AB ＝ AC ＝ BC'],
 ['收边角','多余的纸折进去，','外轮廓是什么？','先折顶边，再折左角、右角',['平行四边形','梯形','等边三角形'],2,
 '过交点画一条平行于底边的线，把上方窄条向下折。再沿两条腰把左右上角依次折进来，压平。每折一次，点继续再折下一处。',
 '纸没有剪掉。把有叠层的这一面朝上。下一步只标出折痕，里面的纸层一起折。',
 '看金色虚线。上面一条折下后，还有两个角要沿斜线向里收。','三处收边，全程不剪'],
 ['画折痕','把三边的中点两两相连，','分出几个小三角形？','D、E、F 分别是三边中点',['3 个','4 个','6 个'],1,
 '找出每条边的正中间，在三个中点之间各压一条折痕。按外轮廓数，别把最里面的那块漏掉。',
 '外围三个小三角形，中央还有一个倒着的小三角形。中央这块留在桌面上，其他三块当侧面。',
 '用手指沿三条新折痕走一圈。这三条折痕还围出了哪一块？','中间 1 块，外侧 3 块'],
 ['合尖顶','把外面三个角抬起，','最后合成几个点？','拖动滑杆折起，左右拖图换视角',['1 个','2 个','3 个'],0,
 '让中间的小三角形保持不动。慢慢抬起另外三块，盯住三个发光的角，猜它们最后会在哪里碰面。',
 '三个角恰好在同一处碰面。这个点记作Ｔ。加上底面的三个顶点，三棱锥共有四个顶点。',
 '不要数纸上的标记。折到最后，在空间里还有几个不同的位置？','A、B、C 合到顶点 T'],
 ['数棱','折好后，','一共有几条棱？','算上背面被挡住的棱',['3 条','9 条','6 条'],2,
 '先数中央底面的三条边，再从锥顶分别走到底面的三个顶点。可以换个方向看。',
 '底面有三条棱，从顶点到底面还有三条棱。合在一起是六条。纸上的两段边贴合以后，只算一条。',
 '同一条棱属于两个面，不能重复数。试着把底面和侧棱分开数。','4 个面，6 条棱，4 个顶点'],
 ['追踪边','折起后，哪一段','会与 AD 完全重合？','金色标出 AD，观察端点去向',['BE','BD','CF'],1,
 '金色这段的一端是Ａ，另一端是Ｄ。折起来时，Ｄ不动。哪条边也从Ｄ出发，另一端也去锥顶？',
 'Ａ和Ｂ都到锥顶，Ｄ留在原处。所以从Ａ到Ｄ和从Ｂ到Ｄ，折起来刚好是同一条棱。',
 '先找带Ｄ的线段。再看这条线段另一个端点会不会到达顶点。','AD 和 BD 合成 TD'],
 ['找公共棱','带 A 和 C 的两个侧面，','折起后共用哪条棱？','T 是合拢后的锥顶',['TE','DF','TF'],2,
 '盯住金色和蓝绿色两块。先在平面上找它们共用的中点，再看折起时，它们的外角去了哪里。',
 '两块纸原本都经过Ｆ。折起后，Ａ和Ｃ又合成了Ｔ。因此它们共同的棱是ＴＦ。',
 '两个侧面都包含锥顶。底面上还有哪一个点同时在这两块纸上？','AF 和 CF 合成 TF'],
 ['倒着想','保留底边的三道折痕，','要松开几条侧棱？','把三棱锥展回相连的四个面',['3 条','4 条','6 条'],0,
 '这次倒着看。想把三个侧面都放平，同时保留它们和底面的连接。需要松开哪几条接缝？',
 '保留底面三条棱，松开从锥顶出发的三条侧棱。展开后有六段外边，折回去两两合成三条棱。',
 '只数从锥顶出发的接缝。松开一条接缝会出现两段边。','松开 3 条棱，得到 6 段外边']
];
const slider=$('height'),extra=$('extra'),flip=$('flip');
const S=Math.sqrt(3),A=[-1,0,0],B=[1,0,0],C=[0,S,0],D=[0,0,0],E=[.5,S/2,0],F=[-.5,S/2,0];
const outer=[A,B,C],centres=[D,E,F],hinges=[[F,D],[D,E],[E,F]];
const ice='#c5f5ff',gold='#ffdc83',teal='#79ffdd';
let W,H,room,breadth,x,y,n,t,drag,raf,playing,solved,yaw=0;
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const clamp=a=>min(1,max(0,a)),smooth=a=>clamp(a)**2*(3-2*clamp(a));
// Rotate p about the hinge through a,b in the initial plane towards +z.
function folded(p,a,b,angle){
 const u=b[0]-a[0],v=b[1]-a[1],foot=mix(a,b,((p[0]-a[0])*u+(p[1]-a[1])*v)/(u*u+v*v));
 const result=mix(foot,p,cos(angle));
 result[2]=Math.hypot(foot[0]-p[0],foot[1]-p[1])*sin(angle);
 return result
}
const tips=f=>outer.map((p,i)=>folded(p,...hinges[i],Math.acos(-1/3)*f));
function draw(){
 if(!W||room<20)return;
 const c=ctx($('scene'),W,H);c.lineJoin='round';c.lineCap='round';
 const f=n===7?1-t:n>=3?t:0,theta=n<3?0:yaw+(n===6?2*PI/3-.26:-.26)*smooth(f);
 const pitch=n===1?.32*sin(t*PI):n<3?0:.19+1.05*smooth(f);
 const scale=max(.1,min((breadth-50)/((n<3?2.05:2.3)-.86*f),(room-46)/((n<3?2.02:2.18)-.56*f)));
 const mid=n<2?1:.845-.35*f;
 const view=([a,b,z])=>{
  const dx=a*cos(theta)-(b-mid)*sin(theta),dy=(b-mid)*cos(theta)+a*sin(theta);
  return [x+dx*scale,y-scale*(dy*cos(pitch)+z*sin(pitch)-.28*f),z*cos(pitch)-dy*sin(pitch)]
 };
 const point=p=>view(p).slice(0,2);
 const path=(ps,col,w=1.7,dash=[])=>{c.save();c.setLineDash(dash);line(c,ps.map(point),col,w);c.restore()};
 const face=(ps,colors,edge=ice)=>{
   const pts=ps.map(point),ys=pts.map(p=>p[1]);
   const fill=linear(c,x-30,min(...ys),x+30,max(...ys),...colors);
   paint(c,pts,fill);line(c,[...pts,pts[0]],edge,1.7)
 };
 const size=max(12,min(17,scale*.15)),offset=size*.94;
 function mark(p,name,col=gold,dx=0,dy=-1,hot=false){
   const [a,b]=point(p);
   if(hot)glow(c,a,b,24,'#ffc24dd1');
   disk(c,a,b,hot?5:3.6,col,'#14374a',1.2);
   if(!name)return;
   c.font='bold '+size+'px system-ui';c.textAlign='center';c.textBaseline='middle';
   c.lineWidth=4;c.strokeStyle='#0b243c';c.fillStyle=col;
   const px=a+dx*offset,py=b+dy*offset;
   c.strokeText(name,px,py);c.fillText(name,px,py)
 }
 const blue=['#a4f7f0','#459cad','#256b91'],paper=['#ffecab','#efad52','#ce6b35'],jade=['#9affeb','#36cbb6','#137888'];
 glow(c,x,y,scale*1.7,'#126d8cbb');
 if(n<2){
   const L=[-1,S,0],R=[1,S,0],U=[-1,2,0],V=[1,2,0];
   if(!n){
    face([A,B,V,U],blue);
    path([A,B],gold,3.8);
    for(let i=0;i<2;i++){
      const prog=clamp(t*2-i);
      if(!prog)continue;
      const arc=Array.from({length:49},(_,j)=>{
       const ang=PI/2*prog*j/48;return [(i?-1:1)*(2*cos(ang)-1),2*sin(ang),0]
      });
      path(arc,i?teal:gold,2.5);
      if(prog<1){path([i?B:A,arc[48]],ice,1.6,[5,5]);mark(arc[48],'',gold,0,0,true)}
    }
    if(t>=5/6){path([A,C,B],gold,2.6,[7,4]);mark(C,'C',gold,0,-1,true)}
   }else{
    const u=smooth(t*3),v=smooth(t*3-1),w=smooth(t*3-2);
    face([A,B,C],blue);
    face([A,C,folded(L,A,C,v*PI)],v>.5?paper:blue);
    face([B,C,folded(R,B,C,w*PI)],w>.5?jade:blue);
    if(u<1)face([L,R,folded(V,L,R,u*PI),folded(U,L,R,u*PI)],u>.5?paper:blue);
    if(!v)path([L,R],gold,2,[6,5]);
    if(t<1){
      // Each instruction uses the same triangle as the actual hinge.
      const j=min(2,Math.floor(t*3)),seg=[[L,R],[A,C],[B,C]][j];
      path(seg,'#fffbe4',4,[9,4]);
      const from=[[0,1.92,0],[-.91,1.46,0],[.91,1.46,0]][j];
      const to=[[0,1.42,0],[-.34,1.08,0],[.34,1.08,0]][j];
      const [a,b]=point(from),[d,e]=point(to),ang=Math.atan2(e-b,d-a);
      c.save();c.translate(d,e);c.rotate(ang);
      c.shadowColor='#022139';c.shadowBlur=5;
      line(c,[[-Math.hypot(d-a,e-b),0],[0,0]],'#fff8d2',3);
      paint(c,[[3,0],[-11,7],[-11,-7]],'#fff8d2');c.restore()
    }
    path([A,C,B],gold,2.7,[7,5]);mark(C,'C',gold,0,-1,true)
   }
   mark(A,'A',gold,-.85,.65);mark(B,'B',gold,.85,.65);return
 }
 const tops=tips(f),flat=n===2,merged=f>.999;
 const triangles=hinges.map(([a,b],i)=>({corners:[a,b,tops[i]],i,depth:(view(a)[2]+view(b)[2]+view(tops[i])[2])/3})).sort((a,b)=>a.depth-b.depth);
 face([D,E,F],['#4f88a2','#134067']);
 if(flat)face([A,B,C],blue);
 for(const {corners,i} of triangles){
   if(flat&&t<1)continue;
   face(corners,[paper,n===6?['#6b94ab','#25405c']:blue,jade][i])
 }
 for(let i=0;i<3;i++){
   const [a,b]=hinges[i];
   path([a,flat?mix(a,b,clamp(3*t-i)):b],flat?gold:ice,2,[6,5])
 }
 if(n===5){
   path([D,tops[0]],gold,5);
   if(solved||f>.68)path([D,tops[1]],teal,3,[6,5])
 }
 if(n===6&&(solved||f>.65)){
   path([F,tops[0]],gold,4);path([F,tops[2]],ice,3,[6,5])
 }
 if(n===7||n===4){
   for(let j=0;j<3;j++)for(let a of hinges[j])path([a,tops[j]],gold,2.6)
 }
 centres.forEach((p,i)=>{
   const [a,b]=point(p),ang=Math.atan2(b-y,a-x);
   mark(p,'DEF'[i],ice,cos(ang),sin(ang))
 });
 if(merged)mark(tops[0],'T',gold,0,-1.1,true);
 else tops.forEach((p,i)=>{
   const [a,b]=point(p),ang=Math.atan2(b-y,a-x);
   mark(p,f>.88?'':'ABC'[i],gold,cos(ang),sin(ang),true)
 })
}
function fit(){
 W=stage.clientWidth;H=stage.clientHeight;
 const wide=$('intro').offsetLeft>0&&getComputedStyle($('intro')).position==='absolute';
 room=max(1,H-$('tools').offsetHeight-15);breadth=W*(wide?.57:.99);
 x=W*(wide?.655:.5);y=room*.505;
 if(!W||!H)return;
 gallery($('sky'),$('lesson').clientWidth,$('lesson').clientHeight,
 {cx:x,deck:$('lesson').clientHeight*2,cy:stage.offsetTop+y,span:max(room,W*.52),wide});
 draw()
}
function update(){
 const show=n===1?(t===1?'收好':t<1/3?'折顶边':t<2/3?'折左角':'折右角'):Math.round(t*100)+'%';
 slider.value=Math.round(t*360);slider.style.setProperty('--pos',t*100+'%');
 slider.setAttribute('aria-valuetext',show);$('angle').textContent=show;
 flip.textContent=playing?'暂停':t>=1?'重播':t?'继续':'播放';
 extra.textContent='换视角';draw()
}
function halt(){cancelAnimationFrame(raf);playing=false}
function seek(v){halt();t=max(0,min(1,v));update()}
function play(){
 halt();if(t>=1)t=0;
 const stopAt=n===1?min(1,(Math.floor(3*t+1e-7)+1)/3):1;
 const from=t,start=performance.now(),duration=[5600,9000,4700,5800,5200,6000,6000,5500][n];
 playing=true;
 function tick(now){
  if(!playing)return;
  t=min(stopAt,from+max(0,now-start)/duration);
  if(t>=stopAt)playing=false;
  update();if(playing)raf=requestAnimationFrame(tick)
 }
 tick(start)
}
function toggle(){if(playing)seek(t);else play()}
flip.onclick=toggle;slider.oninput=()=>seek(Number(slider.value)/360);
$('reset').onclick=()=>seek(0);
extra.onclick=()=>{yaw=(yaw+tau/3)%tau;draw()};
stage.onpointerdown=e=>{
 if(e.button!==0||drag||e.target.closest('#tools'))return;
 stage.setPointerCapture(e.pointerId);seek(t);drag={id:e.pointerId,x:e.clientX,at:n<3?t:yaw}
};
stage.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return;
 const delta=(e.clientX-drag.x)/max(1,breadth);
 if(n<3)seek(drag.at+delta*1.6);
 else{yaw=drag.at+delta*tau;draw()}
};
stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=()=>drag=null;
stage.onkeydown=e=>{
 if(e.target!==stage)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();seek(t+(e.key==='ArrowLeft'?-1:1)/12)}
 if(e.key===' '){e.preventDefault();toggle()}
};
function button(id,label,fn,cls='cta'){
 const el=document.createElement('button');el.id=id;el.type='button';el.className=cls;
 el.innerHTML=label;el.onclick=fn;actions.append(el);return el
}
const go=(name,fn)=>button('go',name+icon('arrow'),fn,'cta gold');
function legend(text,cls='mark'){$('legend').innerHTML='<span class="'+cls+'">'+text+'</span>'}

function solve(){
 solved=true;save(n+1);actions.replaceChildren();
 $('phase').textContent=n===4?'基础完成':n===7?'提高完成':'答对了';
 legend(quiz[n][9]);say(quiz[n][7]);yaw=0;seek(1);
 if(n===7){
  button('next','进入 6.2',()=>leave('./crossings.html'+(lab?'?from=lab&':'?')+'resume=1'));
  button('train','同步训练',()=>leave('./#train-3'));
  go('全章自查',()=>leave('./chapter-check.html'))
 }else{
  button('again','重看变化',()=>{seek(0);play()});
  if(n===4)button('train','同步训练',()=>leave('./#train-3'));
  go(['收边角','压折痕','折起来','数一数','做提高题','找公共棱','展开看'][n],()=>enter(n+1))
 }
 fit()
}
function enter(i,read=true){
 n=i;solved=false;drag=null;voice.stop();halt();t=[0,0,0,.18,1,0,0,0][n];yaw=0;
 const q=quiz[n],j=n<5?n:n-5;
 $('question').innerHTML=q[1]+'<em>'+q[2]+'</em>';
 $('step').textContent=(n<5?'基础 ':'提高 ')+(j+1)+(n<5?' / 5':' / 3');
 $('phase').textContent=q[0];extra.hidden=n<3;
 document.querySelectorAll('#progress i').forEach((e,k)=>{e.hidden=n>=5&&k>=3;e.classList.toggle('lit',k<=j)});
 legend(q[3],'note');actions.replaceChildren();
 q[4].forEach((label,k)=>{
   const btn=button('opt'+k,label,()=>{
     if(solved)return;
     if(k===q[5]){solve();return}
     actions.querySelectorAll('button').forEach(b=>b.classList.toggle('rethink',b===btn));
     say(q[8]);
     yaw=0;seek([1,.66,.86,.82,.82,.64,.62,.55][n]);fit()
   },'answer')
 });
 say(q[6],read);fit();update()
}
addEventListener('pagehide',()=>{voice.stop();seek(t)});
addEventListener('resize',fit);addEventListener('pageshow',fit);
if(window.ResizeObserver)new ResizeObserver(fit).observe(stage);
enter(qs.has('resume')&&get()<8?get():0,auto)
})();
