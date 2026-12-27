(()=>{
 'use strict';
 const $=id=>document.getElementById(id),S=Lantern,M=NetFold;
 const {clamp,add:plus,examples,look}=M;
 const front=[.69,.48],flat=[0,0],mix=(a,b,t)=>a+(b-a)*t;
 const {PI,abs,hypot,sin,cos,atan2}=Math;
 const lesson=$('lesson'),stage=$('stage'),extra=$('extra'),actions=$('actions'),legend=$('legend');
 const studio=S.make(stage),voice=makeLinNarrator(),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const lab=new URLSearchParams(location.search).get('from')==='lab';
 const back=(lab?'../ct1217-chapter6-3d/':'./')+'#netLesson',key='lin6-form-p155-nets-v1';
 let launch=lab;
 try{launch=launch||sessionStorage.getItem('lin6-start-form')==='1';sessionStorage.removeItem('lin6-start-form')}catch(_){}
 $('exit').href=back;
 if(lab)$('exit').querySelector('span').textContent='实验室';
 const icon=id=>'<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#'+id+'"/></svg>';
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
   if(raf)cancelAnimationFrame(raf);raf=0;busy=false;drag=null;lesson.removeAttribute('aria-busy');
   if(mode==='pinFold'&&extra.textContent==='停一下')extra.textContent='继续折'
 }
 function setup(id,n,section,action='orbit'){
   stop();voice.stop();stage.querySelectorAll('.more').forEach(e=>e.remove());mode=id;kind=action;
   extra.hidden=true;extra.disabled=false;extra.onclick=null;
   $('reset').hidden=kind!=='orbit';
   actions.replaceChildren();legend.replaceChildren();
   lesson.dataset.mode=id;lesson.toggleAttribute('data-lock',kind!=='orbit');
   $('phase').textContent=section;$('step').textContent=n<=3?'基础 '+n+' / 3':'选看';
   document.querySelectorAll('#progress i').forEach((el,j)=>{el.hidden=false;el.classList.toggle('lit',j<n)});
   stage.tabIndex=kind==='orbit'?0:-1;
   stage.setAttribute('aria-label',kind==='orbit'?'拖动或用方向键旋转，按数字零复位。':'观察图形，用下面的按钮操作。');
   tip(kind==='orbit'?'拖动旋转':'观察图形',kind==='orbit'?'turn':'eye')
 }
 const seen=new Set(),letters='ABCD';
 let sync=()=>{},onSelect,library,last=0;
 const home=()=>{voice.stop();location.href=back};
 function nextCase(){
   voice.stop();
   try{sessionStorage.setItem('lin6-start-form','1')}catch(_){}
   location.href='./racket-case.html'+(lab?'?from=lab':'')
 }
 function placed(model,cam=front,p=1,data={}){
   v={model,cam,p,...data};rest=cam;sync=()=>{};onSelect=null
 }
 function paper(data,select){
   v={sheet:true,...data};onSelect=select;sync=()=>{}
 }
 function pan(to,ms=600,amount=v.p,done=()=>{}){
   stop();const old=v.p,src=v.cam,begin=performance.now();
   const delta=(to[0]-src[0]+PI*9)%(2*PI)-PI;
   busy=true;lesson.setAttribute('aria-busy','true');
   function tick(now){
     const t=reduce.matches?1:clamp((now-begin)/ms),r=t*t*(3-2*t);
     v.p=t===1?amount:mix(old,amount,r);
     v.cam=t===1?to:[src[0]+delta*r,mix(src[1],to[1],r)];
     sync();draw();
     if(t<1)raf=requestAnimationFrame(tick);
     else{stop();done();draw()}
   }
   raf=requestAnimationFrame(tick)
 }
 const more=(id,label,fn)=>add(id,label,fn,'more',$('tools'));
 function slider(cam,finish=()=>{},step=false){
   rest=cam;
   const row=document.createElement('div');row.className='adjust';actions.appendChild(row);
   function move(end){
    voice.stop();v.hole=false;
    pan(end?cam:flat,300+abs(end-v.p)*2260,end,()=>finish(end));
    if(mode==='pinFold'&&extra.textContent==='继续折')extra.textContent='停一下'
   }
   add('open','展开',()=>move(0),'',row);
   const input=document.createElement('input');
   input.id='height';input.type='range';input.min=0;input.max=100;
   input.setAttribute('aria-label','沿着共边折叠');row.appendChild(input);
   add('close','合拢',()=>move(1),'',row);
   sync=()=>{
    input.value=Math.round(100*v.p);
    input.setAttribute('aria-valuetext','折叠 '+input.value+'%');
    input.style.setProperty('--pos',input.value+'%')
   };
   input.oninput=()=>{
    stop();voice.stop();v.hole=false;v.p=+input.value/100;
    v.cam=cam.map(x=>x*v.p);sync();draw()
   };
   input.onchange=()=>finish(v.p);sync();
   tool('停一下',()=>{if(busy){stop();extra.textContent='继续折'}else{extra.textContent='停一下';move(v.p>=.999?0:1)}});
   return move
 }
 function chooseN(k){
   if(k!==3){
    $('count'+k).classList.add('rethink');
    say(k===6?'六个是整盏灯的面数。把手指放在亮点上，只看能碰到手指的面。':'从上面的正方形开始数。左边和右边各有一块，再找找亮点上还有第四块吗？',[505,115]);
    pan(front);return
   }
   setup('unfold',1,'沿棱展开');placed(M.cross,front,1,{vertex:true,mark:[0,2,3]});
   heading('一个顶点，','三个面相遇','<span>看亮点旁的 1、3、4 号面</span>');
   say('看亮点周围，上面、前面、右面，共三个面。沿棱剪开，留下相连的边，再把方灯摊平。六个正方形一样大。',[502,504]);
   const move=slider(front);
   tool('回看方灯',()=>lamp());
   next('试着选',quiz);resize();pan(flat,2350,0)
 }
 function lamp(auto=true){
   setup('lamp',1,'先看顶点');placed(M.cross,front,1,{vertex:true,festive:true});
   heading('看这盏方灯，','几个面碰在亮点？','<span><i class="dot"></i>只看这一个顶点</span>');
   say('这盏方灯的灯身是正方体，有六个相同的正方形面。先只看亮点，数数有几个面在这里相遇。',[8,9],auto);
   try{if(localStorage.getItem(key)==='1'){
     const at=Number(localStorage.getItem(starKey))||0;
     more('pinStart',at>0&&at<3?'接着找星点':'选做 · 找星点',()=>findStar(at>0&&at<3?at:0))
   }}catch(_){}
   ;[3,4,6].forEach(k=>choice('count'+k,k+' 个',()=>chooseN(k)));resize()
 }
 function quiz(){
   setup('quiz',2,'教材第 3 题','quiz');
   paper({list:examples,tried:seen},check);
   heading('哪张纸能','折成正方体？','<span>六个面不重叠，也不留空</span>');
   say('四张纸都有六格。先看有没有四格围着同一个点，再想象把它折起来。选一张，看看会发生什么。',[8,9]);
   tip('点一张纸','eye');
   examples.forEach((_,i)=>choice('net'+i,letters[i],()=>check(i)));
   tool('回看顶点',()=>chooseN(3));
   if(seen.has(2))more('continue','找相对面',pair);
   resize()
 }
 function blocked(model,block,label,retry,fix=false){
   setup('blocked',fix?4:2,fix?'移动后检查':'查顶点','static');
   paper({model,block,moved:fix});
   heading(label+'有四格','围住同一点','<span class="hot">正方体的顶点只接三个面</span>');
   tip('看红色的四格','eye');
   say('沿着相连的边折，红色四格的公共点分不开。这里会有四个面挤在同一个顶点，正方体的顶点只能接三个面。',[505,115]);
   add('again','看方灯',()=>lamp());next('再选一次',retry);resize()
 }
 function check(k){
   seen.add(k);
   const m=examples[k];
   if(!m.tree){blocked(m,[2,2],'图 A ',quiz);return}
   if(m.valid){valid(m,2,'图 C ',quiz,pair);return}
   setup('overlap',2,'检查重叠');placed(m,flat,0);
   const cam=look(m.whole[m.late].n),dup=m.double.map(i=>i+1).join('、');
   function explain(part){
    const open=part<.99;
    heading('图 '+letters[k]+' 的'+(open?'两格':'两个面'),open?'会落在哪里？':'叠在了一起','<span class="hot">'+dup+' 号面</span>');
    if(v.hole)heading('翻到另一面，','这里少了一块','<span>虚线围着缺口</span>')
   }
   explain(0);
   say('看金色和橙色两格。让橙色这一格最后落下，看看它要盖在哪里。',[505,115]);
   const move=slider(cam,explain);
   function inspect(){
    voice.stop();const lift=v.p>.87&&!v.hole;
    v.hole=false;const p=lift?.7:1;
    extra.textContent=lift?'合上这一格':'掀开一格';
    explain(p);
    say(lift?'先掀开橙色这一格。它下面已经有了一个面。再合上试试。':dup+' 号面叠在同一个位置。翻到另一边，还能看到一个缺口。',[505,115]);
    pan(cam,960,p,()=>explain(p))
   }
   tool('掀开一格',inspect);
   more('missing','看缺口',()=>{
     voice.stop();v.hole=true;extra.textContent='看重叠';
     say('虚线这里没有盖上。从缺口能看到盒子里面。六格纸叠了两格，只盖住五个位置。',[505,115]);
     explain(1);pan(look(m.missing),1100,1)
   });
   next('再选',quiz);resize();
   pan(cam,1750,.7,()=>{
     heading('先停一下，','下面已有一面','<span>点「合上这一格」检查</span>');
     extra.textContent='合上这一格'
   })
 }
 function valid(model,n,label,retry,fn){
   setup('valid',n,n===2?'检查六个面':'修好了');
   placed(model,flat,0);
   heading(label+'正合适，','六面各占一处','<span>把它转一圈，查看背面</span>');
   say(n===2?'中间四格围成一圈。上边的一格封住顶部，下边的一格封住底部。六个面刚好合上，没有重叠。':'把橙色的一格移到乙，它就能封住原来的缺口。再转过去看看，六个面各占一个位置。',[502,504]);
   if(n===4)v.mark=[1];
   const cam=n===2?front:[2.48,.47];slider(cam);
   tool(n===2?'看其他图':'再挪一次',retry);
   next(n===2?'找对面':'完成',fn);
   resize();pan(cam,2350,1)
 }
 function pair(){
   setup('pair',3,'找相对面','static');
   placed(examples[2],flat,0,{mark:[1]});
   heading('折好后，','谁与 2 号面相对？','<span>相对的两个面没有公共棱</span>');
   say('看横排的四个面。让它们围成一圈。和二号面正对着，中间隔着盒子的是几号面？',[8,9]);
   tip('先在心里折一折','eye');tool('回看图 C',()=>check(2));
   [4,5,6].forEach(k=>choice('face'+k,k+' 号面',()=>opposite(k-1)));resize()
 }
 function opposite(i){
   const m=examples[2],ok=i===m.opposite(1);
   setup(ok?'done':'neighbour',3,ok?'基础完成':'看公共棱');
   placed(m,flat,0,{mark:[1,i]});
   let turn=false;
   const cam=ok?[-1.13,.32]:i===4?[-2.34,.31]:[-1.12,-.76];
   if(!ok){
     heading('2 和 '+(i+1)+' 号面','共用一条棱','<span>它们相邻</span>');
     say(i===4?'横着的一排围成一圈，最左和最右两格正好接上。二号和五号会碰到一起。':'六号面封住底部，和四周的每个面都挨着。它和二号面也共用一条棱。',[505,115]);
     slider(cam);tool('回到平面',()=>pan(flat,950,0));next('再试试',pair)
   }else{
     heading('2 和 4 号面','隔着盒子相对','<span class="gold">2 号面</span><span class="mint">4 号面</span>');
     say('横排围成一圈。二号和四号相对，三号和五号相对。再看上下，一号和六号也相对。点翻面，看看二号的背后。',[502,504]);
     try{localStorage.setItem(key,'1')}catch(_){}
     tool('翻面',()=>{turn=!turn;extra.textContent=turn?'看 2 号':'看 4 号';pan(turn?[1.13,.32]:cam,1120,1)});
     more('flat','看展开图',()=>{turn=false;extra.textContent='看 4 号';pan(flat,1350,0)});
     add('back','下一课',nextCase);add('pinStart','找星点',()=>findStar());next('试试挪一格',repair);
     more('album','图鉴',catalog);tip('转动')
   }
   resize();pan(cam,1980,1)
 }
 function repair(){
   setup('repair',4,'选做 · 挪一格','repair');
   paper({model:examples[3],repair:true},testMove);
   heading('只挪橙色格，','放哪儿能折好？','<span>把图 D 改成展开图</span>');
   say('图 D 上面的两格会叠在一起。只挪动橙色这一格，把它放在甲、乙、丙中的哪一个空位，才能折成正方体？',[8,9]);
   tip('点空位试试看','eye');tool('看图 D',()=>check(3));
   Array.from('甲乙丙').forEach((k,i)=>choice('slot'+i,k,()=>testMove(i)));resize()
 }
 function testMove(i){
   const m=M.repairs[i];
   if(!m.valid){blocked(m,i===0?[1,1]:[1,2],'移到'+'甲乙丙'[i]+'，',repair,true);return}
   valid(m,4,'移到乙，',repair,()=>{
     setup('fixed',4,'变式完成');placed(m,[2.49,.48],1,{mark:[1]});
     heading('同样六格，','位置决定能否合上','<span>挪一格，再检查顶点和重叠</span>');
     say('以后看到展开图，先查有没有四格围着一个点，再折一折，检查每个面有没有自己的位置。',[502,504]);
     add('home','回到目录',home);add('album','图鉴',catalog);next('找星点',()=>findStar());tool('再试一次',repair);resize()
   })
 }
 function catalog(){
   setup('catalog',5,'图鉴 · 不用背','catalog');
   library=library||M.enumerate().filter(m=>m.valid);
   paper({list:library},explore);
   heading('十一种展开图，','挑一张折折看','<span>旋转或翻面后相同的只算一种</span>');
   say('这些纸样都能折成正方体。选自己好奇的一张，先猜一对相对面，再把它合起来验证。不用背。',[505,7]);
   tip('点图，或用左右键换图','eye');
   const pick=add('pick','折第 '+(last+1)+' 张',()=>explore(last));
   function cycle(step){last=(last+step+library.length)%library.length;pick.textContent='折第 '+(last+1)+' 张'}
   add('cycle','换一张',()=>cycle(1));next('回到目录',home);
   tool('试试挪一格',repair);stage.tabIndex=0;resize()
 }
 function explore(i){
   setup('explore',5,'图鉴 · 第 '+(i+1)+' 张');last=i;
   const m=library[i];placed(m,flat,0);
   const pairs=m.cells.map((_,j)=>[j,m.opposite(j)]).filter(([j,k])=>j<k);
   let n=-1;
   function view(){
    n=(n+1)%3;const [j,k]=pairs[n];v.mark=[j,k];
    heading((j+1)+' 号和 '+(k+1)+' 号','是相对面','<span>展开后再看看这两格</span>');extra.textContent='下一对';
    pan(look(m.whole[j].n),1300,1)
   }
   heading('先选一个面，','猜谁在对面','<span>拖动滑杆验证</span>');
   say('拖动滑杆慢慢折，停在任意位置都可以转动。点看相对面能逐对核对。',[44,115]);
   slider(front);tool('看相对面',view);more('another','下一张',()=>explore((i+1)%library.length));
   next('图鉴',catalog);resize()
 }
 // A paper corner may belong to one, two or three faces. Let the child
 // predict it on the sheet, then check by folding the very same sheet.
 const starKey='lin6-form-p155-star-v1';
 function starProgress(n,phase){
   $('step').textContent='选做 '+(n+1)+' / '+StarPins.tasks.length;
   $('phase').textContent=phase;
   document.querySelectorAll('#progress i').forEach((el,i)=>{
     el.hidden=i>=StarPins.tasks.length;el.classList.toggle('lit',i<=n)
   })
 }
 function findStar(n=0,auto=true){
   const task=StarPins.tasks[n],two=task.answer.length===2;
   setup('stars',4,'找顶点','stars');
   starProgress(n,['跟住一个角','同时找两点','阶梯形纸样'][n]);
   const stars={task,ids:[],checked:false,peek:false};
   placed(task.model,flat,0,{stars});
   const prompt=two?'哪两点和金星重合？':'哪一点和金星重合？';
   function ask(){
     const selected=stars.ids.length?'已选'+task.name(stars.ids)+'，再点一个':'可点图上的字，也可选下方答案';
     heading('合灯后，',prompt,'<span class="pin-live">'+selected+'</span>')
   }
   ask();tip('先想，再折','eye');
   const positions=[task.star,...task.pins].map((p,i)=>['金星','甲','乙','丙'][i]+'在'+(p.face+1)+'号面'+['左上','右上','右下','左下'][p.corner]+'角');
   stage.setAttribute('aria-label',positions.join('，')+'。'+prompt);
   tool('看提示',()=>{
     stars.peek=!stars.peek;extra.textContent=stars.peek?'收起提示':'看提示';
     say(stars.peek?task.story.hint:task.story.text,[44,115]);draw()
   });
   more('backNet','回看基础',()=>lamp());
   task.choices.forEach((group,i)=>choice('pickPin'+i,task.name(group),()=>verifyStar(n,group)));
   onSelect=i=>{
    if(i<0||i>2)return;
    const ids=stars.ids;
    if(ids.includes(i))ids.splice(ids.indexOf(i),1);else ids.push(i);
    if(ids.length===task.answer.length){verifyStar(n,ids.slice().sort());return}
    ask();draw()
   };
   say(task.story.text,[8,9],auto);resize()
 }
 function verifyStar(n,ids){
   const task=StarPins.tasks[n],ok=task.solve(ids),wrong=ids.find(j=>!task.match[j]);
   setup('pinFold',4,'追踪顶点');
   starProgress(n,'折起来验证');
   const stars={task,ids,checked:true,peek:false};
   placed(task.model,flat,0,{stars});
   heading('跟着'+task.name(ids)+'，',ids.length>1?'看它们落在哪儿':'看它落在哪儿','<span>沿着共边，慢慢合上</span>');
   tip('可拖动滑杆','slideIcon');
   say('看选中的点。它们会跟着纸面一起动。',[44,115],false);
   let checked=false;
   function finish(p){
     if(p<.99999)return;
     if(checked)return;
     checked=true;
     if(!ok){
       const letter='甲乙丙'[wrong];
       starProgress(n,'再想一步');
       heading(letter+'和金星','落在不同顶点','<span class="hot">展开看看'+letter+'在哪个角</span>');
       say(task.story.misses[wrong],[505,115]);
       next('再选一次',()=>findStar(n))
     }else{
       starProgress(n,'找到了');
       const faces=task.faces.map(i=>i+1).sort().join('、');
       heading(task.name(ids)+'和金星','合在同一顶点','<span class="gold">'+faces+' 号面在这里相遇</span>');
       say(task.story.win,[502,504]);
       try{
         const prev=Number(localStorage.getItem(starKey))||0;
         localStorage.setItem(starKey,String(Math.max(prev,n+1)))
       }catch(_){}
       next(n===2?'点亮方灯':'换张纸',()=>n===2?litLamp(task):findStar(n+1))
     }
     tool('再看一遍',()=>verifyStar(n,ids));
     tip('展开对照','slideIcon')
   }
   slider(task.cam,finish);
   // Keep the slider functional during playback, including when it is paused.
   const resume=()=>{pan(task.cam,Math.max(280,2550*(1-v.p)),1,()=>finish(1));extra.textContent='停一下'};
   tool('停一下',()=>{if(busy){stop();extra.textContent='继续折'}else resume()});
   resize();resume()
 }
 function litLamp(task){
   setup('litLamp',5,'星扣完成');
   starProgress(2,'方灯点亮');
   placed(task.model,task.cam,1,{stars:{task,ids:task.answer,checked:true},festive:true});
   heading('三面相遇，','星扣合上了','<span>先找公共棱，再看它的两端</span>');
   say('数面、找棱、认顶点。纸上分开的几个角，折起来能合成一个顶点。换一张展开图，也用得上这个方法。',[502,504]);
   add('reviewPin','再练一次',()=>findStar());
   add('album','图鉴',catalog);
   next('下一课',nextCase);resize()
 }
 function reset(){if(kind==='orbit')pan(v.p===0?flat:rest,460)}
 $('reset').onclick=reset;
 function orbit(a,b){v.cam=[atan2(sin(a),cos(a)),Math.max(-1.54,Math.min(b,1.54))];draw()}
 stage.onpointerdown=e=>{
   if(e.target.closest('#tools')||e.button!==0||kind==='static')return;
   stop();drag={id:e.pointerId,x:e.clientX,y:e.clientY,cam:v.cam};stage.setPointerCapture(e.pointerId)
 };
 stage.onpointermove=e=>{
   if(!drag||e.pointerId!==drag.id||kind!=='orbit')return;
   orbit(drag.cam[0]-(e.clientX-drag.x)*.012,drag.cam[1]-(e.clientY-drag.y)*.012)
 };
 stage.onpointerup=e=>{
   if(!drag||e.pointerId!==drag.id)return;
   if(onSelect&&hypot(e.clientX-drag.x,e.clientY-drag.y)<24){
     const r=stage.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
     const box=studio.geo.find(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h);
     if(box)onSelect(box.k)
   }
   drag=null
 };
 stage.onlostpointercapture=stage.onpointercancel=()=>drag=null;
 stage.onkeydown=e=>{
   if(e.target!==stage)return;
   if(mode==='catalog'){
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();last=(last+(e.key==='ArrowRight'?1:10))%11;$('pick').textContent='折第 '+(last+1)+' 张'}
    if(e.key==='Enter')explore(last);return
   }
   if(kind!=='orbit')return;
   const delta={ArrowUp:[0,.2],ArrowDown:[0,-.2],ArrowLeft:[.2,0],ArrowRight:[-.2,0]}[e.key];
   if(delta){stop();e.preventDefault();orbit(v.cam[0]+delta[0],v.cam[1]+delta[1])}
   if(e.key==='0')reset()
 };
 const route=new URLSearchParams(location.search);
 if(route.get('part')==='stars'){
   let at=0;
   if(route.has('resume'))try{
     const n=Number(localStorage.getItem(starKey));
     if(n===1||n===2)at=n
   }catch(_){}
   findStar(at,launch)
 }else lamp(launch);
 addEventListener('resize',resize);addEventListener('pageshow',resize);
 if(window.ResizeObserver)new ResizeObserver(resize).observe(stage)
})();
