(()=>{
'use strict';
const $=id=>document.getElementById(id), stage=$('stage'), actions=$('actions');
const {min,max,sin,cos,PI}=Math, tau=PI*2;
const {ctx,paint,line,disk,oval,glow,linear,grad,gallery}=Gallery;
const voice=makeLinNarrator();
const qs=new URLSearchParams(location.search), lab=qs.get('from')==='lab';
const back=(lab?'../ct1217-chapter6-3d/':'./')+'#frontLesson';
const key='lin6-front-158-v1';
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
// Profile data are in centimetres. The white axis is vertical throughout.
const quiz=[
 ['转纸片','正方形绕竖边转一周，','得到什么？','边长 5 厘米，沿白线旋转',['圆锥','圆柱','球'],1,
 '白线固定，金色纸片整张跟着转。先猜，再点播放。看上边和下边扫出的圆面一样大吗？',
 '两条横边都长五厘米。每一层扫出的圆面一样大，合起来就是圆柱。',
 '先停在半圈。沿白线从下往上看，每一层伸出去的长度有没有变化？','半径 5 厘米，高 5 厘米'],
 ['换视角','平视这个圆柱，','正面轮廓是什么？','沿水平方向正对圆柱看',['圆','正方形','长方形（非正方形）'],2,
 '轻拖进度条到最右边，让视线降到正前方。留意上面的圆面慢慢变成什么。',
 '从正面看，圆柱的顶和底各投成一条线段，左右各有一条竖边。宽是高的两倍。',
 '想想从顶上看才会看到什么。正对圆柱看，轴的左边和右边都有一块。','从正面看是长方形'],
 ['找宽度','纸片只有 5 厘米宽，','正面有多宽？','左右各量一次，单位是厘米',['5 厘米','10 厘米','15 厘米'],1,
 '白线把正面分成两半。金色纸片只在右边，向左转半圈，还能伸出多远？',
 '左边五厘米，右边也有五厘米。整个宽度等于底面直径，五加五等于十厘米。',
 '右边五厘米量到的是轴，左边还要量一次。数一数，一共跨了几格？','宽等于直径，5 ＋ 5 ＝ 10'],
 ['数方格','正面这个长方形，','面积有多大？','每一格是 1 平方厘米',['50 平方厘米','25 平方厘米','100 平方厘米'],0,
 '只数从正面看到的方格。每排几格？一共几排？',
 '每排十格，有五排，十乘五等于五十平方厘米。只算右半边，就回到了原纸片的面积。',
 '用白线把画面分成两半。右边有二十五格，左边那一半算进去了吗？','10 × 5 ＝ 50 平方厘米'],
 ['换纸片','直角三角形绕竖边转一周，','正面像什么？','底边 3 厘米，竖边 4 厘米',['直角三角形','等腰三角形','长方形'],1,
 '左边的直角边是轴。想一想，右下角转到轴的左边，最上面的点去了哪里？',
 '尖端固定，底边扫成圆面。圆锥从正面看，两条斜边一样长，底边是六厘米。',
 '转半圈，找找左下角。把它和最上面的尖端连起来，再和右边比较。','正面底边 6 厘米，高 4 厘米'],
 ['看弧线','半圆面绕直径转一周，','从正面看有多宽？','半圆的半径是 3 厘米',['3 厘米','9 厘米','6 厘米'],2,
 '让半圆面绕竖直的直径旋转。先找它最宽的位置，再看这个位置离轴有多远。',
 '旋转后得到球。正面看到圆形，最宽处从左到右有两个半径，共六厘米。',
 '看中间那条横线。半径只从圆心量到一侧，另一侧还有同样长的一段。','球的正面是圆形，直径 6 厘米'],
 ['换转轴','同一张长方形纸换边转，','正面面积怎么变？','纸片 3 厘米 × 4 厘米',['不变','变大','变小'],0,
 '点换转轴，比较两次的正面。一次宽六高四，另一次宽八高三。先别凭高矮下判断。',
 '六乘四和八乘三都等于二十四。换轴后，宽和高都变了，正面面积仍是纸片面积的两倍。',
 '看白线左右。无论哪条边做轴，正面都能放下两张原来的纸片。','6 × 4 ＝ 8 × 3 ＝ 24 平方厘米'],
 ['倒着推','正面宽 12 厘米，高 4 厘米，','原纸片有多宽？','长方形纸片绕左边转成圆柱',['4 厘米','6 厘米','12 厘米'],1,
 '白线是旋转轴。想象把整个正面沿白线对折，剩下的长方形有多宽？',
 '正面宽十二厘米，轴在正中间。纸片宽六厘米，高四厘米。再拖回起点验证一次。',
 '从最左到最右是两份。纸片从轴伸到最右，只占其中一份。','纸片宽 6 厘米，高 4 厘米']
];
const slider=$('height'),extra=$('extra'),flip=$('flip');
const gold='#ffd176',teal='#82fff0',white='#f1fcff';
let W,H,room,breadth,x,y,n,t,drag,raf,playing,solved,swap;
function shape(){
 if(n<4)return [5,5];
 if(n===5)return [3,6];
 if(n===6&&swap)return [4,3];
 return n===7?[6,4]:[3,4]
}
function label(c,a,b,txt,col,size){
 c.font='bold '+size+'px system-ui,sans-serif';c.lineWidth=5;c.strokeStyle='#082136';
 c.textAlign='center';c.textBaseline='middle';c.strokeText(txt,a,b);c.fillStyle=col;c.fillText(txt,a,b)
}
function draw(){
 if(!W||room<20)return;
 const c=ctx($('scene'),W,H);c.lineCap='round';c.lineJoin='round';
 const [r,h]=shape(),sphere=n===5,cone=n===4;
 const front=t>=.9999, f=min(1,t/.7),tilt=.34*(1-max(0,t-.7)/.3),rise=Math.sqrt(1-tilt*tilt);
 const u=max(.5,min((breadth-76)/(n===6?8:2*r),(room-51)/(n===6?6.1:h+.68*r)));
 const R=r*u,V=h*u*rise,base=y+V/2-4,top=base-V;
 const radius=z=>sphere?Math.sqrt(max(0,r*r-(z-r)**2)):cone?r*(1-z/h):r;
 const at=(z,a)=>[x+radius(z)*u*cos(a),base-z*rise*u+radius(z)*u*tilt*sin(a)];
 const seq=(k,fn)=>Array.from({length:k+1},(_,i)=>fn(i/k));
 const ring=(z,a=f)=>seq(96,k=>at(z,k*tau*a));
 const profile=a=>seq(sphere?52:1,k=>at(k*h,a));
 const glowline=(p,color,w)=>{c.save();c.shadowColor=color;c.shadowBlur=10;line(c,p,color,w);c.restore()};
 const size=max(11,min(16,room/18)),tick=4;
 const width=(a,b,z,txt,color=white)=>{
   line(c,[[a,z-tick],[a,z+tick],[a,z],[b,z],[b,z-tick],[b,z+tick]],color,1.4);
   label(c,(a+b)/2,z+size*.92,txt,color,size)
 };
 glow(c,x,y,max(R,V*.7)*1.8,'#06789195');
 if(!front){
   const dz=sphere?r:0;
   c.setLineDash([3,6]);line(c,ring(dz,1),'#c9f5ff87',1.5);c.setLineDash([]);
   const fill=linear(c,x-R,y,x+R,y,'#8cfffaa1','#1cacc279','#1682ba89','#55f9e7a0','#1d88c098');
   if(f>0){
     if(!sphere)paint(c,[[x,base],...ring(0)],'#32dacc6f');
     // Monotone halves of the rotation keep the near and far surfaces separate.
     for(let j=0;j<2;j++){
       const a=j*PI,b=min(tau*f,a+PI);
       if(b<=a)continue;
       const count=sphere?42:1;
       for(let k=0;k<count;k++){
         const strip=z=>seq(42,s=>at(z,a+s*(b-a)));
         paint(c,[...strip(k*h/count),...strip((k+1)*h/count).reverse()],fill)
       }
     }
     for(let i=0;i<32*f;i++)line(c,profile(i*tau/32),'#bcf9ff42',1);
     if(!sphere&&!cone){paint(c,[[x,top],...ring(h)],'#6afff390');line(c,ring(h),teal,1.8)}
     line(c,ring(dz),teal,1.8);
     if(sphere)for(let i=1;i<6;i++)line(c,ring(h*i/6),'#98fffe87',1);
     line(c,profile(0),teal,1.7);if(f>=.5)line(c,profile(PI),teal,1.7)
   }
   const sheet=[[x,base],...profile(tau*f),[x,top],[x,base]];
   paint(c,sheet,linear(c,x,top,x,base,'#fff2b48a','#ffaa41c7'));
   glowline(sheet,gold,2.3);disk(c,...at(dz,tau*f),4,'#fff6cb',gold,1.8);
   if(!f)width(x,x+R,base+12,r+' 厘米',gold)
 }else{
   const body=[...profile(PI),...profile(0).reverse()];
   c.beginPath();
   body.forEach(([a,b],k)=>k?c.lineTo(a,b):c.moveTo(a,b));c.closePath();
   c.save();c.clip();
   c.fillStyle=linear(c,x-R,top,x,base,'#138cabe8','#39d2cfd1');c.fillRect(x-R,top,R,V);
   c.fillStyle=linear(c,x,top,x+R,base,'#ffc04da0','#fa9336d8');c.fillRect(x,top,R,V);
   if(n>=2&&!sphere&&!cone&&n!==7){
    for(let j=1;j<2*r;j++)line(c,[[x-R+j*u,top],[x-R+j*u,base]],'#f2ffff81');
    for(let j=1;j<h;j++)line(c,[[x-R,top+j*u],[x+R,top+j*u]],'#f2ffff81')
   }
   if(sphere)line(c,[[x-R,y-4],[x+R,y-4]],white,1.5);
   c.restore();glowline([...body,body[0]],teal,2.2);
   if(n===2&&!solved||n===5&&!solved){
    width(x-R,x,base+11,r+' 厘米');width(x,x+R,base+11,r+' 厘米',gold)
   }else if(n!==1||solved)width(x-R,x+R,base+11,(2*r)+' 厘米');
 }
 if(!sphere&&(n!==1||solved)){
   const xx=x-(f?R:0)-11;
   line(c,[[xx-tick,top],[xx+tick,top],[xx,top],[xx,base],[xx-tick,base],[xx+tick,base]],white,1.4);
   c.save();c.translate(xx-12,(base+top)/2);c.rotate(-PI/2);label(c,0,0,h+' 厘米',white,size);c.restore()
 }
 glowline([[x,top],[x,base]],white,2.4);
 for(let yy of [base,top])disk(c,x,yy,3.3,white,'#173454',1)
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
 const show=t>=1?'正面':t>.7?'转视角':Math.round(t/.7*360)+'°';
 slider.value=Math.round(t*360);slider.style.setProperty('--pos',t*100+'%');
 slider.setAttribute('aria-valuetext',show);$('angle').textContent=show;
 flip.textContent=playing?'暂停':t>=1?'重播':t?'继续':'播放';
 extra.textContent=n===6?'换转轴':t>=1?'看立体':'看正面';
 draw()
}
function halt(){cancelAnimationFrame(raf);playing=false}
function seek(v){halt();t=max(0,min(1,v));update()}
function play(){
 halt();if(t>=1)t=0;
 const from=t,start=performance.now(),duration=6000;
 playing=true;
 function tick(now){
  if(!playing)return;
  t=min(1,from+max(0,now-start)/duration);
  if(t===1)playing=false;
  update();if(playing)raf=requestAnimationFrame(tick)
 }
 tick(start)
}
function toggle(){if(playing)seek(t);else play()}
flip.onclick=toggle;slider.oninput=()=>seek(Number(slider.value)/360);
$('reset').onclick=()=>seek(0);
extra.onclick=()=>{if(n===6){swap=!swap;seek(1)}else seek(t>=1?.7:1)};
stage.onpointerdown=e=>{
 if(e.button!==0||drag||e.target.closest('#tools'))return;
 stage.setPointerCapture(e.pointerId);seek(t);drag={id:e.pointerId,x:e.clientX,at:t}
};
stage.onpointermove=e=>{
 if(drag?.id===e.pointerId)seek(drag.at+(e.clientX-drag.x)/max(1,breadth*.66))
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
 legend(quiz[n][9]);say(quiz[n][7]);seek(n===0?.7:1);
 if(n===7){
  button('next','折三棱锥',()=>leave('./paper-pyramid.html'+(lab?'?from=lab&':'?')+'resume=1'));
  button('train','同步训练',()=>leave('./#train-5'));
  go('全章自查',()=>leave('./chapter-check.html'))
 }else{
  button('again','重看变化',()=>{seek(0);play()});
  if(n===4)button('train','同步训练',()=>leave('./#train-5'));
  go(['下一题','量一量','数方格','换三角形','做提高题','换长方形','倒着推'][n],()=>enter(n+1))
 }
 fit()
}
function enter(i,read=true){
 n=i;solved=false;drag=null;voice.stop();halt();t=[0,.7,1,1,0,0,1,1][n];swap=false;
 const q=quiz[n],j=n<5?n:n-5;
 $('question').innerHTML=q[1]+'<em>'+q[2]+'</em>';
 $('step').textContent=(n<5?'基础 ':'提高 ')+(j+1)+(n<5?' / 5':' / 3');
 $('phase').textContent=q[0];extra.hidden=false;
 document.querySelectorAll('#progress i').forEach((e,k)=>{e.hidden=n>=5&&k>=3;e.classList.toggle('lit',k<=j)});
 legend(q[3],'note');actions.replaceChildren();
 q[4].forEach((label,k)=>{
   const btn=button('opt'+k,label,()=>{
     if(solved)return;
     if(k===q[5]){solve();return}
     actions.querySelectorAll('button').forEach(b=>b.classList.toggle('rethink',b===btn));
     say(q[8]);
     seek(n===0||n===4?.35:1);fit()
   },'answer')
 });
 say(q[6],read);fit();update()
}
addEventListener('pagehide',()=>{voice.stop();seek(t)});
addEventListener('resize',fit);addEventListener('pageshow',fit);
if(window.ResizeObserver)new ResizeObserver(fit).observe(stage);
enter(qs.has('resume')&&get()<8?get():0,auto)
})();
