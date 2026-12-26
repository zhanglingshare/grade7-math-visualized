/* 第六章同步训练。每关只负责场景和提示，题目、录音、存档由原教室管理。 */
window.geometryLab=(()=>{
'use strict';
const css=document.createElement('style');
css.textContent=`
.map-node:target{outline:3px solid #287f78;outline-offset:2px;scroll-margin:30svh}
.geo-lab #name{font-size:14px;margin-left:7px}
.geo-lab #drawing svg{height:clamp(212px,35svh,366px);min-height:0;max-height:none;touch-action:pan-y;cursor:ew-resize;user-select:none}
.geo-lab #drawing{background:radial-gradient(ellipse at 32% 25%,#2055784a,transparent 66%)}
.geo-lab .problem{white-space:pre-line}
#geoTabs{display:flex;flex-wrap:wrap;gap:5px;justify-content:center;padding:8px 5px 0}
#geoTabs button{padding:5px 11px;min-height:41px;border-radius:10px;font-size:14px;background:#112d43;transition:transform .12s}
#geoTabs button[aria-pressed=true]{background:#99f3df;color:#093643;border-color:#a0ffee;font-weight:bold}
#geoHint{padding:2px 10px 9px;color:#e0f3ff;text-align:center;font-size:clamp(13px,1.5vw,16px);line-height:1.5}
.geo-lab #play{min-width:82px}
.geo-lab .choices.stacked{display:grid;grid-template-columns:1fr;gap:4px}
.geo-lab .choices.stacked button{text-align:left;padding:6px 12px}
.geo-lab .choices button{min-width:0}
.geo-lab .teacher p{font-size:14px}
@media(max-width:600px){
.geo-lab #name{font-size:13px}
.geo-lab #drawing svg{height:clamp(174px,56vw,300px)}
.geo-lab .teacher p{font-size:13px}
.geo-lab .choices button{font-size:14px}
#geoTabs button{font-size:13px;padding:6px 9px}
}
@media(max-height:510px) and (min-width:600px){
.geo-lab #drawing svg{height:clamp(145px,43svh,220px)}
.geo-lab .choices.stacked button{font-size:12px;min-height:36px;padding:3px 6px}
.geo-lab .teacher p,#geoHint{font-size:12px}
}
`;
document.head.append(css);
const labs={},C='#78dfff',G='#ffd17f',T='#77ebbb',V='#caadff',R='#ff99ac',W='#ecf6ff',M='#a5c4da',D='#0a2035';
const rad=Math.PI/180,clamp=x=>Math.min(1,Math.max(0,x)),mix=(a,b,t)=>a+(b-a)*t,part=(x,a,b)=>clamp((x-a)/(b-a));
const fmt=x=>String(+x.toFixed(2)), lerp=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t));
let s,api,svg,choice=0,wrong='',drag,level,step,tabList;
function line(a,b,c=M,r=2,d=''){s+='<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke="'+c+'" stroke-width="'+r+'" stroke-dasharray="'+d+'"/>'}
function poly(pts,fill,stroke='none',width=1.5,alpha=1){s+='<polygon points="'+pts.join(' ')+'" fill="'+fill+'" fill-opacity="'+alpha+'" stroke="'+stroke+'" stroke-width="'+width+'"/>'}
function ellipse(x,y,rx,ry,fill,stroke='none',r=1.4){s+='<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+r+'"/>'}
function dot(a,col=G,r=4){ellipse(...a,r,r,col,D,1.3)}
function rect(x,y,w,h,fill,stroke='none',r=8){s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'"/>'}
function txt(x,y,t,col=W,z=15,align='middle'){s+='<text x="'+x+'" y="'+y+'" font-size="'+z+'" font-weight="600" fill="'+col+'" text-anchor="'+align+'" dominant-baseline="central" stroke="none">'+t+'</text>'}
function chip(x,y,t,col=G,z=14,w){w=w||Array.from(t).reduce((a,v)=>a+(/[ -~]/.test(v) ? .61:1)*z,20);rect(x-w/2,y-13,w,26,D,col+'70',9);txt(x,y,t,col,z)}
function arrow(a,b,col=C,r=2,size=7){line(a,b,col,r);const t=Math.atan2(b[1]-a[1],b[0]-a[0]);poly([b,...[-.48,.48].map(d=>[b[0]-size*Math.cos(t+d),b[1]-size*Math.sin(t+d)])],col,col,1)}
function at(o,a,r){return [o[0]+r*Math.cos(a*rad),o[1]-r*Math.sin(a*rad)]}
function curve(pts,col,width=2,dash=''){s+='<polyline points="'+pts.join(' ')+'" fill="none" stroke="'+col+'" stroke-width="'+width+'" stroke-dasharray="'+dash+'"/>'}
function arc(o,a,b,r,col,fill=false,width=2){
 const n=Math.max(1,Math.ceil(Math.abs(b-a)/4)),pts=Array.from({length:n+1},(_,i)=>at(o,mix(a,b,i/n),r));
 if(fill)poly([o,...pts],col,'none',0,.17);curve(pts,col,width)
}
function dim(x1,x2,y,t,col=G,dy=-15){line([x1,y],[x2,y],col,1.5);for(const x of [x1,x2])line([x,y-5],[x,y+5],col,1.7);if(t)txt((x1+x2)/2,y+dy,t,col,14)}
function hint(t){$('geoHint').textContent=t}
function show(){return answered||stage===3||stage===6}
function config(data){return typeof data==='function'?data():data}
function active(){return level===idx&&step===stage&&!!labs[idx+1]&&svg?.isConnected}
function draw(){
 if(!active())return;
 s='';api.paint();
 svg.innerHTML=s;
 $('range').value=Math.round(p*100);
 $('range').setAttribute('aria-valuetext',$('geoHint').textContent);
 svg.setAttribute('aria-label',$('problem').textContent+' '+$('geoHint').textContent);
}
function seek(v){stop();p=clamp(v);draw()}
function play(){
 if(raf){stop();return}
 const from=p>=.999?0:p, startTime=performance.now(),pause=(config(api.pauses)||[]).find(t=>t>from+.001)??1;
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){seek(pause);return}
 $('play').textContent='暂停';
 function frame(now){
   p=Math.min(pause,from+Math.max(0,now-startTime)/(config(api.speed)||5400));draw();
   if(p>=pause)stop();else raf=requestAnimationFrame(frame)
 }
 raf=requestAnimationFrame(frame)
}
function change(i,v){
 stop();choice=i;p=v??config(api.start)??0;
 $('geoTabs').querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 draw()
}
function reset(){change(config(api.tab)??0)}
function mount(){
 level=idx;step=stage;api=labs[idx+1];choice=0;wrong='';drag=null;
 const l=L[idx];$('name').textContent=l[0]+'　'+(api.title||l[1]);
 const prompt=api.questions?.[stage];if(prompt)$('problem').textContent=prompt;
 if(stage===6&&api.summary)$('formula').textContent=api.summary;
 $('drawing').innerHTML='<div id="geoTabs"></div><svg id="geoSVG" viewBox="0 0 380 216" role="img" stroke-linejoin="round" stroke-linecap="round"></svg><div id="geoHint"></div>';
 svg=$('geoSVG');tabList=config(api.tabs)||[];
 $('geoTabs').hidden=!tabList.length;
 tabList.forEach((name,i)=>{const b=document.createElement('button');b.textContent=name;b.onclick=()=>{change(i);if(api.autoplay)play()};$('geoTabs').append(b)});
 $('range').setAttribute('aria-label',api.slider||'拖动观察变化');
 $('choices').classList.toggle('stacked',Array.from($('choices').children).some(b=>b.textContent.length>8));
 svg.onpointerdown=e=>{if(!e.isPrimary)return;stop();svg.setPointerCapture(e.pointerId);drag={x:e.clientX,start:p,id:e.pointerId}};
 svg.onpointermove=e=>{if(drag?.id===e.pointerId)seek(drag.start+(e.clientX-drag.x)/Math.min(340,svg.clientWidth*.68))};
 svg.onpointerup=e=>{if(drag&&Math.abs(e.clientX-drag.x)<4)play();drag=null};
 svg.onpointercancel=()=>drag=null;
 reset()
}
function result(ok,opt){
 wrong=ok?'':opt;
 if(!ok)$('status').textContent=config(api.errors?.[stage])||'把图形停在关键位置，核对题目再选一次。';
 if(api.result)api.result(ok,opt);else if(ok&&api.end!=null)change(choice,config(api.end));else draw()
}

