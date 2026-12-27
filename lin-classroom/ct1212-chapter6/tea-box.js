(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const M=TeaMath,S=TeaStudio,{clamp,mix,wrap,first,fits,side}=M;
 const {PI,abs,atan2,cos,sin}=Math;
 const {home,other,turn,flat,north,south,within,dist}=S;
 const stage=$('stage'),legend=$('legend'),actions=$('actions'),extra=$('extra'),lesson=$('lesson');
 const studio=S.make(stage),voice=makeLinNarrator(),v={};
 const lab=new URLSearchParams(location.search).get('from')==='lab';
 const chapter=(lab?'../ct1217-chapter6-3d/':'./')+'#teaLesson';
 const storage='lin6-form-p154-tea-v1';
 let launch=lab;
 try{launch=launch||sessionStorage.getItem('lin6-start-form')==='1';sessionStorage.removeItem('lin6-start-form')}catch(_){}
 $('exit').href=chapter;
 if(lab)$('exit').querySelector('span').textContent='实验室';
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const icon=id=>'<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#'+id+'"/></svg>';
 const petals='<span><i class="flower"></i>红花</span><span><i class="leaf"></i>金叶</span>';
 const rims='<span><i class="red"></i>一头</span><span><i class="green"></i>另一头</span>';
 const msg=(t,clips=[505,7],auto=true)=>voice.line(t,clips,auto);
 const book=[1,4],fault=[0,2];
 let mode='',lock=false,running=false,anim=0,drag=null,rest=home,peek=false,round=0,proof=null;
 const draw=()=>studio.render(v);
 function resize(){studio.resize();draw()}
 function stop(){
   cancelAnimationFrame(anim);running=false;drag=null;lesson.removeAttribute('aria-busy')
 }
 function on(id,t,fn,cls='cta',parent=actions){
   const b=document.createElement('button');b.id=id;b.innerHTML=t;b.type='button';b.className=cls;
   b.onclick=fn;parent.appendChild(b);return b
 }
 function go(t,fn){return on('go',t+icon('arrow'),fn,'cta gold')}
 function tool(t,fn){
   extra.hidden=false;extra.disabled=false;extra.innerHTML=t;extra.onclick=fn
 }
 function heading(a,b,note=''){
   $('question').innerHTML=a+'<em>'+b+'</em>';legend.innerHTML=note
 }
 function tip(t,key='turn'){$('tip').innerHTML=icon(key)+t}
 function setup(name,num,label,fixed=false){
   stop();voice.stop();mode=name;lock=fixed;
   $('pour')?.remove();$('nextTube')?.remove();
   lesson.dataset.mode=name;lesson.dataset.act=fixed?'tap':'orbit';
   lesson.toggleAttribute('data-lock',fixed);$('phase').textContent=label;$('step').textContent='0'+num+' / 05';
   document.querySelectorAll('#progress i').forEach((el,i)=>el.classList.toggle('lit',i<num));
   $('reset').hidden=fixed;extra.hidden=true;extra.disabled=false;
   actions.replaceChildren();legend.replaceChildren();
   stage.setAttribute('aria-label',fixed?'观察纸片，也可以用下面的按钮选择。':'拖动旋转，方向键也能旋转，按数字零复位。');
   tip('拖动旋转');
   Object.assign(v,{pour:0,spinLid:0,quiz:null,repair:false,all:false,grab:null,over:-1,hole:false,trace:false,plain:false,neutral:false,focus:''})
 }
 function model(pair,p,cam){
   rest=cam;Object.assign(v,{pair,p,cam});
 }
 function disable(){
   voice.stop();
   for(const b of actions.querySelectorAll('button,input'))b.disabled=true;
   extra.disabled=true
 }
 function play(time,fn,end=()=>{}){
   stop();running=true;lesson.setAttribute('aria-busy','true');
   const start=performance.now();
   function tick(t){
     const q=reduce.matches?1:clamp((t-start)/time);
     fn(q*q*(3-2*q));draw();
     if(q<1)anim=requestAnimationFrame(tick);
     else{running=false;lesson.removeAttribute('aria-busy');end();draw()}
   }
   tick(start)
 }
 function between(cam,to,q){
   return cam.map((a,i)=>q===1?to[i]:a+q*atan2(sin(to[i]-a),cos(to[i]-a)))
 }
 function move(p,cam,ms=700,after=()=>{}){
   const old=v.p,from=v.cam;
   rest=cam;
   play(ms,t=>{
     v.cam=between(from,cam,t);v.p=mix(old,p,t);
     if(t===1)v.p=p;
     if(mode==='strip'||mode==='overlap'||mode==='sample')sync()
   },after)
 }
 function look(end){
   const front=end===0;
   if(v.pour){v.pour=0;$('pour').textContent='倒一倒'}
   peek=!front;
   extra.textContent=front?'看金叶':'看红花';
   move(1,front?home:other,820)
 }
 function flipButton(){
   peek=v.cam[1]>0;
   tool(peek?'看红花':'看金叶',()=>{if(!running)look(peek?0:1)})
 }
 function begin(auto=true){
   setup('meet',1,'从实物看起');model(book,1,home);
   heading('拆开山茶盒，','有几片三角形？',petals);
   msg('这只茶盒是三棱柱。转到另一头看看，拆开后会有几片三角形的纸？',[8,9],auto);
   flipButton();
   for(let i=1;i<=3;i++)on('pick'+i,i+' 片',()=>{
     if(i!==2){
       v.focus=i===1?'ends':'sides';
       $('pick'+i).classList.add('retry');
       if(i===1){
         msg('一眼只看见一片。把盒子转过来，这一头的形状也要算上。',[506,115]);
         look(peek?0:1)
       }else{
         msg('三个长方形围着盒身。只数两头的三角形，再选一次。',[505,9]);
         move(1,[-.44,-.47,1.75])
       }
       return
     }
     openStrip()
   },'answer');
   resize()
 }
 function slider(low,high,left,right,aria,apply,settle){
   const row=document.createElement('div');row.className='adjust';actions.appendChild(row);
   function seek(value){
     stop();voice.stop();
     const start=v.p,from=v.cam;
     const time=400+Math.abs(value-start)/(high-low)*(low===0?2260:880);
     play(time,q=>apply(q===1?value:mix(start,value,q),from,q),settle)
   }
   on('open',left,()=>seek(low),'',row);
   const bar=document.createElement('input');bar.id='height';bar.type='range';bar.min=low*1000;bar.max=high*1000;
   bar.setAttribute('aria-label',aria);bar.step=1;row.appendChild(bar);
   bar.oninput=()=>{stop();voice.stop();apply(+bar.value/1000,null,1);draw()};
   bar.onchange=settle;
   on('close',right,()=>seek(high),'',row);
   sync()
 }
 function sync(){
   const bar=$('height');if(!bar)return;
   const n=clamp((v.p*1000-(+bar.min))/(bar.max-bar.min));
   bar.value=Math.round(v.p*1000);
   bar.setAttribute('aria-valuetext','合起 '+Math.round(n*100)+'%');
   bar.style.setProperty('--pos',n*100+'%')
 }
 function openStrip(){
   setup('strip',1,'拆开茶盒');
   heading('两个三角形，','各管哪一头？',petals);
   msg('对，先掀开两头。',[502]);
   v.trace=true;
   tip('拖动滑杆','slideIcon');
   slider(0,1,'展开','折起','折叠山茶盒',(p,from,q)=>{
     v.p=p;rest=between(turn,home,p);
     v.cam=from?between(from,rest,q):rest;
     sync()
   },stripExplain);
   go('换张纸试试',testFlat);resize();
   const from=v.cam;
   play(2860,q=>{v.p=1-q;rest=v.cam=between(from,turn,q);sync()},stripExplain)
 }
 function stripExplain(){
   if(v.p===0){
     heading('两片三角形，','分在左右',rims);
     msg('看中间的长方形。红花接在右边，金叶接在左边。折回去，它们正好各封一头。',[44,115])
   }else if(v.p===1){
     heading('一头一片，','恰好封住',petals);
     msg('长方形围成盒身。两个大小、形状都相同的三角形，分别封住两头。',[115])
   }else{
     heading('盯住两种颜色，','慢慢折',rims);
     msg('沿着红线走一圈，再沿着青线走一圈。它们合起来会围出两个口。',[44,115])
   }
 }
 function testFlat(){
   setup('guess',2,'换一种接法',true);model(fault,0,flat);
   heading('这样接，','两头都能封住吗？',petals);
   tip('先想象，再折','eye');
   msg('三个一样大的长方形，配两片相同的等边三角形。盖子都接在上边，折起来能封住两头吗？',[8,9]);
   on('yes','能封住',()=>testFold(true),'answer');
   on('no','不能',()=>testFold(false),'answer');
   tool('看刚才那张',()=>{
     const before=v.pair===fault;
     model(before?book:fault,0,before?turn:flat);
     extra.textContent=before?'回到这张':'看刚才那张';
     heading(before?'刚才的接法，':'这样接，',before?'一左一右':'两头都能封住吗？',petals);
     $('yes').disabled=$('no').disabled=before;
     msg(before?'刚才的纸带竖着放，两片盖子一左一右。点回到这张，再判断。':'现在的纸带横着放。看两个三角形接在哪里。',[115]);resize()
   });
   resize()
 }
 function testFold(yes){
   setup('tube',2,'先围盒身');v.trace=true;
   heading('三片长方形，','先围成盒身',rims);
   msg('盯着纸带上边的三条红线。折起来，它们围成了一个什么形状？',[505,7]);
   go('合上红花',()=>{
     disable();
     heading('红花先盖，','再看金叶',petals);
     msg('转过去，合上红花。',[507]);
     move(wrap,[PI,-.86,0],1450,()=>move(first,north,1100,()=>predict(yes)))
   }).disabled=true;
   resize();move(wrap,[0,-.86,.03],1740,()=>{
     $('go').disabled=false;heading('三条红边，','围成同一个口',rims)
   })
 }
 function predict(yes){
   setup('predict',2,'停一下，想一想');v.trace=true;
   heading('再折金叶，','会落到哪里？',petals);
   msg((yes?'你猜两头都能封住。':'你猜有一头封不住。')+'红花已经合上了。落下金叶，看看会发生什么。',[8,9]);
   on('stack','盖在红花上',()=>lower(true),'answer');
   on('away','盖住另一头',()=>lower(false),'answer');
   resize()
 }
 function lower(ok){
   disable();move(1,north,1450,()=>{
     setup('overlap',2,'两片重合');v.trace=true;
     tip('拖动滑杆掀盖','slideIcon');
     function note(){
       if(v.p===1){
         heading('金叶正好','盖住了红花',petals);
         msg((ok?'判断正确。':'注意，红花看不见了。')+'两片盖子叠在同一头。往左拖滑杆，掀开金叶找找红花。',[507,508])
       }else{
         heading('掀开金叶，','红花还在',petals);
         msg('金叶下面藏着红花。两片盖子，实际只封住了一个口。',[115])
       }
     }
     slider(first,1,'掀开','合上','单独掀开金叶盖',(p,from,q)=>{
       v.p=p;v.cam=from?between(from,north,q):north;sync()
     },note);
     go('看另一头',expose);
     note();resize()
   })
 }
 function expose(){
   disable();v.hole=true;v.trace=false;
   heading('转到另一头，','看看盒口',rims);
   function inspect(){
     setup('hole',2,'找出破绽');v.hole=true;
     heading('这头没有盖，','茶叶会漏出来','<span class="error">虚线围着空口</span>');
     msg('这头空着。五片纸一片也没少，可两片三角形都挤到了另一头。你能修好吗？',[505,7]);
     on('retry','重新折',testFlat);go('挪一片修好',repair);pourControl();
     resize()
   }
   const turnBox=()=>move(1,south,1500,inspect);
   if(v.p<1)move(1,north,610,turnBox);else turnBox()
 }
 function pourControl(){
   const sealed=fits(v.pair);
   const b=on('pour','倒一倒',()=>{
     if(running)return;
     if(v.pour){v.pour=0;v.cam=rest;b.textContent='倒一倒';draw();return}
     const from=v.cam,tilted=[-.68,.78,.82];
     msg(sealed?'看，金叶盖住了这一头。盒子倾斜，茶叶也留在里面。':'看虚线这里，茶叶漏出来了。两个三角形得各管一头。',[115]);
     if(reduce.matches){v.pour=.52;v.cam=tilted;b.textContent='放平';draw();return}
     b.disabled=true;
     play(3010,q=>{
       v.pour=q;
       const tilt=clamp(q/.16)*clamp((1-q)/.16);
       v.cam=between(from,tilted,tilt)
     },()=>{v.cam=from;v.pour=0;b.disabled=false})
   },'',$('tools'))
 }
 function repair(){
   setup('repair',3,'修好展开图',true);model(fault,0,flat);
   v.repair=true;v.options=[1,3,4,5];
   heading('红花不动，','金叶该移到哪？','<span>把金叶拖到虚线里</span>');
   tip('也可以点编号','slideIcon');
   stage.setAttribute('aria-label','金叶在右上角。位置一在上方中间，二、三、四在下方从左到右。');
   msg('只移动右上角的金叶。挑一处试试。能把两头都封住，就算修好了。',[509,7]);
   v.options.forEach((k,i)=>on('slot'+i,String(i+1),()=>place(k),'answer'));
   resize()
 }
 function place(k){
   if(running||!v.options.includes(k))return;
   disable();v.over=k;
   const slots=studio.geo.slots,delta=M.sub(slots[k].pt,slots[2].pt),start=v.grab||[0,0];
   // Rotate about the centre of the triangular flap when crossing to the far row.
   const fromOpposite=side(k)===1;
   play(590,q=>{
     v.grab=start.map((n,j)=>mix(n,delta[j],q));
     v.spinLid=fromOpposite?q*PI:0
   },()=>{
     v.spinLid=0;
     setup('placed',3,'动手验证',true);model([0,k],0,flat);
     heading('先别看答案，','把纸折起来',petals);
     msg('试着想象，哪三条边会围成一个口？再折起来，看看你选的位置。',[509,7]);
     on('choose','重新放',repair);go('折起验证',checkRepair);tip('看两片盖子','eye');
     resize()
   })
 }
 function checkRepair(){
   disable();v.trace=true;
   const ok=fits(v.pair),cam=ok?other:north;
   heading('把两头的边，','分别连起来',rims);
   msg(ok?'看红花。再看另一头的金叶。':'看看金叶跟着哪条边走。',[504]);
   move(wrap,[0,-.63,.15],1040,()=>move(first,ok?home:north,1220,()=>move(1,cam,1420,()=>{
     setup('verified',3,'折起验证');
     if(!ok){
       heading('还是同一头，','再挪一次',petals);
       msg('虽然往旁边挪了一格，金叶仍在纸带的上边。试着把它换到下边。',[506,115]);
       tool('看空口',()=>{v.hole=true;move(1,south,980)});
       go('再挪一次',repair)
     }else{
       heading('一头一片，','两头都封住了',petals);
       msg('这三个短边一样长，合起来围成同一个口。金叶接在下边的左、中、右都可以。',[502,504]);
       flipButton();
       on('repeat','再换一处',repair);go('同步训练',()=>quiz(0));pourControl()
     }
     resize()
   })))
 }
 // Net (3) is a vertical strip with end caps on opposite long sides of
 // the strip. Net (5) stays horizontal. Both use identical paper sizes.
 const diagrams=[
   [{pair:book,cam:turn,tag:'图（3）'},{pair:fault,cam:flat,tag:'图（5）'}],
   [{pair:[0,1],cam:[0,0,-PI/2],tag:'甲'},{pair:[0,5],cam:[0,0,-PI/2],tag:'乙'}],
   [{pair:[2,3],cam:flat,tag:'甲'},{pair:[4,5],cam:flat,tag:'乙'}],
   [{pair:[3,5],cam:turn,tag:'甲'},{pair:[2,4],cam:turn,tag:'乙'}]
 ];
 function quiz(n){
   round=n;
   setup('quiz',4,n?'同步训练 · 2':'同步训练 · 1',true);
   v.quiz=diagrams[n];
   heading(n?'换个方向，':'去掉花纹，',n?'哪张也能折？':'哪张能折成茶盒？',n?'<span>看两片三角形接在哪边</span>':'<span>课本第 154 页 · 练习 2</span>');
   tip('点图选择','eye');
   msg(n?'先找三个长方形排成的纸带。两个三角形分在两边，还是挤在同一边？':'回到课本。图三和图五，都有三个长方形、两个三角形。哪张能折成三棱柱？',[8,9]);
   v.quiz.forEach((o,i)=>on('net'+i,o.tag,()=>grade(i),'answer'));
   if(n)tool('换一组',()=>quiz(n%3+1));
   else tool('看提示',()=>msg('把三块长方形看成一条纸带。沿纸带的一边走，有几个三角形？另一边呢？',[505,7]));
   resize()
 }
 function grade(idx){
   const which=v.quiz[idx],ok=fits(which.pair);
   proof=which;
   setup('proof',4,round?'同步训练 · 2':'同步训练 · 1');
   model(which.pair,0,which.cam);v.plain=true;v.trace=true;
   heading(which.tag+'，','折起来看',rims);
   msg('看红边，再看青边。',[507]);
   tip('观察折痕','eye');
   const end=side(which.pair[1])<0?north:[PI,.97,2.88];
   const cam=ok?home:end;
   resize();
   move(wrap,between(which.cam,cam,.49),1150,()=>move(first,cam,1040,()=>move(1,cam,890,()=>{
     v.hole=!ok;
     const empty=side(which.pair[1])<0?south:[-.8,-1.12,1.68];
     if(ok){
       heading(which.tag+'，','两个口都封好了',rims);
       msg(round?'三角形可以接在不同的长方形上。只要分处纸带两边，就能分别封住两个口。':'图三的两个三角形一左一右，折起后各封一头。图五的两片都接在上边，会叠在一起。',[502,504]);
       tool('看另一头',()=>move(1,v.cam[1]>0?home:other,1060));
       on('summary','再看展开图',()=>unrollProof());
       go(round?'稍难一点':'下一题',()=>round?count():quiz(1))
     }else{
       heading(which.tag+'，','两片盖子重合','<span class="error">有一头没盖上</span>');
       msg('它们在纸带的同一边，都会折到同一个口上。去另一头看看，再回到展开图。',[507,508]);
       tool('掀开一片',()=>{
         if(running)return;
         const open=v.p===1;extra.textContent=open?'合上':'掀开一片';
         move(open?first:1,end,1020)
       });
       on('checkHole','看空口',()=>{extra.textContent='掀开一片';move(1,empty,1140)});
       go('再选一次',()=>quiz(round))
     }
     tip('拖动旋转');resize()
   })))
 }
 function unrollProof(){
   if(running)return;
   const toNet=v.p===1;
   $('summary').disabled=true;extra.disabled=true;
   move(toNet?0:1,toNet?proof.cam:home,1900,()=>{
     extra.disabled=toNet;
     $('summary').textContent=toNet?'折回去':'再看展开图';$('summary').disabled=false
   })
 }
 function count(){
   setup('count',5,'稍难一点',true);model([0,3],0,flat);v.plain=true;
   heading('两片都能挪，','共有几种接法？','<span>纸带固定 · 按位置计数</span>');
   msg('纸带不翻也不转。上边、下边各接一个等边三角形。按位置算，有几种接法？',[8,9]);
   tip('只看位置，不分颜色','eye');
   tool('分步看',()=>guide(0));
   for(const n of [3,6,9])on('ways'+n,n+' 种',()=>{
     if(n===9){catalog(0,true);return}
     $('ways'+n).classList.add('retry');
     msg(n===3?'三种是上面固定以后，下面能选的位置。上面那片也可以换位置。点分步看，试试看。':'你可能把上面三处和下面三处加在一起了。上面每选一处，下面还有几处可选？',[20,21])
   },'answer');
   resize()
 }
 function guide(n){
   setup('group',5,'分步计数',true);
   heading('上盖固定在','第'+(n+1)+'处','<b>下面可以选 3 处</b>');
   v.quiz=[3,4,5].map((k,j)=>({cam:flat,pair:[n,k],tag:['下方靠左','下方居中','下方靠右'][j]}));
   v.quiz.colored=true;
   msg(['上盖固定在左边，下面左、中、右都能接。看，这就是三种。','上面换到中间，下面又有三种。数一数，一共几种了？','上面放在右边，下面还是三种。一共有几组这样的三种？'][n],[115]);
   tip('每幅都能围成茶盒','eye');
   if(n)on('prev','上一组',()=>guide(n-1));
   if(n<2)go('上面换一处',()=>guide(n+1));else go('回去选答案',count);
   resize()
 }
 function catalog(n,done=false){
   setup('catalog',5,'九种接法',true);v.chosen=n;v.all=true;
   heading('上边有三处，','每处配三种','<b>3 × 3 ＝ 9 种</b>');
   tip('点任一张折起来','eye');
   stage.setAttribute('aria-label','九张展开图，按上方和下方三角形的位置排列。用方向键选图，回车折起。');
   if(done){
     try{localStorage.setItem(storage,'1')}catch(_){}
     msg('上面每选一处，下面都有三种选法。三乘三，九种。任选一张折起来吧。',[502,504])
   }else msg('同一行的上盖位置相同，同一列的下盖位置相同。看看还有哪张想折。',[115]);
   function highlight(k){
     v.chosen=(k+9)%9;$('foldPick').textContent='折第 '+(v.chosen+1)+' 张';
     draw()
   }
   tool('换一张',()=>highlight(v.chosen+1));
   on('nextTube','下一课 · 球筒',()=>{
     voice.stop();
     try{sessionStorage.setItem('lin6-start-form','1')}catch(_){}
     location.href='./ball-tube.html'+(lab?'?from=lab':'')
   },'',$('tools'));
   on('redo','再来一次',()=>begin());
   on('foldPick','折第 '+(n+1)+' 张',()=>sample(v.chosen));
   actions.insertAdjacentHTML('beforeend','<a class="cta gold" href="'+chapter+'" id="back">回到'+(lab?'实验室':'第六章')+icon('arrow')+'</a>');
   resize()
 }
 function sample(n){
   setup('sample',5,'验证接法');
   const top=Math.floor(n/3),bottom=n%3;
   model([top,bottom+3],0,flat);v.trace=true;
   heading('第 '+(n+1)+' 张，','折给你看','<span>上方第 '+(top+1)+' 处 · 下方第 '+(bottom+1)+' 处</span>');
   tip('拖动旋转');
   msg('红花和金叶都接在你选的位置上。左右转一转，两头是不是各有一片？',[44,115]);
   slider(0,1,'展开','折起','折叠这张展开图',(p,from,q)=>{
     v.p=p;rest=between(flat,home,p);v.cam=from?between(from,rest,q):rest;sync()
   },()=>{});
   go('看九张',()=>catalog(n));resize();
   move(1,home,2350)
 }
 function local(e){
   const {left,top}=stage.getBoundingClientRect();return [e.clientX-left,e.clientY-top]
 }
 function target(pt){
   const g=studio.geo;
   return v.options.find(k=>within(pt,g.slots[k].poly)||dist(pt,g.slots[k].pt)<Math.max(g.unit*.25,16))??-1
 }
 function tap(pt){
   const g=studio.geo;
   if(mode==='repair'){
     const k=target(pt);if(k>=0)place(k)
   }
   if(mode==='quiz'||mode==='catalog'){
     const i=g.cards.findIndex(({x,y,w,h})=>abs(pt[0]-x)<w/2&&abs(pt[1]-y)<h/2);
     if(i>=0){if(mode==='quiz')grade(i);else sample(i)}
   }
 }
 function orbit(yaw,pitch){
   v.cam=[yaw,clamp(pitch,-1.55,1.55),v.cam[2]];draw()
 }
 function reset(){
   if(lock||running)return;
   if(v.pour){v.pour=0;$('pour').textContent='倒一倒'}
   if(mode==='meet'){look(0);return}
   move(v.p,rest,480)
 }
 $('reset').onclick=reset;
 stage.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0||e.target.closest('button')||running)return;
   if(v.pour){v.pour=0;$('pour').textContent='倒一倒'}
   const pt=local(e),g=studio.geo;
   let kind=lock?'tap':'orbit';
   if(mode==='repair'&&(within(pt,g.faces[4])||dist(pt,g.centers[4])<26)){
     kind='move';voice.stop()
   }
   drag={id:e.pointerId,start:pt,kind,cam:v.cam,moved:false};stage.setPointerCapture(e.pointerId)
 });
 stage.addEventListener('pointermove',e=>{
   if(!drag||e.pointerId!==drag.id)return;
   const pt=local(e),d=M.sub(pt,drag.start);
   if(dist(pt,drag.start)>4)drag.moved=true;
   if(!drag.moved)return;
   if(drag.kind==='orbit'){
     const [yaw,pitch,s]=drag.cam;
     orbit(yaw-(d[0]*cos(s)+d[1]*sin(s))*.012,pitch-(-d[0]*sin(s)+d[1]*cos(s))*.011)
   }
   if(drag.kind==='move'){
     v.grab=d;v.over=target(pt);
     if(v.over<0)v.over=target(M.add(studio.geo.centers[4],d));
     draw()
   }
 });
 stage.addEventListener('pointerup',e=>{
   if(!drag||drag.id!==e.pointerId)return;
   const {kind,moved}=drag,pt=local(e);drag=null;
   if(kind==='move'){
     const k=target(pt);
     if(k>=0||v.over>=0)place(k>=0?k:v.over);
     else{v.grab=null;v.over=-1;draw();msg('让金叶的中心落在虚线三角形里。也可以直接点一个编号。',[505,7],false)}
   }else if(!moved)tap(pt)
 });
 function cancelDrag(){if(drag){drag=null;v.grab=null;v.over=-1;draw()}}
 stage.addEventListener('pointercancel',cancelDrag);stage.addEventListener('lostpointercapture',cancelDrag);
 stage.addEventListener('keydown',e=>{
   if(e.target!==stage||running)return;
   if(v.pour){v.pour=0;$('pour').textContent='倒一倒'}
   if(mode==='catalog'){
     if(e.key==='Enter'){e.preventDefault();sample(v.chosen);return}
     const dx={ArrowUp:-3,ArrowDown:3,ArrowLeft:-1,ArrowRight:1}[e.key];
     if(dx){e.preventDefault();v.chosen=(v.chosen+9+dx)%9;$('foldPick').textContent='折第 '+(v.chosen+1)+' 张';draw()}
     return
   }
   if(lock)return;
   if(e.key==='0'){reset();return}
   const [yaw,pitch]=v.cam,d={ArrowLeft:[.21,0],ArrowRight:[-.21,0],ArrowUp:[0,.18],ArrowDown:[0,-.18]}[e.key];
   if(d){e.preventDefault();orbit(yaw+d[0],pitch+d[1])}
 });
 begin(launch);
 window.addEventListener('resize',resize);window.addEventListener('pageshow',resize);
 if(window.ResizeObserver)new ResizeObserver(resize).observe(stage)
})();
