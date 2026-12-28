(()=>{
  'use strict';
  const $=id=>document.getElementById(id),stage=$('stage'),actions=$('actions');
  const {F,E,names,strips}=CaseGeometry;
  const {cos,sin,atan2,max,min,PI,hypot}=Math;
  const studio=CaseStudio.make(stage),voice=makeLinNarrator();
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  const lab=new URLSearchParams(location.search).get('from')==='lab';
  const back=(lab?'../ct1217-chapter6-3d/':'./')+'#caseLesson';
  const startView=[.56,.65],edgeView=[.52,.46];
  const basicKey='lin6-form-p155-case-v1',moreKey='lin6-form-p155-strips-v1';
  let autoStart=lab;
  try{autoStart=autoStart||sessionStorage.getItem('lin6-start-form')==='1';sessionStorage.removeItem('lin6-start-form')}catch(_){}
  $('exit').href=back;
  if(lab)$('exit').querySelector('span').textContent='实验室';
  $('portrait').querySelector('img').onerror=e=>e.target.hidden=true;
  function get(key){
    try{const v=Number(localStorage.getItem(key));return Number.isInteger(v)&&v>0&&v<=3?v:0}catch(_){return 0}
  }
  function save(key,value){try{localStorage.setItem(key,String(max(value,get(key))))}catch(_){}}
  function visit(href){
    voice.stop();
    if(href!==back)try{sessionStorage.setItem('lin6-start-form','1')}catch(_){}
    location.href=href
  }
  const icon=id=>'<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#'+id+'"/></svg>';
  const say=(text,prompt=[505,7],auto=true)=>voice.line(text,prompt,auto);
  const info=text=>$('legend').innerHTML=text;
  const title=(a,b)=>{$('question').innerHTML=a+'<em>'+b+'</em>'};
  const tip=text=>$('tip').innerHTML=icon('turn')+text;
  function button(id,label,fn,cls='cta'){
    const el=document.createElement('button');el.id=id;el.type='button';el.className=cls;
    el.innerHTML=label;el.onclick=fn;actions.appendChild(el);return el
  }
  const go=(label,fn)=>button('go',label+icon('arrow'),fn,'cta gold');
  function tool(label,fn){
    const el=$('extra');el.hidden=false;el.textContent=label;el.onclick=fn;
  }
  function choices(options,ok,pass,miss){
    for(const opt of options){
      const el=button('opt'+opt.split(' ')[0],opt,()=>{
        if(opt===ok){pass();return}
        actions.querySelectorAll('.answer').forEach(b=>b.classList.remove('rethink'));
        el.classList.add('rethink');miss(opt);
      },'answer')
    }
  }
  let state,onPick,home,frame=0,drag=null;
  const draw=()=>studio.render(state);
  const fit=()=>{studio.resize();if(state)draw()};
  function stop(){cancelAnimationFrame(frame);frame=0;drag=null}
  function orbit(yaw,pitch){
    state.yaw=atan2(sin(yaw),cos(yaw));
    state.pitch=min(1.46,max(-1.46,pitch));
    state.hot=-1;stage.removeAttribute('data-cursor');draw()
  }
  function swing(end,ms=780){
    stop();
    const ya=state.yaw,pi=state.pitch,t0=performance.now();
    const dy=atan2(sin(end[0]-ya),cos(end[0]-ya));
    function tick(now){
      const t=reduce.matches?1:max(0,min(1,(now-t0)/ms)),u=t*t*(3-2*t);
      orbit(ya+dy*u,pi+(end[1]-pi)*u);
      frame=t<1?requestAnimationFrame(tick):0;
    }
    frame=requestAnimationFrame(tick);
  }
  function flip(){swing([state.yaw+PI,-state.pitch],900)}
  $('flip').onclick=flip;
  $('reset').onclick=()=>swing(home,500);
  function enter(mode,no,phase,cam=startView,extra={}){
    stop();voice.stop();onPick=null;home=cam;
    state={mode,yaw:cam[0],pitch:cam[1],picked:[],chosen:[],hot:-1,...extra};
    actions.replaceChildren();$('extra').hidden=true;$('extra').onclick=null;
    $('lesson').dataset.mode=mode;
    stage.removeAttribute('data-cursor');
    $('step').textContent=no>5?'提高 '+(no-5)+' / 3':'基础 '+no+' / 5';
    $('phase').textContent=phase;
    document.querySelectorAll('#progress i').forEach((v,k)=>{
      v.hidden=no>5&&k>=3;v.classList.toggle('lit',k<(no>5?no-5:no))
    });
    tip('拖动旋转');info('');fit()
  }
  function clearPick(){
    state.picked=[];draw();counter();
  }
  const units={face:['贴好','个面'],edge:['贴好','条棱'],pin:['装好','个护角']};
  function counter(repeat=false){
    const [verb,noun]=units[state.mode];
    info('<span class="mark">'+verb+' <b>'+state.picked.length+'</b> '+noun+'</span>'+(repeat?'<span class="common">这里数过了</span>':''))
  }
  function record(label){
    tip(label+' · 拖动旋转');counter();tool('重数',clearPick);
    onPick=i=>{
      const used=state.picked.includes(i);
      if(!used)state.picked.push(i);
      counter(used);draw()
    }
  }
  // 1. The camera never counts surfaces for the learner.
  function faces(auto=true){
    enter('face',1,'贴面纸');title('每面贴一张，','需要几张纸？');
    record('点面贴纸');
    say('把乒乓球拍盒看成长方体。点一下贴一张，再把盒子翻过来。别漏了藏着的面。',['x/193ec15f38cd'],auto);
    choices(['3 张','6 张','8 张'],'6 张',pairs,ans=>{
      say(ans==='3 张'?'刚才只能看见三个面。翻过来，看看另外一边还有几个面。':'八个是盒子的顶点。把相对的两个面看成一对，能找到几对？');
      if(ans==='3 张')flip()
    })
  }
  function pairs(){
    enter('pair',1,'面围成体',startView,{chosen:[0,1]});
    title('6 个面，','刚好配成 3 对');
    say('上和下、前和后、左和右。每一对都有两个相对的面。这六个面围成了一个长方体。',['x/193ec15f38cd']);
    const cams=[[.56,.87],[.26,.23],[1.22,.24]];
    function pair(j,turn=true){
      state.chosen=[2*j,2*j+1];
      info('<span class="mark">'+names[2*j]+'面　↔　'+names[2*j+1]+'面</span><span>相对的面没有公共棱</span>');
      [...actions.querySelectorAll('[data-pair]')].forEach((b,k)=>b.setAttribute('aria-pressed',k===j));
      home=cams[j];
      draw();if(turn)swing(home)
    }
    for(const [j,t] of ['上下','前后','左右'].entries())button('pair'+j,t,()=>pair(j)).dataset.pair=j;
    tip('翻面看另一张');go('找接缝',seam);pair(0,false);
    onPick=i=>{pair(i>>1,false);draw()}
  }
  // 2. Distinguish one shared segment from the other edges of the two faces.
  function seam(){
    enter('seam',2,'找公共棱',edgeView,{chosen:[0,2]});
    title('两张纸的接缝，','是什么图形？');
    info('<span>用手指点一下接缝</span>');
    say('上面和前面相邻。试着点一下它们都碰到的地方。护条要沿着哪里贴？',['x/193ec15f38cd']);
    onPick=i=>{
      const correct=strips(state.chosen).parts[i].length===2;
      state.picked=correct?[i]:[];state.flash=correct?-1:i;draw();
      if(correct){info('<span class="mark">找到了！沿着亮边看</span>');say('顺着亮边从一头走到另一头。想想它有没有长度。')}
      else{say('这条边没有同时挨着上面和前面。先找两种颜色碰到的地方。');swing(edgeView)}
    };
    choices(['一个点','一条线','一个面'],'一条线',()=>{
      enter('seamOK',2,'面相交成线',edgeView,{chosen:[0,2]});
      title('这条公共边，','叫作棱');info('<span>两个相邻的面共用一条棱</span>');
      say('一张纸的一条边，也正好是另一张纸的一条边。两面共用的是同一条线段，只要一根护条。',['x/193ec15f38cd']);
      button('again','再找一次',seam);go('数护条',edges);
    },a=>{
      swing(edgeView);say(a==='一个点'?'点标出一个位置。从接缝的一头划到另一头，中间还经过很多点。':'纸铺满一整面。只沿着两张纸的交界划过，会留下什么？')
    });
    tool('指给我看',()=>{swing(edgeView);onPick(strips(state.chosen).parts.findIndex(p=>p.length===2))})
  }
  function edges(){
    enter('edge',3,'贴护条',edgeView);
    title('每条棱贴一根，','一共要几根？');record('点棱贴条');
    say('点一条棱，贴一根护条。先数上面一圈，再数下面一圈，最后找竖着的。');
    choices(['8 根','24 根','12 根'],'12 根',groups,a=>{
      if(a==='8 根'){say('上下两圈数过了。连接这两圈的竖棱，你也数了吗？');swing([.72,.17])}
      else{say('六个面，每面四条边，得到二十四次。每条棱都被两个面各数了一次。想想要除以几。');swing(edgeView)}
    })
  }
  function groups(){
    enter('groups',3,'分组看棱',edgeView,{ghost:true,group:-1});
    title('分三组，','一共 12 条棱');
    say('上面四条，下面四条，竖着的还有四条。加起来十二条。虚线是转到背后去的棱。');
    const positions=[[.51,.92],[.56,-.92],[.69,.26],edgeView];
    const labels=['上圈','下圈','竖棱','合看'];
    function show(j,turn=true){
      state.group=j===3?-1:j;
      info('<span class="mark">'+(j===3?'4 ＋ 4 ＋ 4 ＝ 12':labels[j]+' · 4 条')+'</span><span>虚线在背面</span>');
      [...actions.querySelectorAll('[data-set]')].forEach((b,k)=>b.setAttribute('aria-pressed',j===k));
      home=positions[j];draw();if(turn)swing(home,660);
    }
    labels.slice(0,3).forEach((s,i)=>button('row'+i,s,()=>show(state.group===i?3:i)).dataset.set=i);
    tool('合看',()=>show(3));go('装护角',pins);show(3,false)
  }
  function pins(){
    enter('pin',4,'装护角',edgeView);
    title('每个顶点装一个，','要几个护角？');record('点顶点');
    say('棱和棱相交的地方就是顶点。点一下顶点，装一个护角。装完眼前的，再翻面看看。');
    choices(['6 个','8 个','12 个'],'8 个',()=>{
      enter('pindone',4,'上下两层',edgeView,{ghost:true});
      title('上面 4 个，','下面也有 4 个');info('<span class="mark">4 ＋ 4 ＝ 8</span><span>翻面查漏</span>');
      say('每条竖棱的一头在上面，一头在下面。四条竖棱正好把八个顶点都串起来了。');
      button('again','再装一次',pins);go('看一个角',meet)
    },a=>{say(a==='6 个'?'六个是面的数量。每个长方形有四个角。先看上面，再看下面。':'十二条棱不需要十二个护角。好几条棱会碰到同一个顶点。');flip()})
  }
  function meet(){
    enter('meet',5,'看交点',edgeView,{vertex:7});
    title('在同一个顶点，','几条棱相交？');
    info('<span>换个顶点也试一试</span>');tip('点顶点 · 拖动旋转');
    say('盯住金色的点，从这里出发，沿着不同方向的棱走。数一数，有几条？',['x/5d00a9424e7a']);
    onPick=i=>{state.vertex=i;draw()};
    choices(['2 条','3 条','4 条'],'3 条',()=>complete(state.vertex),()=>{
      const v=state.vertex;
      swing([(v&1?1:-1)*(v&4?.72:PI-.72),v&2?.55:-.55]);
      say('手指从金色顶点出发。沿着盒子的长、宽、高，各能走出几条棱？')
    })
  }
  function complete(v){
    const cam=[(v&1?1:-1)*(v&4?.65:PI-.65),v&2?.55:-.55];
    enter('meet',5,'基础完成',cam,{vertex:v,solved:true});
    save(basicKey,1);
    title('3 条棱，','交在 1 个顶点');
    info('<span class="mark">6 个面　12 条棱　8 个顶点</span>');
    say('点一下别的顶点，沿三条亮边看。长方体每个顶点都连着三条棱。想多试一步，就给两个面封边。',['x/a689c0d55d89']);
    onPick=i=>{state.vertex=i;draw()};
    const resume=get(moreKey);
    button('next','平面和曲面',()=>visit('./contact.html'+(lab?'?from=lab':'')));button('train','同步训练',()=>visit('./#train-4'));
    go(resume>0&&resume<3?'继续封边':'封边试试',()=>practice(resume===3?0:resume));
    tool('重学',()=>faces())
  }
  // Each prompt changes just one condition. Repeated edges get one cap, even in free mode.
  const tests=[
    {label:'相邻两面',faces:[0,2],ask:'只封上面和前面，',choices:[6,7,8],hint:'两张纸挨着的那一条，要贴两次吗？把刚才找到的接缝再找出来。',why:'上面先用四根。前面和上面共用一条，所以只要再加三根。四加三，正好七根。'},
    {label:'相对两面',faces:[0,1],ask:'改封上面和下面，',choices:[7,12,8],hint:'上下两面隔着一段距离。它们有没有共用的棱？竖棱在这两面的边上吗？',why:'上下两面相对，没有公共棱。各用四根，一共八根。两面之间的竖棱不用封。'},
    {label:'三面交于一点',faces:[0,2,5],ask:'上、前、右三面，',choices:[9,11,12],hint:'先封上面和前面，共七根。右面与这两个面各共用一条棱，还缺几根？',why:'先封上面和前面用了七根。右面的上边、前边都封过，只要再加两根。一共九根。'}
  ];
  function keyFaces(list){
    return list.map((f,j)=>'<span><i class="sample" style="background:'+CaseStudio.colors[j]+'"></i>'+names[f]+'面</span>').join('')
  }
  function formula(s){
    if(s.total===4)return '<span class="mark">一个面 · 4 根</span>';
    const edges=s.total===8?'4 ＋ 4':(s.total/4)+' × 4';
    return '<span class="mark">'+edges+(s.shared?' − '+s.shared:'')+' ＝ <b>'+s.used+' 根</b></span>'+
      (s.shared?'<span class="common">共用 '+s.shared+' 条</span>':'<span>没有共用棱</span>')
  }
  function practice(n){
    const t=tests[n],s=strips(t.faces);
    enter('ask',n+6,t.label,edgeView,{chosen:t.faces.slice()});
    title(t.ask,'要几根护条？');info(keyFaces(t.faces));
    say(t.ask+'每条边都要封。共用的棱，只贴一根。先想一想，再选。',[7]);
    tool('提示',()=>{say(t.hint);swing(n===1?[.63,-.65]:[.7,.67])});
    choices(t.choices.map(x=>x+' 根'),s.used+' 根',()=>proof(n),()=>{say(t.hint);swing(n===1?[.63,-.65]:[.7,.67])})
  }
  function proof(n){
    const t=tests[n];
    enter('proof',n+6,n===2?'提高完成':'验一验',edgeView,{chosen:t.faces.slice(),ghost:true});
    save(moreKey,n+1);
    let count=t.faces.length;
    function show(){
      state.chosen=t.faces.slice(0,count);
      const s=strips(state.chosen);
      title(count===t.faces.length?t.label+'，':'先看'+state.chosen.map(i=>names[i]).join('、')+'面，','用了 '+s.used+' 根');
      info(formula(s));draw();
      $('extra').textContent=count===t.faces.length?'逐面看':'加'+names[t.faces[count]]+'面'
    }
    tool('逐面看',()=>{
      count=count===t.faces.length?1:count+1;show();
      swing(n===1&&count===2?[.53,-.49]:edgeView);
      say(count===t.faces.length?t.why:count===1?'第一面先用四根。再加一个面试试。':'第二面只加三根。右面还有两条没封，点加右面看看。')
    });
    show();say(t.why);
    button('redo','重做',()=>practice(n));
    if(n===2){button('home','目录',()=>visit(back));go('自己选面',free)}
    else{button('home','目录',()=>visit(back));go(n===0?'换一对面':'再添一面',()=>practice(n+1))}
  }
  function free(){
    enter('free',8,'自己选面',startView,{chosen:[],ghost:true});
    $('step').textContent='动手试';tip('点面 · 拖动旋转');
    function update(){
      const s=strips(state.chosen);
      title(state.chosen.length?'封 '+state.chosen.length+' 个面，':'你来选面，',s.used?'用 '+s.used+' 根护条':'试试不同贴法');
      info(s.used?formula(s):'<span>点选一个面，再点一次取消</span>');
      draw()
    }
    update();
    const prompt='任意点几个面，看橙色的公共棱。试着只选四个面，看看护条数量会不会变。';
    say(prompt);
    onPick=i=>{
      const a=state.chosen;
      const previous=a.length;
      if(a.includes(i))a.splice(a.indexOf(i),1);else a.push(i);
      if(previous===4)say(prompt,[505,7],false);
      update();
      if(a.length===4){
        const left=names.filter((_,k)=>!a.includes(k)).map(n=>n+'面').join('和');
        say(strips(a).used===12?left+'没选。它们相对，没有公共棱，所以十二条棱都封到了。':
          left+'没选。它们相邻，白色的公共棱就空着。十二减一，只用十一根。')
      }
    };
    tool('清空',()=>{state.chosen=[];say(prompt,[505,7],false);update()});
    button('restart','重新学',()=>faces());
    button('train','同步训练',()=>visit('./#train-4'));
    go('平面和曲面',()=>visit('./contact.html'+(lab?'?from=lab':'')))
  }
  function choose(i){
    if(!onPick||i<0)return;
    state.hot=-1;onPick(i)
  }
  function hit(e){
    const r=stage.getBoundingClientRect();
    return studio.hit(e.clientX-r.left,e.clientY-r.top)
  }
  stage.onpointerdown=e=>{
    if(e.target.closest('#tools')||e.button!==0||drag)return;
    stop();stage.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:state.yaw,pitch:state.pitch,moved:false}
  };
  stage.onpointermove=e=>{
    if(!drag){
      if(e.pointerType!=='mouse'||!onPick)return;
      const k=e.target.closest('#tools')?-1:hit(e);
      if(state.hot!==k){state.hot=k;stage.dataset.cursor=k>=0?'pick':'';draw()}
      return
    }
    if(drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(hypot(dx,dy)>7)drag.moved=true;
    if(drag.moved)orbit(drag.yaw-dx*.011,drag.pitch+dy*.011)
  };
  stage.onpointerup=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const click=!drag.moved&&hypot(e.clientX-drag.x,e.clientY-drag.y)<10;
    drag=null;if(click)choose(hit(e))
  };
  stage.onpointerleave=()=>{if(!drag&&state.hot!==-1){state.hot=-1;draw()}};
  stage.onpointercancel=stage.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null};
  stage.onkeydown=e=>{
    if(e.target!==stage)return;
    const delta={ArrowUp:[0,-.22],ArrowDown:[0,.22],ArrowLeft:[.24,0],ArrowRight:[-.24,0]}[e.key];
    if(delta){e.preventDefault();stop();orbit(state.yaw+delta[0],state.pitch+delta[1]);return}
    if(e.key==='0')swing(home);
    if(e.key===' '&&onPick){
      e.preventDefault();stop();
      const ids=studio.visible();state.hot=ids[(ids.indexOf(state.hot)+1)%ids.length]??-1;draw()
    }
    if(e.key==='Enter'&&onPick){
      e.preventDefault();choose(state.hot>=0?state.hot:studio.visible()[0]??-1)
    }
  };
  addEventListener('resize',fit);addEventListener('pageshow',fit);
  addEventListener('pagehide',stop);
  if(window.ResizeObserver)new ResizeObserver(fit).observe(stage);
  const resume=get(moreKey);
  if(new URLSearchParams(location.search).has('resume')&&get(basicKey)&&resume<3)practice(resume);
  else faces(autoStart)
})();