// 03 · 纸面以公共边为铰链，子面的姿态由父面递推。局部坐标 u 向右，v 向下，n 向盒内。
function foldFaces(layout,t){
 const add=(a,b,k=1)=>a.map((x,i)=>x+k*b[i]),scale=(a,k)=>a.map(x=>x*k);
 const faces=[{id:layout[0],o:[0,0,0],u:[1,0,0],v:[0,1,0],n:[0,0,1]}];
 for(const [id,parent,d] of layout.slice(1)){
   const f=faces.find(q=>q.id===parent),k=Math.sign(d),axis=Math.abs(d)===1?'u':'v';
   const a=Math.PI*.5*(parent===layout[0]?part(t,0,.69):part(t,.36,1));
   const edge=scale(f[axis],k),bend=add(scale(edge,Math.cos(a)),f.n,Math.sin(a));
   faces.push({...f,id,o:add(f.o,add(edge,bend),.5),[axis]:scale(bend,k),n:add(scale(f.n,Math.cos(a)),edge,-Math.sin(a))})
 }
 return faces.map(f=>({...f,pts:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>add(add(f.o,f.u,a/2),f.v,b/2))}))
}
const crossNet=['1',['2','1',-2],['3','1',2],['4','1',-1],['5','1',1],['6','2',-2]];
const rowNet=bad=>['B',['A','B',-1],['C','B',1],['D','C',1],['E','A',-2],bad?['F','C',-2]:['F','B',2]];
function paper(layout,t,yaw,colors,mark='',center=190,width=350){
 const faces=foldFaces(layout,t),a=yaw*rad*t,b=rad*54*t;
 const map=([x,y,z])=>{const u=x*Math.cos(a)-y*Math.sin(a),v=x*Math.sin(a)+y*Math.cos(a);return [u,v*Math.cos(b)-z*Math.sin(b),v*Math.sin(b)+z*Math.cos(b)]};
 const pts=faces.flatMap(f=>f.pts.map(map)),bounds=[0,1].map(i=>{let arr=pts.map(q=>q[i]);return [Math.min(...arr),Math.max(...arr)]});
 const size=Math.min(width/(bounds[0][1]-bounds[0][0]),174/(bounds[1][1]-bounds[1][0]),95);
 const xy=q=>map(q).slice(0,2).map((x,i)=>[center,96][i]+(x-(bounds[i][0]+bounds[i][1])/2)*size);
 faces.sort((f,g)=>map(f.o)[2]-map(g.o)[2]);
 for(const f of faces){
   const col=colors[f.id]||C,ps=f.pts.map(xy),front=map(f.n)[2]<=0||t<.25;
   poly(ps,col,mark.includes(f.id)?W:col,mark.includes(f.id)?2.6:1.4,front ? .74:.19);
   if(Math.abs(map(f.n)[2])>.18&&(front||t<.92)){
     const [x,y]=xy(f.o);ellipse(x,y,12,12,D,col,1);txt(x,y,mark==='collision'&&'EF'.includes(f.id)&&t===1?'EF':f.id,W,14)
   }
 }
}
labs[3]={
 title:'立体图形的展开图',slider:'从平面折成立方体',
 questions:['和中央的 1 号面共边的面有几个？','盯住 6 号面。它跟着哪一面折起来？','和 1 号面相邻的一共有几个面？','找一找，哪四个面有一条边连着 1 号面？','折好后，哪个面与 1 号面相对？','沿公共边把纸盒合起来。哪几对面相对？','把 F 换个位置，六个面都能合上吗？'],
 tabs:()=>stage===6?['正确展开','移动 F','换面观察']:['平放','折到一半','合起','转到背面'],
 start:()=>stage===6?1:[0,.55,1,1][choice],tab:()=>stage===3?1:0,pauses:[.55],
 errors:{2:'共用一条边才算相邻。只碰到一个角不算。',4:'先排除与 1 号面有公共边的四个面。',5:'沿着 A、B、C、D 走一圈，比较 A 和 C 的朝向。'},
 result(ok){if(ok)change(stage===2?1:2);else change(1)},
 paint(){
   const letters=stage>=5,bad=stage===6&&choice===1,back=stage===6?choice===2:choice===3;
   const pair=letters?(show()?{A:C,C:C,B:T,D:T,E:bad?R:G,F:bad?R:G}:{A:C,B:G,C:T,D:V,E:R,F:'#9dafff'}):{1:G,6:V,2:C,3:C,4:T,5:T};
   paper(letters?rowNet(bad):crossNet,p,back||bad?145:-32,pair,bad?'collision':letters?'EF':'16');
   if(bad&&p>.96)chip(190,199,'E 和 F 叠在一起，另一侧空了',R,13);
   else chip(190,199,p===1?'已折起':p===0?'展开图':'沿公共边折起',G,13);
   hint(bad?'E 和 F 在同一侧，折起时会争抢同一个面。':stage===6?'同色的面相对。点「移动 F」，看看哪里合不上。':letters?'先围成四面，再看 E 和 F 落在哪里。':stage===4?'以 1 号面作底，寻找合上盒口的那一面。':'点「折到一半」看共边，再点「合起」看盒顶。')
 }
};

// 04 · 把面合回盒子，描出共边，再沿三条棱找到同一个顶点。
labs[4]={
 questions:['长方体相邻的两个面在哪里相交？','把蓝色面和金色面合在一起，观察它们的交界。','两个相邻的面相交，形成的是什么？','用手指沿着公共边走一遍。','在一个顶点处，有几条棱相交？','沿着圆柱底面摸一圈，交线是直的还是曲的？','同样是面与面相交，交线有什么不同？'],
 tabs:()=>stage===6?['长方体','圆柱']:[],slider:'合拢与描边',start:()=>[.12,.32,.88,1,.21,.35,1][stage],end:1,
 summary:'平面与平面可以交成直线，圆柱的底面与侧面交成圆。',
 errors:{2:'沿着共同的边可以一直走，它有长度。',4:'先看横着的和竖着的，再找朝后的一条。',5:'看底面一周的边界。别把侧面的轮廓线当成交线。'},
 paint(){
   const cylinder=stage===5||stage===6&&choice,vertex=stage===4;
   const u=part(p,0,.52),v=part(p,.52,1);
   if(cylinder){
     const y=68-40*(1-u);
     ellipse(188,165,88,28,'#0c3657',C);
     rect(100,68,176,97,'#206893','none',0);
     s+='<path d="M100 165a88 28 0 0 0 176 0" fill="#206893" stroke="'+C+'" stroke-width="1.6"/>';
     for(let x of [100,276])line([x,68],[x,165],C);
     ellipse(188,68,88,28,'#103d58',C);
     ellipse(188,y,88,28,'#9b733b',G,2);
     const pts=Array.from({length:101},(_,i)=>[188+88*Math.cos(i*v*Math.PI/50),y+28*Math.sin(i*v*Math.PI/50)]);
     curve(pts,T,5);dot(pts[100],T,5);
     txt(188,y,'底面',G);txt(188,131,'侧面',W);
     if(v>0){line([272,y+9],[316,97],T);txt(323,110,'交线',T)}
     hint(v===1?'回到起点，交线围成了一个圆。':'底面落到圆柱上，再沿边界描一圈。')
   }else{
     const A=[62,82],B=[239,82],E=[317,37],F=[140,37],H=[239,185],I=[62,185],J=[317,140],K=[140,140];
     for(const a of [F,I,J])line(K,a,M,1.5,'4 5');
     poly([B,E,J,H],'#356287',C,1.5,.65);
     const move=q=>[q[0],q[1]-(vertex?0:28*(1-u))];
     poly([A,B,E,F].map(move),'#976b32',G);
     poly([A,B,H,I],'#1a648c',C,1.6,.85);
     if(vertex){
       for(const [i,a] of [A,E,H].entries()){
         const t=part(p,i/3,(i+1)/3);line(B,lerp(B,a,t),[T,G,R][i],5);
         if(t>.8)chip(...lerp(B,a,.68),String(i+1),[T,G,R][i],13,26)
       }
       dot(B,W,7);line(B,[272,22],W);txt(303,20,'顶点')
     }else{
       txt(188,59-28*(1-u),'上面',G);txt(150,136,'前面');
       if(v>0){line(A,lerp(A,B,v),T,5);dot(lerp(A,B,v),T,5)}
       if(v===1){line([176,82],[204,112],T);txt(224,115,'棱',T)}
     }
     hint(vertex?'沿三个方向追踪，注意它们都从同一个点出发。':v===1?'两个面共用这条棱。棱有长度，顶点只标位置。':'把上面落下，再沿着两个面共有的地方描一遍。')
   }
 }
};

