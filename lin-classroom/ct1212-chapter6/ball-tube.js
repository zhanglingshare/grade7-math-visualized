(()=>{
 'use strict';
 const $=id=>document.getElementById(id),S=TubeStage,M=TubeMath;
 const {clamp,mix,landing,pointOnSegment}=M;
 const {front,flat,seam,gap,dims,pair}=S;
 const {PI,abs,hypot,sin,cos,atan2}=Math;
 const lesson=$('lesson'),stage=$('stage'),extra=$('extra'),actions=$('actions'),legend=$('legend');
 const studio=S.make(stage),voice=makeLinNarrator(),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const lab=new URLSearchParams(location.search).get('from')==='lab';
 const back=(lab?'../ct1217-chapter6-3d/':'./')+'#tubeLesson',key='lin6-form-p154-tube-v1';
 let launch=lab;
 try{launch=launch||sessionStorage.getItem('lin6-start-form')==='1';sessionStorage.removeItem('lin6-start-form')}catch(_){}
 $('exit').href=back;
 if(lab)$('exit').querySelector('span').textContent='实验室';
 const icon=id=>'<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#'+id+'"/></svg>';
 const edges='<span><i></i>筒口</span><span><i class="blue"></i>剪开的边</span>';
 const track='<span><i class="dot"></i>起点</span><span><i></i>滚过的长度</span>';
 const tip=(t,id='turn')=>$('tip').innerHTML=icon(id)+t;
 const say=(t,clips=[505,7],auto=true)=>voice.line(t,clips,auto);
 const heading=(a,b,note='')=>{$('question').innerHTML=a+'<em>'+b+'</em>';legend.innerHTML=note};
 let v={},mode,kind,drag,rest,raf=0,busy=false;
 const draw=()=>studio.render(v);
 function resize(){studio.resize();draw()}
 function add(id,title,fn,cls='cta',parent=actions){
   const n=document.createElement('button');n.id=id;n.type='button';n.className=cls;n.innerHTML=title;n.onclick=fn;
   parent.appendChild(n);return n
 }
 const choice=(id,title,fn,cls='')=>add(id,title,fn,'answer '+cls);
 const next=(t,f)=>add('go',t+icon('arrow'),f,'cta gold');
 function tool(t,fn){extra.hidden=false;extra.disabled=false;extra.textContent=t;extra.onclick=fn}
 function stop(){
   if(raf)cancelAnimationFrame(raf);raf=0;busy=false;drag=null;lesson.removeAttribute('aria-busy')
 }
 function setup(id,n,section,action='orbit'){
   stop();voice.stop();$('nextNet')?.remove();mode=id;kind=action;
   extra.hidden=true;extra.disabled=false;extra.onclick=null;
   $('reset').hidden=kind!=='orbit';
   actions.replaceChildren();legend.replaceChildren();
   lesson.dataset.mode=id;lesson.toggleAttribute('data-lock',kind!=='orbit');
   $('phase').textContent=section;$('step').textContent='0'+n+' / 05';
   document.querySelectorAll('#progress i').forEach((el,j)=>el.classList.toggle('lit',j<n));
   stage.tabIndex=kind==='orbit'?0:-1;
   stage.setAttribute('aria-label',kind==='orbit'?'拖动或用方向键旋转，按数字零复位。':'观察图形，用下面的按钮操作。');
   tip(kind==='orbit'?'拖动旋转':'观察图形',kind==='orbit'?'turn':'eye')
 }
 function model(data={}){
   v={...dims,p:1,cam:front,caps:pair,...data};rest=v.cam
 }
 function wait(){
   for(const b of actions.querySelectorAll('button,input'))b.disabled=true;
   voice.stop();extra.disabled=true
 }
 function play(ms,frame,done=()=>{},linear=false){
   stop();busy=true;lesson.setAttribute('aria-busy','true');
   const start=performance.now();
   function tick(now){
     const t=reduce.matches?1:clamp((now-start)/ms);
     frame(linear?t:t*t*(3-2*t));draw();
     if(t<1)raf=requestAnimationFrame(tick);
     else{raf=0;busy=false;lesson.removeAttribute('aria-busy');done();draw()}
   }
   tick(start)
 }
 const between=(a,b,t)=>a.map((n,i)=>t===1?b[i]:n+atan2(sin(b[i]-n),cos(b[i]-n))*t);
 function turn(cam,ms=650,done=()=>{}){
   const start=v.cam;rest=cam;
   play(ms,t=>v.cam=between(start,cam,t),done)
 }
 function move(p,cam,ms,done=()=>{}){
   const old=v.p,start=v.cam;rest=cam;
   play(ms,t=>{
     v.p=t===1?p:mix(old,p,t);v.cam=between(start,cam,t)
   },done)
 }
 function slider(lo,hi,step,initial,left,right,aria,format,change,finish,endpoints=true){
   const row=document.createElement('div');row.className='adjust';actions.appendChild(row);
   function seek(end){
     const from=+input.value;
     if(!endpoints){
       voice.stop();const n=clamp(from+(end===lo?-1:1)*step,lo,hi);update(n);finish(n);return
     }
     stop();voice.stop();const time=360+abs(from-end)/(hi-lo)*2220;
     play(time,q=>update(q===1?end:mix(from,end,q),false),()=>finish(end))
   }
   const a=add('open',left,()=>seek(lo),'',row);
   const input=document.createElement('input');input.type='range';input.id='height';
   input.min=lo;input.max=hi;input.step=step;input.setAttribute('aria-label',aria);row.appendChild(input);
   const b=add('close',right,()=>seek(hi),'',row);
   if(!endpoints){a.setAttribute('aria-label','缩短一厘米');b.setAttribute('aria-label','加长一厘米')}
   function sync(n){
     input.value=n;input.setAttribute('aria-valuetext',format(n));
     input.style.setProperty('--pos',100*(n-lo)/(hi-lo)+'%');
     if(!endpoints){a.disabled=n<=lo;b.disabled=n>=hi}
   }
   function update(n,paint=true){change(n);sync(n);if(paint)draw()}
   input.oninput=()=>{stop();voice.stop();update(+input.value)};
   input.onchange=()=>finish(+input.value);
   sync(initial);
   return {sync,update,finish}
 }
 function begin(auto=true){
   setup('guess',1,'从实物看起');model();
   heading('沿直线剪开，','侧面铺成什么？','<span><i class="dash"></i>沿着高剪</span>');
   say('把乒乓球筒看成圆柱。先松开两个圆盖，顺着高剪开筒身。猜一猜，侧面能铺成什么图形？',[8,9],auto);
   const shapes=['<circle cx="18" cy="16" r="12"/>','<rect x="2" y="5" width="32" height="22" rx="1"/>','<path d="M17 29 3 7Q17 -1 33 7Z"/>'];
   ['圆形','长方形','扇形'].forEach((t,i)=>choice('guess'+i,'<svg aria-hidden="true" viewBox="0 0 36 32">'+shapes[i]+'</svg>'+t,()=>cut(i),'shape'));
   let backView=false;
   tool('看剪线',()=>{
     backView=!backView;extra.textContent=backView?'看正面':'看剪线';
     v.seam=backView;turn(backView?seam:front,920)
   });resize()
 }
 function cut(guess){
   const start=v.cam;
   setup('cut',1,'自己剪开','cut');
   const names=['圆形','长方形','扇形'];
   heading('按住剪刀，','顺着虚线剪','<span>你猜是'+names[guess]+'</span>');
   say('上下各留一个点连着圆盖。把剪刀从上往下拖，沿直线剪到底。',[509,7]);
   tip('沿虚线往下拖','dashIcon');
   stage.setAttribute('aria-label','从上到下剪开筒身。也可以点一剪到底。');
   v.seam=true;
   const forward=next('一剪到底',()=>{
     wait();const from=v.cut;
     play(390+(1-from)*900,t=>v.cut=mix(from,1,t),finishCut)
   });
   forward.disabled=true;
   function finishCut(){
     if(busy)return;
     setup('opening',1,'让侧面铺平','watch');
     heading('盯着金色的边，','慢慢铺开',edges);
     say('两条青边来自同一道剪口。看，金色的一圈正在变直。',[505,115]);
     tip('看金边的变化','eye');
     v.trace=true;v.cut=null;v.seam=false;
     resize();
     // Turn towards the outside of the print while releasing the lids.
     move(.6,[.03,.32,.05],1570,()=>move(0,flat,1900,()=>unfold(guess)))
   }
   v.onCut=finishCut;
   resize();
   play(430+430*abs(start[0]-seam[0])/PI,t=>{v.cam=between(start,seam,t)},()=>{
     v.cut=0;forward.disabled=false
   })
 }
 function unfold(guess){
   setup('unfold',1,'展开与卷起');model({p:0,cam:flat,trace:true,measure:'edge'});
   let show=true;
   const explain=p=>{
     if(p===0){
       heading('侧面铺平，','是一个长方形',edges);
       const prefix=guess===1?'猜对了。':guess===0?'圆形是底面。':'扇形是圆锥的侧面展开图。';
       say(prefix+'筒口的一圈变成了金边。剪开的两条青边，长度都等于筒高。',guess===1?[502,504]:[505,115])
     }else if(p===1){
       heading('两条青边合上，','金边围成圆',edges);
       say('把纸卷回去，左右两条青边又碰在一起。金边沿着筒口，正好围了一整圈。',[115])
     }else{
       heading('再慢一点，','看金边怎么变',edges);
       say('圆弧越摊越平，长度一直没变。往左拖到头，看看这条金边。',[44,115])
     }
   };
   tip('拖动滑杆','slideIcon');
   tool('只看侧面',()=>{show=!show;v.caps=show?pair:[];extra.textContent=show?'只看侧面':'放回圆盖';draw()});
   slider(0,100,1,0,'铺开','卷起','把圆柱展开或卷起',n=>'卷起 '+Math.round(n)+'%',n=>{
     if(v.p===0||v.p===1)heading('慢慢卷，','看金边怎么变',edges);
     v.p=n/100;rest=v.cam=between(flat,front,v.p)
   },n=>explain(n/100));
   next('量金边',predict);explain(0);resize()
 }
 function predict(){
   setup('predict',2,'猜一猜','watch');model({p:0,cam:flat,caps:[[-1,0]],trace:true});
   heading('金边有多长？','和圆的什么相等？','<span>纸不重叠，也不留缝</span>');
   tip('看上面的金边','eye');
   say('取下一个圆盖。如果让它沿着这条金边滚过去，金边和圆的哪个量相等？',[8,9]);
   ['直径','周长','半径'].forEach((t,i)=>choice('measure'+i,t,()=>half(i)));
   resize()
 }
 function half(guess){
   setup('half',2,'让圆盖滚一滚','watch');model({t:0});
   heading('盯住红点，','从零开始滚',track);
   say('红点从零出发。看它转到哪里了。',[505,115]);
   tip('圆盖不打滑','eye');
   const start=()=>{
     play(1960,t=>v.t=.5*t,()=>{
       setup('pause',2,'中途停一停','watch');
       heading('红点在正上方，','滚了几圈？',track);
       say('刚才红点紧贴尺子。现在红点到了最高处。它已经转了几圈？',[8,9]);
       tip('看红点的位置','eye');
       tool('重看',()=>half(guess));
       ['半圈','一圈','两圈'].forEach((s,i)=>choice('spin'+i,s,()=>{
         if(i){
           $('spin'+i).classList.add('retry');
           say('滚完一整圈，红点才会重新碰到尺子。现在它还在正上方。',[505,7]);return
         }
         wait();heading('再滚半圈，','让红点回到底下',track);
         say('走了七点五厘米。接着往前滚。',[502]);
         play(1780,t=>v.t=.5+t*.5,()=>roll(guess))
       }));
       resize()
     })
   };
   resize();start()
 }
 function roll(guess){
   setup('roll',2,'把一圈量出来','roll');model({t:1});
   tip('拖动圆盖','slideIcon');
   stage.setAttribute('aria-label','把圆盖沿尺子左右拖动。也可以使用下方滑杆。一圈长十五厘米。');
   function note(n,first){
     if(n===100){
       heading('滚满一圈，','金边长 15 厘米',track);
       const intro=['直径穿过圆心，周长要绕一圈。','对，金边等于底面周长。','半径只从圆心量到边上。'];
       say((first?intro[guess]:'红点又碰到尺子了。')+'从零滚到十五，走过的长度正好是圆的周长。',[504,115])
     }else if(n===0){
       heading('红点贴着零，','从这里出发',track);
       say('让红点从下面出发，再回到下面，圆盖就滚完一圈。',[44,115])
     }else{
       heading('圆盖滚动，','看金线的长度',track);
       say('试着滚到一半。红点正好朝上时，走了七点五厘米。',[44,115])
     }
   }
   v.range=slider(0,100,1,100,'归零','一圈','沿金边滚动圆盖',n=>'滚过 '+(Math.round(n*15)/100)+' 厘米',n=>{
     if(v.t===0||v.t===1)heading('圆盖滚动，','看金线的长度',track);
     v.t=n/100
   },note);
   next('试包一圈',wrap);note(100,true);resize()
 }
 function wrap(){
   setup('wrap',3,'自己裁纸');model({cam:gap,width:12,trace:true});
   let overhead=false;
   const label=()=>'<b class="big">纸长 '+v.width+' 厘米</b><span>筒高 12 厘米</span>';
   const update=n=>{
     v.width=Math.round(n);
     const d=v.width-dims.C;
     heading('筒口一圈 15 厘米，',d===0?'接缝刚好合拢':d<0?'还差 '+(-d)+' 厘米':'重叠 '+d+' 厘米',label());
     if($('go'))say(d===0?'两条青边对齐了。按检查，把这张纸再铺开量一量。':d>0?'看斜纹。这里多了一层纸。试着把纸剪短一些。':'虚线这段没有纸。加长一点，让纸边碰到一起。',[44,115],false);
     tip(d===0?'接缝对齐':d<0?'虚线处有缺口':'斜纹处有两层','eye');
     if($('go'))$('go').classList.remove('retry')
   };
   function focus(){
     overhead=!overhead;extra.textContent=overhead?'看接缝':'从上看';
     turn(overhead?[PI,1.52,0]:gap)
   }
   tool('从上看',focus);
   say('纸高和筒高都是十二厘米。试着改变纸长，让两条青边刚好碰到一起。',[44,115]);
   slider(11,19,1,12,'−','＋','沿筒口的纸长，单位厘米',n=>n+' 厘米',update,()=>{},false);
   next('检查',()=>{
     const d=v.width-dims.C;
     if(d!==0){
       $('go').classList.add('retry');
       say(d>0?'斜纹区有两层纸。把多出来的'+d+'厘米减掉试试。':'看红色虚线，露出了一段空隙。还要加上'+(-d)+'厘米。',[505,115]);
       if(overhead||abs(atan2(sin(v.cam[0]-PI),cos(v.cam[0]-PI)))>.6){
         overhead=false;extra.textContent='从上看';turn(gap)
       }
       return
     }
     sizeProof()
   });
   update(12);resize()
 }
 function sizeProof(){
   setup('sizes',3,'量一量');
   heading('铺开看，','两条边各多长？','<b>周长 15 厘米　高 12 厘米</b>');
   say('绕筒口的一边是十五厘米，沿着高的一边是十二厘米。这张纸正好包住侧面。',[502,504]);
   v.width=null;v.caps=[];v.trace=true;v.measure=true;
   const show=next('同步训练',()=>quiz(0));show.disabled=true;
   add('again','重新试',wrap);actions.appendChild(show);
   resize();
   move(.6,[0,.28,.03],1040,()=>move(0,flat,1450,()=>{
     show.disabled=false;flip('卷回去',flat,front)
   }))
 }
 function flip(label,open,closed){
   tool(label,()=>{
     if(busy)return;
     const opening=v.p===1;
     move(opening?0:1,opening?open:closed,1740,()=>extra.textContent=opening?label:'再铺开')
   })
 }
 // Orientations and attachment points follow exercise 2, p.154.
 // For diagram (4) rotate the strip so the earlier bottom contact is on the left.
 const book=[
   {name:'图（1）',cam:flat,caps:[[1,-.235],[1,.235]]},
   {name:'图（4）',cam:[0,0,PI/2],caps:[[1,-.25],[-1,.25]]}
 ];
 const variation=[
   {name:'甲',cam:[0,0,.09],caps:[[-1,-.18],[1,.2]]},
   {name:'乙',cam:[0,0,-PI/2],caps:[[-1,-.26],[-1,.26]]}
 ];
 function quiz(n){
   setup('quiz',4,'同步训练 · 1','quiz');
   const diagrams=n?variation:book;
   model({quiz:diagrams});
   heading('两个圆一样大，','哪张能围成圆柱？',n?'<span>换个方向再看</span>':'<span>第 154 页 · 练习 2</span>');
   say('假设纸片的尺寸都合适。想象长方形卷起来，两个圆分别盖住哪一头？',[8,9]);
   tip('点图选择','eye');
   tool(n?'看课本题':'换一组',()=>quiz(1-n));
   stage.setAttribute('aria-label',diagrams.map(d=>d.name+'的两个圆分别接在'+d.caps.map(p=>d.cam[2]===PI/2?p[0]>0?'左边':'右边':d.cam[2]===-PI/2?p[0]>0?'右边':'左边':p[0]>0?'下边':'上边').join('和')).join('。'));
   diagrams.forEach((o,i)=>choice('net'+i,o.name,()=>proof(o,n)));
   resize()
 }
 function proof(o,n){
   const ok=o.caps[0][0]!==o.caps[1][0],flipY=o.caps[0][0];
   const lid=[0,-flipY*1.01,.07],other=[.3,flipY*.94,0];
   setup('proof',4,'同步训练 · 1');
   model({cam:o.cam,C:15,H:10,p:0,caps:o.caps,plain:true,trace:true,sides:true});
   heading(o.name+'，','先卷起侧面','<span><i></i>一头</span><span><i class="blue"></i>另一头</span>');
   say('金边和青边各自围出一个口。看两个圆跟着哪条边走。',[505,115]);
   tip('看圆片的位置','eye');
   resize();
   move(.60,[0,.49,.04],1520,()=>move(.8,lid,1350,()=>{
     heading('合上第二片，','看它盖在哪里');
     move(1,ok?other:lid,1540,()=>{
       if(ok){
         heading('两个圆，','各封一个口','<b>'+o.name+' 可以围成圆柱</b>');
         say(n?'纸转过方向，连接关系没变。两个圆分别在一组对边上。':'图四的圆分在左右两边。左右两边各围成一个口，所以能封住两头。',[502,504]);
         tip('拖动旋转');flip('卷回去',o.cam,other);
         extra.textContent='再铺开';
         add('other','看另一张',()=>proof(n?variation[1]:book[0],n));
         next('下一题',tall)
       }else{
         let open=false;
         heading('两个圆，','叠在同一头','<span class="error">另一头空着</span>');
         say('两个圆接在同一条边上。先合的金色圆片被盖住了。掀开看看，再转到另一头。',[507,508]);
         v.hole=true;
         tool('掀开一片',()=>{
           if(busy)return;
           open=!open;extra.textContent=open?'合上':'掀开一片';
           move(open?.8:1,lid,1040)
         });
         add('empty','看空口',()=>{
           if(busy)return;
           open=false;extra.textContent='掀开一片';
           move(1,other,1160,()=>say('这头还空着。两个圆都接在同一边，只能盖住同一个口。',[505,115]))
         });
         next('再选一次',()=>quiz(n))
       }
       resize()
     })
   }))
 }
 function tall(){
   setup('tall',4,'同步训练 · 2','watch');
   model({C:15,H:20,p:0,cam:flat,plain:true,measure:'test',caps:[[-1,0],[1,-.24]]});
   heading('筒身变高了，','底面周长是多少？','<span>纸边对齐，不重叠</span>');
   tip('看圆接在哪条边上','eye');
   stage.setAttribute('aria-label','长方形上下边各十五厘米，左右边各二十厘米。圆形底面贴在上下两边。');
   say('长方形横着量十五厘米，竖着量二十厘米。想象把它卷好，哪条边会围着圆走一圈？',[8,9]);
   for(const n of [15,20,35])choice('length'+n,n+' 厘米',()=>{
     const ok=n===15;
     setup('tallProof',4,'同步训练 · 2');
     heading('沿着金边，','围上一圈',edges);
     v.trace=true;v.measure=false;
     say(n===35?'一条横边和一条竖边相加，是沿着拐角走了两条边。看筒口用到哪一条。':'看两条青边碰在一起。金边刚好绕成一个圆。',[505,115]);
     resize();
     move(1,[.24,.53,.11],2220,()=>{
       heading('筒高 20 厘米，','一圈才 15 厘米','<b>绕成一圈的边也可以更短</b>');
       say('接着圆的那条边围成筒口，所以周长是十五厘米。另一条边虽然更长，却是筒高。',ok?[502,504]:[505,115]);
       v.measure='test';flip('卷回去',flat,[.24,.53,.11]);extra.textContent='再铺开';
       if(ok)next('稍难一点',()=>duo(0));
       else next('自己再选',tall);
       resize()
     })
   });
   resize()
 }
 // Each pair uses two copies of the same rectangle. No overlap or thickness.
 const sets=[[15,10],[11,12],[10,14],[13,15]];
 function duo(n){
   setup('paper',5,'稍难一点','watch');
   model({compare:{sizes:sets[n],rolled:0,show:false,drop:0,top:0}});
   heading('同样大的纸，','换个方向卷','<span>左为甲，右为乙 · 单位厘米</span>');
   tip('两张纸都不重叠','eye');
   say('这两张纸一样大。甲让金边围成一圈，乙让青边围成一圈。哪只筒会更高，哪只筒口会更宽？',[509,7]);
   const [a,b]=sets[n];
   stage.setAttribute('aria-label','两张纸的边长分别是'+a+'和'+b+'厘米。甲沿'+a+'厘米的边卷，乙沿'+b+'厘米的边卷。');
   const rollBoth=()=>{
     wait();const q=v.compare;
     play(2240,t=>q.rolled=t,()=>drop(n))
   };
   next('同时卷起来',rollBoth);resize()
 }
 function drop(n){
   setup('drop',5,'稍难一点','watch');
   const [a,b]=sets[n];
   model({compare:{sizes:sets[n],rolled:1,drop:0,top:0,show:false}});
   heading('放入乒乓球，','哪只筒装得下？','<span>球最粗处一圈约 12.57 厘米</span>');
   stage.setAttribute('aria-label','已卷好，甲高'+b+'厘米，乙高'+a+'厘米。球的最大圆周长约十二点五七厘米。');
   tip('两筒按同一比例画','eye');
   say('球的直径是四厘米，最粗的一圈约十二点五七厘米。只看筒高够不够？想想纸的哪一边围成了筒口。',[20,21]);
   tool('看原来的纸',()=>duo(n));
   ['只有甲','只有乙','都能','都不能'].forEach((s,i)=>choice('pick'+i,s,()=>release(n,i)));
   resize()
 }
 function release(n,guess){
   wait();const q=v.compare;
   const [a,b]=q.sizes,A=landing(a,b).fits,B=landing(b,a).fits;
   const right=A?(B?2:0):(B?1:3),ok=right===guess;
   const verdict=['只有甲装得下','只有乙装得下','两只都装得下','两只都装不下'][right];
   heading('松手，','看球停在哪里','<span>筒口不变形，球沿中心落下</span>');
   play(1450,t=>{q.drop=t;q.show=t===1},()=>{
     setup('end',5,ok?'验证成功':'观察结果','watch');
     let top=false;
     function report(){
       heading(ok?'猜对了，':'再看筒口，',verdict,'<span>球最粗处一圈约 12.57 厘米</span>');
       say('甲的筒口一圈'+a+'厘米，乙的一圈'+b+'厘米。'+(A===B?(A?'都比球最粗的一圈长，球都能进去。':'都比球最粗的一圈短，球都被卡住了。'):'较高的筒，开口反而更小。球就卡在了筒口。'),ok?[502,504]:[505,115]);
       tip('透过筒壁看结果','eye')
     }
     report();
     tool('从上比较',()=>{
       if(busy)return;
       top=!top;extra.textContent=top?'看侧面':'从上比较';
       if(top){
         heading('俯视比较，','看球能否通过','<span>虚线是筒口，橙色是球最大截面</span>');
         say('虚线圈比橙色圆大，球就能通过。虚线圈更小，筒口就卡住球。',[505,115]);
         tip('比较两个圆','eye')
       }else report();
       const start=q.top;
       play(680,t=>q.top=mix(start,top?1:0,t))
     });
     add('replayDrop','再放一次',()=>{q.drop=0;q.show=false;q.top=0;drop(n)});
     if(ok){
       try{localStorage.setItem(key,'1')}catch(_){}
       add('nextNet','下一课 · 方灯',()=>{voice.stop();try{sessionStorage.setItem('lin6-start-form','1')}catch(_){}location.href='./cube-nets.html'+(lab?'?from=lab':'')},'',$('tools'));
       add('more','换一组',()=>duo((n+1)%sets.length));
       actions.insertAdjacentHTML('beforeend','<a id="back" class="cta gold" href="'+back+'">回到'+(lab?'实验室':'第六章')+icon('arrow')+'</a>')
     }else next('回看卷法',()=>duo(n));
     resize()
   },true)
 }
 function local(e){const box=stage.getBoundingClientRect();return [e.clientX-box.left,e.clientY-box.top]}
 function orbit(a,b){
   v.cam=[atan2(sin(a),cos(a)),clamp(b,-1.53,1.53),v.cam[2]];draw()
 }
 function reset(){
   if(busy||kind!=='orbit')return;
   turn(rest,420)
 }
 $('reset').onclick=reset;
 function point(pt){
   const g=studio.geo;
   if(kind==='cut'){
     const {t,d}=pointOnSegment(pt,g.from,g.to);
     if(d<Math.max(64,g.L*3)){
       v.cut=Math.max(t,v.cut);
       if(v.cut>.96){v.cut=1;drag=null;v.onCut();return}
       draw()
     }
   }else if(kind==='roll'){
     const n=Math.round(clamp((pt[0]+drag.offset-g.zero)/g.len)*100);
     v.range.update(n)
   }
 }
 stage.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0||e.target.closest('button')||busy||kind==='watch')return;
   const p=local(e),g=studio.geo;
   if(kind==='cut'){
     const {t,d}=pointOnSegment(p,g.from,g.to);
     if(d>44||abs(t-v.cut)*hypot(g.from[0]-g.to[0],g.from[1]-g.to[1])>48)return
   }
   drag={id:e.pointerId,pos:p,cam:v.cam,offset:0};stage.setPointerCapture(e.pointerId);
   if(kind==='roll'){
     voice.stop();
     if(hypot(p[0]-g.cx,p[1]-g.cy)<=g.r+7)drag.offset=g.cx-p[0];
     point(p)
   }
 });
 stage.addEventListener('pointermove',e=>{
   if(!drag||e.pointerId!==drag.id)return;
   const pt=local(e);
   if(kind==='orbit'){
     const [a,b,r]=drag.cam,x=pt[0]-drag.pos[0],y=pt[1]-drag.pos[1];
     orbit(a-(x*cos(r)+y*sin(r))*.012,b-(-x*sin(r)+y*cos(r))*.011)
   }else point(pt)
 });
 stage.addEventListener('pointerup',e=>{
   if(!drag||e.pointerId!==drag.id)return;
   const pt=local(e);
   if(kind==='quiz'){
     const i=studio.geo.cards.findIndex(o=>abs(pt[0]-o.x)<o.w/2&&abs(pt[1]-o.y)<o.h/2);
     if(i>=0)proof(v.quiz[i],v.quiz[0].name==='甲'?1:0)
   }else if(kind==='roll'){
     point(pt);v.range.finish(Math.round(v.t*100))
   }else if(kind==='cut')point(pt);
   drag=null
 });
 for(const k of ['pointercancel','lostpointercapture'])stage.addEventListener(k,()=>drag=null);
 stage.addEventListener('keydown',e=>{
   if(kind!=='orbit'||e.target!==stage||busy)return;
   if(e.key==='0'){reset();return}
   const diff={ArrowUp:[0,.2],ArrowDown:[0,-.2],ArrowLeft:[.2,0],ArrowRight:[-.2,0]}[e.key];
   if(diff){e.preventDefault();orbit(v.cam[0]+diff[0],v.cam[1]+diff[1])}
 });
 begin(launch);
 window.addEventListener('resize',resize);window.addEventListener('pageshow',resize);
 if(window.ResizeObserver)new ResizeObserver(resize).observe(stage)
})();
