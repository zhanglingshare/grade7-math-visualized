(() => {
 'use strict';
 const $=id=>document.getElementById(id),stage=$('stage'),actions=$('actions');
 const {book,cut,removed,maxSet,fill,drills,id,project,diagram,distractors}=CubeMath;
 const {home,targets,clamp}=CubeStudio;
 const studio=CubeStudio.create(stage),voice=makeLinNarrator();
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const lab=new URLSearchParams(location.search).get('from')==='lab';
 const chapter=(lab?'../ct1217-chapter6-3d/':'./')+'#cubeLesson';
 const storage='lin6-form-p153-cubes-v1', names=['前面','左面','上面'];
 const icon=key=>'<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#'+key+'"/></svg>';
 const pkey=(n)=>String(n).padStart(2,'0');
 const button=(id,cls,t)=>'<button id="'+id+'" class="'+cls+'">'+t+'</button>';
 const model={camera:home,base:book,cells:book,gold:[],dir:0,flat:0};
 const draw=()=>studio.render(model);
 function resize(){studio.resize();draw()}
 $('exit').href=chapter;
 if(lab)$('exit').querySelector('span').textContent='实验室';
 window.addEventListener('resize',resize);
 window.addEventListener('pageshow',resize);
 if(window.ResizeObserver)new ResizeObserver(resize).observe(stage);
 const ev=$('evidence'),seen=new Set(),menu=$('views');
 let motion=null,frame=0,drag=null,mode,step=0,aligned=-1,drill=-1;
 let ratio=0,arrived=false,group,flatView,solution=0,cutOut=false,placed=0,trial=0;
 let order=fill.slice(),launch=false;
 try{launch=lab||sessionStorage.getItem('lin6-start-form')==='1';sessionStorage.removeItem('lin6-start-form')}catch(_){}
 const say=(t,s=[8,9],auto=true)=>voice.line(t,s,auto);
 const ease=t=>t*t*(3-2*t);
 const interp=(a,b,t)=>a+(b-a)*t;
 function cancel(){
   motion=null;drag=null;cancelAnimationFrame(frame);
   model.motion=null;
 }
 function run(ms,fn,done=()=>{}){
   cancel();
   if(reduced.matches||ms<16){fn(1);done();draw();return}
   const start=performance.now();
   function tick(t){
     if(motion!==tick)return;
     const p=clamp((t-start)/ms);
     fn(ease(p));draw();
     if(p<1)frame=requestAnimationFrame(tick);
     else{motion=null;done();draw()}
   }
   motion=tick;frame=requestAnimationFrame(tick)
 }
 function turn(to,flat,ms,end){
   const [a,b]=model.camera,from=model.flat;
   const delta=Math.atan2(Math.sin(to[0]-a),Math.cos(to[0]-a));
   run(ms,t=>{
     model.camera=[a+delta*t,interp(b,to[1],t)];
     model.flat=interp(from,flat,t)
   },end)
 }
 function clean(){
   cancel();aligned=-1;model.camera=home;model.flat=0;model.note='';model.floor=false;
   model.error=null;model.extra=null;model.gold=[];model.dir=-1;
   ev.hidden=menu.hidden=true;ev.innerHTML='';actions.innerHTML='';
   $('align').disabled=false;
   $('align').hidden=$('experiment').hidden=true;
   $('align').removeAttribute('aria-pressed');$('experiment').removeAttribute('aria-pressed');
   $('reset').hidden=false;$('reset').onclick=reset;
   $('tip').innerHTML=icon('turn')+'拖动旋转';
   stage.setAttribute('aria-label','转动积木。方向键旋转，零键复位。');
 }
 function title(first,second='',mark=false){
   $('question').innerHTML=first+'<span>'+(mark?'<em>'+second+'</em>':second)+'</span>'
 }
 function steps(n,phase){
   step=n;
   $('step').textContent=pkey(n+1)+' / '+(drill<0?'05':'03');
   $('phase').textContent=phase;
   document.querySelectorAll('#progress i').forEach((p,i)=>{
     p.hidden=drill>=0 && i>=3;p.classList.toggle('lit',i===n||(i<3?seen.has(i):i<n))
   })
 }
 function control(name,txt,action){
   const el=$(name);el.hidden=false;el.innerHTML=txt;el.onclick=action
 }
 function orient(n,done){
   restorePieces();
   const movingBack=aligned===n;
   aligned=movingBack?-1:n;model.dir=aligned;
   if(!$('align').hidden && step<3)$('align').innerHTML=icon(movingBack?'focusIcon':'turn')+(movingBack?'对准'+names[n]:'看立体图');
   turn(movingBack?home:targets[n],movingBack?0:1,830,done)
 }
 function noteGroup(){
   model.gold=group.cells;
   model.note=group.cells.length+' 块 → 1 格'
 }
 function directionButtons(n){
   menu.hidden=false;
   names.forEach((t,i)=>{
     const el=$('dir'+i);
     el.innerHTML=(seen.has(i)?icon('tick'):'')+t;
     el.setAttribute('aria-label',t+(seen.has(i)?'，已观察':''));
     el.setAttribute('aria-pressed',String(i===n));el.onclick=()=>ask(i)
   })
 }
 function diagramSvg(rows,compare=null,card=false){
   const w=rows[0].length,h=rows.length;
   let shapes='';
   rows.forEach((row,y)=>[...row].forEach((v,x)=>{
     const value=v==='1',orig=compare?.[y]?.[x]==='1',diff=compare && value!==orig;
     if(!value&&!diff)return;
     shapes+='<rect x="'+(x*12+1)+'" y="'+(y*12+1)+'" width="10.5" height="10.5" rx="1" fill="'+
       (diff?(value?'#ff9379':'none'):card?'#95ece0':'#b3f6ec')+'"'+(!value?' stroke="#ffba8f" stroke-dasharray="2 1" stroke-width="1.1"':'')+'/>'
   }));
   return '<svg class="proj" viewBox="0 0 '+(12*w+.5)+' '+(12*h+.5)+'" aria-hidden="true">'+shapes+'</svg>'
 }
 const count=rows=>rows.join('').split('1').length-1;
 const description=rows=>rows.map(row=>[...row].map(k=>k==='1'?'实':'空').join('')).join('，');
 function choices(items,answer,onYes,onNo){
   solution=answer;
   actions.innerHTML=items.map((v,i)=>button('opt'+i,'answer',v.html)).join('');
   items.forEach((v,i)=>{
     const el=$('opt'+i);
     if(v.desc)el.setAttribute('aria-label',v.desc);
     el.onclick=()=>{
       if(i===solution){onYes();return}
       items.forEach((_,j)=>$('opt'+j).classList.toggle('rethink',i===j));
       onNo(i,v)
     }
   })
 }
 function ask(n,auto=true){
   clean();mode='ask';steps(n,drill<0?'教材例题':'同步训练 '+(drill+1));
   model.base=model.cells=drill<0?book:drills[drill];model.dir=n;
   flatView=project(model.base,n);
   group=flatView.list.reduce((a,b)=>b.cells.length>a.cells.length?b:a);
   noteGroup();model.note='';
   title('从'+names[n]+'看，','哪幅图对？');directionButtons(n);
   const answer=diagram(flatView),wrong=distractors(flatView,n);
   // Include a same-area mirror as well as a counting error.
   if(drill<0&&n===0)wrong[1]=['11110','11111'];
   if(drill<0&&n===1)wrong[1]=['111','111'];
   const correct=drill<0?[1,2,0][n]:(drill*2+n+2)%3;
   wrong.splice(correct,0,answer);
   choices(wrong.map(rows=>({rows,html:diagramSvg(rows)+'<span>'+count(rows)+' 格</span>',
      desc:count(rows)+'格，从上往下，'+description(rows)})),correct,prove,(_,v)=>{
     const many=count(v.rows)>flatView.count,same=count(v.rows)===flatView.count;
     let hint;
     if(same){
       if(n===2)hint='格数相同，位置也要对。图的上边对应后排，下边对应前排。';
       else if(n===1)hint='站到左边，后排就在你的左手边。再比一比前后排的高度。';
       else hint='格数一样，左右却反了。比较一下左右两边的高度。'
     }else if(many){
       hint=['前后正好对齐的积木，只能看见最前面的那一块。','从左面看，同一排并排的积木会互相遮住。','上下叠在一起的积木，从上面看只占一个位置。'][n]
     }else hint=n===2?'看看每个落脚的位置。哪一格漏掉了？':'下面的一层数完了，再看看上面还有几格。';
     say(hint,[505,9]);model.note='';
     if(aligned!==n)turn([interp(home[0],targets[n][0],.67),interp(home[1],targets[n][1],.67)],.45,730)
   });
   control('align',icon('focusIcon')+'对准'+names[n],()=>{voice.startOnce();orient(n)});
   const cues=['九块积木，从前面平着看。盯住金色的三块，再选出整幅图。','现在走到左边。想一想，最高的那一摞，会出现在图的哪一边？','从上往下看。金色的两块叠在一起，会占几个位置？'];
   const general='换个摆法。从'+names[n]+'看，先数格子，再看它们的位置。';
   say(drill<0?cues[n]:general,drill<0?[[5,4],[196,7],[16]][n]:[15,8,9],auto);
   resize()
 }
 function following(){
   return [1,2,3].map(k=>(step+k)%3).find(d=>!seen.has(d))
 }
 function goText(){
   const n=following();
   const wait=!arrived||ratio<1;
   $('go').classList.toggle('wait',wait);
   $('go').innerHTML=(wait?'看重合':n!==undefined?'从'+names[n]+'看':drill<0?'拿走一块':'三图对照')+icon('arrow')
 }
 function place(x){
   const wasFlat=ratio===1;
   ratio=clamp(x);
   if(wasFlat && ratio!==1 && arrived)goText();
   model.camera=targets[step].map((v,i)=>interp(home[i],v,ratio));
   model.flat=ratio;
   const el=$('height');
   el.value=Math.round(1000*ratio);el.style.setProperty('--pos',ratio*100+'%');
   el.setAttribute('aria-valuetext',ratio===1?'正对'+names[step]:ratio===0?'立体图':'转动了'+Math.round(100*ratio)+'%');
 }
 function reveal(){
   if(mode!=='proof')return;
   if(arrived){$('tip').innerHTML=icon('eye')+'点一格，拆开看';goText();return}
   arrived=true;seen.add(step);directionButtons(step);goText();
   const rows=diagram(flatView).reverse(),counts=rows.map(line=>count([line]));
   const formula=counts.join(' + ')+' = '+flatView.count+' 格';
   title('从'+names[step]+'看，',formula,true);
   $('tip').innerHTML=icon('eye')+'点一格，拆开看';
   const explanations=[
     '金色的三块前后对齐，只占一格。下层五格，上层一格，一共六格。',
     '后排在图的左边。四块金色积木重合成一格，下层三格，加上面一格，共四格。',
     '上下两块重合成一格。从前往后数，第一排两格，第二排两格，最后一排四格。'];
   const text=drill<0?explanations[step]:
     (step===2?'从前往后，':'从下往上，')+counts.join(' 格、')+' 格，共 '+flatView.count+' 格。点一格，看看它对应几块积木。';
   say(text,[[10,11],[198,199],[17,18,208]][step]);
 }
 function slide(x,ms){
   const prev=ratio;
   run(ms,t=>place(interp(prev,x,t)),()=>{place(x);if(x===1)reveal()})
 }
 function replay(){
   group=flatView.list.reduce((a,b)=>b.cells.length>a.cells.length?b:a);
   noteGroup();place(0);
   $('tip').innerHTML=icon('slideIcon')+'左右拖动';goText();
   say('看金色积木。快对齐时会停住，拖动滑杆，让它们重合。',[6]);
   slide(.62,1900)
 }
 function prove(){
   cancel();mode='proof';arrived=false;
   $('align').hidden=true;
   title('盯住金色积木，','看它们怎样重合');
   actions.innerHTML='<div class="adjust">'+button('again','',icon('rewind')+'重看')+
     '<div id="scrub"><input id="height" type="range" value="0" min="0" max="1000" aria-label="转到'+names[step]+'"><small><span>立体图</span><span>'+names[step]+'</span></small></div></div>'+button('go','cta gold','');
   $('height').oninput=e=>seek(Number(e.target.value)/1000);
   $('go').onclick=()=>{
     if(!arrived || ratio<1){voice.stop();slide(1,Math.max(430,1750*(1-ratio)));return}
     const n=following();
     if(n!==undefined)ask(n);else if(drill<0)removal();else summary()
   };
   $('again').onclick=replay;
   stage.setAttribute('aria-label','左右拖动或按方向键转到'+names[step]+'。正对后点一格或按回车键，查看对应积木。');
   goText();replay();resize()
 }
 function seek(t){
   cancel();place(t);if(ratio===1)reveal();draw()
 }
 function inspect(cell){
   if(!cell)return;
   group=flatView.list.find(g=>g.cells.some(p=>id(p)===id(cell)));
   noteGroup();
   const k=group.cells.length;
   $('tip').innerHTML='<b>'+k+' 块 → 1 格</b>';
   say(k===1?'这一格只对应一块积木。拖到最右边，还可以点别的格。':
     '这一格对应 '+k+' 块积木。看它们排成一线，拖到最右边，就只剩一格。',[5,6]);
   slide(0,1100)
 }
 // Compare to the untouched model. A missing cell gets a dashed line,
 // a new one is coral. Pure rotations never change the three diagrams.
 function boards(dirs,baseline=false,goal=false){
   ev.hidden=false;
   ev.innerHTML=dirs.map(n=>{
     const p=project(model.cells,n),before=project(model.base,n);
     const same=diagram(p).join('/')===diagram(before).join('/');
     const label=names[n]+(goal?(same?' ✓':' 多一格'):baseline?' '+before.count+' → '+p.count:' '+p.count+' 格');
     const key='pic'+n;
     return button(key,same?'':'changed',diagramSvg(diagram(p),baseline||goal?diagram(before):null,true)+'<span>'+label+'</span>')
   }).join('');
   dirs.forEach(n=>{
     const el=$('pic'+n);
     el.setAttribute('aria-pressed',String(n===aligned));
     el.onclick=()=>{
       voice.startOnce();model.motion=null;
       orient(n);markBoard();
     }
   })
 }
 function markBoard(){
   ev.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',String(el.id==='pic'+aligned)))
 }
 function removal(){
   clean();mode='remove';steps(3,'同步训练');cutOut=false;
   model.cells=model.base=book;
   model.gold=book.filter(c=>id(c)===removed);
   title('拿走金色这块，','哪幅图会变？');
   control('experiment','拿走金块',toggleCut);
   choices(names.map((t,i)=>({html:diagramSvg(diagram(project(book,i)))+'<span>'+t+'</span>'})),2,cutProof,n=>{
     cutOut=true;model.cells=cut;$('experiment').textContent='放回金块';
     turn(targets[n],1,950);aligned=n;
     say(n?'同一排还有一块。站在左边看，这一格会空出来吗？':'同一列前面还有一块。正面这一格真的消失了吗？',n?[198,199]:[10,11])
   });
   say('这块积木可以拿出来，再放回去。猜一猜，只有哪个方向看到的图形会改变？',[15,7]);
   resize()
 }
 function toggleCut(){
   cancel();
   cutOut=!cutOut;
   $('experiment').textContent=cutOut?'放回金块':'拿走金块';
   const focus=book.filter(c=>id(c)===removed);
   model.cells=cutOut?cut:book;model.gold=focus;
   if(mode==='removed'){
     title(cutOut?'只有上面，':'放回金块，',cutOut?'8 格变 7 格':'上面恢复 8 格',true);
     boards([0,1,2],true)
   }
   if(aligned!==-1){cancel();draw();return}
   const next=model.cells;
   model.cells=book;
   run(660,t=>model.motion={[removed]:cutOut?1-t:t},()=>{
     model.cells=next;model.motion=null;
   })
 }
 function cutProof(){
   cancel();mode='removed';cutOut=true;aligned=2;
   model.cells=cut;model.gold=[];
   title('只有上面，','8 格变 7 格',true);
   $('experiment').textContent='放回金块';
   $('tip').innerHTML=icon('eye')+'点图换方向';
   boards([0,1,2],true);resize();
   turn(targets[2],1,920);
   actions.innerHTML=button('undo','cta','再试一次')+button('go','cta gold','两幅图反推'+icon('arrow'));
   $('undo').onclick=removal;$('go').onclick=maximum;
   say('前面和左边各有一块，正好挡住它。只有从上面看，原来的格子空了。',[207,208])
 }
 function maximum(){
   clean();mode='max';steps(4,'压轴题');trial=0;placed=0;order=fill.slice();
   model.base=model.cells=book;model.floor=true;
   model.gold=book.filter(c=>c[2]===1);
   title('两幅图不变，','最多搭几块？');
   control('experiment','加一块',()=>put(placed+1));
   control('align','铺满底层',()=>put(fill.length));
   choices([15,20,16].map(k=>({html:k+' 块'})),2,fullFloor,(i)=>{
     if(i===0){
       put(fill.length);say('底层能摆三排，每排五块。别漏掉左后角上面的那一块。',[5,7])
     }else{
       put(fill.length);say('从前面看，只有最左一列能到第二层。从左面看，哪一排能到第二层？',[8,9])
     }
   });
   boards([0,1],false,true);
   $('tip').innerHTML='现有 <b>9 块</b>';
   say('前面和左面两幅图不变。点加号填满底层，想想最多能搭多少块？',[15,7]);resize()
 }
 function addHere(cell){
   const index=order.findIndex(c=>id(c)===id(cell));
   if(index<placed)return;
   [order[placed],order[index]]=[order[index],order[placed]];
   put(placed+1,true)
 }
 function put(total,keepCamera=false){
   total=clamp(total,0,fill.length);
   const from=placed;
   placed=total;aligned=-1;if(!keepCamera)model.camera=home;model.flat=0;
   model.cells=book.concat(order.slice(0,total));
   model.extra=order.slice(0,total).map(id);
   $('tip').innerHTML='现有 <b>'+model.cells.length+' 块</b>';
   $('experiment').textContent=total===fill.length?'还原九块':'加一块';
   $('experiment').onclick=()=>put(total===fill.length?0:total+1);
   $('align').disabled=total===fill.length;
   boards([0,1],false,true);
   const extra=order.slice(from,total);
   run(extra.length?360+extra.length*157:0,t=>{
     model.motion=Object.fromEntries(extra.map((p,i)=>[id(p),clamp(t*(extra.length*.68+1)-i*.68)]))
   },()=>model.motion=null)
 }
 function fullFloor(){
   mode='full';put(fill.length);
   title('底层 5 × 3，','上层还能加吗？');
   $('experiment').hidden=$('align').hidden=true;
   actions.innerHTML=button('try','cta','试放第二层')+button('go','cta gold','看推理'+icon('arrow'));
   $('try').onclick=()=>testTop(1);$('go').onclick=conclusion;
   say('底层摆满十五块。点一块底层积木，在它上面再放一块，哪幅图会变？',[15,7]);
   resize()
 }
 function testTop(which,position){
   cancel();trial=which;model.motion=null;model.camera=home;model.flat=0;aligned=-1;
   const test=position||[[3,0,1],[0,2,1],[3,2,1]][trial-1];
   model.cells=maxSet.concat([test]);model.error=id(test);
   title('再放一块，',['前面多一格','左面多一格','两图都变了'][trial-1],true);
   boards([0,1],false,true);
   $('tip').innerHTML='<b>试放第 17 块</b>';
   $('try').textContent='换个位置';$('try').onclick=()=>testTop(trial%3+1);
   say(['放在后排，却不在最左列。正面就多出一格。','放在最左列，却不在后排。左面就多出一格。','既不在最左列，也不在后排。这次两幅图都变了。'][trial-1],[207,208]);
   run(520,t=>model.motion={[id(test)]:t},()=>model.motion=null)
 }
 function conclusion(){
   cancel();mode='conclusion';aligned=-1;model.camera=home;model.flat=0;
   model.cells=maxSet;model.error=null;
   title('只剩左后角，','15 + 1 = 16 块',true);
   boards([0,1],false,true);
   $('tip').innerHTML=icon('eye')+'点图验证';
   $('try').textContent='再试一块';$('try').onclick=()=>{mode='full';testTop(1)};
   $('go').innerHTML='三图对照'+icon('arrow');$('go').onclick=summary;
   say('第二层既要在最左列，又要在最后一排。只有左后角符合，十五加一，最多十六块。',[8,21]);
   try{localStorage.setItem(storage,'1')}catch(_){}
   resize()
 }
 function summary(){
   clean();mode='summary';steps(drill<0?4:2,drill<0?'图 6.1-8':'同步训练 '+(drill+1));
   model.base=model.cells=drill<0?book:drills[drill];
   title(model.base.length+' 块积木，','三幅图',true);
   const scores=names.map((_,i)=>project(model.base,i).count);
   boards([0,1,2]);$('tip').innerHTML=icon('eye')+'点图换方向';
   say('从前面看 '+scores[0]+' 格，左面 '+scores[1]+' 格，上面 '+scores[2]+' 格。沿着视线，重合的格子只算一次。',['x/fa6f701fbfd0']);
   actions.innerHTML=button('redo','cta',icon('rewind')+'重看例题')+button('train','cta','换一组练习')+
     '<a id="back" class="cta gold" href="'+chapter+'">回到'+(lab?'实验室':'第六章')+icon('arrow')+'</a>';
   $('redo').onclick=()=>{drill=-1;seen.clear();ask(0)};
   $('train').onclick=()=>{drill=(drill+1)%drills.length;seen.clear();ask(0)};
   control('experiment','下一课 · 粉笔盒',()=>{
     voice.stop();
     try{sessionStorage.setItem('lin6-start-form','1')}catch(_){}
     location.href='./chalk-box.html'+(lab?'?from=lab':'')
   });
   $('back').onclick=()=>voice.stop();resize()
 }
 function restorePieces(){
   if(mode==='remove'||mode==='removed')model.cells=cutOut?cut:book;
 }
 function reset(){
   if(mode==='proof'){seek(0);$('tip').innerHTML=icon('slideIcon')+'左右拖动';return}
   if(mode==='max'){put(0);return}
   restorePieces();aligned=-1;markBoard();
   model.dir=mode==='ask'?step:-1;
   if(mode==='ask')$('align').innerHTML=icon('focusIcon')+'对准'+names[step];
   turn(home,0,500)
 }
 function orbit(dx,dy){
   restorePieces();motion=null;model.motion=null;aligned=-1;markBoard();
   if(mode==='ask'){
     model.dir=step;$('align').innerHTML=icon('focusIcon')+'对准'+names[step]
   }
   const [a,b]=model.camera;
   model.camera=[a+dx,clamp(b+dy,0,Math.PI/2)];
   model.flat=0;draw()
 }
 function manual(t){
   motion=null;place(t);if(ratio===1)reveal();draw()
 }
 stage.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0||e.target.closest('button,a,input,#evidence'))return;
   cancel();restorePieces();draw();
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,dist:0};
   stage.setPointerCapture(e.pointerId);voice.startOnce()
 });
 stage.addEventListener('pointermove',e=>{
   if(drag?.id!==e.pointerId)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   drag.dist+=Math.hypot(dx,dy);drag.x=e.clientX;drag.y=e.clientY;
   if(drag.dist<5)return;
   const size=clamp(stage.clientWidth*.72,170,530);
   if(mode==='proof')manual(ratio+dx/size);else orbit(-dx*2.8/size,dy*2.3/size)
 });
 stage.addEventListener('pointerup',e=>{
   if(drag?.id!==e.pointerId)return;
   const tap=drag.dist<5;drag=null;
   if(!tap)return;
   const r=stage.getBoundingClientRect();
   const hit=studio.hit(e.clientX-r.left,e.clientY-r.top);
   if(!hit)return;
   if(mode==='proof' && ratio===1)inspect(hit);
   if(mode==='max')addHere(hit);
   if(mode==='full'){
     const [x,z]=hit;
     if(x===0 && z===0){say('左后角已经有两层。再往上叠，两幅图都会多出第三层。',[8,9]);return}
     testTop(z===0?1:x===0?2:3,[x,z,1])
   }
   if((mode==='remove'||mode==='removed') && id(hit)===removed)toggleCut();
 });
 for(const key of ['lostpointercapture','pointercancel'])stage.addEventListener(key,()=>drag=null);
 stage.addEventListener('keydown',e=>{
   if(e.target!==stage)return;
   if(e.key==='0'){reset();return}
   if(mode==='proof' && ratio===1 && e.key==='Enter'){
     e.preventDefault();const k=flatView.list.indexOf(group);
     inspect(flatView.list[(k+1)%flatView.count].cells[0]);return
   }
   const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key];
   if(!delta)return;
   e.preventDefault();
   if(mode==='proof')seek(Math.round(100*ratio+5*(delta[0]-delta[1]))/100);
   else orbit(delta[0]*.12,delta[1]*.12)
 });
 ask(0,launch);
})();