// 05 · 共用旋转轴和母线，比较等宽截面和逐渐收窄的截面。
function sweepBody(cone){
 const a=2*Math.PI*p,pt=(t,top=false)=>[190+(top&&cone?0:84)*Math.cos(t),(top?44:166)+(top&&cone?0:25)*Math.sin(t)];
 const end=pt(a),cap=pt(a,true),foot=[190,166],head=[190,44];
 const n=Math.max(1,Math.ceil(p*84));
 const rib=Array.from({length:n+1},(_,i)=>pt(a*i/n));
 poly([foot,...rib],C,C,1,.25);
 for(let j=0;j<n;j++){
   const b=a*j/n,d=a*(j+1)/n;
   poly([pt(b),pt(d),pt(d,true),pt(b,true)],Math.sin(b)>0?C:V,'none',0,.22);
   if(j%7===0)line(pt(b),pt(b,true),C,1)
 }
 curve(rib,C,2);if(!cone)curve(rib.map((_,i)=>pt(a*i/n,true)),C);
 poly([head,foot,end,cap],G,G,2.4,.48);
 line([190,12],[190,203],W,1.7,'5 5');dot(end,T);
 txt(206,19,'轴',W,14);
 chip(60,39,Math.round(360*p)+'°',G,15,75);
 if(p===1)chip(317,172,cone?'圆锥':'圆柱',T)
}
labs[5]={
 title:'点、线、面怎样运动',slider:'运动进度',start:()=>stage===3?1:stage===6 ? .64:stage===5 ? .15:.26,end:1,
 tabs:()=>stage===4?['A 雨刷','B 流星','C 矩形']:stage===6?['点划过','线扫过','矩形转动','三角形转动']:[],
 tab:()=>stage===6?3:0,pauses:()=>stage>=5?[.5]:[],
 questions:['一个点沿直线移动，留下什么？','盯住笔尖。起点和现在的位置之间多了什么？','点移动的轨迹是什么？','起点和终点之间留下了一条线。','哪一个现象能说明线动成面？','直角三角形绕一条直角边旋转一周，得到什么？','同样转一周，为什么得到的形状不同？'],
 errors:{2:'只看笔尖留下的轨迹，它有宽度吗？',4:'找出开始时只有一条线段的例子，再观察它扫过的区域。',5:'转轴处的顶点不动，另一条直角边扫出一个圆。'},
 result(ok){if(ok)change(stage===4?0:choice,1);else draw()},
 paint(){
   const rain=stage===4&&choice===0||stage===6&&choice===1;
   const plane=stage===4&&choice===2||stage===5||stage===6&&choice>=2;
   if(plane){
     const cone=stage===5||choice===3;sweepBody(cone);
     hint(cone?'顶点固定，底边转一圈。观察斜边扫出的曲面。':'矩形的上下两条边一样长，转出两个一样大的圆。')
   }else if(rain){
     const o=[190,193],a=155-130*p;
     rect(24,15,332,184,'#113657','#5588a4',27);
     for(let j=0;j<52;j++){
       const q=[44+(j*137%292),35+(j*47%143)],angle=Math.atan2(o[1]-q[1],q[0]-o[0])/rad;
       if(angle>a&&angle<155&&Math.hypot(q[0]-190,q[1]-193)<157)continue;
       line(q,[q[0]-2,q[1]+5],C,1.6)
     }
     arc(o,155,a,157,T,true);line(o,at(o,155,157),T,1.5,'4 4');line(o,at(o,a,157),G,6);dot(o,W,6);
     hint('把雨刷简化成绕端点转动的线段，观察它扫过的范围。')
   }else{
     const star=stage===4,A=star?[55,36]:[48,157],B=star?[317,178]:[323,70],q=lerp(A,B,p);
     if(star)for(let j=0;j<58;j++)ellipse(15+(j*61)%350,18+(j*79)%180,1,1,M);
     line(A,B,M,1.2,'3 6');line(A,q,star?G:T,3.5);dot(A,C,5);
     if(!star){
       poly([q,[q[0]+5,q[1]-21],[q[0]+20,q[1]-11]],'#ffe5ba');
       poly([[q[0]+5,q[1]-21],[q[0]+20,q[1]-11],[q[0]+49,q[1]-52],[q[0]+34,q[1]-62]],G);
       txt(48,181,'起点',C,14)
     }
     ellipse(...q,13,13,'#fff3bd35');dot(q,G,6);
     hint(star?'把流星简化成一个亮点，看它留下的轨迹。':'用笔尖代表一个点。拖动它，观察移动的痕迹。')
   }
 }
};

// 06 · 端点、两点确定直线、枚举不重复的点对。
function pointName(i){return String.fromCharCode(65+i)}
labs[6]={
 title:'直线、射线、线段',start:()=>stage===4 ? .25:stage>=5 ? .36:.55,
 tabs:()=>stage>=5?['3 个点','4 个点','5 个点','6 个点']:stage===4?['转动直线','移动 B']:[],
 tab:()=>stage>=5?1:0,
 questions:['箭头和端点有什么区别？','把线向两边延长，哪些端点不会动？','射线有几个端点？','从一个端点出发，向一个方向无限延伸。','经过两个不同的点 A、B，能画几条直线？','一条直线上有 n 个点，一共能组成多少条线段？','怎样数线段，才能既不漏掉又不重复？'],
 errors:{2:'实心点标出端点，箭头表示继续延伸。',4:'试着让直线绕 A 转，看它什么时候也经过 B。',5:'AC 跨过了 B，也是一条线段。AB 和 BA 只能算一条。'},
 result(ok){if(ok)change(choice,stage===4 ? .5:1);else draw()},
 pauses:()=>stage===4?[.5]:[],
 paint(){
   if(stage<=3){
     const v=285+69*p;
     for(const [i,name] of ['直线','射线','线段'].entries()){
       const y=49+i*61,k=[C,G,T][i];
       chip(49,y,name,k,14,66);
       const l=i===0?114-p*19:137;
       if(!i)arrow([160,y],[l,y],k,3,10);else dot([l,y],k,5);
       if(i!==2)arrow([i===0?160:l,y],[v,y],k,3,10);
       else{line([l,y],[285,y],k,3);dot([285,y],k,5)}
       if(stage===3||answered)txt(215,y+19,['没有端点','1 个端点','2 个端点'][i],k,13)
     }
     hint('圆点标记端点，箭头表示图形还向那个方向延伸。')
   }else if(stage===4){
     const o=[113,118],a=choice?40*p-14:12,b=choice?a:12+65*(p-.5),q=at(o,a,153);
     line(o,q,M,1.5,'4 5');arrow(o,at(o,b,Math.min(230,77/Math.max(.01,Math.sin(b*rad)))),C,2.6);arrow(o,at(o,b,-91),C,2.6);
     dot(o,G,5);dot(q,T,5);txt(113,140,'A',G);txt(q[0],q[1]-19,'B',T);
     chip(191,21,Math.abs(a-b)<.0001?'同时经过 A 和 B':'经过 A，偏离 B',Math.abs(a-b)<.0001?T:G);
     hint(choice?'B 虽在移动，每个位置上都有唯一一条直线经过 A、B。':'绕 A 转动直线，停在同时经过 B 的位置。')
   }else{
     const n=choice+3,x=i=>38+i*304/(n-1),pairs=[];
     for(let i=0;i<n-1;i++)for(let j=i+1;j<n;j++)pairs.push([i,j]);
     const m=Math.floor(p*pairs.length+.0001);
     arrow([190,147],[9,147],M);arrow([190,147],[371,147],M);
     pairs.slice(0,m).forEach(([i,j],r)=>{
       const col=[C,G,T,V,R][i],y=125-r*7;
       curve([[x(i),139],[x(i),y],[x(j),y],[x(j),139]],col,r===m-1?2.8:1.1)
     });
     if(m){const [i,j]=pairs[m-1];line([x(i),147],[x(j),147],G,4);chip(190,19,'第 '+m+' 条　'+pointName(i)+pointName(j),G)}
     for(let i=0;i<n;i++){dot([x(i),147],T);txt(x(i),168,pointName(i))}
     txt(190,198,m===pairs.length?Array.from({length:n-1},(_,i)=>n-1-i).join(' ＋ ')+' ＝ '+m:'从左到右，固定一个起点再换下一个',C,14);
     hint('上方每条标记对应一对端点。只向右找另一端，避免重复。')
   }
 }
};

