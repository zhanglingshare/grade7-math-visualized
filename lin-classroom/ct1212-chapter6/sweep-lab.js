(()=>{
'use strict';
const $=id=>document.getElementById(id), stage=$('stage'), actions=$('actions');
const {min,max,sin,cos,PI}=Math, tau=PI*2;
const {ctx,paint,line,disk,oval,glow,linear,grad,gallery}=Gallery;
const voice=makeLinNarrator();
const qs=new URLSearchParams(location.search), lab=qs.get('from')==='lab';
const back=(lab?'../ct1217-chapter6-3d/':'./')+'#sweepLesson';
const key='lin6-sweep-156-v1';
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
// Each exercise tracks the union of all positions up to the selected time.
const quiz=[
 ['追踪一点','只看金色的点，','转一圈留下什么？','点到圆心的距离不变',['一个点','一条圆周','一个圆面'],1,
 '拖动进度条，让金色的点绕圆心走一圈。它回到原位了，沿途经过哪些地方？',
 '点回到了起点，走过的路却是一条封闭的曲线。圆心一直没有被它碰到。',
 '把进度退到半圈。金点走过了圆心吗？别只看它停在哪儿。','点动成线 · 圆周'],
 ['追踪整段','换成整条半径，','转一圈扫出什么？','从圆心到金点，整段都算',['一条圆周','一个圆面','一个球'],1,
 '刚才只看尖端。现在从圆心到尖端，每一点都跟着转。猜一猜，里面会不会空着？',
 '半径上离圆心远近不同的点，各走各的圆周。合在一起，整个圆面都扫到了。',
 '把进度拖到四分之一圈，看看圆心和外圈之间有没有被扫过。','线动成面 · 圆面'],
 ['换个方向','线段沿自身滑动，','这次扫出什么？','只向右滑，不向上或向下',['一条线段','一个长方形','一个圆面'],0,
 '让金色线段沿着自己所在的直线向右滑。它走过的地方，有没有变宽？',
 '范围变长了，所有位置仍在同一条直线上。线段动了，也可能只留下一条更长的线段。',
 '盯住横向的虚线。线段上有没有一个点跑到它的上方或下方？','只变长，没有变宽'],
 ['转长方形','长方形绕一边转一周，','扫出什么？','金色表示整张纸片，白线是轴',['圆锥','球','圆柱'],2,
 '像转一面小旗。先停在半圈，看看纸片的上边和下边各扫过了什么。',
 '上边和下边扫出一样大的圆面，中间每一层也一样大。整张纸片扫成了圆柱。',
 '切到俯视，看纸片从轴伸到哪里。再回到侧面，上下两条边一样长吗？','面动成体 · 圆柱'],
 ['转三角形','直角三角形绕一条','直角边转一周呢？','白色的直角边固定不动',['圆锥','圆柱','球'],0,
 '还是绕白线转。这次把小旗沿对角线剪掉一半。先看最上面那个点，它会离开轴吗？',
 '顶点固定，越往下，纸片伸出去的部分越长。底边扫成圆面，整张纸片扫成圆锥。',
 '拖回起点，对比纸片上、下两处的宽度。它们能扫出一样大的圆面吗？','面动成体 · 圆锥'],
 ['辨半径','绕短边转一周，','底面直径是多少？','长方形长 4 厘米，短边 3 厘米',['3 厘米','4 厘米','8 厘米'],2,
 '短边贴着轴。想象从上方看，长边从圆心一直伸到圆周。它是半径还是直径？',
 '长边四厘米是半径。从圆的一端穿过圆心到另一端，要走两个半径，直径八厘米。',
 '从上面看，长边只到圆心。穿过圆心的整条直径要用几条这样的长边？','半径 4 厘米，直径 8 厘米'],
 ['把轴移到中间','改绕正中间的白线，','底面直径变成多少？','仍是 4 厘米宽，轴平分这条边',['2 厘米','4 厘米','8 厘米'],1,
 '纸片没换，轴移到正中间。先拖到半圈，看看两半各扫过哪里。',
 '轴到最远端只有两厘米，直径四厘米。两半同时转，半圈就已经扫满了。',
 '这次四厘米横跨了轴。只量从轴到一端，还有几厘米？','半径 2 厘米，直径 4 厘米'],
 ['把轴移到外面','转轴在纸片外 1 厘米，','转完会得到什么？','纸片宽 4 厘米，轴与短边平行',['实心圆柱','有孔，外径 8','有孔，外径 10'],2,
 '最近的边离轴一厘米，选项里的长度都用厘米。先找离轴最近、最远的两条边。转一圈后，中间能填满吗？',
 '最近一边离轴一厘米，里面留了孔。最远一边离轴五厘米，所以外径十厘米。孔的直径是两厘米。',
 '从轴到外边，要先跨过一厘米空隙，再走四厘米。把这段距离当作外半径。','孔径 2 厘米，外径 10 厘米']
];
const slider=$('height'),extra=$('extra'),flip=$('flip');
let moving=false;
let W,H,x,y,room,breadth,n,t,topView,solved,raf,drag,playing=false;
const gold='#ffd47b',aqua='#80fff1',ice='#e4fbff';
function bright(c,points,color,width){
 c.save();c.shadowColor=color;c.shadowBlur=12;line(c,points,color,width);c.restore()
}
function beacon(c,p,r){
 glow(c,...p,5*r,'#ffa12ed9');disk(c,...p,r,'#fffce0',gold,2)
}
function circlePoints(at,end,start=0){
 const steps=max(1,Math.ceil((end-start)*110/tau));
 return Array.from({length:steps+1},(_,i)=>at(start+(end-start)*i/steps))
}
function dash(c,p,col,w=1.25){
 c.save();c.setLineDash([4,6]);line(c,p,col,w);c.restore()
}
function dial(c,r){
 const center=[x,y], at=a=>[x+r*cos(a),y+r*sin(a)],a=t*tau;
 glow(c,x,y,1.52*r,'#056c92cb');
 disk(c,x,y,r*1.17,'#03182cd9','#9dd6e453',1.5);
 disk(c,x,y,r*1.105,null,'#9dd6e431');
 for(let j=0;j<60;j++){
   const b=j*tau/60,atR=k=>[x+k*r*cos(b),y+k*r*sin(b)];
   line(c,[atR(j%5?1.066:1.03),atR(1.098)],j%5?'#92b4d17d':ice,j%5?1:2)
 }
 dash(c,[at(0),at(PI)],'#8be8f442');dash(c,[at(PI/2),at(PI*1.5)],'#8be8f442');
 dash(c,circlePoints(at,tau),'#a2dbea85');
 if(n===1){
   paint(c,[center,...circlePoints(at,a)],grad(c.createRadialGradient(x,y,0,x,y,r),['#96fff594','#12a5c1c2','#55f7e6ae']));
   for(let j=0;j<a;j+=tau/32)line(c,[center,at(j)],'#c7fff832',1);
   line(c,[center,at(0)],'#70fbf7bf',2);
   bright(c,[center,at(a)],gold,4)
 }else dash(c,[center,at(a)],'#97b9cda3');
 if(t>0)bright(c,circlePoints(at,a),aqua,3);
 disk(c,x,y,3,ice);
 if(t>0)disk(c,...at(0),3,aqua);
 beacon(c,at(a),max(5,r*.046))
}
function slide(c,r){
 const a=x-r,b=a+r*t,L=r;
 for(let j=-2;j<=2;j++)dash(c,[[x-r*1.12,y+j*r*.22],[x+r*1.12,y+j*r*.22]],j?'#a1e9ff33':'#a1e9ff93');
 line(c,[[a,y],[b+L,y]],'#0c1b34',9);
 bright(c,[[a,y],[b+L,y]],aqua,4);
 bright(c,[[b,y],[b+L,y]],gold,5);
 beacon(c,[b,y],4);beacon(c,[b+L,y],5);
 const k=x+r*.15,d=y-r*.36;
 line(c,[[k-r*.32,d],[k+r*.22,d],[k+r*.14,d-6]],ice,2);
 line(c,[[k+r*.22,d],[k+r*.14,d+6]],ice,2)
}
// Orthographic projection of a rotating filled sheet. Opposite halves share
// the same axis in exercise 7. The last exercise sweeps an annulus.
function lathe(c){
 const cone=n===4, split=n===6, ri=n===7?1:0, ro=[3,3,4,2,5][n-3], h=n<5?4:3;
 const tilt=topView?1:.34, rise=Math.sqrt(1-tilt*tilt);
 const extent=n>=5?5:ro;
 const unit=min(breadth/(extent*2.58),room/(h*rise+2.58*extent*tilt+.7));
 const R=ro*unit,base=y+h*unit*rise/2,theta=t*tau;
 const pt=(r,z,a)=>[x+r*unit*cos(a),base-z*unit*rise+r*unit*tilt*sin(a)];
 const axis=pt(0,0,0),head=pt(0,h,0);
 const span=split?min(theta,PI):theta;
 const starts=split?[0,PI]:[0];
 const arc=(r,z,b)=>circlePoints(a=>pt(r,z,a),b+span,b);
 const sheet=(b)=>[pt(ri,0,b),pt(ro,0,b),pt(cone?0:ro,h,b),pt(ri,h,b)];
 glow(c,x,y,max(R,h*rise*unit*.64)*1.65,'#08789699');
 oval(c,x,base,R*1.21,R*tilt*1.21,'#091d30c2','#6ac2c58a',1.5);
 for(let j=0;j<60;j++){
  const a=tau*j/60;line(c,[pt(ro*(j%5?1.137:1.095),0,a),pt(ro*1.17,0,a)],j%5?'#90bdd487':'#d1f8ff9f',1.3)
 }
 for(let r of (ri?[ri,ro]:[ro]))dash(c,circlePoints(a=>pt(r,0,a),tau),'#b9e7fd91');
 if(!topView){
  dash(c,[[x,head[1]-unit*.32],[x,base+unit*.3]],ice,1.5);
  if(!cone)dash(c,circlePoints(a=>pt(ro,h,a),tau),'#9ce7f849')
 }
 function cap(z,b){
  const outside=arc(ro,z,b),inside=arc(ri,z,b);
  const cy=base-z*unit*rise;
  paint(c,[...outside,...inside.slice().reverse()],linear(c,x-R,cy-R*tilt,x+R,cy+R*tilt,'#47c9d0ae','#0d94bfad','#95fff49f'));
  line(c,outside,aqua,2);if(ri)line(c,inside,aqua,1.7);
  for(let i=1;i<32&&i*tau/32<span;i++){
   const a=b+i*tau/32;line(c,[pt(ri,z,a),pt(ro,z,a)],'#bcfff532')
  }
 }
 function wall(r,b,inner){
  const lower=arc(r,0,b),upper=arc(cone?0:r,h,b);
  const fill=linear(c,x-r*unit,0,x+r*unit,0,'#84fff97a','#129cba63','#098baa5c','#8dfff678','#0686ba69');
  // Split at the silhouettes, so the back half cannot cancel the front.
  for(let j=0;j<2;j++){
    const a=max(b,j*PI),end=min(b+span,(j+1)*PI);
    if(end<=a)continue;
    paint(c,[...circlePoints(k=>pt(r,0,k),end,a),...circlePoints(k=>pt(cone?0:r,h,k),end,a).reverse()],inner?'#02354da3':fill)
  }
  for(let i=0;i<lower.length;i+=4)line(c,[lower[i],upper[i]],'#b9fff748',1);
  for(let a of [0,PI,tau])if(a>=b&&a<=b+span)line(c,[pt(r,0,a),pt(cone?0:r,h,a)],aqua,1.8);
 }
 if(t>0)for(const b of starts){
   cap(0,b);
   if(!topView){
    if(ri)wall(ri,b,true);
    wall(ro,b,false);
    if(!cone)cap(h,b);
    if(span<(split?PI:tau))line(c,[...sheet(b),sheet(b)[0]],'#b2fff882',1.4)
   }
 }
 for(let b of starts){
  const pts=sheet(theta+b);
  if(topView){
   bright(c,pts.slice(0,2),gold,4)
  }else{
   paint(c,pts,linear(c,x,head[1],x,base+R*tilt,'#fff2a7b0','#ffa432bf','#fd8f3c6b'));
   bright(c,[...pts,pts[0]],gold,2.5)
  }
  beacon(c,pts[1],3.7)
 }
 if(!topView){
  bright(c,[head,axis],ice,2.7);disk(c,...head,3.4,ice)
 }
 disk(c,...axis,4,ice,'#07415a',1.5);
 if(n>=5&&(t===0||t===1)&&topView){
   const mid=base-R*.25;
   const dx=ro*unit;
   const across=solved&&t===1;
   const left=across?x-dx:x+ri*unit,right=x+dx;
   const tag=String(across?ro*2:ro-ri)+' 厘米';
   line(c,[[left,mid+4],[left,mid-4],[left,mid],[right,mid],[right,mid+4],[right,mid-4]],ice,1.6);
   c.fillStyle=ice;c.font='bold '+max(12,min(17,R*.15))+'px system-ui';c.textAlign='center';
   c.strokeStyle='#07314c';c.lineWidth=4;c.strokeText(tag,(left+right)/2,mid-7);
   c.fillText(tag,(left+right)/2,mid-7)
 }
}
// Keep the strip fixed. Drag its perpendicular axis, seen end-on, to the left.
// A strip spanning [-2,2] sweeps all radii between its nearest and farthest points.
function axisUnit(){return min(breadth/11.2,room/10.8)}
function moveAxis(c){
 const u=axisUnit(),d=t*3,cx=x+(3-d)*u,r=(2+d)*u,hole=max(0,d-2)*u;
 const left=x+u,right=x+5*u;
 glow(c,cx,y,r*1.25,'#236b8595');
 c.beginPath();c.arc(cx,y,r,0,tau);if(hole){c.moveTo(cx+hole,y);c.arc(cx,y,hole,0,tau,true)}
 c.fillStyle=linear(c,cx-r,y-r,cx+r,y+r,'#0d637ac9','#2cb9bcba','#0b6683b5');c.fill();
 disk(c,cx,y,r,null,aqua,2);
 if(hole)disk(c,cx,y,hole,'#03162b',aqua,1.6);
 for(let j=0;j<32;j++){
  const a=j*tau/32,v=k=>[cx+k*cos(a),y+k*sin(a)];
  line(c,[v(hole),v(r)],'#b7fff827')
 }
 dash(c,[[x,y],[right,y]],ice);
 bright(c,[[left,y],[right,y]],gold,5);
 for(const k of [left,right])beacon(c,[k,y],3);
 bright(c,[[cx,y-12],[cx,y+12]],ice,2);
 disk(c,cx,y,5,ice,'#0a3247',2)
}
function draw(){
 if(!W||room<1)return;
 const c=ctx($('scene'),W,H);c.lineJoin='round';c.lineCap='round';
 if(moving)moveAxis(c);
 else if(n<=1)dial(c,min(breadth,room)/2.52);
 else if(n===2)slide(c,min(breadth/2.45,room*.82));
 else lathe(c)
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
 if(moving){
  const d=+(t*3).toFixed(1),label=d+' 厘米',clean=x=>+x.toFixed(1);
  slider.value=Math.round(d*10);slider.style.setProperty('--pos',(100*t)+'%');
  slider.setAttribute('aria-valuetext','轴偏离中点 '+label);
  $('angle').textContent=label;
  legend('外径 '+clean(4+2*d)+' 厘米　'+(d>2?'孔径 '+clean(2*d-4)+' 厘米':d===2?'刚好贴边':'实心'));
  draw();return
 }
 const label=n===2?Math.round(t*100)+'%':Math.round(t*360)+'°';
 $('angle').textContent=label;slider.value=Math.round(t*360);
 slider.style.setProperty('--pos',(100*t)+'%');slider.setAttribute('aria-valuetext',label);
 flip.textContent=playing?'暂停':t>=1?'重播':t?'继续':'播放';
 extra.textContent=topView?'看立体':'看俯视';extra.setAttribute('aria-pressed',String(topView));
 draw()
}
function halt(){cancelAnimationFrame(raf);playing=false}
function seek(v){halt();t=max(0,min(1,v));if(moving)t=Math.round(t*30)/30;update()}
function play(){
 halt();if(t>=1)t=0;
 const from=t,start=performance.now(),duration=n===2?3000:5200;
 playing=true;
 function tick(now){
  if(!playing)return;
  t=min(1,from+max(0,now-start)/duration);
  if(t===1)playing=false;
  update();if(playing)raf=requestAnimationFrame(tick)
 }
 tick(start)
}
function toggle(){if(moving)return;if(playing)seek(t);else play()}
flip.onclick=toggle;slider.oninput=()=>seek(Number(slider.value)/(moving?30:360));
$('reset').onclick=()=>seek(0);
extra.onclick=()=>{topView=!topView;update()};
stage.onpointerdown=e=>{
 if(e.button!==0||drag||e.target.closest('#tools'))return;
 stage.setPointerCapture(e.pointerId);seek(t);drag={id:e.pointerId,x:e.clientX,at:t}
};
stage.onpointermove=e=>{
 if(drag?.id===e.pointerId)seek(drag.at+(e.clientX-drag.x)/(moving?-3*axisUnit():max(1,breadth*.66)))
};
stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=()=>drag=null;
stage.onkeydown=e=>{
 if(e.target!==stage)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();seek(t+(e.key==='ArrowLeft'?-1:1)/(moving?-30:12))}
 if(e.key===' '){e.preventDefault();toggle()}
};
function button(id,label,fn,cls='cta'){
 const el=document.createElement('button');el.id=id;el.type='button';el.className=cls;
 el.innerHTML=label;el.onclick=fn;actions.append(el);return el
}
const go=(name,fn)=>button('go',name+icon('arrow'),fn,'cta gold');
function legend(text,cls='mark'){$('legend').innerHTML='<span class="'+cls+'">'+text+'</span>'}
function experiment(){
 halt();moving=true;drag=null;topView=true;
 $('phase').textContent='移轴验证';$('question').innerHTML='拖动白点，<em>什么时候开始有孔？</em>';
 flip.hidden=extra.hidden=true;slider.max=30;slider.dir='rtl';slider.setAttribute('aria-label','轴偏离中点的距离');
 $('stage').setAttribute('aria-label','拖动白点或按左右方向键移动轴');
 actions.replaceChildren();
 button('middle','轴在正中',()=>seek(0));
 button('edge','轴贴着边',()=>seek(2/3));
 go('下一课',()=>leave('./front-view.html'+(lab?'?from=lab&':'?')+'resume=1'));
 say('从上面看，金线是四厘米宽的纸片，白点是轴。把白点向左拖，直到它离开纸片。试着找出有孔和没孔的分界。');
 seek(0);fit()
}
function solve(){
 const q=quiz[n];solved=true;save(n+1);actions.replaceChildren();
 $('phase').textContent=n===4?'基础完成':n===7?'提高完成':'答对了';
 legend(q[9]);say(q[7]);topView=n>=5;seek(1);
 if(n===4){
   button('train','同步训练',()=>leave('./#train-5'));
   go('移动转轴',()=>enter(5))
 }else if(n===7){
   button('again','移轴验证',experiment);
   button('next','下一课',()=>leave('./front-view.html'+(lab?'?from=lab&':'?')+'resume=1'));
   go('同步训练',()=>leave('./#train-5'))
 }else{
   button('again','再看一次',()=>{seek(0);play()});
   go(['换成半径','沿线滑动','换长方形','剪掉一半','','轴移到中间','轴移到外面'][n],()=>enter(n+1))
 }
 fit()
}
function enter(i,read=true){
 n=i;solved=false;drag=null;voice.stop();halt();t=0;topView=false;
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
     say(q[8]);topView=n===3||n>=5;
     seek(n===1?.25:n===4?0:.5);fit()
   },'answer')
 });
 say(q[6],read);fit();update()
}
addEventListener('pagehide',()=>{voice.stop();seek(t)});
addEventListener('resize',fit);addEventListener('pageshow',fit);
if(window.ResizeObserver)new ResizeObserver(fit).observe(stage);
enter(qs.has('resume')&&get()<8?get():0,auto)
})();
