(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const G=ChalkGeometry,{home,flat,focus}=ChalkStudio;
 const stage=$('stage'),studio=ChalkStudio.create(stage),voice=makeLinNarrator();
 const lab=new URLSearchParams(location.search).get('from')==='lab';
 const chapter=(lab?'../ct1217-chapter6-3d/':'./')+'#chalkLesson';
 const storage='lin6-form-p153-chalk-v1';
 const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#'+k+'"/></svg>';
 const v={camera:home,p:0,net:G.book,cuts:[]};
 const actions=$('actions'),legend=$('legend'),extra=$('extra'),tip=$('tip');
 let mode,drag=null,frame=0,moving=false,demo=false,timer=0,preferred=home;
 let pick=null,original=G.book,launch=false;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 try{launch=lab||sessionStorage.getItem('lin6-start-form')==='1';sessionStorage.removeItem('lin6-start-form')}catch(_){}
 $('exit').href=chapter;
 if(lab)$('exit').querySelector('span').textContent='实验室';
 const say=(t,a=[505,7],auto=true)=>voice.line(t,a,auto);
 const draw=()=>studio.render(v);
 function resize(){studio.resize();draw()}
 window.addEventListener('resize',resize);window.addEventListener('pageshow',resize);
 if(window.ResizeObserver)new ResizeObserver(resize).observe(stage);
 function cancel(){cancelAnimationFrame(frame);moving=false;drag=null}
 function turn(to,p,ms=720,done=()=>{}){
   cancel();preferred=to;
   const [a,b]=v.camera,k=v.p;
   const da=Math.atan2(Math.sin(to[0]-a),Math.cos(to[0]-a));
   const start=performance.now();
   function tick(time){
     const z=reduce.matches||!ms?1:G.clamp((time-start)/ms),t=z*z*(3-2*z);
     v.camera=z===1?to:[a+da*t,b+(to[1]-b)*t];
     v.p=z===1?p:k+(p-k)*t;
     if(mode==='fold')slider();
     draw();
     if(z<1)frame=requestAnimationFrame(tick);
     else{moving=false;done();draw()}
   }
   moving=true;tick(start)
 }
 function btn(id,label,fn,cls='cta',parent=actions){
   const b=document.createElement('button');b.id=id;b.innerHTML=label;b.className=cls;
   b.onclick=fn;parent.appendChild(b);return b
 }
 function go(label,fn){return btn('go',label+icon('arrow'),fn,'cta gold')}
 function tool(label,fn){
   extra.hidden=false;extra.innerHTML=label;extra.onclick=fn;extra.removeAttribute('aria-pressed')
 }
 function title(one,two=''){ $('question').innerHTML=one+'<em>'+two+'</em>' }
 function help(s,ic='turn'){tip.innerHTML=icon(ic)+s}
 function scene(name,n,part){
   cancel();clearTimeout(timer);demo=false;pick=null;
   mode=name;
   $('lesson').dataset.chalk=name;
   Object.assign(v,{warn:'',swap:null,lock:false,highlight:'',xray:false,loose:null,cut:false,suggest:'',hover:'',tabs:false,selected:[],filter:0,common:'',ruler:false,sequence:false});
   extra.hidden=true;extra.disabled=false;$('reset').hidden=false;
   actions.replaceChildren();legend.replaceChildren();stage.style.cursor='';
   $('step').textContent='0'+n+' / 05';$('phase').textContent=part;
   document.querySelectorAll('#progress i').forEach((el,i)=>el.classList.toggle('lit',i<n));
   help('拖动旋转')
 }
 function pauseDemo(){
   if(!demo)return;
   demo=false;clearTimeout(timer);
   if($('show'))$('show').textContent='接着示范'
 }
 function reset(){
   if(mode==='cut'){
     pauseDemo();
     if(v.warn){suggestAgain();return}
   }
   if(moving&&mode!=='cut'&&mode!=='fold')return;
   if(mode==='fold')turn(foldCamera(v.p),v.p,400);
   else turn(preferred,v.p,460)
 }
 $('reset').onclick=reset;
 function start(auto=false){
   scene('cut',1,'沿棱剪开');
   v.p=0;v.net=original=G.book;v.cuts=[];v.cut=true;v.camera=preferred=home;
   title('怎样剪，','纸盒才不会散？');
   pick=k=>{if(k){pauseDemo();cut(k)}};
   say('点金线剪第一刀。也可以转动纸盒，自己挑一条棱。六个面要一直连在一起。',[7],auto);
   cutUI();resize()
 }
 function suggestAgain(){
   cancel();pauseDemo();cutUI();
   say('换一条金色的棱。看看这次能不能让六个面都连在一起。',[505,7],false);
   turn(preferred,0,520)
 }
 function cutUI(){
   const n=v.cuts.length;
   v.hover='';v.warn='';v.loose=null;v.suggest=G.next(v.cuts);
   preferred=focus(v.suggest);
   legend.innerHTML='<b>已剪 '+n+' / 7</b><span><i class="cut"></i>剪口</span><span><i class="'+(n===7?'hinge':'')+'"></i>'+(n===7?'折痕':'建议剪这里')+'</span>';
   actions.replaceChildren();
   help(n===7?'转动看折痕':'拖动旋转');
   if(n===7){
     pauseDemo();v.hover='';
     original=G.preset.every(x=>v.cuts.includes(x))?G.book:G.layout(v.cuts);
     title('留了几条棱？','它们能做什么？');
     say('从一个面开始，每添一个面，留一条折痕。再连五个面要留五条。十二条棱，刚好剪七条。',[505,7]);
     btn('undo','撤销一刀',undo);
     btn('spread','展开看看'+icon('arrow'),()=>fold(original),'cta gold')
   }else{
     title('怎样剪，','纸盒才不会散？');
     btn('undo',icon('rewind')+'撤销',undo).disabled=!n;
     btn('show',demo?'暂停示范':n?'接着示范':'看示范',()=>{
       if(demo){pauseDemo();return}
       if(v.warn)cutUI();
       demo=true;voice.stop();v.warn='';v.loose=null;
       $('show').textContent='暂停示范';
       turn(focus(v.suggest),0,300,()=>{timer=setTimeout(playCut,410)})
     });
     const b=btn('snip','剪这条棱',()=>{
       pauseDemo();
       if(v.warn||!studio.sees(v.suggest)){suggestAgain();return}
       cut(v.suggest)
     },'cta gold');
     b.setAttribute('aria-label','剪这条棱，连接 '+v.suggest[0]+' 号和 '+v.suggest[1]+' 号面')
   }
   draw()
 }
 function undo(){
   pauseDemo();cancel();v.cuts.pop();cutUI();
   say('撤销了上一刀。可以换一条棱试试。',[15],false);
   turn(preferred,0,430)
 }
 function playCut(){if(demo&&mode==='cut'&&v.suggest)cut(v.suggest)}
 function cut(k){
   if(mode!=='cut'||!k||v.cuts.length===7)return;
   if(v.cuts.includes(k)){
     say('红色虚线已经剪过了。选一条白色或金色的棱。',[505,7]);return
   }
   if(!G.allowed(v.cuts,k)){
     v.loose=G.ids.filter(i=>!G.graph(v.cuts.concat(k)).order.includes(i));
     if(v.loose.length>3)v.loose=G.ids.filter(i=>!v.loose.includes(i));
     v.warn=k;v.hover='';
     $('snip').textContent='换条棱';$('snip').setAttribute('aria-label','换条棱，先看建议的位置');
     legend.innerHTML='<b>已剪 '+v.cuts.length+' / 7</b><span class="error">再剪这里，纸盒会散开</span>';
     const which=v.loose.join('、')+' 号面';
     say('先停一下。'+which+'只靠这条棱连着，再剪就会分成两片。换条棱试试。',[505,7]);
     turn(focus(k),0,420);return
   }
   cancel();stage.style.cursor='';v.cuts.push(k);cutUI();
   if(v.cuts.length<7){
     const n=v.cuts.length;
     const sentence=n===3&&v.cuts.every(e=>['25','35','45'].includes(e))?
      '五号面只剩一条棱连着一号面。再剪它，盒盖就掉了。':n===1?'红色虚线是剪口。转一转纸盒，再挑一条。':
       '已经剪开 '+n+' 条棱。再剪 '+(7-n)+' 条，也要让六个面连成一片。';
     say(sentence,[505,7],n===3&&!demo)
   }
   turn(preferred,0,540,()=>{if(demo)timer=setTimeout(playCut,510)})
 }
 function foldCamera(p){return home.map(a=>a*(1-p))}
 function slider(){
   const el=$('height');if(!el)return;
   el.value=Math.round(v.p*1000);el.style.setProperty('--pos',v.p*100+'%');
   el.setAttribute('aria-valuetext','展开 '+Math.round(v.p*100)+'%');
   $('go').disabled=v.p<.99999;
   if(v.net===G.book)extra.disabled=v.p!==1;
   if(v.p!==1){v.tabs=false;extra.setAttribute('aria-pressed','false')}
 }
 function folded(){
   slider();
   if(v.p===1){
     title('摊开以后，','有几个面？');
     if(v.net===G.book){
       say('六个长方形连成一张展开图。点一下“粘贴边”，看看多出来的小纸片算不算面。',[505,7])
     }else say('这是你亲手剪的展开图。六个面，五条折痕。点“对照课本”，看看另一种剪法。',[505,7])
   }else if(v.p===0){
     title('五条折痕，','合成一个盒子');
     say('六个面已经围住盒子了。拖到最右边，看看它们在纸上排成什么样。',[505,7])
   }else{
     title('沿着折痕，','把纸盒摊平');
     say('看绿色虚线，纸片绕折痕转动，长和宽保持不变。把滑杆拖到最右边。',[505,7])
   }
 }
 function fold(net,alreadyFlat=false){
   scene('fold',2,net===G.book?'课本剪法':'我的剪法');v.net=net;
   title('沿着折痕，','把纸盒摊平');
   legend.innerHTML='<span><i class="hinge"></i>5 条折痕</span><span>6 个面</span>';
   help('拖动滑杆','slideIcon');
   const group=document.createElement('div');group.className='adjust';actions.appendChild(group);
   const move=p=>{voice.stop();turn(foldCamera(p),p,Math.max(350,Math.abs(p-v.p)*1700),folded)};
   btn('close','合拢',()=>move(0),'',group);
   const el=document.createElement('input');el.type='range';el.min=0;el.max=1000;el.id='height';
   el.setAttribute('aria-label','展开纸盒，左端合拢，右端铺平');group.appendChild(el);
   el.oninput=()=>{
     cancel();voice.stop();v.p=Number(el.value)/1000;v.camera=foldCamera(v.p);
     title('沿着折痕，','把纸盒摊平');slider();draw()
   };
   el.onchange=folded;
   btn('flat','铺平',()=>move(1),'',group);
   go('找对面',opposite);
   if(net===G.book){
     tool('粘贴边',()=>{
       v.tabs=!v.tabs;extra.setAttribute('aria-pressed',String(v.tabs));
       say(v.tabs?'米色小纸片只用来粘住纸盒。数面时，认准有编号的六个长方形。':'去掉粘贴边，剩下的六个长方形就是纸盒的六个面。',[505,7]);turn(flat,1,370)
     });
     extra.setAttribute('aria-pressed','false')
   }else tool('对照课本',()=>fold(G.book,true));
   slider();resize();
   if(alreadyFlat){v.p=1;v.camera=preferred=flat;folded();draw()}
   else{
     say('先展开一半，看一看哪些边还连在一起。',[505,7],false);
     turn(foldCamera(.5),.5,1450,folded)
   }
 }

 function opposite(){
   scene('opposite',3,'找相对面');
   v.p=1;v.camera=preferred=flat;v.net=G.book;v.selected=[1];
   title('折回去，','谁和 1 号相对？');
   legend.innerHTML='<span>课本剪法 · 看一圈四个侧面</span>';
   help('点一个面','eye');
   say('先看一号面。合上纸盒，哪一面会和它正对着？可以直接点图上的面。',[29]);
   for(const n of [2,3,4])btn('face'+n,n+' 号',()=>predict(n),'answer');
   pick=predict;
   tool('重看展开',()=>fold(G.book,true));
   resize()
 }
 function predict(n){
   if(!n||n===1){say('一号面已经选好了。想象四个侧面围成一圈，哪一个和它正对着？',[29]);return}
   pick=null;extra.hidden=true;
   for(const b of actions.children)b.disabled=true;
   const correct=n===3,k=correct?null:G.key(1,n);
   v.selected=[1,n];v.common=k;v.xray=correct;
   const view=correct?[.86,.45]:n===4?[-.74,.35]:n===2?[.74,.35]:[.26,n===5?.75:-.75];
   help('观察折叠','eye');
   voice.stop();
   turn(view,0,1700,()=>{
     help('拖动旋转');
     actions.replaceChildren();legend.replaceChildren();
     if(correct){
       title('1 号和 3 号，','隔着盒子相对');
       legend.innerHTML='<span>其余四个面已调成半透明</span>';
       say('从一号出发，绕过二号，三号刚好在对面。这两个面平行，没有公共棱。',[217]);
       btn('recheck','再折一次',opposite);
       go('看 4 号',adjacent)
     }else{
       title('看这条金线，','两面有公共棱');
       legend.innerHTML='<b>1 号和 '+n+' 号相邻</b>';
       say(n===4?'四号在纸上离一号很远。围成一圈，它们就共用这条棱了。再找找对面。':
         '折起来，一号和'+n+'号共用金色的棱，所以它们相邻。再找找，谁在一号正对面？',[505,7]);
       btn('again','摊开再选'+icon('rewind'),opposite,'cta gold')
     }
   })
 }
 function adjacent(){
   scene('adjacent',3,'看公共棱');
   v.camera=preferred=flat;v.p=1;v.selected=[1,4];
   title('纸上离得远，','折起会相邻吗？');
   legend.innerHTML='<b>看 1 号和 4 号</b>';
   say('一号和四号在长条的两头。把长条围起来，它们会共用一条棱吗？',[8,9]);
   for(const [id,label] of [['meet','会相邻'],['separate','不会相邻']]){
     btn(id,label,()=>{
       voice.stop();
       for(const b of actions.children)b.disabled=true;
       v.common='14';
       turn([-.69,.36],0,1550,()=>{
         title('首尾相接，','1 号和 4 号相邻');
         legend.innerHTML='<span><i></i>共同的一条棱</span>';
         say((id==='meet'?'判断得对。':'仔细看金线。')+'一号和四号合在这条棱上。和一号相邻的还有二号、五号和六号。',[505,7]);
         actions.replaceChildren();
         btn('pairs','三组相对面',()=>pairs(0));go('换个折法',counter)
       })
     },'answer')
   }
   resize()
 }
 function pairs(index){
   scene('pairs',3,'三组相对面');v.selected=G.pairs[index];v.xray=true;
   title(['前、后','右、左','上、下'][index]+'两面，','正好相对');
   G.pairs.forEach(([a,b],i)=>{
     const t=btn('pair'+i,a+' 和 '+b,()=>pairs(i),'',legend);t.setAttribute('aria-pressed',String(i===index))
   });
   say(v.selected.join(' 号和 ')+' 号相对。把其他四个面调成半透明，转一转，看看中间隔着的空间。',[505,7]);
   btn('pairFlat','看展开图',()=>{
     const closed=v.p<.5;
     v.xray=!closed;
     $('pairFlat').textContent=closed?'合成纸盒':'看展开图';
     $('pairFlat').disabled=true;
     turn(closed?flat:[.75,.52],closed?1:0,1200,()=>{$('pairFlat').disabled=false})
   });
   go('换个折法',counter);
   resize();turn([.75,.52],0,560)
 }
 function counter(){
   scene('counter',4,'判断展开图');
   v.net=G.bad;v.p=1;v.camera=preferred=flat;v.sequence=true;v.selected=[5,6];
   title('6 号换到上边，','还能合上吗？');
   legend.innerHTML='<span>红虚线处已剪开，两盖能各自转动</span>';
   say('红虚线已剪开。六号挪到二号上边，和五号各自都能折。合起来会怎样？',[8,9]);
   for(const [id,label] of [['works','刚好合拢'],['overlap','两盖重合'],['apart','纸会散开']]){
     btn(id,label,()=>watch(id),'answer')
   }
   tool('看原图',()=>{
     const bad=v.net===G.bad;
     v.net=bad?G.book:G.bad;extra.textContent=bad?'看改图':'看原图';
     legend.innerHTML=bad?'<span>原图 · 6 号在 2 号下边</span>':'<span>红虚线处已剪开，两盖能各自转动</span>';
     for(const b of actions.children)b.disabled=bad;
     if(bad){
       title('原来的图，','上下各一个盖');
       say('原图里，六号接在二号的下边。点“看改图”，看看六号挪到了哪里。',[505,7])
     }else{title('6 号换到上边，','还能合上吗？');say('现在六号在二号上边，折回去会怎样？',[8,9])}
     turn(flat,1,300)
   });
   resize()
 }
 function watch(id){
   voice.stop();extra.hidden=true;
   for(const b of actions.children)b.disabled=true;
   v.net=G.bad;v.sequence=true;
   help('盯住两个盖','eye');
   turn([.65,.54],.244,2200,()=>{
     scene('lid',4,'最后一折');v.sequence=true;v.selected=[5,6];
     title('5 号盖好了，','6 号往哪儿折？');
     legend.innerHTML='<b>还剩最后一折</b>';
     say((id==='apart'?'折痕都连着，纸没有散。':'')+'五号已经把顶面盖满了。试着把六号也折下来。',[505,7]);
     btn('repeat','摊开重看',counter);
     go('折下 6 号',()=>{
       voice.stop();
       for(const b of actions.children)b.disabled=true;
       turn([.52,.69],0,1550,()=>{
         v.selected=[];title('两个面，','挤在同一处');
         legend.innerHTML='<span class="error">盒顶重合 · 盒底呢？</span>';
         say((id==='overlap'?'猜对了。':'看清楚了，')+'六号正好叠在五号上。六个面只占了五个位置。把盒子翻过来看看。',[508]);
         actions.replaceChildren();btn('again','再折一次',counter);go('看盒底',hole)
       })
     })
   })
 }
 function hole(){
   scene('hole',4,'找漏掉的面');v.sequence=true;
   title('顶上多一层，','底下少一个面');
   legend.innerHTML='<span class="error">虚线围着的地方是空的</span>';
   say('粉笔会从底下掉出来。要让六号盖住盒底，应该把它接在二号的哪一边？',[8,9]);
   btn('top','上边',()=>{
     $('top').classList.add('rethink');say('上边通向盒顶，五号已经占了。想想，哪条边在盒子底下？',[505,7]);
     turn([.43,.7],0,690,()=>turn([.58,-.76],0,950))
   },'answer');
   btn('bottom','下边',repair,'answer');
   tool('重看改图',counter);resize();
   turn([.58,-.76],0,1250)
 }
 function repair(){
   scene('repair',4,'修好盒底');v.sequence=true;
   title('把 6 号移到','2 号的下边');
   legend.innerHTML='<b>上、下各有一个盖</b>';v.selected=[5,6];
   say('对。把六号接到二号的下边。再折一次，检查两个盖是不是各就各位。',[505,7]);
   btn('before','看错图',counter);
   go('折回去',()=>{
     for(const b of actions.children)b.disabled=true;
     voice.stop();turn([.63,-.56],0,2100,()=>{
       title('盖住盒底，','六个面刚刚好');
       legend.innerHTML='<span>六个面 · 没有重叠，没有缺口</span>';
       v.selected=[];say('这次，五号在上，六号在下。判断展开图，要看折回去有没有重叠，有没有缺口。',[505,7]);
       actions.replaceChildren();btn('review','再看一次',counter);go('算一算',perimeter)
     })
   }).disabled=true;
   turn(flat,1,1650,()=>{
     v.net=G.book;$('go').disabled=false
   })
 }
 function perimeter(){
   scene('perimeter',5,'压轴题');v.p=1;v.net=original;v.camera=preferred=flat;v.ruler=true;
   $('reset').hidden=true;
   title('这张展开图，','周长是多少？');
   const {counts,sum}=G.totals(v.cuts),result=sum*2;
   const formula=counts.filter(a=>a.num).map(a=>a.cm+'×'+2*a.num).join('＋');
   const own=v.net!==G.book;
   const label=own?'你的剪法':'课本剪法';
   legend.innerHTML='<span>'+label+' · 示例尺寸，单位为厘米</span>';
   help('只数外边','eye');
   say((own?'回到你剪的图。':'')+'不算粘贴边，沿外圈走一周有多长？点“分组看”，可以把一样长的边一起点亮。',[20,21]);
   const choices=[sum,76,result];
   if(sum%2===0)choices.reverse();
   else [choices[1],choices[2]]=[choices[2],choices[1]];
   function group(l){
     v.filter=l;extra.textContent=l?'换一组':'分组看';
     const row=counts.find(x=>x.cm===l);
     legend.innerHTML=row?'<b>'+l+' 厘米 × '+(row.num*2)+' 条</b><span>只数这组</span>':'<span>'+label+' · 示例尺寸，单位为厘米</span>';
     draw()
   }
   const lens=counts.filter(a=>a.num).map(a=>a.cm).concat(0);
   tool('分组看',()=>group(lens[(lens.indexOf(v.filter)+1)%lens.length]));
   for(const n of choices)btn('cm'+n,n+' 厘米',()=>{
     if(n!==result){
       $('cm'+n).classList.add('rethink');
       say(n===sum?'这是七条棱原来的总长。剪开一条棱，纸上会留下几条外边？':
         '盒子的十二条棱加起来是七十六厘米。展开后，里面五条折痕不算周长，剪口却要数两边。',[20,21]);
       return
     }
     group(0);title('一刀剪开，','多出两条外边');
     legend.innerHTML='<b>'+formula+'＝'+result+' 厘米</b>';
     say('对了。七条剪口原来共长 '+sum+' 厘米。每剪开一条棱，就有两条等长的外边。周长是 '+result+' 厘米。',[505,7]);
     try{localStorage.setItem(storage,'1')}catch(_){}
     extra.hidden=true;actions.replaceChildren();
     tool('再看折叠',()=>fold(original,true));
     btn('swap','只换一刀',exchange);
     finishButtons();resize()
   },'answer');
   resize()
 }
 // Reconnect one edge and cut an adjacent edge of the other length.
 // The original layout belongs to the learner and is never overwritten.
 function exchange(){
   const {kept,opened,after}=G.swap(v.cuts);
   const was=G.totals(v.cuts).sum*2,now=G.totals(after).sum*2;
   const delta=now-was,sign=delta>0?'增加':'减少',difference=Math.abs(delta);
   const net=G.layout(after),old=kept.len,fresh=opened.len;
   const faceIds=[...new Set([kept.i,kept.j,opened.i,opened.j])];
   const n=faceIds.map(i=>G.faces[i].n).reduce(G.add);
   const angle=[Math.atan2(n[0],n[2]),n[1]*.63];
   scene('exchange',5,'只换一刀');
   v.net=original;v.p=1;v.camera=flat;v.lock=true;
   $('reset').hidden=true;
   title('同一只盒子，','周长怎么变？');
   legend.innerHTML='<span><i class="kept"></i>留 '+old+' 厘米</span><span><i></i>剪 '+fresh+' 厘米</span>';
   help('原来 '+was+' 厘米','eye');
   const question='原来剪的 '+old+' 厘米那条棱，现在保留。换成剪 '+fresh+' 厘米的。展开图的周长会怎么变？';
   function answer(x){
     if(x!==delta){
       $('change'+x).classList.add('rethink');
       say(x===0?'盒子的大小没变。可是，这次剪开的那条棱比原来'+(delta>0?'长':'短')+'了，再想想外圈。':
       '每条剪开的棱，会在纸上出现两次。一条相差 '+difference/2+' 厘米，两条呢？',[505,7]);return
     }
     for(const el of actions.children)el.disabled=true;
     voice.stop();v.net=net;v.swap=null;v.highlight=opened.id;
     turn(flat,1,1770,()=>result(true))
   }
   function result(changed){
     scene('compare',5,'一条棱变两条边');
     v.p=1;v.camera=preferred=flat;v.net=changed?net:original;v.ruler=true;
     v.highlight=changed?opened.id:kept.id;$('reset').hidden=true;
     title(changed?'换一刀以后，':'原来的剪法，','周长 '+(changed?now:was)+' 厘米');
     const bigger=Math.max(old,fresh),smaller=Math.min(old,fresh);
     legend.innerHTML='<b>（'+bigger+'－'+smaller+'）× 2 ＝ '+difference+' 厘米</b>';
     help('看两条金边','eye');
     say(changed?'两条 '+old+' 厘米的外边，换成两条 '+fresh+' 厘米的。周长'+sign+' '+difference+' 厘米，盒子的六个面一个也没变。':
       '这两条金边原本合成一条 '+old+' 厘米的棱。换一刀，它们就会合成一道折痕。',[505,7]);
     btn('compare',changed?'看原图':'看新图',()=>{
       if(moving)return;
       $('compare').disabled=true;v.ruler=false;voice.stop();
       turn(angle,0,940,()=>{
         v.net=changed?original:net;v.highlight=changed?kept.id:opened.id;
         turn(flat,1,1030,()=>result(!changed))
       })
     });
     finishButtons();resize()
   }
   for(const x of [0,delta/2,delta]){
     const label=x===0?'不变':sign+' '+Math.abs(x);
     btn('change'+x,label,()=>answer(x),'answer').disabled=true
   }
   say(question,[8,9]);resize();
   turn(angle,0,1390,()=>{
     v.swap=[kept,opened];
     for(const b of actions.children)b.disabled=false;
     help('单位为厘米','eye')
   })
 }
 function finishButtons(){
   if(extra.hidden)tool('下一课 · 生日帽',()=>{
     voice.stop();
     try{sessionStorage.setItem('lin6-start-form','1')}catch(_){}
     location.href='./birthday-hat.html'+(lab?'?from=lab':'')
   });
   btn('redo','换种剪法',()=>start(true));
   actions.insertAdjacentHTML('beforeend','<a class="cta gold" id="back" href="'+chapter+'">回到'+(lab?'实验室':'第六章')+icon('arrow')+'</a>');
   $('back').onclick=()=>voice.stop()
 }
 const locate=e=>{const r=stage.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
 function orbit(a,b){v.camera=[a,G.clamp(b,-1.53,1.53)];v.hover='';draw()}
 stage.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0||e.target.closest('button')||v.ruler||v.lock)return;
   if(mode==='cut'){pauseDemo();cancel()}
   if(moving)return;
   drag={id:e.pointerId,start:locate(e),cam:v.camera,orbit:false};
   stage.setPointerCapture(e.pointerId)
 });
 stage.addEventListener('pointermove',e=>{
   if(moving||v.ruler||v.lock)return;
   const q=locate(e);
   if(drag&&e.pointerId===drag.id){
     const [dx,dy]=G.sub(q,drag.start);
     if(Math.hypot(dx,dy)>5)drag.orbit=true;
     if(drag.orbit){orbit(drag.cam[0]-dx*.012,drag.cam[1]+dy*.011)}
   }else if(e.pointerType==='mouse'&&!demo){
     const k=studio.hit(q);stage.style.cursor=pick&&k?'pointer':'';
     if(v.cut&&!v.warn&&v.cuts.length<7){
       const t=k&&!v.cuts.includes(k)?k:'';
       if(v.hover!==t){v.hover=t;draw()}
     }
   }
 });
 stage.addEventListener('pointerleave',()=>{if(v.hover){v.hover='';draw()}});
 stage.addEventListener('pointerup',e=>{
   if(!drag||drag.id!==e.pointerId)return;
   const tap=!drag.orbit;drag=null;
   if(tap&&pick)pick(studio.hit(locate(e)))
 });
 stage.addEventListener('lostpointercapture',()=>{drag=null});
 stage.addEventListener('keydown',e=>{
   if(e.target!==stage||v.ruler||v.lock)return;
   const by={ArrowLeft:[.22,0],ArrowRight:[-.22,0],ArrowUp:[0,.16],ArrowDown:[0,-.16]};
   if(e.key==='0')reset();
   if(!by[e.key]||moving)return;
   e.preventDefault();if(mode==='cut')pauseDemo();
   orbit(...G.add(v.camera,by[e.key]))
 });
 window.addEventListener('pagehide',pauseDemo);
 start(launch);
})();