// 07 · 两脚保持同一开口，针尖到笔尖的距离始终等于 AB。
function compass(a,b){
 const x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;
 const d=Math.hypot(...a.map((v,i)=>v-b[i])),k=Math.sqrt(85**2-(d/2)**2)/d;
 const h=[x+(b[1]-a[1])*k,y-(b[0]-a[0])*k];
 for(const [i,t] of [a,b].entries()){
   line(h,t,W,2);line(h,lerp(h,t,.82),i?G:M,8);line(h,lerp(h,t,.77),i?'#fff2bc':W,2)
 }
 ellipse(...h,8,8,'#355473',W,2);dot(h,G,3)
}
labs[7]={
 title:'线段比较与尺规作图',slider:'移动圆规或叠合线段',start:()=>[0,.47,.74,1,.48,.33,1][stage],end:1,
 tabs:()=>stage===4?['按题意','等长时','更长时']:[],pauses:()=>stage<4?[.64]:stage>=5?[.5]:[],
 questions:['不用刻度，如何复制一条一样长的线段？','张开圆规对准 A、B，再把针尖移到 C。','怎样作 CD，使它等于 AB？','开口不变，圆弧与射线交于 D。','A 与 C 重合，B 落在 C、D 之间。谁更长？','AB＝8 厘米，BC＝3 厘米，C 在直线 AB 上。AC 有多长？','直线上截取同一段长度，为什么有两个答案？'],
 result(ok){if(ok||stage===4)change(0,1);else draw()},
 errors:{2:'题目只允许无刻度直尺。让圆规两脚把长度带过去。',4:'对齐左端点，看右端谁走得更远。',5:'点 C 到 B 的距离固定，在 B 的左右都试一次。'},
 paint(){
   if(stage<4){
     const A=[40,94],B=[152,94],P=[145,159],Q=[257,159],t=part(p,0,.64),a=lerp(A,P,t),angle=-19+38*part(p,.64,1),b=at(a,t===1?angle:-19*part(t,.52,1),112);
     line(A,B,C,3);arrow(P,[348,159],M);
     if(t===1)arc(P,-19,angle,112,G,false,2.5);
     if(angle>=0){line(P,Q,T,3);dot(Q,T);txt(257,183,'D',T)}
     for(const [q,l] of [[A,'A'],[B,'B'],[P,'C']]){dot(q,C);txt(q[0],q[1]+21,l)}
     compass(a,b);chip(301,24,p<.05?'量取 AB':t<1?'开口不变':'以 C 为圆心',G,14,113);
     hint(t<1?'先画射线。圆规两脚对准 A、B，平移时不要改变开口。':'针尖留在 C，笔尖划过射线。交点 D 就是另一端。')
   }else if(stage===4){
     const a=lerp([30,59],[64,139],p),b=[a[0]+[137,201,263][choice],a[1]];
     line([64,139],[265,139],T,5);line(a,b,G,3);
     for(const [q,l] of [[a,'A'],[b,'B']]){dot(q,G);txt(q[0],q[1]-20,l,G)}
     for(const [x,l] of [[64,'C'],[265,'D']]){dot([x,139],T,3);txt(x,162,l,T)}
     if(p===1)chip(190,37,['B 落在 C、D 之间','B 与 D 重合','B 超过 D'][choice]);
     hint('先对齐起点，再看终点。按题意作答时请回到第一种摆法。')
   }else{
     const a=54,b=238,r=69,o=[b,105],q=at(o,180-360*p,r);
     arrow([b,105],[14,105],M);arrow([b,105],[362,105],M);line([a,105],o,C,3);dim(a,b,61,'8 厘米',C);
     arc(o,180,180-360*p,r,G);line(o,q,G,2);dot(q,G,5);
     for(const [x,l] of [[a,'A'],[b,'B'],[b-r,'C₁'],...(p>=.5?[[b+r,'C₂']]:[])]){
       dot([x,105],l[0]==='C'?G:C);txt(x,126,l)
     }
     txt(b,17,'半径 3 厘米',G,14);
     if(show())txt(190,196,'8 − 3 ＝ 5　　　　8 ＋ 3 ＝ 11',T,16);
     hint('以 B 为圆心画圆，只有圆与直线的交点才是 C 的候选位置。')
   }
 }
};

// 08 · 按路程参数同步移动。曲线以等距密采样的折线求近似弧长。
function along(points){
 const sums=[0];
 for(let i=1;i<points.length;i++)sums.push(sums[i-1]+Math.hypot(...points[i].map((v,j)=>v-points[i-1][j])));
 const length=sums.at(-1);
 return {length,pos(d){const i=sums.findIndex(v=>v>=d);return i<=0?points[i===0?0:points.length-1]:lerp(points[i-1],points[i],(d-sums[i-1])/(sums[i]-sums[i-1]))}}
}
labs[8]={
 slider:'走过相同的路程',start:()=>stage>=4 ? .48:.2,end:1,
 questions:['从 A 到 B，三条路哪条最短？','三个人同速出发，谁先到达 B？','同一起点和终点，怎样走最短？','把三条路线拉直，比较它们的长度。','线段 AB 的长度，叫作这两点之间的什么？','① 两点之间，线段最短。② 距离是线段的长度。③ 距离就是线段本身。④ 可以用刻度尺量两点间的距离。正确的有几个？','指一指哪条是线段，再读出它的长度。'],
 errors:{2:'在同样长的时间里，每人走过的路程相同。观察谁先到终点。',4:'题目给这条最短连线的长度取了一个专门的名字。',5:'线段是图形，能用数和单位表示的是它的长度。注意第③句。'},
 pauses:()=>stage<4?[.8]:[],
 paint(){
   if(stage<4){
     const a=[47,105],b=[333,105],q=[190,24];
     const routes=[[a,b],[a,q,b],Array.from({length:101},(_,i)=>[47+i*2.86,105+68*Math.sin(i*Math.PI/100)])];
     const paths=routes.map(along),cols=[T,G,V],d=p*286/.8;
     routes.forEach((r,i)=>{
       const col=cols[i],pt=paths[i].pos(d);
       if(stage===3){
         const y=49+i*58,x=44,extent=paths[i].length*.88;
         txt(24,y,['①','②','③'][i],col,17);
         rect(x,y-8,extent,16,'#102738',col,5);rect(x,y-8,Math.min(d*.88,extent),16,col,'none',5);
         if(i===0)line([x+extent,24],[x+extent,190],W,1,'3 5')
       }else{
         curve(r,col,4);dot(pt,col,7);ellipse(...pt,2.6,2.6,W);
         txt(111,[90,49,168][i],['①','②','③'][i],col,17)
       }
     });
     if(stage!==3){
       dot(q,G);txt(213,22,'C',G);txt(27,105,'A');txt(353,105,'B');
       if(p>=.8)chip(190,198,'① 已到终点',T)
     }
     hint(stage===3?'竖虚线标记线段 AB 的长度。另两条路拉直后都超过它。':'沿各自路线同速前进，停在第一人到达 B 的时刻。')
   }else{
     const l=42,r=318,y=78,off=26*(1-p);
     line([l,y],[r,y],C,4);
     for(const [x,v] of [[l,'A'],[r,'B']]){dot([x,y],C,5);txt(x,54,v)}
     chip(180,22,'图形 · 线段 AB',C);
     rect(l-off-12,105,348,53,'#eadbb4','#fff1c4',4);
     for(let i=0;i<=70;i++){const x=l-off+i*4.6;line([x,106],[x,106+(i%10===0?20:i%5===0?14:8)],D,1);if(i%10===0)txt(x,141,String(i/10),D,13)}
     for(const x of [l,r])line([x,y+7],[x,121],T,2,'3 4');
     txt(190,185,p===1?'长度 · 6 厘米（示意）':'拖动刻度尺，让 0 对齐 A',G);
     hint(p===1?'两点间的距离用长度表示。线段本身是一个图形。':'起点、终点都要读准。图上的刻度按比例示意。')
   }
 }
};

