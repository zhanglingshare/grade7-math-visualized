(()=>{
'use strict';
const $=id=>document.getElementById(id), stage=$('stage'), actions=$('actions');
const {min,max,sin,cos,PI}=Math, tau=PI*2;
const {ctx,paint,line,disk,oval,glow,linear,grad,gallery}=Gallery;
const voice=makeLinNarrator();
const qs=new URLSearchParams(location.search), lab=qs.get('from')==='lab';
const back=(lab?'../ct1217-chapter6-3d/':'./')+'#crossingsLesson';
const key='lin6-crossings-168-v1';
const get=()=>{try{let n=Number(localStorage.getItem(key));return Number.isInteger(n)&&n>0&&n<=7?n:0}catch(_){return 0}};
const save=n=>{try{localStorage.setItem(key,String(max(get(),n)))}catch(_){}};
const icon=id=>'<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#'+id+'"/></svg>';
let auto=lab;
try{auto=auto||sessionStorage.getItem('lin6-start-form')==='1';sessionStorage.removeItem('lin6-start-form')}catch(_){}
$('exit').href=back;
if(lab)$('exit').querySelector('span').textContent='实验室';
$('portrait').querySelector('img').onerror=e=>e.target.hidden=true;
function leave(href){voice.stop();if(href!==back)try{sessionStorage.setItem('lin6-start-form','1')}catch(_){}location.href=href}
const say=(txt,play=true)=>voice.line(txt,[7],play);
// Each infinite line is represented by a*x+b*y=c. Count distinct locations, not pairs.
const old=[[0,1,-.78],[.78,1,0],[-.78,1,0]];
// Separate neighbouring stops near coincidences, even on small displays.
function offset(horizontal,p){
 const a=Math.abs(p);
 if(!a)return 0;
 return Math.sign(p)*(horizontal?.19+(a-1)*.39/9:a===10?1:.23+(a-1)*.54/8)
}
function nearest(horizontal,k){
 let best=0;
 for(let s=-10;s<=10;s++)if(Math.abs(offset(horizontal,s)-k)<Math.abs(offset(horizontal,best)-k))best=s;
 return best
}
function build(i,mode,p){
 if(i<4)return [...old,mode?[0,1,offset(true,p)]:[1,0,offset(false,p)]];
 if(i===4)return [[0,1,-.48],[0,1,.48],[1,0,-.52],...mode===0?[]:[mode===1?[1,0,.58]:mode===2?[0,1,0]:[1,.94,-.0688]]];
 if(i===5)return [[0,1,0],[.78,1,0],[-.78,1,0],[1,0,mode?.78:0]];
 return [...old,[1,0,.59],...mode?[[-1.5,1,-.75]]:[]]
}
function points(lines){
 const out=[];
 for(let i=1;i<lines.length;i++)for(let j=0;j<i;j++){
   const [a,b,c]=lines[i],[d,e,f]=lines[j],det=a*e-b*d;
   if(Math.abs(det)<1e-9)continue;
   const x=(c*e-b*f)/det,y=(a*f-c*d)/det;
   let hit=out.find(p=>Math.hypot(p.x-x,p.y-y)<1e-7);
   if(!hit){hit={x,y,created:i,lines:new Set()};out.push(hit)}
   hit.lines.add(i);hit.lines.add(j)
 }
 return out
}
const tasks=[
 ['找上限','移动第 4 条直线，','摆出 6 个交点','蓝绿色是原来的点，金色是新点',
 '三条蓝线已经相交。拖动金线，试试让它穿过每条蓝线，又避开所有原来的交点。',
 '原来有三个点。第四条线遇到三条旧线，最多再添三个点。三加三等于六，这就是上限。',
 '换成竖线，停在两个旧交点之间，避开旧点。'],
 ['只少一个','保留三条蓝线，','摆出 5 个交点','换方向后再移动金线',
 '最多有六个。现在想少一个，能不能让金线永远碰不到其中一条蓝线？',
 '金线和底下的蓝线平行，只能碰到另外两条蓝线。两个交点都是新的，三加二等于五。',
 '试着换成横线，再让它离开顶上的旧交点。'],
 ['少了几个','让三条线穿过同一点，','摆出 4 个交点','一个位置只数一次',
 '这次金线要碰到三条蓝线，却只能添一个新点。怎样让两次相交都落在一个旧点上？',
 '金线在一个旧点同时碰到两条蓝线。那里已经有点了。只在遇到第三条线时，才多出一个新点。',
 '让金线竖着穿过顶上的交点。数一数，底边多出几个新点？'],
 ['一个都不添','再加一条直线，','仍然只有 3 个交点','金线不能与蓝线重合',
 '有一条蓝线可以避开。和另外两条蓝线的相遇，能不能全都放在原来的同一个点上？',
 '金线和底边平行，又穿过另外两条线的交点。三次可能的相交，没有一次产生新位置。',
 '把金线横过来，再让它通过顶上的旧点。'],
 ['查漏一','图上已有两个交点，','加第 4 条线最少有几个？','两条平行线，另有一条穿过它们',
 '先想最省交点的摆法。点加一条竖线，再换两种方向，比较交点的个数。只算不同的交点。',
 '至少三个。金线若平行于两条横线，仍会碰到竖线。否则它要穿过两条横线，若两次都在旧点，就和原来的竖线重合了。',
 '一条直线由两个不同的点确定。新线能同时穿过原来的两个点吗？'],
 ['查漏二','四条直线互不平行，','能恰好有 2 个交点吗？','四条直线都不同',
 '前三条线若已经围成三角形，就有三个交点。剩下的情况是前三条线共点。观察第四条线，移开它会怎样？',
 '不能。前三条若共点，第四条也过它，就只有一个点，移开后就有四个。若有平行线，要么四条全平行，没有交点，要么像上题那样至少三个。',
 '新线只要避开三线交点，就会在三个不同位置分别遇到它们。'],
 ['换个数','已有 6 个交点，','加第 5 条线最多有几个？','先预判，再加一条线验证',
 '别从头数。第五条线最多能遇到几条旧线？要让这些位置全是新的，还要避开什么？',
 '第五条线最多增加四个新点。避开所有旧交点，也不和旧线平行，就有六加四等于十个交点。',
 '每条旧线最多和新线相交一次。只有四条旧线，能多出五个交点吗？']
];
const tests=[[['2 个','3 个','4 个'],1],[['能','不能','看距离'],1],[['10 个','12 个','15 个'],0]];
const slider=$('height'),flip=$('flip'),reset=$('reset'),legend=$('legend');
let n=0,mode=0,pos=0,drag=null,solved=false,hint=false,scale=1,x,y,W,H,room,breadth;
const cyan='#8cfff0',gold='#ffce66',white='#f3fcff';
function draw(){
 if(!W||room<=0)return;
 const c=ctx($('scene'),W,H),lines=build(n,mode,pos),hits=points(lines),last=lines.length-1;
 const map=(a,b)=>[x+a*scale,y-b*scale];
 const bx=min(breadth*.49,scale*1.65),by=min(room*.485,scale*1.29);
 c.lineCap='round';c.lineJoin='round';
 c.save();c.beginPath();c.roundRect(x-bx,y-by,2*bx,2*by,Math.min(22,bx/5));c.clip();
 c.fillStyle=linear(c,x-bx,y-by,x+bx,y+by,'#061a31ed','#0d344ae8','#05192ff5');c.fillRect(x-bx,y-by,bx*2,by*2);
 glow(c,x,y,scale*1.56,'#197b983b');
 for(let k=-9;k<=9;k++){
   const z=k/5;
   line(c,[map(-2,z),map(2,z)],'#b9fffb10');
   line(c,[map(z,-2),map(z,2)],'#b9fffb10')
 }
 // Extend each line through the window. Clipping never creates endpoints.
 lines.forEach(([a,b,d],i)=>{
   const norm=Math.hypot(a,b),ox=a*d/norm**2,oy=b*d/norm**2;
   const edge=k=>map(ox+k*b/norm,oy-k*a/norm);
   const active=i===last&&(n<4||n===5||mode!==0);
   c.save();c.shadowColor=active?'#ff9d25':'#30ceff';c.shadowBlur=active?12:6;
   line(c,[edge(-4),edge(4)],active?gold:'#63d5fa',active?3.6:2.25);c.restore()
 });
 const radius=max(3.4,min(6,scale*.047));
 for(const h of hits){
   const p=map(h.x,h.y),fresh=h.created===last&&(n<4||n===5||mode!==0);
   const color=fresh?gold:cyan;
   if(h.lines.size>=3){
     disk(c,...p,radius+5,'#0f3b56',gold,1.8);
     if(h.lines.size===4)disk(c,...p,radius+10,null,white,1.3)
   }
   disk(c,...p,radius,'#071831',color,2);
   disk(c,...p,radius*.49,color)
 }
 if(hint&&n<4&&!solved){
   const [a,b]=map(n===0?offset(0,6):0,n===1?offset(1,-4):0);
   c.setLineDash([4,5]);disk(c,a,b,14,null,white,2);c.setLineDash([])
 }
 c.restore();
 c.beginPath();c.roundRect(x-bx,y-by,2*bx,2*by,Math.min(22,bx/5));c.strokeStyle='#82c9dd65';c.lineWidth=1.2;c.stroke()
}
function fit(){
 W=stage.clientWidth;H=stage.clientHeight;
 const wide=$('intro').offsetLeft>0&&getComputedStyle($('intro')).position==='absolute';
 room=max(1,H-$('tools').offsetHeight-16);breadth=W*(wide?.58:.995);
 x=W*(wide?.65:.5);y=room*.5;scale=max(1,min(breadth/2.68,room/2.13));
 if(!W||!H)return;
 gallery($('sky'),$('lesson').clientWidth,$('lesson').clientHeight,
 {cx:x,deck:$('lesson').clientHeight*2,cy:stage.offsetTop+y,span:max(room,W*.52),wide});draw()
}
function note(text,cls='note'){legend.innerHTML='<span class="'+cls+'">'+text+'</span>'}
function info(){
 const L=build(n,mode,pos),P=points(L),added=P.filter(h=>h.created===L.length-1).length;
 if(n<4)return '原有 3 个 ＋ 新增 '+added+' 个 ＝ '+P.length+' 个';
 if(n===4)return ['原图 · 2 个交点','横线各添 1 个，共 4 个','竖线添 1 个，共 3 个','过 1 个旧点，另添 1 个，共 3 个'][mode];
 if(n===5)return solved?'可能有 0、1、3、4、5、6 个交点':mode?'原有 1 个，新添 3 个':'四条线共用 1 个交点';
 return mode?'6 ＋ 4 ＝ 10 个交点':'原有 4 条线，6 个交点'
}
function update(){
 slider.value=pos;slider.style.setProperty('--pos',(pos+10)*5+'%');
 slider.setAttribute('aria-valuetext',(mode?'横线':'竖线')+'，位置 '+pos);
 stage.dataset.axis=n>=4||solved?'static':mode?'h':'v';
 flip.textContent=n<4?(mode?'换成竖线':'换成横线'):n===4?['加一条竖线','改成横线','改成斜线','回到三条线'][mode]:n===5?(mode?'移回交点':'移开金线'):(mode?'撤回第 5 条线':'加第 5 条线');
 if(solved||n>=4||hint)note(info(),solved?'mark':'note');
 draw()
}
function move(p){if(n>=4||solved)return;pos=max(-10,min(10,Math.round(p)));update()}
function toggle(){if(n<4&&solved)return;mode=(mode+1)%(n===4?4:2);update()}
flip.onclick=toggle;slider.oninput=()=>move(+slider.value);
reset.onclick=()=>{mode=initial[n][0];move(initial[n][1])};
stage.onpointerdown=e=>{
 if(n>=4||solved||e.button!==0||drag||e.target.closest('#tools'))return;
 stage.setPointerCapture(e.pointerId);drag=e.pointerId;stage.onpointermove(e)
};
stage.onpointermove=e=>{
 if(e.pointerId!==drag)return;
 const r=stage.getBoundingClientRect();
 move(nearest(mode,(mode?y-e.clientY+r.top:e.clientX-r.left-x)/scale))
};
stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=()=>drag=null;
stage.onkeydown=e=>{
 if(e.target!==stage)return;
 if(e.key===' '){e.preventDefault();toggle()}
 if(n<4&&/^Arrow/.test(e.key)){e.preventDefault();move(pos+(['ArrowRight','ArrowUp'].includes(e.key)?1:-1))}
};
function button(id,label,fn,cls='cta'){
 const b=document.createElement('button');b.type='button';b.id=id;b.className=cls;b.innerHTML=label;
 b.onclick=fn;actions.append(b);return b
}
const go=(label,fn)=>button('go',label+icon('arrow'),fn,'cta gold');
const initial=[[0,0],[0,5],[1,5],[0,0],[0,0],[0,0],[0,0]];
function finish(){
 solved=true;drag=null;save(n+1);hint=false;
 if(n<4){slider.disabled=true;flip.disabled=true;reset.disabled=true}
 else mode=[3,1,1][n-4];
 $('phase').textContent=n===6?'已完成':'验证通过';
 update();say(tasks[n][5]);actions.replaceChildren();
 if(n===6){
   button('next','进入 6.2.2',()=>leave('./reason.html?topic=cases&resume=1'+(lab?'&from=lab':'')));
   go('全章自查',()=>leave('./chapter-check.html'))
 }else{
   button('again',n<4?'再摆一次':'重新判断',()=>enter(n));
   go(['少一个','再少一个','不添新点','破解 2 个','没有平行线','加第 5 条线'][n],()=>enter(n+1))
 }
 fit()
}
function enter(i,read=true){
 voice.stop();n=i;drag=null;hint=solved=false;[mode,pos]=initial[n];
 const q=tasks[n],j=n<4?n:n-4;
 $('question').innerHTML=q[1]+'<em>'+q[2]+'</em>';
 $('step').textContent=(n<4?'摆图 ':'推理 ')+(j+1)+(n<4?' / 4':' / 3');
 $('phase').textContent=q[0];
 document.querySelectorAll('#progress i').forEach((e,k)=>{e.hidden=k>=(n<4?4:3);e.classList.toggle('lit',k<=j)});
 slider.hidden=n>=4;slider.disabled=flip.disabled=reset.disabled=false;
 $('tools').dataset.short=n>=4?'yes':'no';
 actions.replaceChildren();note(q[3]);
 if(n<4){
   button('help','给点提示',()=>{hint=true;update();say(q[6]);fit()});
   go('核对我的摆法',()=>{
     const count=points(build(n,mode,pos)).length;
     if(count===6-n){finish();return}
     hint=true;update();say('现在有'+count+'个不同的交点。'+q[6]);fit()
   })
 }else{
   const [choices,key]=tests[n-4];
   choices.forEach((label,k)=>{
    const btn=button('opt'+k,label,()=>{
     if(k===key){finish();return}
     actions.querySelectorAll('button').forEach(b=>b.classList.toggle('rethink',b===btn));
     mode=n===4?2:1;update();say(q[6]);fit()
    },'answer')
   })
 }
 update();if(n>=4)note(q[3]);say(q[4],read);fit()
}
addEventListener('pagehide',()=>voice.stop());addEventListener('resize',fit);addEventListener('pageshow',fit);
if(window.ResizeObserver)new ResizeObserver(fit).observe(stage);
enter(qs.has('resume')&&get()<7?get():0,auto)
})();
