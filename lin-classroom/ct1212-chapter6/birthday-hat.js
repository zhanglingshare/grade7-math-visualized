(()=>{
 'use strict';
 const $=id=>document.getElementById(id),{PI,clamp,segment}=HatMath;
 const stage=$('stage'),actions=$('actions'),legend=$('legend'),extra=$('extra');
 const {home,cutView,flat,below,delta}=HatStage;
 const studio=HatStage.create(stage),voice=makeLinNarrator();
 const lab=new URLSearchParams(location.search).get('from')==='lab';
 const chapter=(lab?'../ct1217-chapter6-3d/':'./')+'#hatLesson';
 const storage='lin6-form-p154-hat-v1';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const icon=id=>'<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#'+id+'"/></svg>';
 const F=18/48,folded=[.61,-.26],v={};
 let launch=false,frame=0,moving=false,drag=null,mode='',locked=false,target=home,guess;
 try{launch=lab||sessionStorage.getItem('lin6-start-form')==='1';sessionStorage.removeItem('lin6-start-form')}catch(_){}
 $('exit').href=chapter;
 if(lab)$('exit').querySelector('span').textContent='实验室';
 const say=(text,clips=[505,7],auto=true)=>voice.line(text,clips,auto);
 const draw=()=>studio.render(v);
 function resize(){studio.resize();draw()}
 window.addEventListener('resize',resize);window.addEventListener('pageshow',resize);
 if(window.ResizeObserver)new ResizeObserver(resize).observe(stage);
 function cancel(){cancelAnimationFrame(frame);moving=false;drag=null}
 const lerp=(a,b,t)=>a+(b-a)*t;
 const ease=t=>t*t*(3-2*t);
 function play(ms,fn,done=()=>{}){
   cancel();moving=true;
   const start=performance.now();
   function tick(now){
     const q=reduced.matches?1:clamp((now-start)/ms);
     fn(ease(q));draw();
     if(q<1)frame=requestAnimationFrame(tick);
     else{moving=false;done();draw()}
   }
   tick(start)
 }
 function move(cam,props={},ms=690,end=()=>{}){
   target=cam;const [a,b]=v.camera,keys=Object.keys(props);
   const da=Math.atan2(Math.sin(cam[0]-a),Math.cos(cam[0]-a));
   const from={...v};
   play(ms,t=>{
     v.camera=t===1?cam:[a+t*da,lerp(b,cam[1],t)];
     for(const k of keys)v[k]=t===1?props[k]:lerp(from[k],props[k],t);
     if(mode==='unfold')syncSlider()
   },end)
 }
 function btn(id,t,fn,style='cta',parent=actions){
   const b=document.createElement('button');b.id=id;b.innerHTML=t;b.className=style;
   b.onclick=fn;parent.appendChild(b);return b
 }
 function next(t,fn){return btn('go',t+icon('arrow'),fn,'cta gold')}
 function tool(t,fn){extra.hidden=false;extra.disabled=false;extra.innerHTML=t;extra.onclick=fn}
 function title(a,b){$('question').innerHTML=a+'<em>'+b+'</em>'}
 function tip(t,key='turn'){$('tip').innerHTML=icon(key)+t}
 function freeze(){
   voice.stop();extra.disabled=true;
   for(const b of actions.querySelectorAll('button,input'))b.disabled=true
 }
 function scene(name,n,tag,lock=false){
   cancel();mode=name;locked=lock;voice.stop();
   $('nextTea')?.remove();
   $('lesson').dataset.mode=name;
   $('lesson').toggleAttribute('data-lock',lock);
   $('phase').textContent=tag;$('step').textContent='0'+n+' / 05';
   document.querySelectorAll('#progress i').forEach((el,i)=>el.classList.toggle('lit',i<n));
   actions.replaceChildren();legend.replaceChildren();
   extra.hidden=true;extra.disabled=false;$('reset').hidden=lock;
   tip('拖动旋转');
   stage.setAttribute('aria-label',lock?'观察图形，用下方按钮操作。':'拖动图形或用方向键旋转，按数字零复位。');
   Object.assign(v,{drag:null,mark:'',guide:false,error:false,quiz:null,plain:false,dual:false,lit:false,seam:false,trace:false})
 }
 function model(cam=home,opening=0){
   target=cam;Object.assign(v,{camera:cam,f:F,open:opening,disc:null,cut:0,pom:0,fold:0,drop:0,ratio:1})
 }
 const motifs=['M5 32L22 5L39 32Z','M22 4L40 27Q22 42 4 27Z','M22 4a15 15 0 1 0 .1 0Z'];
 const names=['三角形','扇形','圆形'];
 function begin(auto=true){
   scene('guess',1,'先猜一猜');model();v.seam='guide';v.pom=1;
   title('剪开生日帽，','会是什么形状？');
   legend.innerHTML='<span><i></i>从帽沿剪到帽尖</span>';
   say('转到下面看一眼，帽口是空的。沿金线剪开，把帽子这层纸铺平。你猜像什么？',[8,9],auto);
   tool('看帽底',()=>{
     const down=extra.textContent==='看帽底';
     extra.textContent=down?'看正面':'看帽底';
     move(down?[2.24,-1.18]:home);
     say(down?'能看到里面的纸。生日帽只有侧面，下面没有封口。':'先猜一猜，剪开后这张纸是什么形状？',[505,7])
   });
   names.forEach((t,i)=>btn('guess'+i,'<svg aria-hidden="true" viewBox="0 0 44 38"><path d="'+motifs[i]+'"/></svg>'+t,()=>cut(i),'answer shape'));
   resize()
 }
 function cut(i){
   guess=i;
   scene('cut',1,'沿线剪开',true);
   title('拖动剪刀，','从帽沿到帽尖');
   legend.innerHTML='<span>你的猜想 · '+names[i]+'</span>';
   tip('沿金线拖动','slideIcon');v.seam='cut';
   say('先取下绒球。从帽沿的剪刀出发，贴着金线，一直剪到尖顶。',[7]);
   btn('choose','重新猜',()=>begin());
   next('帮我剪',()=>{
     freeze();const start=v.cut;
     play(1290,t=>{v.cut=lerp(start,1,t)},unfold)
   }).disabled=true;
   resize();move(cutView,{pom:0},660,()=>{$('go').disabled=false})
 }
 function cutAt(q){
   const {origin,end}=studio.view;
   const next=segment(q,end,origin);
   if(next.distance>60)return;
   v.cut=Math.max(v.cut,next.t);
   if(v.cut>.952)v.cut=1;
   legend.innerHTML='<span>已剪 '+Math.round(v.cut*100)+'%</span>';
   draw()
 }
 function rollView(p){return [cutView[0]*Math.pow(1-p,1.55),lerp(cutView[1],PI/2,p)]}
 function syncSlider(){
   const el=$('height');if(!el)return;
   el.value=Math.round(v.open*1000);el.style.setProperty('--pos',v.open*100+'%');
   el.setAttribute('aria-valuetext','展开 '+Math.round(v.open*100)+'%');
   $('go').disabled=v.open<1;v.mark=v.open===1?'tips':''
 }
 function unfoldingTalk(){
   if(v.open===1){
     title('铺平了，','是一张扇形纸');
     say(['正面看像三角形。可帽沿铺开仍然是弯的，三角形的三条边全是直的。','你猜对了。两条一样长的直边，和一段圆弧，围成一个扇形。','刚才看到的圆是帽口。剪下来的纸有两条直边和一段弧，叫扇形。'][guess],[505,7])
   }else if(v.open===0){
     title('两条剪口，','合成一条线');
     say('看这两条青色直边，卷起来正好合在一起。金色的帽沿又围成一圈了。',[508])
   }else{
     title('两边分开，','帽沿去哪儿了？');
     say('看两条青色剪口慢慢分开。盯住金色帽沿，把滑杆拉到最右边。',[505,7])
   }
 }
 function unfold(){
   scene('unfold',2,'曲面展开');model(cutView);v.trace=true;
   title('沿着剪口，','慢慢铺开');
   legend.innerHTML='<span><i class="twin"></i>剪口</span><span><i class="arc"></i>帽沿</span>';
   tip('拖动滑杆','slideIcon');
   const bar=document.createElement('div');bar.className='adjust';actions.appendChild(bar);
   const seek=p=>{
     cancel();voice.stop();
     const start=v.open,before=v.camera,da=before[0]-rollView(start)[0],db=before[1]-rollView(start)[1];
     play(Math.max(380,Math.abs(p-start)*2030),t=>{
       v.open=t===1?p:lerp(start,p,t);
       const c=rollView(v.open);v.camera=[c[0]+da*(1-t),c[1]+db*(1-t)];
       target=rollView(v.open);syncSlider()
     },unfoldingTalk)
   };
   btn('closed','卷起',()=>seek(0),'',bar);
   const s=document.createElement('input');s.id='height';s.type='range';s.min=0;s.max=1000;
   s.setAttribute('aria-label','卷起或铺平帽子');bar.appendChild(s);
   s.oninput=()=>{
     cancel();voice.stop();v.open=+s.value/1000;target=v.camera=rollView(v.open);
     title('沿着剪口，','慢慢铺开');syncSlider();draw()
   };
   s.onchange=unfoldingTalk;
   btn('opened','铺平',()=>seek(1),'',bar);
   next('找帽沿',findRim);syncSlider();resize();
   seek(.42)
 }
 function findRim(){
   scene('find',2,'指认帽沿',true);model(flat,1);v.mark='tips';
   title('帽沿那一圈，','变成了哪条边？');
   legend.innerHTML='<span>直接点图上的边</span>';
   tip('也可以在下方选','eye');
   say('铺平以后，帽沿对应扇形的哪条边？试着直接点在纸边上。',[8,9]);
   btn('straight','两条直边',()=>answerRim(false),'answer');
   btn('curve','弯曲的弧边',()=>answerRim(true),'answer');
   resize()
 }
 function answerRim(ok){
   freeze();v.trace=true;v.mark=ok?'arc':'tips';draw();
   const spin=[2.55,-.45];
   move(spin,{open:0},1750,()=>{
     scene('seam',2,'卷回去验证');v.trace=true;
     title(ok?'弧边绕一圈，':'两条直边，',ok?'正好是帽沿':'在侧面合拢');
     legend.innerHTML='<span><i class="twin"></i>剪口</span><span><i class="arc"></i>帽沿</span>';
     say(ok?'对。金色弧边刚好绕帽口一整圈，所以弧长等于底面圆的周长。':'看青色直边，卷起后它们合成侧面的一条缝。沿着帽口绕一周，再选一次。',[505,7]);
     btn('again','重新展开',unfold);
     if(ok)next('加个底面',wrongNet);else next('再找一次',findRim);
     resize()
   })
 }
 function wrongNet(){
   scene('wrong',3,'试着封底',true);model(flat,1);v.disc='edge';v.trace=true;
   title('圆贴着直边，','能封住帽口吗？');
   legend.innerHTML='<span>把生日帽做成一个封闭的圆锥</span>';
   tip('先猜，再卷','eye');
   say('我给生日帽加了一张大小合适的圆纸片。让它挨着扇形的直边，能封住帽口吗？',[8,9]);
   for(const [key,word] of [['yes','能封住'],['no','封不住']]){
     btn(key,word,()=>{
       freeze();move([2.54,-.61],{open:0},1930,()=>{
         scene('misfit',3,'错误拼接');v.error=true;v.trace=true;
         title('圆片在侧面，','帽口还空着');
         legend.innerHTML='<span class="error">再看一眼红色虚线</span>';
         say((key==='no'?'你猜对了。':'翻过来看。')+'两条直边自己合成了缝，圆片留在侧面。它得挪到哪儿？',[505,7]);
         btn('retry','再看一次',wrongNet);next('移动圆片',attach);resize()
       })
     },'answer')
   }
   resize()
 }
 function attach(){
   scene('attach',3,'修好展开图',true);v.trace=true;
   title('把圆片拖到','金色弧边');
   legend.innerHTML='<span>让两条弯曲的边碰在一起</span>';
   tip('拖动圆片','slideIcon');
   say('把圆纸片拖到虚线圈里。让它和这条弧相接，再卷一次。',[505,7]);
   btn('snap','移到弧边',snap).disabled=true;
   next('卷起验证',closeNet).disabled=true;
   resize();move(flat,{open:1},1340,()=>{v.guide=true;$('snap').disabled=false})
 }
 function snap(){
   cancel();voice.stop();
   const {ring,side}=studio.view;
   const before=v.drag||[0,0],d=[ring[0]-side[0],ring[1]-side[1]];
   $('snap').disabled=true;
   play(400,t=>{v.drag=[lerp(before[0],d[0],t),lerp(before[1],d[1],t)]},()=>{
     v.disc='arc';v.drag=null;v.guide=false;
     title('这回圆片','接在弧边上');
     legend.innerHTML='<b>位置对了，卷起来检验</b>';
     tip('观察底面','eye');
     actions.replaceChildren();
     btn('restartDrag','再拖一次',()=>{
       v.disc='edge';attach()
     });
     next('卷起验证',closeNet);
     say('位置对了。先让两条直边合拢，再看圆片能不能盖住底。',[505,7])
   })
 }
 function closeNet(){
   freeze();move([.29,-.21],{open:0},1680,()=>{
     scene('lid',3,'沿弧边相接');v.trace=true;
     title('侧面卷好了，','还差一个底面');
     legend.innerHTML='<b>圆锥的展开图 · 扇形和圆</b>';
     say('空心的帽子只有侧面。现在把圆片翻上去，让它的边缘对准金色的帽沿。',[505,7]);
     btn('rejoin','再拼一次',wrongNet);
     next('合上底面',()=>{
       freeze();move(below,{fold:1},1650,()=>{
         scene('fit',3,'底面合拢');v.trace=true;
         title('弧长正好等于','底面圆的周长');
         legend.innerHTML='<span><i class="arc"></i>沿着金边看一整圈</span>';
         say('刚好封住。扇形的弧卷成帽口，和圆片的边缘重合。再换个方向，你还能认出来吗？',[508]);
         btn('showFlat','看展开图',()=>{
           const up=v.open===0;freeze();
           function ready(){
             $('showFlat').textContent=up?'看圆锥':'看展开图';
             for(const el of actions.children)el.disabled=false
           }
           if(up)move([.29,-.21],{fold:0},840,()=>move(flat,{open:1},1330,ready));
           else move([.29,-.21],{open:0},1330,()=>move(below,{fold:1},840,ready))
         });
         next('同步训练',()=>practice(0));resize()
       })
     });
     resize()
   })
 }
 function practice(rot){
   scene('quiz',4,'同步训练 · 1',true);model(flat,1);v.quiz=rot;
   title('哪一张图，','能围成圆锥？');
   legend.innerHTML='<span>圆片大小合适，只看形状和位置</span>';
   tip('点图选择','eye');
   say('三张图都转了方向。先找扇形，再看圆片挨着哪一条边。',[8,9]);
   for(let i=0;i<3;i++)btn('net'+i,'甲乙丙'[i],()=>grade(i),'answer');
   tool('换个顺序',()=>practice((rot+1)%3));resize()
 }
 function grade(i){
   const kind=(i+v.quiz)%3;
   if(kind!==1){
     $('net'+i).classList.add('rethink');
     say(kind===0?'这张纸有三条直边。再找找，哪一张有弧边，可以围成帽口？':'扇形找对了。圆片贴在直边上，卷起后会留在侧面。再找一找。',[505,7]);return
   }
   scene('right',4,'同步训练 · 1');model(flat,1);v.f=1/3;v.disc='arc';v.plain=true;v.trace=true;
   title('选对了，','圆片接在弧边');
   legend.innerHTML='<b>'+('甲乙丙'[i])+' · 扇形和圆</b>';
   say('对了。把选中的图转正，看看弧边怎样和底面圆对齐。',[505,7]);
   btn('another','换一组',()=>practice((2-i+3)%3));
   next('配圆片',sizes);resize()
 }
 function sizes(){
   scene('sizes',4,'同步训练 · 2',true);model(flat,1);v.trace=true;v.mark='arc';
   title('弧长 24 厘米，','底面周长呢？');
   legend.innerHTML='<b>选一张能封住底的圆纸片</b>';
   tip('只比边缘的长度','eye');
   say('金色弧边长二十四厘米。这里有三张圆片，哪一个周长刚好合适？',[20,21]);
   for(const n of [18,24,30]){
     btn('size'+n,n+' 厘米',()=>{
       freeze();v.mark='';v.trace=true;
       move([.27,-.88],{open:0},1250,()=>{
         v.disc='loose';v.ratio=n/24;v.drop=.56;
         move([.2,-PI/2],{drop:0},820,()=>sizeResult(n))
       })
     },'answer')
   }
   resize()
 }
 function sizeResult(n){
   scene('sizeResult',4,'同步训练 · 2',true);
   const ok=n===24;v.trace=true;
   title(n<24?'圆片太小，':n>24?'圆片太大，':'一样长，',n<24?'四周还有缝':n>24?'边缘伸出去了':'刚刚好');
   legend.innerHTML='<span class="gold">帽口 24 厘米</span><b>圆片 '+n+' 厘米</b>';
   tip('从底下看','eye');
   say(ok?'刚好重合。扇形弧长是多少，卷成圆锥后底面的周长就是多少。':
    n<24?'十八厘米比帽口少六厘米。看金圈里面露出的一环。再选一次。':'三十厘米比帽口多六厘米。看金圈外面多出的一环。再选一次。',ok?[508]:[505,7]);
   if(ok){btn('again','重做两题',()=>practice(1));next('稍难一点',compare)}
   else btn('retry','换一张圆片'+icon('rewind'),sizes,'cta gold');
   resize()
 }
 function compare(){
   scene('compare',5,'稍难一点',true);model(flat,1);v.dual=true;v.amount=24;v.reveal=false;v.trace=true;
   title('卷成两顶帽子，','帽口相差多少？');
   legend.innerHTML='<span>两张同样的圆纸，周长各 48 厘米</span>';
   tip('只比较帽口周长','eye');
   say('甲用一张圆纸的四分之一，乙用另一张的一半。卷成帽子，两个帽口的周长相差多少厘米？',[20,21]);
   for(const n of [6,12,24]){
     btn('gap'+n,n+' 厘米',()=>{
       if(n!==12){
         $('gap'+n).classList.add('rethink');
         say(n===24?'二十四厘米是乙的弧长。还要减去甲的弧长，才是两个帽口相差的长度。':'看虚线，乙的弧有两份，甲的弧有一份。整圆四十八厘米分成四份，每份多长？',[20,21]);
         return
       }
       freeze();v.reveal=true;
       title('甲 12，乙 24，','相差 12 厘米');
       legend.innerHTML='<b>48 ÷ 2 − 48 ÷ 4 ＝ 12 厘米</b>';
       move([.34,-.49],{open:0},1920,finish)
     },'answer')
   }
   tool('看提示',()=>say('把一整圈平均分四份。甲用一份弧，乙用两份弧。它们相差几份？',[20,21]));
   resize()
 }
 function finish(){
   scene('done',5,'稍难一点',true);v.dual=true;v.trace=true;v.reveal=true;
   title('两个帽口，','相差 12 厘米');
   legend.innerHTML='<b>48 ÷ 2 − 48 ÷ 4 ＝ 12 厘米</b>';
   tip('金边就是帽口','eye');
   say('对。甲的弧长十二厘米，乙的弧长二十四厘米。卷起后，两个帽口的周长还是相差十二厘米。',[505,7]);
   try{localStorage.setItem(storage,'1')}catch(_){}
   tool('再看展开',()=>{
     const open=v.open<.5;
     extra.disabled=true;
     move(open?flat:[.34,-.49],{open:open?1:0},1440,()=>{
       extra.textContent=open?'卷回去':'再看展开';extra.disabled=false;
       tip(open?'金边就是弧':'金边就是帽口','eye')
     })
   });
   btn('redo','再做一次',()=>begin());
   btn('vary','改变扇形',vary);
   btn('nextTea','下一课 · 山茶盒',()=>{
     voice.stop();
     try{sessionStorage.setItem('lin6-start-form','1')}catch(_){}
     location.href='./tea-box.html'+(lab?'?from=lab':'')
   },'',$('tools'));
   actions.insertAdjacentHTML('beforeend','<a id="back" class="cta gold" href="'+chapter+'">回到'+(lab?'实验室':'第六章')+icon('arrow')+'</a>');
   resize()
 }
 function vary(){
   scene('vary',5,'改变扇形',true);model([.34,-.49]);v.dual=true;v.amount=24;v.reveal=true;v.trace=true;
   title('直边一样长，','帽口还能变吗？');
   tip('拖动改变乙的弧长','slideIcon');
   const bar=document.createElement('div');bar.className='adjust';actions.appendChild(bar);
   const s=document.createElement('input');s.id='height';s.type='range';s.min=8;s.max=24;s.step=1;s.value=24;
   s.setAttribute('aria-label','乙的扇形弧长，单位厘米');
   btn('less','缩短',()=>set(v.amount-1),'',bar);bar.appendChild(s);
   btn('more','加长',()=>set(v.amount+1),'',bar);
   function set(n){
     n=clamp(n,8,24);s.value=n;v.amount=n;
     $('less').disabled=n===8;$('more').disabled=n===24;
     s.style.setProperty('--pos',((n-8)/16)*100+'%');
     s.setAttribute('aria-valuetext',n+' 厘米');
     legend.innerHTML='<b>乙的弧长 '+n+' 厘米 · '+(n===12?'与甲相等':'比甲'+(n>12?'长 ':'短 ')+Math.abs(n-12)+' 厘米')+'</b>';draw()
   }
   s.oninput=()=>{voice.stop();set(+s.value)};
   tool('看扇形',()=>{
     const open=v.open<.5;
     extra.disabled=true;
     move(open?flat:[.34,-.49],{open:open?1:0},1330,()=>{
       extra.textContent=open?'看帽子':'看扇形';extra.disabled=false
     })
   });
   next('返回',()=>{model([.34,-.49]);v.amount=24;finish()});
   say('甲保持不变。试着缩短乙的弧，让两个帽口一样大。再变一变，留意帽子的高度。',[505,7]);
   set(24);resize()
 }
 function reset(){
   if(moving||locked)return;
   if(mode==='guess'){extra.textContent='看帽底';move(home);return}
   move(target,{},440)
 }
 $('reset').onclick=reset;
 function local(e){const r=stage.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
 function orbit(a,b){v.camera=[a,clamp(b,-PI/2,PI/2)];draw()}
 function tap(q){
   const g=studio.view;
   if(mode==='find'){
     const direct=Math.min(...g.straight.map(x=>segment(q,g.origin,x).distance));
     let curve=Infinity;
     for(let i=1;i<g.arc.length;i++)curve=Math.min(curve,segment(q,g.arc[i-1],g.arc[i]).distance);
     if(Math.min(curve,direct)<27)answerRim(curve<direct);
     else say('请点在纸的边缘，也可以用下面两个按钮。',[505,7],false)
   }else if(mode==='quiz'){
     const i=g.hit.findIndex(({a,b,r})=>Math.abs(q[0]-a)<=r&&Math.abs(q[1]-b)<=r*1.05);
     if(i>=0)grade(i)
   }else if(mode==='attach'&&v.guide&&delta(q,g.ring)<g.radius+10)snap()
 }
 stage.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0||e.target.closest('button')||moving)return;
   const start=local(e),g=studio.view;
   let kind=locked?'tap':'orbit';
   if(mode==='cut'&&segment(start,g.end,g.origin).distance<=36)kind='cut';
   if(mode==='attach'&&v.guide&&delta(start,g.side)<=g.radius+16)kind='disc';
   if(kind==='cut'||kind==='disc')voice.stop();
   drag={id:e.pointerId,kind,start,cam:v.camera,moved:false};
   stage.setPointerCapture(e.pointerId)
 });
 stage.addEventListener('pointermove',e=>{
   if(!drag||e.pointerId!==drag.id)return;
   const q=local(e),dx=q[0]-drag.start[0],dy=q[1]-drag.start[1];
   if(Math.hypot(dx,dy)>4)drag.moved=true;
   if(!drag.moved)return;
   if(drag.kind==='orbit')orbit(drag.cam[0]-dx*.012,drag.cam[1]+dy*.011);
   if(drag.kind==='cut')cutAt(q);
   if(drag.kind==='disc'){v.drag=[dx,dy];draw()}
 });
 stage.addEventListener('pointerup',e=>{
   if(!drag||e.pointerId!==drag.id)return;
   const {kind,moved}=drag,g=studio.view,q=local(e);drag=null;
   if(kind==='cut'){
     if(moved)cutAt(q);
     if(v.cut===1)unfold();
     else if(!moved)$('go').click()
   }else if(kind==='disc'){
     const center=v.drag?[g.side[0]+v.drag[0],g.side[1]+v.drag[1]]:g.side;
     if(delta(center,g.ring)<g.radius*.92||delta(q,g.ring)<g.radius)snap();
     else{v.drag=null;draw();say('把圆片放到虚线圈里，或者点下面的“移到弧边”。',[505,7],false)}
   }else if(!moved)tap(q)
 });
 function release(){if(drag){drag=null;v.drag=null;draw()}}
 stage.addEventListener('lostpointercapture',release);stage.addEventListener('pointercancel',release);
 stage.addEventListener('keydown',e=>{
   if(e.target!==stage||locked||moving)return;
   if(e.key==='0'){reset();return}
   const dir={ArrowLeft:[.23,0],ArrowRight:[-.23,0],ArrowUp:[0,.18],ArrowDown:[0,-.18]}[e.key];
   if(dir){e.preventDefault();orbit(v.camera[0]+dir[0],v.camera[1]+dir[1])}
 });
 begin(launch);
})();