// 09 · 用同一比例表达长度，区分线段内部、延长线和以 A 为中心的两种位置。
function node(x,y,label,col=W,off=20){dot([x,y],col,4.6);txt(x,y+off,label,col)}
labs[9]={
 slider:'观察分段或换边',start:()=>stage===1?5/12:stage>=5?choice:stage===4 ? .65:5/12,
 tabs:()=>stage>=5?['与 B 同侧','与 B 异侧']:[],pauses:()=>stage===1?[5/12]:[],
 questions:['AB＝12 厘米，C 在线段 AB 上，AC＝5 厘米。CB 多长？','总长保持 12 厘米，移动 C，两段怎样变化？','回到 AC＝5 厘米。CB 是多少厘米？','哪两段合起来刚好是 AB？','C 在 AB 的延长线上。AB＝6 厘米，BC＝3 厘米。求 AC。','A、B、C 在同一直线上，AB＝10 厘米，AC＝4 厘米。BC 有哪些可能？','以 A 为参照，C 和 B 在哪一侧？'],
 errors:{2:'C 在 A 和 B 中间，AC 加 CB 才等于 12。',4:'C 已经越过 B。需要把 AB 与 BC 首尾相接。',5:'题目只说共线。以 A 为中心，把长为 4 的线段翻到另一边。'},
 result(ok){if(stage===5)change(p===0?1:0);else if(ok)change(0,1);else draw()},
 paint(){
   if(stage<4){
     const n=stage===1?Math.round(12*p):5,x=34+26*n;
     dim(34,346,49,'AB ＝ 12',W);
     for(let j=0;j<12;j++)rect(35+26*j,82,24,30,j<n?'#206e94':'#92612a',j<n?C:G,3);
     line([34,126],[346,126],M);line([34,126],[x,126],C,4);line([x,126],[346,126],G,4);
     node(34,126,n===0?'A、C':'A',C);node(346,126,n===12?'B、C':'B',G);
     if(n&&n<12)node(x,126,'C',T);
     if(stage!==1){const q=34+312*p;line([q,69],[q,118],T,2.4);if(!show())txt(q,66,String(Math.floor(p*12+1e-6)),T,12)}
     chip(190,185,'AC ＝ '+n+'　　 CB ＝ '+(stage===1||show()?12-n:'？'),T,15,236);
     hint(stage===1?'C 向右移 1 厘米，AC 多 1，CB 就少 1。':'每个小格代表 1 厘米。沿着 AB 数，金色部分是余下的一段。')
   }else if(stage===4){
     arrow([32,111],[361,111],M);line([32,111],[224,111],C,5);
     line([224,111],[224+p*96,111],G,5);
     for(const [x,l] of [[32,'A'],[224,'B'],[320,'C']])node(x,111,l);
     dim(32,224,73,'6 厘米',C);dim(224,320,73,'3 厘米',G);
     dim(32,320,163,answered?'AC ＝ 9 厘米':'AC ＝ ？',T,18);
     hint('先走到 B，再往同一方向走到 C。B 才是中间的点。')
   }else{
     $('geoTabs').querySelectorAll('button').forEach((el,i)=>el.setAttribute('aria-pressed',String(p===i)));
     const a=120,b=320,x=at([a,116],180*p,80),other=p<.5?40:200;
     line([12,116],[365,116],M);line([a,116],[b,116],C,4);
     arc([a,116],0,180,80,'#6d92a8');line([a,116],x,G,3);dot(x,G,5);
     node(a,116,'A',W);node(b,116,'B',C);
     ellipse(other,116,5,5,D,G);
     if(p===0||p===1){
       txt(x[0],136,'C',G);
       dim(x[0],b,167,show()?(p===0?'10 − 4 ＝ 6':'10 ＋ 4 ＝ 14'):'BC ＝ ？',T,17)
     }else txt(190,187,'转动中，C 暂时不在直线上',G,14);
     txt(285,88,'AB ＝ 10',C);txt(259,23,'AC ＝ 4',G);
     hint('金色线段绕 A 转半周。两端的落点都符合 AC＝4。')
   }
 }
};

// 10 · 同时画出位置和间距，在折线上的两次交点处核对时间。
function distancePlot(t,endTime,meet,goal,rate,unit){
 const X=a=>44+292*a/endTime,Y=d=>184-78*d/(rate*meet);
 const d=Math.abs(meet-t)*rate;
 line([44,98],[44,184],M);line([44,184],[342,184],M);
 line([44,Y(goal)],[336,Y(goal)],G,1.5,'4 4');txt(23,Y(goal),goal+unit,G,12);
 const pts=[[44,Y(rate*meet)]];
 if(t>=meet)pts.push([X(meet),184]);pts.push([X(t),Y(d)]);curve(pts,T,3.5);
 for(const u of [meet-goal/rate,meet,meet+goal/rate]){
   if(t+1e-6<u)continue;
   const v=Y(Math.abs(meet-u)*rate);line([X(u),v],[X(u),184],G,1.3,'4 3');dot([X(u),v],G);
   txt(X(u),200,u,G,13)
 }
 dot([X(t),Y(d)],T,5);txt(43,200,'0',M,13);txt(357,200,'秒',M,13)
}
labs[10]={
 title:'线段的中点',slider:'移动分点或改变时间',speed:()=>stage>=5?9000:5000,
 start:()=>stage>=5?(stage===6?1:0):stage===1 ? .28:.5,
 pauses:()=>stage>=5?[4/9,6/9,8/9]:[.5],end:()=>stage>=5?1:.5,
 questions:['AB＝20 厘米。M 在正中间，AM 多长？','移动分点，什么时候两段长度相等？','AB＝20 厘米，M 是中点。AM 是多少厘米？','两端对齐，找出全长的一半。','AB＝16 厘米，M 平分 AB，N 平分 AM。MN 多长？','AB＝18 厘米。P、Q 从两端相向而行，每秒各走 2、1 厘米。P 到 B 时同时停下。何时相距 6 厘米？','越过相遇点后，还能再相距 6 厘米吗？'],
 errors:{2:'从 M 到两端一样长。把 20 平均分成两份。',4:'N 平分的是左半段 AM。先找 M，再找 N。',5:'第一次相距 6 厘米时还没相遇。相遇之后，两点继续运动。'},
 paint(){
   if(stage<5){
     const half=stage===4,u=half?8:20,x=34+(half?156:312)*p;
     dim(34,346,44,'AB ＝ '+(half?16:20)+' 厘米',W);
     line([34,104],[346,104],half?V:G,5);
     if(half)line([34,104],[190,104],G,5);
     line([34,104],[x,104],C,5);
     node(34,104,'A');node(346,104,'B');
     if(half)node(190,104,'M',V);
     const mid=half?'N':'M',f=34+(half?78:156);
     line([f,68],[f,142],T,1.5,'4 4');node(x,104,p===.5?mid:'动点',C,-20);
     const cover=(stage===2||stage===4)&&p===.5&&!answered;
     chip(190,166,cover?'两段一样长，各是多少？':fmt(u*p)+' 厘米　'+(p===.5?'＝':p<.5?'＜':'＞')+'　'+fmt(u*(1-p))+' 厘米',p===.5?T:G,15,250);
     if(half)txt(190,197,'左半段 AM ＝ 8 厘米',V,14);
     hint(p!==.5?'拖到虚线，动点才能成为中点。':half?'先把 AB 分成两半，再只看 AM，把它再平分一次。':'中点到两端的距离相等。偏离虚线，还能叫中点吗？')
   }else{
     const t=Math.round(900*p)/100,x=34+312*2*t/18,y=346-312*t/18;
     chip(85,21,'时间 '+fmt(t)+' 秒',C,14,135);
     chip(270,21,'PQ ＝ '+fmt(Math.abs(18-3*t))+' 厘米',G,14,173);
     line([34,62],[346,62],M,3);txt(15,62,'A');txt(365,62,'B');
     line([x,62],[y,62],G,4);
     if(Math.abs(x-y)<21){dot([x,62],C);dot([y,62],R);txt((x+y)/2,83,t===6?'P、Q 相遇':t<6?'P　Q':'Q　P',W,13)}
     else{node(x,62,'P',C);node(y,62,'Q',R)}
     distancePlot(t,9,6,6,3,'');
     hint(t===6?'此刻间距为 0。继续播放，看看金色虚线还会被碰到几次。':t===9?'P 已到 B，停止计时。折线与虚线相交两次。':'横轴是时间，折线高度是间距。每次碰到 6 厘米就停一下。')
   }
 }
};

// 11 · 角是转动的量；即使终边与始边重合，也保留完整的转动轨迹。
function beam(o,a,len,name,color,labelR=len+14){
 arrow(o,at(o,a,len),color,2.8,9);
 if(name)txt(...at(o,a,labelR),name,color,15)
}
labs[11]={
 title:'角的概念',slider:'转动射线或改变画出的长度',
 tabs:()=>stage>=5?['改变长度','平角','周角']:[],
 start:()=>stage>=5 ? .7:stage===3?1:.25,end:1,
 pauses:()=>stage<4?[.5]:stage===4||choice===2?[.25,.5,.75]:[],
 questions:['一条射线逆时针转过半周，形成多大的角？','看清公共端点，跟着金色射线转动。','从 OA 转过半周到 OB，是多少度？','平角的两条边落在同一条直线上。','射线转一整周回到原处，转过多少度？','① 平角就是直线。② 角的大小与边画出的长短无关。③ 有公共端点的两条射线组成角。④ 周角就是射线。哪些正确？','把画出的边缩短，角会变小吗？'],
 summary:'两条边画得再长，开口不变，角的大小就不变。',
 errors:{2:'把一整周平均分成两份。直角只转了四分之一周。',4:'终边回到起点，转过的角度仍要累计。',5:'注意图形和转动的区别。角要有顶点和两条边。'},
 paint(){
   const fixed=stage>=5&&choice===0,full=stage===4||stage>=5&&choice===2;
   const o=[133,109],a=fixed?64:(full?360:180)*p,r=fixed?39+46*p:83;
   ellipse(...o,83,83,'#0f3046','#3a6a80');
   for(let j=0;j<36;j++)line(at(o,j*10,83),at(o,j*10,j%9===0?73:79),j%9===0?W:M,1);
   arc(o,0,a,34,G,true,3);beam(o,0,fixed?84-40*p:88,'',C);beam(o,a,r,'',G);
   if(a>9&&!fixed)arrow(at(o,a-7,54),at(o,a,54),G,1.7,6);
   if(a>=14&&a<=346){txt(234,110,'A',C);txt(...at(o,a,99),'B',G)}
   dot(o,W);txt(121,a>198&&a<284?94:126,'O',W,13);
   if(a<14||a>346){rect(219,88,36,43,'#0a2035','none',3);txt(237,98,'B',G);txt(237,118,'A',C)}
   const type=a===0?'起点':a===90?'直角':a===180?'平角':a===360?'周角':fixed?'开口不变':'转动中';
   txt(309,61,type,W,17);
   chip(309,107,fmt(a)+'°',G,18,100);
   txt(309,151,fixed?'只改长度':a===180?'半周':a===360?'一周':a===90?'四分之一周':'逆时针',T,14);
   hint(fixed?'伸长一边，缩短另一边。金色角弧始终没有改变。':a===360?'回到原位时两条边重合，金色圆弧记录了完整的一周。':'蓝色是起始射线 OA，金色是转动的射线 OB。')
 }
};

// 12 · 一板 60 小格；凑满一板换一个大单位。时针每分钟也走 0.5°。
function minuteGrid(x,y,n,first,col,secondary){
 for(let j=0;j<60;j++)rect(x+(j%10)*13,y+Math.floor(j/10)*13,10.5,10.5,j>=n?'#29465e':j<first?col:secondary,'none',2)
}
function borrow(degrees,minutes,t,minus=0){
 const u=part(t,.2,.72),taken=Math.round(minus*part(t,.74,1));
 chip(87,29,(t<.2?degrees:degrees-1)+'°',G,18,104);
 chip(285,29,(t<.2?minutes:minutes+60-taken)+'′',C,18,104);
 minuteGrid(25,66,Math.round(60*u)-Math.max(0,taken-minutes),0,G,G);
 minuteGrid(224,66,Math.max(0,minutes-taken),60,C,C);
 txt(89,162,'借来的 60′',G,14);txt(287,162,'原有 '+minutes+'′',C,14);
 if(t>=.2)arrow([154,28],[222,28],G);
 txt(190,192,t<.2?'分不够减，向度借 1°':t<.74?'1° ＝ 60′':(60+minutes)+'′ − '+taken+'′ ＝ '+(60+minutes-taken)+'′',W,16)
}
function handClock(){
 const o=[116,108],min=Math.round(p*30),hour=-min*.5,minute=90-min*6;
 ellipse(...o,99,99,'#12304b','#638ea7',2);
 for(let i=0;i<60;i++){
   const a=90-6*i;line(at(o,a,94),at(o,a,i%5?90:85),i%5?M:W,1.5);
   if(i%5===0)txt(...at(o,a,73),i===0?12:i/5,W,14)
 }
 arc(o,hour,minute,36,T,true);
 line(o,at(o,hour,54),G,6);line(o,at(o,minute,63),C,3.2);dot(o,W,5);
 chip(296,33,'3∶'+String(min).padStart(2,'0'),W,18,100);
 txt(296,78,'时针走 '+fmt(min*.5)+'°',G,14);txt(296,108,'分针走 '+min*6+'°',C,14);
 txt(296,157,min<30?'继续到 3 点半':show()?'90° − 15°':'时针还在 3 吗？',T,14);
 if(min===30&&show())txt(296,185,'＝ 75°',T,20);
 hint('分针每分钟转 6°，时针同时转 0.5°。只看两针之间的较小角。')
}
labs[12]={
 title:'度、分、秒',slider:'进位、借位与时钟变化',
 tabs:()=>stage===6?['时针也在走','分秒进位']:[],
 questions:['35°28′ ＋ 24°47′，怎样把结果写成分的数值小于 60 的形式？','28′ 再加 47′，第一板装满以后还剩多少？','35°28′ ＋ 24°47′，选出已完成进位的结果。','为什么度数还要多加 1？','30°15′ − 12°48′，分不够减怎么办？','3 点 30 分时，时针与分针的较小夹角是多少度？','时针走了几度？再试试 60 秒如何换成 1 分。'],
 start:()=>stage===6&&!choice||stage===3?1:stage===5 ? .42:.27,end:1,pauses:()=>stage===4?[.72]:stage<4?[32/47]:[],
 errors:{2:'59°75′ 和结果等值，但还没进位。从 75′ 拿走 60′ 换 1°。',4:'借了 1° 后，30° 变为 29°，15′ 变为 75′。',5:'从 3 点到 3 点半，时针也走了半个大格。'},
 paint(){
   if(stage===6)$('formula').textContent=choice?'1° ＝ 60′，1′ ＝ 60″':'3 点半，时针越过 3 的角度是 15°。';
   if(stage===5||stage===6&&!choice){handClock();return}
   if(stage===4){borrow(30,15,p,48);hint(p===1?'再算度数，29° − 12° ＝ 17°。':'先把 30°15′ 改写成 29°75′，再按相同单位相减。');return}
   const unit=stage===6?'″':'′',high=stage===6?'′':'°',n=Math.round(p*47),all=28+n;
   txt(90,25,'原有 28'+unit,C);txt(289,25,'添入 '+n+unit,G);
   minuteGrid(27,53,Math.min(60,all),28,C,G);minuteGrid(225,53,Math.max(0,all-60),60,G,G);
   txt(90,148,all<60?'还差 '+(60-all)+' 格':'满 60 换 1'+high,T,14);
   txt(289,148,'剩余 '+Math.max(0,all-60)+unit,G,14);
   if(all>=60)arrow([161,92],[215,92],T);
   chip(190,187,all+unit+' ＝ '+Math.floor(all/60)+high+(all%60)+unit,W,16,196);
   hint(stage===6?'1 分等于 60 秒，秒满 60 向分进 1。':'先合并分，满 60 进 1 度。度数还要加上这 1 度。')
 }
};

// 13 · 屏幕正东为 0°，逆时针为正。方位角先选南北基准，再转向东西。
function compassRose(o,r){
 ellipse(...o,r,r,'#12344c','#377c98');
 for(let k=0;k<36;k++)line(at(o,10*k,r),at(o,10*k,r-(k%9?4:8)),M,1);
 ['东','北','西','南'].forEach((name,i)=>{
   const a=i*90;line(o,at(o,a,r-3),M,1.3,'4 4');txt(...at(o,a,r+13),name,i===1?G:W,14)
 })
}
labs[13]={
 slider:'转动指向或移动观察点',title:'方位角',
 tabs:()=>stage===1?['北偏东','东向北转','北偏西']:stage===4?['站在 B','站在 A']:[],
 start:()=>stage===4?choice:stage===0 ? .24:stage===1||stage===2 ? .65:1,end:1,
 questions:['北偏东 30°，第一步应该面朝哪里？','同样转 30°，起始方向不同，结果一样吗？','北偏东 30° 表示哪个方向？','先朝北，再向东转 30°。','A 在 B 的北偏东 40°。从 A 看 B 呢？','灯塔 O 看 A 船是北偏东 50°，看 B 船是南偏东 30°。求 ∠AOB。','换成共同的正东方向，两个角怎么相加？'],
 errors:{2:'先读第一个字。起点是北，向东转动。',4:'换到 A 以后，北变南、东变西，偏角大小保持不变。',5:'50° 和 30° 的起算方向相反。先算两船分别与正东相差多少度。'},
 result(ok){if(ok)change(stage===4?1:0,1);else draw()},
 paint(){
   if(stage===4){
     const a=[193,68],b=at(a,230,108),o=lerp(b,a,p),k=p<.5?50:230;
     $('geoTabs').querySelectorAll('button').forEach((el,i)=>el.setAttribute('aria-pressed',String(p===i)));
     compassRose(o,41);line(a,b,C,2);
     if(p===0||p===1){arc(o,k===50?90:270,k,26,G,true);arrow(o,at(o,k,88),T,3)}
     node(...a,'A',G,-15);node(...b,'B',C,16);
     txt(304,64,p===0?'从 B 看 A':p===1?'从 A 看 B':'移动观察点',W,15);
     chip(303,111,p===0?'北偏东 40°':p===1?'南偏西 40°':'换位置',T,15,130);
     txt(302,164,'南北、东西互换',M,13);
     hint('沿着同一条线反向看。基准方向和偏转方向一起换。')
   }else{
     const o=[116,108];compassRose(o,82);
     if(stage<4){
       const a=choice===1?0:90,b=a+(choice?1:-1)*30*p;
       line(o,at(o,a,78),M,2);arc(o,a,b,42,G,true);beam(o,b,78,'',T);dot(o,W);
       txt(294,44,choice===1?'从东向北':choice===2?'从北向西':'从北向东',W,17);
       chip(294,99,fmt(30*p)+'°',G,17,104);
       txt(294,154,p===1?['北偏东 30°','北偏东 60°','北偏西 30°'][choice]:'转到 30° 看看',T,15);
       hint('先确定从哪条方向线出发，再看往哪边转、转过几度。')
     }else{
       arc(o,40,90,61,C);arc(o,-90,-60,61,G);
       arc(o,0,p*40,37,T,true);arc(o,0,-p*60,37,T,true);
       beam(o,40,76,'A',C,92);beam(o,-60,76,'B',G,93);dot(o,W);txt(100,119,'O');
       txt(298,31,'北偏东 50°',C);txt(298,64,'南偏东 30°',G);
       txt(297,111,p===1?'90° − 50° ＝ 40°':'从东看 A',C,14);
       txt(297,140,p===1?'90° − 30° ＝ 60°':'从东看 B',G,14);
       chip(296,182,show()?'40° ＋ 60° ＝ 100°':'∠AOB ＝ ？',T,14,153);
       hint('蓝弧从北起算，金弧从南起算。两块绿色区域拼成所求角。')
     }
   }
 }
};

// 14 · 在同一时刻取两条射线的有向转角，再用差的绝对值求夹角。
labs[14]={
 title:'角的比较与运算',slider:'移动分界射线或改变时间',speed:()=>stage>=5?12000:5200,
 start:()=>stage>=5?(stage===6?1:0):stage===4 ? .33:stage===1?28/90:1,
 end:1,pauses:()=>stage>=5?[.5,2/3,5/6]:stage===4?[.5]:[],
 questions:['∠AOB＝110°，OC 在角内。已知 ∠AOC＝38°，求 ∠COB。','拖动 OC，两块角的和会改变吗？','大角 110°，其中一块 38°。另一块多少度？','为什么要用大角减去已知的小角？','A、O、B 共线且 O 在中间。∠AOC＝53°17′，求 ∠BOC。','∠AOB＝120°。OP 从 OA 逆时针每秒转 10°，OQ 从 OB 顺时针每秒转 5°。OP 到 OB 时停止。何时两射线夹角为 30°？','重合之前和之后，夹角各怎样变化？'],
 errors:{2:'OC 在内部，两部分合起来恰好填满 110°。',4:'平角是 180°，先借 1° 换成 60′。',5:'夹角先减小后增大。别漏掉经过重合位置之后的那一次。'},
 paint(){
   if(stage>=5){
     const t=Math.round(1200*p)/100,a=10*t,b=120-5*t,d=Math.abs(a-b),o=[94,90];
     line(o,at(o,0,72),M,1.6,'3 4');line(o,at(o,120,70),M,1.6,'3 4');
     arc(o,a,b,24,T,true);
     beam(o,a,67,'',C);beam(o,b,49,'',G);
     dot(at(o,a,67),C,3.7);dot(at(o,b,49),G,3.7);dot(o,W);
     txt(242,21,'第 '+fmt(t)+' 秒',W,15);
     txt(259,45,'OP 已转 '+fmt(10*t)+'°',C,14);
     txt(259,65,'OQ 已转 '+fmt(5*t)+'°',G,14);
     chip(265,92,d===0?'两射线重合':'夹角 '+fmt(d)+'°',T,14,156);
     distancePlot(t,12,8,30,15,'°');
     hint(t===8?'8 秒时重合。继续播放，两条射线会互相穿过。':t===12?'12 秒时停止。折线和 30° 虚线两个交点都在时间范围内。':'蓝色 OP 逆时针转，金色 OQ 顺时针转。折线表示夹角大小。')
   }else if(stage===4){
     const o=[126,140],a=53+17/60;
     arc(o,0,a,57,G,true);arc(o,a,180,42,T,true);
     beam(o,0,95,'A',W);beam(o,180,95,'B',W);beam(o,a,107,'C',G);node(...o,'O');
     txt(222,110,'53°17′',G,14);
     txt(283,26,'180° − 53°17′',W,15);
     if(p>=.5)txt(290,58,'借 1° 变 179°60′',C,14);
     if(p===1)chip(190,194,'179°60′ − 53°17′ ＝ 126°43′',T,16,280);
     hint('OA 与 OB 方向相反，两部分角组成一个平角。')
   }else{
     const a=stage===1?Math.round(10+90*p):38,o=[95,166];
     arc(o,0,a,63,G,true);arc(o,a,a+(110-a)*(stage===1?1:p),52,T,true);
     beam(o,0,118,'A',W);beam(o,110,126,'B',W);beam(o,a,111,'C',G,136);node(...o,'O');
     txt(297,36,'∠AOB  110°',W,16);txt(297,74,'∠AOC  '+a+'°',G);
     txt(297,111,'∠COB  '+(show()||stage===1?(110-a)+'°':'？'),T);
     hint(stage===1?'金色多 1°，绿色就少 1°。两块合起来仍是 110°。':'金色是已知角。沿着 OC 到 OB，把剩下的部分描出来。')
   }
 }
};

// 15 · 两条内角平分线各取一半，不论分界线在哪里，两个半角之和不变。
function ticks(o,a,r,col,n=1){
 for(let j=0;j<n;j++){
   const t=a+3.6*(j-(n-1)/2);line(at(o,t,r-4),at(o,t,r+4),col,2)
 }
}
labs[15]={
 title:'角平分线',slider:'移动射线',start:()=>stage>=5 ? .32:stage===1 ? .2:1,end:()=>stage>=5 ? .74:1,
 pauses:()=>stage===1?[.5]:[],tabs:()=>stage>=5?['拖动观察','拼在一起']:[],
 questions:['∠AOB＝80°，OC 平分它。∠AOC 多大？','把动射线放到哪里，两块角才能一样大？','OC 平分 80° 的角，∠AOC 是几度？','两边的弧上做相同的记号，表示角相等。','∠AOB＝96°，OC 平分 ∠AOB，OD 平分 ∠AOC。∠DOC 多大？','∠AOB＝120°。OC 在内部，OD、OE 分别平分 ∠AOC 和 ∠COB。∠DOE 会随 OC 改变吗？','先移动 OC，再用两块半角证明结论。'],
 errors:{2:'OC 平分的是整个 80°。想一想两块相加应该是多少度。',4:'第一次平分得到 ∠AOC，第二次只把这个角分成两份。',5:'把 ∠DOC 和 ∠COE 拼起来。它们各是原来哪块角的一半？'},
 paint(){
   const o=[101,175];
   if(stage>=5){
     const x=Math.round(28+64*p),a=x/2,b=(120+x)/2;
     arc(o,0,x,53,C,true);arc(o,x,120,53,G,true);
     arc(o,a,b,83,T,false,4);
     for(const angle of [a/2,(a+x)/2])ticks(o,angle,53,C);
     for(const angle of [(x+b)/2,(b+120)/2])ticks(o,angle,53,G,2);
     for(const [ang,l,col] of [[0,'A',W],[120,'B',W],[x,'C',V],[a,'D',T],[b,'E',T]])beam(o,ang,108,l,col,130);
     node(...o,'O');
     txt(305,30,'∠AOC  '+x+'°',C);
     txt(305,60,'∠COB  '+(120-x)+'°',G);
     if(!choice){
       txt(305,107,'∠DOC  '+a+'°',C,14);txt(305,136,'∠COE  '+(b-x)+'°',G,14);
       chip(305,177,show()?'∠DOE  60°':'∠DOE  ？',T,15,126)
     }else{
       rect(243,95,a*2,19,C,'none',2);rect(243+a*2,95,(b-x)*2,19,G,'none',2);
       txt(303,138,a+'° ＋ '+(b-x)+'°',W,14);
       txt(303,175,'120° ÷ 2 ＝ 60°',T,15)
     }
     hint(choice?'两个半角的和，等于两个原角之和的一半。':'拖动 OC。两条绿色射线跟着移动，观察它们之间的开口。')
   }else{
     const twice=stage===4,total=twice?96:80,mid=total/2,q=stage===1?Math.round(12+56*p):twice?24:mid;
     const boundary=twice?mid:total;
     if(twice){arc(o,mid,total,70,V,true);beam(o,mid,116,'C',V)}
     const extent=stage===1?1:p;
     arc(o,0,q*extent,63,C,true);arc(o,q,q+(boundary-q)*extent,63,G,true);
     if(2*q===boundary&&extent>=.5){ticks(o,q/2,63,W);ticks(o,(q+boundary)/2,63,W)}
     beam(o,0,119,'A',W);beam(o,total,126,'B',W);
     beam(o,q,113,twice?'D':stage===1&&q!==mid?'动':'C',T,131);node(...o,'O');
     txt(304,37,'∠AOB  '+total+'°');
     txt(304,79,twice?'先得 48°':stage===1?q+'° 和 '+(80-q)+'°':'分成两份',C);
     if(twice)txt(304,117,'再平分 48°',G);
     chip(304,158,stage===1?(q===mid?'刚好平分':'还不相等'):show()?q+'°':'每份 ？',T,15,117);
     hint(twice?'第二次只平分蓝色与金色组成的角。紫色部分保持不动。':stage===1?'移动到两角相等处，射线才是角平分线。':'两个角顶点相同、共用一条边，大小相等。')
   }
 }
};

// 16 · 余角和补角共用同一条活动射线，长度条共用同一把标尺。
function angleDMS(m){return Math.floor(m/60)+'°'+(m%60?String(m%60).padStart(2,'0')+'′':'')}
labs[16]={
 title:'余角与补角',slider:'改变角度或核对等式',
 tabs:()=>stage>=5?['试 40°','试 50°','试 60°']:[],
 start:()=>stage>=5?[.25,.5,.75][choice]:stage===1 ? .34:stage===4 ? .27:1,
 tab:()=>stage===6?1:0,end:1,
 questions:['一个角是 37°。它的余角、补角依次是多少度？','两处蓝色角同步变化。两块剩余部分相差多少度？','37° 先补到直角，再补到平角。分别还差几度？','把相同的角分别从 90° 和 180° 中拿走。','70°39′ 的余角和补角各是多少？','一个角的补角比它的余角的 3 倍多 10°。这个角是多少度？','把候选角代回题目，哪一次两条恰好等长？'],
 errors:{2:'题目先问余角，再问补角。先凑成 90°，再凑成 180°。',4:'借来的 1° 是 60′。要算 60′ 减 39′，度数也要减 1。',5:'“多 10°”加在余角的三倍之后。比较两条色带的末端。'},
 pauses:()=>stage>=5?[.25,.5,.75]:stage===4?[.5]:[],
 result(ok,opt){if(stage>=5)change(ok?1:opt==='40°'?0:2);else if(ok)change(0,1);else draw()},
 paint(){
   if(stage>=5){
     const a=Math.round(30+p*40),y=90-a,b=180-a,r=3*y+10,k=1.67;
     $('geoTabs').querySelectorAll('button').forEach((el,i)=>el.setAttribute('aria-pressed',String(a===40+i*10)));
     chip(190,20,'原角 '+a+'°　余角 '+y+'°',C,15,194);
     txt(27,57,'补角 ＝ '+b+'°',T,15,'start');rect(27,74,b*k,20,T,'none',4);
     txt(27,119,'3 × '+y+'° ＋ 10° ＝ '+r+'°',G,15,'start');
     for(let i=0;i<3;i++)rect(27+i*k*y,136,k*y,20,G,D,3);
     rect(27+3*k*y,136,10*k,20,R,'none',3);line([27+k*b,68],[27+k*b,165],W,1.5,'4 4');
     chip(190,191,b===r?'两端对齐，等式成立':'还差 '+Math.abs(b-r)+'°',b===r?T:W,15,224);
     hint('每块金色代表一个余角，粉色是额外的 10°。比较末端能否对齐。')
   }else{
     const m=stage===4?4239:stage===1?60*Math.round(5+p*80):2220,a=m/60;
     const reveal=stage===1||show()||stage===4&&p===1;
     for(const [i,total] of [90,180].entries()){
       const o=i?[278,128]:[57,128],col=i?T:G;
       arc(o,0,a,67,C,true);arc(o,a,mix(a,total,stage===1?1:p),67,col,true);
       for(const t of [0,total])line(o,at(o,t,87),W,2.4);
       line(o,at(o,a,85),C,3);dot(o,W,3.5);
       txt(i?279:98,19,i?'平角　180°':'直角　90°',W,15);
       txt(i?279:100,152,(i?'补角　':'余角　')+(reveal?angleDMS(60*total-m):'？'),col,15)
     }
     chip(190,190,stage===4&&p>=.5?'借 1° 后，60′ − 39′ ＝ 21′':'蓝色原角　'+angleDMS(m),C,14,245);
     hint(stage===4?'先把 90° 和 180° 分别写成 89°60′ 和 179°60′。':'金色和蓝色凑成直角。绿色和同样的蓝色凑成平角。')
   }
 }
};

// 17 · 正五边形与五角星只差连点顺序。纸盒沿 5 条折痕连接，外边界每两条还原一条剪口。
function starPath(){
 const connecting=stage>=4,o=[113,111],hop=choice?1:2;
 const points=Array.from({length:5},(_,i)=>at(o,90-72*i,81));
 ellipse(...o,81,81,'#0e2b41','#5988a4');
 if(!connecting){
   for(let i=0;i<5;i++){
     const q=clamp(p*5-i);
     if(q>0){
       arc(o,90-72*i,90-72*(i+q),81,[C,G,T,V,R][i],true,3);
       line(o,points[i],W,1.5);line(o,at(o,90-72*(i+q),81),W,1.5)
     }
   }
   dot(o);txt(296,51,'一周 360°',W,17);txt(296,93,'平均分 5 份',C);
   chip(296,144,show()?'360° ÷ 5 ＝ 72°':'每份几度？',G,15,143);
   hint('从最高点出发，圆心不动，把这一周平均分成五个扇形。')
 }else{
   for(let i=0;i<5;i++){
     const u=points[i*hop%5],v=points[(i+1)*hop%5],q=clamp(p*5-i);
     if(q>0)line(u,lerp(u,v,q),choice?C:G,3)
   }
   txt(296,41,'连点顺序',M);
   txt(295,83,choice?'1 → 2 → 3':'1 → 3 → 5',W,16);
   txt(295,113,choice?'→ 4 → 5 → 1':'→ 2 → 4 → 1',W,16);
   chip(296,166,p===1?(choice?'正五边形':'五角星'):'连第 '+(Math.floor(5*p)+1)+' 条边',G,15,130);
   hint('同样的五个点，试着改变连线顺序。最后一笔要连回起点。')
 }
 points.forEach((q,i)=>{dot(q,C,4);txt(...at(o,90-72*i,98),i+1,W,14)})
}
function flatBox(){
 const size=44,ox=119,oy=130,cells=[[0,0],[0,-1],[0,1],[-1,0],[1,0],[0,-2]];
 const outer=[],inner=[];
 for(const [i,[x,y]] of cells.entries()){
   const px=ox+x*size,py=oy+y*size;
   rect(px-22,py-22,44,44,'#164261','#22577b',1);txt(px,py,i+1,W,15);
   [[1,0],[0,1],[-1,0],[0,-1]].forEach(([dx,dy])=>{
     const k=cells.findIndex(v=>v[0]===x+dx&&v[1]===y+dy);
     if(k>i||k===-1){
       const a=px+dx*22,b=py+dy*22;
       (k===-1?outer:inner).push([[a+dy*22,b-dx*22],[a-dy*22,b+dx*22]])
     }
   })
 }
 const keep=choice===1,edges=keep?inner:outer,n=Math.floor(p*edges.length+.000001);
 for(const [i,e] of edges.entries())line(...e,i<n?(keep?T:G):M,i<n?4:1.5,keep?'6 3':'');
 txt(296,47,keep?'保留的折痕':'剪开的边段',W,15);
 chip(296,90,'已标 '+n+' 条',keep?T:G,16,120);
 if(n===edges.length){
   txt(296,139,keep?'12 − 5 ＝ 7':'14 ÷ 2 ＝ 7',G,16);
   txt(296,171,'剪开 7 条棱',T)
 }
 hint(keep?'六个面连成一片，图中保留了五条折痕。':'每剪开一条棱，纸边上会多出两条边段。数完再除以 2。')
}
labs[17]={
 title:'五角星与纸魔方',slider:'分圆、连线或展开纸盒',
 tabs:()=>stage===4?['隔一点连','相邻点连']:stage>=5?['展开纸盒','标折痕','数外边']:[],
 tab:()=>stage===6?1:0,
 start:()=>stage===3||stage===6?1:stage===4 ? .4:stage===5 ? .23:.6,
 pauses:()=>stage<5?[.2,.4,.6,.8]:[],
 questions:['画五角星，先把周角五等分。每份几度？','让射线转过五段相同的角。','360° 平分成 5 份，每份几度？','五个相等的圆心角拼成一周。','五个点均匀排在圆上，按什么顺序能画出五角星？','把正方体纸盒沿棱剪开，展开成一整片，至少剪几条棱？','数一数折痕和纸边，两种办法的结果相同吗？'],
 errors:{2:'从圆心看，一整周分成了五份。',4:'试试从 1 连到 3，再从 3 连到 5。',5:'12 条棱中，仍连着两个面的折痕没有剪开。'},
 result(ok){if(ok)change(stage===5?1:0,1);else if(stage===5)change(1,.4);else draw()},
 paint(){
   if(stage<5){starPath();return}
   if(choice){flatBox();return}
   paper(crossNet,1-p,-31,{1:G,6:V,2:C,3:C,4:T,5:T},'16',117,208);
   txt(300,47,'正方体',W,17);
   txt(300,88,'6 个面',C);txt(300,116,'12 条棱',T);
   chip(300,163,p===1?'一整片':'沿折痕展开',G,14,116);
   hint('观察哪些边还连着两张纸面。展开后，点「标折痕」核对。')
 }
};
return {has:i=>!!labs[i+1],active,mount,draw,play,reset,result};
})();
