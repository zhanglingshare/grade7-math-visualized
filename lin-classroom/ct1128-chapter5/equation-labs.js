// 第五章章末压轴。复用正式课堂的题目、录音、选项和进度，动点动角仍由原页负责。
(() => {
  'use strict';
  const labs=new Map(), host=$('lesson'), saved=document.createDocumentFragment();
  const teal='#107866',blue='#2169a5',gold='#ab561e',violet='#7754a8',red='#b13742',ink='#172e42',mute='#536c7b',grid='#c9d6db';
  const line=sL,rect=sR,circle=sC,esc=sEsc;
  const text=(x,y,v,c=ink,z=18,anchor='middle')=>sT(x,y,v,c,z,anchor,650);
  const fmt=n=>String(+n.toFixed(3));
  const ratio=(a,b)=>{const gcd=(u,v)=>v?gcd(v,u%v):u;const g=gcd(a,b);return b===g?String(a/g):a/g+'/'+b/g};
  const path=(pts,c,w=3,dash='')=>'<polyline points="'+pts.join(' ')+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="'+dash+'" fill="none"/>';
  const poly=(pts,c)=>'<polygon points="'+pts.join(' ')+'" fill="'+c+'"/>';
  const badge=(x,y,w,v,c=teal,bg='#dff3ec')=>rect(x,y,w,33,bg,'none',9)+text(x+w/2,y+23,v,c,18);
  const head=(name,result,c=teal)=>text(18,30,name,ink,20,'start')+text(462,30,result,c,20,'end')+line(18,45,462,45,grid,1);
  const plot=(desc,body)=>'<svg role="img" aria-label="'+esc(desc)+'" viewBox="0 0 480 288" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>';
  const style=document.createElement('style');
  style.textContent=`
    main:has(.math5){max-width:1170px;padding-top:4px}
    .math5{color:#e8f3fb;font-variant-numeric:tabular-nums}
    .math5 button{touch-action:manipulation;cursor:pointer;min-height:40px;font-size:14px;padding:8px 12px;line-height:1.35}
    .math5 button:focus-visible,.math5 input:focus-visible{outline:2px solid #ffd386;outline-offset:2px}
    .math5 button:disabled{cursor:default}
    .math5 h2{font-size:clamp(19px,3.8vw,27px);letter-spacing:.01em;line-height:1.3;margin:9px 0 10px}
    .m5bar,.m5line,.m5audio,.m5path,.m5tick{display:flex;align-items:center;gap:7px}
    .m5bar{justify-content:space-between;flex-wrap:wrap}
    .m5audio{margin-left:auto}
    .m5bar small{color:#91dacb;font-weight:650}
    .m5path{margin:10px 0 12px;gap:5px}
    .m5path button,.m5line>button{flex:1;min-width:0}
    .m5path button{border-color:#32526a;background:#122737;color:#c6dce8;padding-inline:4px}
    .m5path button[aria-pressed=true],.m5stops button[aria-pressed=true]{color:#c1fae7;border-color:#59ae99;background:#174b44}
    .m5grid{display:grid;grid-template-columns:minmax(0,1.42fr) minmax(0,1fr);align-items:start;gap:16px}
    .m5side,.m5stage{min-width:0}
    .math5 .problem{margin:0;background:#152c3f;font-size:15px;line-height:1.62;padding:10px 14px;color:#e4f0f7}
    .math5 .scene{background:#102636;border-color:#35566e}
    .math5 #drawing{background:linear-gradient(155deg,#fffdf6,#f3f6f5);font-variant-numeric:tabular-nums}
    .math5 #drawing svg{width:100%;height:auto;max-height:none;min-height:0;display:block}
    .math5 .controls{display:grid;grid-template-columns:auto 1fr auto;gap:9px;padding:10px 10px 4px}
    .math5 .controls button{padding:6px 11px;color:#e1f4ff}
    .math5 #range{width:100%;min-width:0;accent-color:#f4c571;height:35px;margin:0;cursor:grab}
    .math5 #play{color:#102b36;background:#87e1ca;border:1px solid #8adacb;font-weight:750}
    .m5stops{display:flex;gap:6px;padding:4px 10px 10px;flex-wrap:wrap}
    .m5stops button{flex:1 0 auto;font-size:14px;padding:6px 8px;min-height:38px}
    .m5tick{justify-content:space-between;padding:10px 13px 0;font-size:14px;color:#a6c2d6}
    .m5tick output{color:#ffd486;font-weight:750;font-size:16px}
    .m5say{display:flex;gap:12px;align-items:flex-start;padding:12px;background:#132b3c;border:1px solid #294958;border-radius:14px}
    .m5say img{width:50px;height:60px;border-radius:10px;object-fit:cover}
    .m5say strong{font-size:14px;color:#f8ce85}
    .m5say p{font-size:16px;line-height:1.65;margin:4px 0 0}
    .m5line{margin-top:12px}
    .m5hint{font-size:16px;line-height:1.65;color:#d1e7f1;padding:12px 2px 0}
    .math5 .m5math{font-size:clamp(16px,2vw,21px);line-height:1.55;font-weight:650;color:#ffdf9b;background:#243c45;border-radius:11px;padding:12px;margin-top:10px}
    .math5 .m5math small{display:block;font-size:14px;color:#96e8cf;letter-spacing:.04em;margin-bottom:5px}
    .math5 #answer:empty,.math5 #status:empty{display:none}
    .math5 #answer{display:grid;gap:8px;margin-top:10px}
    .math5 .ans-item{display:block;padding:9px 10px}
    .math5 .ans-c{font-size:15px;font-weight:650;color:#e4eef4}
    .math5 .ans-item em{float:right}
    .math5 .chips{gap:6px;display:flex;flex-wrap:wrap;margin-top:7px}
    .math5 .chip{font-size:16px;flex:1;min-width:0;padding:6px 3px}
    .math5 .chip.sel{box-shadow:inset 0 0 0 1px #a4ead8}
    .math5 .chip[disabled].sel{opacity:1}
    .math5 #status{font-size:15px;line-height:1.6;margin:10px 0 0;color:#ffc69f}
    .math5 #status.ok{color:#9df1d4}
    .math5 #status:focus{outline:0}
    .math5 .reason5{text-align:left;line-height:1.5;padding:11px 13px;font-size:15px}
    .math5 .reason5.bad{background:#512e39;border-color:#df9482}
    .math5 .sum5{display:flex;gap:8px;justify-content:space-between;align-items:center;padding:10px 3px;border-bottom:1px solid #304658;font-size:15px}
    .math5 .sum5 b{color:#ffd180}
    .math5 .verify{font-size:16px;min-height:45px}
    .math5 .primary{font-weight:750}
    @media(min-width:851px){.m5stage{position:sticky;top:12px}}
    @media(max-width:850px){
      .m5grid{display:block}.m5side{margin-top:10px}
      .math5 .problem{font-size:14px;padding:8px 11px}
      .m5say p,.m5hint{font-size:15px}
      .m5say img{width:43px;height:52px}
      .m5say{padding:9px 10px;gap:9px}
      .m5path{margin:8px 0}
      .m5bar button,.m5path button{font-size:14px;padding:6px 9px}
      .m5stops{padding-inline:8px;gap:5px}
      .m5stops button{font-size:13px;padding:6px 5px}
      .m5audio{gap:5px}.m5bar{gap:5px}
    }
    @media(max-width:369px){.m5bar button,.m5path button{font-size:13px;padding-inline:6px}.m5bar small{font-size:12px}.math5 .chip{font-size:15px}}
  `;
  document.head.appendChild(style);
  let current=-1,L,v,mode,part,passed,proved,reading,guidePick,guideOK,guideDone,attempt;
  const el=id=>document.getElementById(id);
  function halt(){
    cancelAnimationFrame(raf);raf=0;
    if(el('play'))el('play').textContent='播到下一处';
  }
  function cancel(){
    halt();stopVoice();
  }
  function paint(n){
    v=Math.max(L.min,Math.min(L.max,Math.round(n)));
    const data=L.frame(v,stage===3||stage===4);
    el('drawing').innerHTML=plot(data.alt,data.svg);
    if(L.span){
      const [a,b,label]=L.span(v);
      el('range').min=a;el('range').max=b;
      host.querySelector('label[for=range]').textContent=label;
    }
    el('range').value=v;
    el('range').setAttribute('aria-valuetext',data.value);
    el('measure').textContent=data.value;
    if(el('observation'))el('observation').textContent=data.note;
    host.querySelectorAll('[data-mark]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.mark===v)));
  }
  function play(){
    if(raf){halt();return}
    const [lo,hi]=L.span?L.span(v):[L.min,L.max];
    const start=v>=hi?lo:v,end=L.stops.find(a=>a>start&&a<=hi)??hi;
    const ts=performance.now(),duration=Math.max(750,(end-start)*L.ms);
    el('play').textContent='暂停';
    function frame(now){
      const k=Math.min(1,(now-ts)/duration);
      paint(start+k*(end-start));
      if(k<1)raf=requestAnimationFrame(frame);else halt();
    }
    raf=requestAnimationFrame(frame);
  }
  function wireScene(){
    el('range').oninput=e=>{halt();paint(+e.target.value)};
    el('play').onclick=play;
    el('reset').onclick=()=>{halt();paint(stage===3?L.frames[part]:L.min)};
    host.querySelectorAll('[data-mark]').forEach(b=>b.onclick=()=>{halt();paint(+b.dataset.mark)});
    const d=el('drawing');
    if(L.pick){
      d.style.touchAction='pan-y';d.style.cursor='ew-resize';
      const drag=e=>{
        const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(d.firstElementChild.getScreenCTM().inverse());
        const val=L.pick(pt.x,pt.y,v);
        if(val!=null){halt();paint(val)}
      };
      d.onpointerdown=e=>{if(e.button!==0||!e.isPrimary)return;d.setPointerCapture(e.pointerId);drag(e)};
      d.onpointermove=e=>{if(d.hasPointerCapture(e.pointerId))drag(e)};
    }
    paint(v);
  }
  const button=(id,label,primary=false)=>'<button id="'+id+'" class="'+(primary?'primary':'')+'">'+label+'</button>';
  function proceed(label,fn,back){
    el('move5').innerHTML=(back?button('prev','上一步'):'')+button('next',label,true);
    el('next').onclick=fn;
    if(back)el('prev').onclick=back;
  }
  function message(s,ok=false){
    const d=el('status');d.textContent=s;d.className=ok?'status ok':'status';
    if(s&&d.getBoundingClientRect().bottom>innerHeight)d.scrollIntoView({block:'nearest'});
  }
  function formatChoice(t){
    return t.replace(/（填[012]）/,'').replace(/^-/,'−');
  }
  function question(k){
    const pick=mode==='guide'?guidePick:capPick[k];
    const state=mode==='guide'?(guideOK?1:0):capState[k];
    const options=rot(CAP_SPEC[qi][k].slice(),qi*3+k*2+1);
    return '<div class="ans-item '+(state===1?'ok':state===2?'bad':'')+'" data-i="'+k+'"><span class="ans-c">'+(k+1)+'　'+esc(L.labels[k])+'</span><em>'+(state===1?'✓':state===2?'×':'')+'</em><div class="chips">'+options.map(t=>'<button data-t="'+esc(t)+'" data-i="'+k+'" aria-pressed="'+(pick===t)+'" class="chip'+(pick===t?' sel':'')+'" '+(state===1?'disabled':'')+'>'+formatChoice(t)+'</button>').join('')+'</div></div>';
  }
  function correct(k,t){return t!=null&&sameNum(capVal(t),CH[qi].ans[k])}
  function options(){
    const guided=mode==='guide',box=el('answer');
    box.innerHTML=(guided?question(part):[0,1,2,3].map(question).join(''))+(guided&&guideOK?'':'<button class="verify" id="verify">'+(guided?'核对这一步':'验证四个结论')+'</button>');
    box.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{
      const k=+b.dataset.i;
      if(guided)guidePick=b.dataset.t;
      else{capPick[k]=b.dataset.t;capState[k]=0}
      const row=b.closest('.ans-item');
      row.classList.remove('bad');row.querySelector('em').textContent='';
      row.querySelectorAll('.chip').forEach(x=>{x.classList.toggle('sel',x===b);x.setAttribute('aria-pressed',String(x===b))});
      message('');
    });
    if(el('verify'))el('verify').onclick=()=>{
      halt();
      if(guided){
        if(guidePick==null){message('先选一个答案。');return}
        if(!correct(part,guidePick)){message(L.errors[part]);say('还不对，再检查一遍。');return}
        guideOK=true;guideDone[part]=true;options();say('答对了！');
        message('答对了。'+L.why[part],true);
        proceed(part===3?'试着独立做':'下一小问',()=>part===3?change('solve'):change('guide',part+1));
        return;
      }
      capState=capPick.map((t,k)=>t==null?0:correct(k,t)?1:2);
      const bad=capState.indexOf(2),missing=capState.indexOf(0);
      options();
      if(bad>=0||missing>=0){
        if(bad>=0){message('第 '+(bad+1)+' 问再想想。'+L.errors[bad]);say('还不对，再检查一遍。')}
        else message('第 '+(missing+1)+' 问还没选。已答对的选项会保留。');
        return;
      }
      passed=true;change('proof');
    };
  }
  function change(m,k=0){
    cancel();mode=m;part=k;
    if(m==='watch')v=L.frames[k];
    if(m==='guide'){
      guidePick=null;guideOK=guideDone[k];
      if(guideOK)guidePick=CAP_SPEC[qi][k].find(t=>correct(k,t));
      v=L.guide?.[k]??L.start;
    }
    if(m==='solve'&&passed)mode=proved?'review':'proof';
    if(m==='solve'&&!attempt){v=L.start;attempt=true}
    stage=({read:0,see:1,solve:2,guide:2,proof:2,watch:3,review:4})[mode];sub=part;
    layout();
  }
  function layout(){
    const q=CH[qi],m=mode;
    const guide=m==='guide',watch=m==='watch';
    const stepName=watch?'第 '+(part+1)+' 步 / 4':guide?'第 '+(part+1)+' 问 / 4':m==='proof'?'推理验证':m==='review'?'回顾':'';
    reading=m==='proof'?'答对了！':guide?(part===0?'先观察变化。'+q.hint:''):speakText();
    const subtitle=({read:L.ask,see:q.hint,solve:'四个小问都选好，再验证。',guide:L.prompts[part],proof:'四个结果都算对了。哪条理由能解释这道题？',review:q.tips[q.correct],watch:q.steps[part]})[m];
    const group=watch?'watch':guide?'guide':m==='read'||m==='see'?'read':'solve';
    host.innerHTML=`
      <div class="m5bar"><button id="back">‹ 题目</button><small id="progress">章末压轴 · ${qi+1} / 6</small>
      <div class="m5audio"><button id="silence">停止讲解</button><button id="replay">重听</button></div></div>
      <h2 id="name">${esc(q.title)}</h2>
      <div class="problem" id="problem">${esc(q.stem.replace('（甲填1、乙填2）','').replace('（能填1，否填0）',''))}</div>
      <nav class="m5path" aria-label="学习方式">${[['read','观察'],['watch','看老师做'],['guide','跟老师做'],['solve','自己求解']].map(([val,s])=>'<button data-way="'+val+'" aria-pressed="'+(val===group)+'">'+s+'</button>').join('')}</nav>
      <div class="m5grid"><div class="m5stage"><div class="scene">
      <div id="drawing"></div><div class="m5tick"><label for="range">${L.measure}</label><output id="measure" for="range"></output></div>
      <div class="controls"><button id="play">播到下一处</button><input id="range" type="range" min="${L.min}" max="${L.max}" step="1"><button id="reset">复位</button></div>
      <div class="m5stops">${L.marks.map(([n,s])=>'<button data-mark="'+n+'">'+s+'</button>').join('')}</div></div>
      ${['read','see','watch'].includes(m)?'<div id="observation" class="m5hint"></div>':''}</div>
      <div class="m5side"><div class="m5say"><img src="${portrait.base}" alt="林老师"><div><strong>林老师　<span id="phase">${stepName}</span></strong><p id="speech">${esc(subtitle)}</p></div></div>
      <div id="answer"></div><div id="explain"></div><div id="status" role="status"></div><div class="m5line" id="move5"></div></div></div>`;
    el('back').onclick=()=>{cancel();location.href='./index.html'};
    el('silence').onclick=cancel;
    if(!reading)el('replay').textContent='重听题目';
    el('replay').onclick=()=>say(reading||('峰玮，先读题。'+q.stem),true);
    host.querySelectorAll('[data-way]').forEach(b=>b.onclick=()=>change(b.dataset.way));
    wireScene();
    if(m==='read')proceed('看懂变化',()=>change('see'));
    if(m==='see')proceed('自己求解',()=>change('solve'),()=>change('read'));
    if(watch){
      el('explain').innerHTML='<div class="m5math"><small>'+L.titles[part]+'</small>'+esc(L.math[part])+'</div><div class="m5hint">'+esc((L.after||L.why)[part])+'</div>';
      proceed(part===3?(proved?'回顾结论':'跟老师做'):'下一步讲解',()=>part<3?change('watch',part+1):change(proved?'review':'guide'),()=>part?change('watch',part-1):change('see'));
    }
    if(guide||m==='solve'){
      options();
      if(guide){
        if(guideOK){message('已答对。'+L.why[part],true);proceed('继续',()=>part===3?change('solve'):change('guide',part+1))}
        else proceed('看这一步怎么做',()=>change('watch',L.help?.[part]??part),()=>part?change('guide',part-1):change('see'));
      }
    }
    if(m==='proof'){
      el('answer').innerHTML=q.tips.map((s,i)=>'<button class="reason5" data-proof="'+i+'">'+esc(s)+'</button>').join('');
      host.querySelectorAll('[data-proof]').forEach(b=>b.onclick=()=>{
        if(+b.dataset.proof!==q.correct){
          b.classList.add('bad');message(L.counter[+b.dataset.proof]);say('还不对，再检查一遍。');return;
        }
        proved=true;answered=true;saveDone();change('review');
      });
    }
    if(m==='review'){
      el('answer').innerHTML=L.labels.map((name,i)=>'<div class="sum5"><span>'+esc(name)+'</span><b>'+esc(formatChoice(capPick[i]))+'</b></div>').join('');
      message('四个结论和理由都正确，已记录本关。',true);
      proceed(qi===5?'进入动点动角':'下一道压轴题',()=>{cancel();go(qi+1)},()=>change('watch'));
      el('prev').textContent='完整讲解';
    }
    if(reading)say(reading);
    if(m==='read')window.scrollTo(0,0);
    else if(host.querySelector('.m5path').getBoundingClientRect().top<0)host.querySelector('.m5path').scrollIntoView({block:'start'});
  }
  window.eq5={
    show(){
      if(!labs.has(qi)){
        if(current>=0){cancel();host.replaceChildren(saved);host.classList.remove('math5');current=-1}
        return false;
      }
      if(current<0){while(host.firstChild)saved.appendChild(host.firstChild);host.classList.add('math5')}
      current=qi;L=labs.get(qi);v=L.start;proved=passed=attempt=false;guideDone=[false,false,false,false];
      change('read');return true;
    }
  };
  // 20 · 以十分之一小时为一格，位置用十分之一千米精确计算。
  const routeX=d=>38+d*404/240, timeX=n=>63+n*380/48, gapY=d=>253-d*0.97;
  function journey(n){
    const a=n<=40?6*n:480-6*n,b=4*n,gap=a-b;
    let s=head(n===0?'同时出发':n===48?'再次相遇 · 停止':n===40?'甲到 B · 折返':n>40?'相向而行':'同向前进','相距 '+gap/10+' 千米');
    for(const [y,name,d,c] of [[76,'甲',a,gold],[116,'乙',b,blue]]){
      s+=text(18,y+6,name,c,18)+line(38,y,442,y,'#dce5e7',10)
        +line(38,y,routeX(d),y,c,6)+circle(routeX(d),y,9,c,'#fff',2);
      const sign=d>180?-1:1;
      const label=routeX(d)+sign*54;
      s+=rect(label-39,y-13,78,26,'#fbfaf4','none',8)+text(label,y+6,d/10+' 千米',c,17);
      if(name==='甲'&&n>40&&routeX(d)<432)s+=line(routeX(d)+10,y,442,y,gold,2,'4 5');
    }
    s+=text(38,149,'A',mute,17)+text(442,149,'B',mute,17)
      +line(38,155,444,155,grid,1)+text(18,208,'相',ink,16)+text(18,228,'距',ink,16);
    for(const d of [0,40,80])s+=text(48,gapY(d)+6,d/10,mute,16)+line(63,gapY(d),443,gapY(d),d===40?gold:grid,1.6,d?'5 5':'');
    s+=line(timeX(40),gapY(80),timeX(40),253,grid,1.5,'4 4')
      +path([[63,253],[timeX(40),gapY(80)],[443,253]],'#bdcbd0',3.5,'4 5')
      +line(63,253,timeX(Math.min(n,40)),gapY(2*Math.min(n,40)),teal,4);
    if(n>40)s+=line(timeX(40),gapY(80),timeX(n),gapY(gap),blue,4);
    for(const k of [0,20,40,48])s+=text(timeX(k),277,k/10,mute,17);
    s+=text(297,277,'时间（时）',mute,16)+line(timeX(n),253,timeX(n),gapY(gap),ink,1.4,'3 4')+circle(timeX(n),gapY(gap),7,gold,'white',2);
    if(n>=20)s+=circle(timeX(20),gapY(40),5,gold,'white',1);
    if(n>=44)s+=circle(timeX(44),gapY(40),5,gold,'white',1);
    const note=n===48?'两人都在距 A 点 19.2 千米处停下。再往后算，就超出了题目的时间范围。':
      n===40?'甲先到 B，领先 8 千米。甲一掉头，两人的距离将按每小时 10 千米缩短。':
      n<40?'甲每小时比乙多走 2 千米。观察下图的上坡，它表示两人的距离在增大。':'甲往回走，乙还在往前走。此时每小时缩短的距离等于两人的速度之和。';
    return {svg:s,value:n/10+' 小时',alt:'甲距起点 '+a/10+' 千米，乙距起点 '+b/10+' 千米，相距 '+gap/10+' 千米',note};
  }
  labs.set(0,{
    min:0,max:48,start:0,ms:155,stops:[20,40,44,48],marks:[[0,'出发'],[20,'去程相距 4'],[40,'折返'],[44,'回程相距 4'],[48,'相遇']],
    measure:'出发后',frame:journey,pick:(x,y)=>y>=154?(x-63)*48/380:null,
    frames:[20,40,48,44],guide:[0,40,10,42],help:[1,2,0,3],
    ask:'两人同地出发，为什么相距 4 千米会有两次？拖动下方的时间线试一试。',
    labels:['到 B 的时刻（时）','再次相遇（时）','较早相距 4 千米（时）','较晚相距 4 千米（时）'],
    prompts:['甲单独走完 24 千米，要用几小时？','折返时已相距 8 千米。相向靠近还需多久？别忘了加上去程。','同向时每小时拉开多少千米？拉开 4 千米需多久？','从相距 8 千米缩到 4 千米用了多久？请填从出发算起的时间。'],
    errors:['到 B 只看甲。用 24 除以甲的速度。','折返后两人相向，距离每小时缩短 10 千米。','去程每小时拉开 6 − 4 千米。','回程开始于第 4 小时，距离从 8 变成 4，不能算到相遇之后。'],
    titles:['去程看速度差','折返后位置变了','确定停止时刻','检查第二次相距 4 千米'],
    math:['(6 − 4)t = 4　→　t = 2','24 ÷ 6 = 4　　甲的位置 = 48 − 6t','48 − 6t = 4t　→　t = 4.8','48 − 10t = 4　→　t = 4.4'],
    after:['相距 4 千米的那条水平线与上坡交于第 2 小时。这是第一次。','从 24 千米处往回走，甲的位置要减去折返后走过的路程。','图线落到 0 时停下。两人都在距 A 点 19.2 千米处。','4.4 在 4 和 4.8 之间。若算到 5.2 小时，已超出停止时刻。'],
    why:['甲到 B 时用了 4 小时。图上的转折点是两人相距最远的时刻。','从第 4 小时再过 0.8 小时，两人就在 19.2 千米处相遇。','去程相距 4 千米只需 2 小时。过了折返点，同一个距离还会再出现。','4.4 位于 4 和 4.8 之间。若继续算到 5.2 小时，两人早已停止，必须舍去。'],
    counter:['折返后两人迎面靠近。此时每小时缩短 6 + 4 千米，不能再作差。','','题目说相遇时停止。超过 4.8 小时的时刻都要舍去。']
  });
  // 21 · 一份工作分成 72 格，恰能表示三人半天的工作量。
  const names5=['甲','乙','丙'], paints=[gold,blue,teal];
  function work(n){
    const days=n/2, middle=4*n,all=36+middle,parts=[18+3*n,12,6+n];
    const pos=x=>24+5*x;
    let s=head('总任务分成 72 格',all===72?'恰好完工':all<72?'还缺 '+(72-all)+' 格':'超出 '+(all-72)+' 格',all>72?red:teal);
    for(const [i,title,number] of [[0,'甲乙 · 3 天',30],[1,'甲丙 · '+days+' 天',middle],[2,'丙 · 3 天',6]]){
      const x=20+i*150;
      s+=text(x+67,72,title,paints[i],18)+text(x+67,96,number+' 格',ink,18);
    }
    s+=rect(24,112,420,25,'#e0e8e9','none',5);
    for(let i=0;i<all;i++){
      const c=i>=72?red:i<30?gold:i<30+middle?blue:teal;
      s+=rect(pos(i),112,4.3,25,c,'none',.6);
    }
    s+=line(pos(72),103,pos(72),145,ink,2)+text(pos(72),163,'完工线',ink,16);
    s+=text(24,163,'按人算贡献',mute,16,'start');
    parts.forEach((a,i)=>{
      const y=187+i*32;
      s+=text(30,y+6,names5[i],paints[i],18)+rect(58,y-8,241,16,'#dfe7e9','none',6)
        +rect(58,y-8,a*4.45,16,paints[i],'none',6)
        +text(455,y+6,a+' / 72 = '+ratio(a,72),ink,18,'end');
    });
    return {svg:s,value:days+' 天',alt:'甲丙合作 '+days+' 天，已安排 '+all+' 格，甲、乙、丙分别完成 '+parts.join('、')+' 格',
      note:all===72?'两段固定时间先扣掉，正好留下 36 格。甲和丙各工作 7.5 天，贡献却不同，为什么？':
      '半天里，甲做 3 格，乙做 2 格，丙做 1 格。中间每增加半天，总工作量就增加 4 格。'};
  }
  labs.set(1,{
    min:0,max:12,start:0,ms:470,stops:[6,8,9,12],marks:[[0,'先扣首尾'],[8,'试 4 天'],[9,'试 4.5 天'],[10,'试 5 天']],
    measure:'甲、丙合作',frame:work,pick:(x,y)=>y>99&&y<150?((x-24)/5-36)/4:null,
    frames:[0,0,9,9],guide:[0,8,9,9],help:[1,2,3,3],
    ask:'甲和丙工作的天数相同，完成的任务也一样多吗？试着每次给中段加半天。',
    labels:['甲丙合作（天）','总工期（天）','甲占总任务的比例','丙占总任务的比例'],
    prompts:['先扣掉第一段和最后一段。中间还剩多少格？甲和丙一天能做几格？','把三段经过的天数相加。两人同时做一天，日历上只过几天？','甲参加了前两段。用甲的总天数除以甲单独完工的天数。','丙参加了后两段。同样的天数，应当除以谁的单独工期？'],
    errors:['72 格中先扣 30 格，再扣 6 格。剩下的由甲丙每天合做 8 格。','甲和丙同时工作的那段只算一次。','甲前 3 天就开始了，不能只算中间的一段。','丙独做 3 天之前，还跟甲合作过。把这两段天数相加再除以 36。'],
    titles:['把头尾两段先拿掉','中间需要补一半','合作和总工期','按人重新相加'],
    math:['3 × (6 + 4) + 3 × 2 = 36 格','(6 + 2) × x = 72 − 36','x = 4.5　　3 + 4.5 + 3 = 10.5','45 / 72 + 12 / 72 + 15 / 72 = 1'],
    after:['每天甲做 6 格，乙做 4 格，丙做 2 格。首尾共完成 36 格。','两人每天共做 8 格，剩下的 36 格需要 4 天半。','合作日不能重复算。再加上首尾的两段 3 天。','贡献条的颜色对应人。甲 45 格，丙 15 格。三个人合起来刚好是 72 格。'],
    why:['甲丙每天做 8 格，36 ÷ 8 = 4.5 天。','总工期是 3 + 4.5 + 3 = 10.5 天。','甲共做 45 格，45 / 72 化简为 5 / 8。','丙做 15 格，15 / 72 化简为 5 / 24。乙的 12 格也要加进去验算。'],
    counter:['','乙一天做 4 格，丙一天只做 2 格，换人后每天会少做 2 格。','两人合作一天只经过一天。把两人各自的天数相加会重复计算。']
  });
  // 22 · 电量按每户、每档独立切分，账本以角为单位，最后转元。
  const bands=k=>[Math.min(k,100),Math.max(0,Math.min(k-100,100)),Math.max(0,k-200)];
  const fee=k=>bands(k).reduce((a,n,i)=>a+n*[5,7,10][i],0);
  const meterX=n=>95+1.045*n;
  function power(a){
    const b=340-a,after=a-30,bill=fee(a)+fee(b),saved=fee(a)-fee(after);
    const old=bands(a),now=bands(after),delta=old.map((n,i)=>n-now[i]);
    const hues=[blue,teal,gold],terms=delta.map((n,i)=>n?n+'×'+['0.5','0.7','1'][i]:'').filter(Boolean);
    let s=head('两户共 340 度','甲比乙多 '+(a-b)+' 度',a-b===60?teal:ink);
    if(stage===3){
      const [x,y,w,h]=[[5,83,365,88],[371,83,102,88],[5,175,468,42],[158,224,315,60]][part];
      s+=rect(x,y,w,h,'#e5f4ec',teal,8,1.5);
    }
    for(const [j,t] of ['首 100 度 · 0.5','再 100 度 · 0.7','超出 · 1 元'].entries()){
      const x=[24,188,357][j];
      s+=circle(x,66,6,hues[j])+text(x+12,72,t,hues[j],16,'start');
    }
    for(const [i,k] of [a,b,after].entries()){
      const y=104+i*46;
      s+=text(10,y+5,['甲','乙','甲省后'][i],ink,i===2?14:17,'start')
        +text(89,y+6,k,mute,16,'end')+rect(95,y-12,272,24,'#e0e7e8','none',4)
        +text(464,y+6,fee(k)/10+' 元',ink,18,'end');
      bands(k).forEach((d,j)=>{
        const x=meterX(100*j),w=d*1.045;
        if(d>0)s+=rect(x,y-12,w,24,hues[j],'none',2);
        if(d>=30)s+=text(x+w/2,y+6,d,'#fff',16);
      });
      if(i===2){
        const x=meterX(k);
        s+=rect(x+1,y-11,29.35,22,'#f9e6ce',gold,2,1.5)+text(x+15.5,y+5,'30',gold,15);
      }
    }
    s+=line(16,220,464,220,grid,1)
      +text(16,246,'原合计',mute,17,'start')+text(15,274,bill/10+' 元',ink,21,'start')
      +text(462,246,'甲节省的 30 度',mute,17,'end')
      +text(462,274,terms.join(' + ')+' = '+saved/10+' 元',teal,20,'end');
    return {svg:s,value:'甲 '+a+' 度 · 乙 '+b+' 度',
      alt:'甲 '+a+' 度，乙 '+b+' 度，合计 '+bill/10+' 元，甲少用 30 度节省 '+saved/10+' 元',
      note:a===200?'甲恰好用到第 200 度，还没有进入第三档。把最右端的 30 度拿掉，都落在绿色这一档。':
        a<200?'移动甲的用量，乙的用量会跟着变。找到甲比乙多 60 度的那一刻，再算两张账单。':
        a<230?'现在是另外一种用量。省下的 30 度横跨两档，要把每一档省下的费用分别算。':'甲多用了至少 30 度第三档电。对比一下，这时少用 30 度和原题能省的一样多吗？'};
  }
  labs.set(2,{
    min:170,max:260,start:170,ms:95,stops:[200,215,230,260],marks:[[170,'两户相同'],[200,'相差 60 度'],[215,'试试跨档'],[230,'全省第三档']],
    measure:'分配用电量',frame:power,pick:(x,y)=>y>=85&&y<=166?(y<=126?(x-95)/1.045:340-(x-95)/1.045):null,
    frames:[200,200,200,200],guide:[170,190,200,200],help:[0,0,1,3],
    ask:'少用 30 度电，一定能省 30 元吗？拖动甲的用量，观察最后 30 度的单价。',
    labels:['甲原用电量（度）','乙原用电量（度）','两户原电费（元）','甲省下的电费（元）'],
    prompts:['从 340 度里先拿掉多出的 60 度。剩下的平分后，哪一户还要加回 60 度？','用总量减去甲的用量，再核对两户差多少度。','每户都从第一档重新算。哪一户用到了第三档？','甲从 200 度降到 170 度，省掉的部分原本是什么颜色？'],
    errors:['把甲乙平均分成 170 度后，一边多 30、一边少 30，才相差 60 度。','甲比乙多 60 度，较少的那户才是乙。','两张电表各自有 100 度第一档额度。不要把 340 度当成一户来算。','只看第 171 到 200 度。超过 200 度的部分才按 1 元算。'],
    titles:['用总量和差求两户用量','每户重新起算','节电后仍在第二档','只减掉最后一段'],
    math:['2x + 60 = 340　→　x = 140','甲 50 + 70 = 120　乙 50 + 28 = 78','200 − 30 = 170　　100 < 170 < 200','120 − (50 + 70 × 0.7) = 21 元'],
    after:['设乙用了 x 度，甲用了 x + 60 度，所以甲是 200 度。','两个蓝色段各收 50 元，绿色部分按各自的长度收费。两张账单共 198 元。','蓝色的 100 度没有变。只有绿色部分从 100 度缩到 70 度。','换成甲用 215 度试试。少用同样的 30 度，就要分两档计算了。'],
    why:['乙用 140 度，甲再多 60 度，共 200 度。','340 − 200 = 140，差 60，条件同时满足。','甲付 120 元，乙付 78 元，共 198 元。','被减掉的 30 度全在第二档，30 × 0.7 = 21 元。'],
    counter:['第一档的 100 度并未减少。请看橙色框原来覆盖的是哪一档。','把用量合在一起，会把两户各自的第一档额度算成一户，还会算出原本不存在的第三档费用。','']
  });
  // 23 · 球的个数只能取正整数。把 n = 20 的换价画成跳跃，不跨断点连线。
  const costGap=n=>n<20?4*n-80:n-80;
  const quantityX=n=>50+4*(n-1),gapHeight=d=>163-.98*d;
  function stores(n){
    const unit=n<20?28:25,a=n*unit,b=24*n+80,d=a-b;
    let s=head('买 '+n+' 个球',d===0?'两店同价':(d>0?'乙':'甲')+'店省 '+Math.abs(d)+' 元');
    s+=text(19,74,'甲店',gold,18,'start')+text(89,74,unit+' × '+n+' = '+a+' 元',ink,18,'start')
      +text(19,106,'乙店',blue,18,'start')+text(89,106,'24 × '+n+' + 80 = '+b+' 元',ink,18,'start')
      +badge(317,62,146,'甲 − 乙　'+(d>0?'+':'')+d,ink,'#e0e9ee')
      +line(16,119,464,119,grid,1);
    for(const val of [0,-40,-80]){
      s+=line(50,gapHeight(val),446,gapHeight(val),val===0?ink:grid,val===0?1.9:1.3,val===0?'':'4 5')
        +text(40,gapHeight(val)+5,val,mute,15,'end');
    }
    s+=text(20,141,'差价（元）',mute,16,'start')
      +line(quantityX(20),149,quantityX(20),247,'#bb7340',1.5,'3 4');
    for(let k=1;k<=100;k++)s+=circle(quantityX(k),gapHeight(costGap(k)),1.8,k<20?gold:blue);
    // 空心点表示把旧单价错误延长到 20 个时产生的假解。
    s+=circle(quantityX(20),gapHeight(0),5,'#fffdf8',gold,2)
      +text(141,143,'空心点不取',gold,15,'start')
      +circle(quantityX(n),gapHeight(d),7,teal,'white',2);
    for(const k of [1,20,40,60,80,100])s+=text(quantityX(k),267,k,k===20?gold:mute,17);
    s+=text(463,267,'个',mute,14);
    return {svg:s,value:n+' 个',alt:'买 '+n+' 个，甲 '+a+' 元，乙 '+b+' 元，甲减乙为 '+d+' 元',
      note:n===19?'再多买一个，甲店会给全部的球换价。先猜一猜，总价会涨还是降？':
        n===20?'甲店从第 20 个起，全部按 25 元结算。若继续用 28 元，就会得到图上那个不能取的空心点。':
        n<20?'差价在零线下方，说明甲店总价低。到第 20 个时，还能按原单价算吗？':
        n===80?'两店同为 2 000 元。图上的实心点落在零线上，且 80 在新单价的适用范围内。':'从 20 个开始，甲每个球比乙贵 1 元。乙的 80 元运费会被这份价差逐个抵消。'};
  }
  labs.set(3,{
    min:1,max:100,start:10,ms:88,stops:[10,19,20,60,80,100],marks:[[10,'10 个'],[19,'19 个'],[20,'20 个'],[60,'60 个'],[80,'80 个']],
    measure:'购买数量',frame:stores,pick:(x,y)=>y>=120?(x-50)/4+1:null,
    frames:[10,20,80,60],guide:[9,19,60,60],help:[0,2,2,3],
    ask:'多买一个球，总价反而会下降？把 19 个换成 20 个，看甲店怎样结算。',
    labels:['10 个时甲减乙（元）','20 个时甲减乙（元）','同价时买几个','60 个时哪家便宜'],
    prompts:['买 10 个时还没打折。算完两家总价，按甲减乙的顺序作差。','第 20 个球触发优惠。是只给第 20 个打折，还是全部都打折？','把两种单价分别代入，哪一个同价解落在它适用的区间内？','60 个时差价在零线上方还是下方？看清楚差是谁减谁。'],
    errors:['注意差的方向。甲花 280 元，乙还要另加 80 元运费。','买满 20 个，甲店的 20 个球全部按 25 元算。','用 28 元求得的同价点必须小于 20，恰好 20 也不行。','差价等于甲减乙。差是负数，说明甲的总价更低。'],
    titles:['不到 20 个','舍去不适用的解','换价后再求一次','用差的正负判断'],
    math:['28n − (24n + 80) = 4n − 80','4n − 80 = 0　→　n = 20，不满足 n < 20','25n − (24n + 80) = n − 80','60 − 80 = −20 元'],
    after:['代入 10，差是 −40 元。甲店便宜 40 元。','买 19 个要 532 元，买 20 个只要 500 元。图上空心点表示那次错误的延长。','20 个时相差 −60 元。令 n − 80 = 0，得到 80 个，满足 n ≥ 20。','负数说明甲便宜。看图可知，超过 80 个后才轮到乙更便宜。'],
    why:['280 − 320 = −40 元。','现在是 500 − 560 = −60 元。','甲每个多 1 元，买 80 个时刚好抵掉乙的运费。','甲 1 500 元，乙 1 520 元，甲便宜 20 元。'],
    counter:['旧价格只到 19 个。买 20 个时两家实际相差 60 元。','','乙还要收运费。单价低不意味着买任何数量时总价都低。']
  });
  // 24 · 先算盐和溶液的质量，浓度是比值。盐用十分之一克计。
  function solution(n){
    const evaporated=Math.min(n,50),added=n-evaporated;
    const mass=200-evaporated+added,salt10=300+added,water10=10*mass-salt10;
    const pct=10*salt10/mass,exact=1000*salt10%mass===0;
    const concentration=(exact?'':'≈ ')+Number(pct.toFixed(2))+'%';
    let s=head(n===0?'最初的盐水':n<50?'只蒸发水':n===50?'蒸发结束':'加入 10% 的盐水','浓度 '+concentration);
    const top=245-mass*.51;
    s+=rect(45,80,130,167,'#e6eff3','none',13)
      +rect(50,top,120,mass*.51,'#82d0cc','none',4)
      +line(50,top,170,top,teal,3)
      +'<path d="M40 75 H45 V233 Q45 248 60 248 H160 Q175 248 175 233 V75 H180" stroke="#4b7284" fill="none" stroke-width="3"/>';
    for(let k=50;k<=300;k+=50){
      const y=245-k*.51;
      s+=line(46,y,60,y,'#4b7284',1.6)+text(39,y+5,k,mute,14,'end');
    }
    if(n>0&&n<50){
      for(let j=0;j<3;j++){
        const x=78+j*31,y=top-9-((n+j*4)%12);
        s+='<path d="M'+x+' '+y+' q -11 -10 0 -20 t 0 -20" fill="none" stroke="#6093a9" stroke-width="2.5" stroke-linecap="round"/>';
      }
    }else if(added>0){
      s+=path([[68,60],[107,60],[107,71]],blue,7)
        +circle(107,77+(added%5),3,blue);
    }
    s+=text(111,(top+245)/2+7,mass+' 克',ink,21)+text(112,274,'盐水质量（克）',mute,16);
    s+=text(207,78,'盐',gold,19,'start')+text(458,78,salt10/10+' 克',gold,21,'end')
      +text(207,143,'水',blue,19,'start')+text(458,143,water10/10+' 克',blue,21,'end');
    for(const [k,y,c] of [[salt10,89,gold],[water10,154,blue]]){
      s+=rect(207,y,250,16,'#e0e7e8','none',5)+rect(207,y,k/12,16,c,'none',5);
    }
    s+=line(232,85,232,111,ink,1.6,'3 3')+line(207,187,458,187,grid,1)
      +text(207,216,'盐的质量 ÷ 盐水质量',mute,18,'start')
      +text(207,252,salt10/10+' ÷ '+mass+' '+(exact?'= ':'')+concentration,teal,20,'start');
    return {svg:s,value:added?'加入 '+added+' 克':'蒸发 '+evaporated+' 克',
      alt:'蒸发水 '+evaporated+' 克，加入盐水 '+added+' 克，盐 '+salt10/10+' 克，水 '+water10/10+' 克，盐水 '+mass+' 克，浓度 '+concentration,
      note:n<50?'看橙色条的末端。水在减少，盐始终有 30 克，所以浓度升高。':
        n===50?'只剩 150 克盐水，盐仍有 30 克。下一步加的是稀盐水，盐和水都会增加。':
        '新加的 '+added+' 克盐水带来 '+added/10+' 克盐，还有 '+fmt(added*.9)+' 克水。'+(n===150?'现在正好达到 16%。':'先把盐和盐水分别相加，再算百分比。')};
  }
  labs.set(4,{
    min:0,max:200,start:0,ms:60,stops:[50,100,150,200],marks:[[0,'初始'],[50,'蒸发结束'],[100,'加 50 克'],[150,'加 100 克'],[200,'加 150 克']],
    measure:'先蒸发，再加入',frame:solution,frames:[50,80,150,150],guide:[0,50,150,150],help:[0,2,3,3],
    ask:'明明又加了盐，浓度怎么反而下降了？先盯住橙色的盐，再看蓝色的水。',
    labels:['蒸发的水（克）','加入的盐水（克）','最后的盐水（克）','最后的盐（克）'],
    prompts:['蒸发时 30 克盐没有变。它占剩下盐水的 20%，剩下多少克？再算蒸发量。','每加 10 克稀盐水会带来 1 克盐。要让总盐量占总质量的 16%，该加多少克？','加入前只剩 150 克盐水。把新加入的质量算进去。','盐来自原来的 30 克和新增的盐。新增的是纯水吗？'],
    errors:['先求出 30 ÷ 0.2，这是剩余盐水的质量，还要用最初的 200 克去减。','分子是 30 + 0.1x，分母是 150 + x。两者之比为 16%。','不能拿最初的 200 克直接加。第一次操作已经蒸发掉一部分水。','加入的 100 克是浓度 10% 的盐水，其中一成是盐。'],
    titles:['蒸发时盐不变','加盐水，两项一起变','用最终浓度列方程','把答案放回原条件'],
    math:['200 − 30 ÷ 0.20 = 50 克','盐 30 + 0.1x　　盐水 150 + x','30 + 0.1x = 0.16(150 + x)','40 ÷ 250 = 16%'],
    after:['最初的盐有 200 × 15% = 30 克。蒸发只减少水。','图中先试加 30 克。增加了 3 克盐，盐水总量增加了 30 克。还没降到 16%。','去括号得 30 + 0.1x = 24 + 0.16x，所以 0.06x = 6，x = 100。','最后有 40 克盐、210 克水。合起来是 250 克盐水，与目标浓度吻合。'],
    why:['200 克减去 150 克，蒸发掉 50 克水。','代入 100 克，盐为 40 克，占 250 克的 16%。','150 克加上 100 克，得到 250 克。','原有的 30 克加上带进来的 10 克，才是最后的 40 克。'],
    counter:['','如果水和盐按同一比例减少，浓度会保持 15%，无法升到 20%。','两种盐水质量不同，不能直接平均浓度。要用总盐量除以总质量。']
  });
  // 25 · 第一段移动三个砝码，第二段锁住它们。超长位置用虚线试算，不作为实体挂点。
  const armScale=6.2, pivot=237, armX=d=>pivot+d*armScale;
  function lever(n){
    const added=n>25,x=added?16:n,y=added?n-25:12,actual=Math.min(25,y);
    const left=3*x+actual,right=added?78:60,delta=right-left,tooFar=y>25;
    const angle=Math.atan(delta/47)*8,theta=angle*Math.PI/180;
    const point=d=>[pivot+d*armScale*Math.cos(theta),128+d*armScale*Math.sin(theta)];
    const status=delta===0?'左右平衡':delta>0?'右端下沉':'左端下沉';
    let s=head(added?'右侧多挂 1 个':'先移动左侧 3 个',tooFar?'实杆仍右沉':status,delta===0?teal:gold);
    s+=poly([[pivot,127],[pivot-19,169],[pivot+19,169]],'#b1c4ca')
      +line(pivot-27,169,pivot+27,169,mute,4)
      +line(21,128,453,128,grid,1.5,'5 6');
    // 只用倾角示意偏转方向。砝码线保持铅直，刻度沿杆量取。
    s+='<g transform="rotate('+angle+' '+pivot+' 128)">';
    s+=line(armX(-25),128,armX(33),128,'#597285',10)
      +line(armX(-25),128,armX(-33),128,'#c57f79',2,'4 5')
      +line(armX(-25),116,armX(-25),140,red,3);
    for(let i=-25;i<=32;i++){
      const k=armX(i);s+=line(k,124,k,i%5===0?131:127,'#eff4ef',1.2);
    }
    s+='</g>'+circle(pivot,128,6,ink,'#fff',2);
    const [edge,level]=point(-25);
    s+=line(edge,level+12,edge,180,red,1.2,'3 3')+text(edge-3,198,'上限 25',red,16);
    function weight(d,count,c,above){
      const [u,w]=point(d),dir=above?-1:1;
      let a=line(u,w,u,w+12*dir,c,2);
      for(let j=0;j<count;j++)a+=rect(u-10,w+dir*(17+12*j)-5,20,10,c,c,2,1.4);
      a+=text(u,w+dir*(15+count*12)+(above?0:11),Math.abs(d),c,16);
      return a;
    }
    s+=weight(-x,3,gold,true)+weight(-actual,1,teal,false)+weight(30,2,blue,true);
    if(added)s+=weight(18,1,blue,false);
    if(tooFar){
      // 杆外只有试算记号，实体仍挂在上限处。
      const [u,w]=point(-y);
      s+=line(u,w,u,90,red,1.5,'4 4')+circle(u,w,6,'#fff',red,2)
        +text(14,77,'试算 '+y,red,16,'start');
    }
    s+=text(453,198,'距离（厘米）',mute,16,'end')+line(16,208,464,208,grid,1)
      +text(18,234,'左　3 × '+x+' + '+actual+' = '+left,gold,17,'start')
      +text(462,234,added?'右　2 × 30 + 18 = 78':'右　2 × 30 = 60',blue,17,'end');
    const sentence=tooFar?'试算 48 + '+y+' = '+(48+y)+'，挂点超出 '+(y-25)+' 厘米':
      delta===0?'两边的“个数 × 距离”之和相等':(delta>0?'右侧':'左侧')+'比另一侧多 '+Math.abs(delta)+'，还未平衡';
    s+=badge(27,247,426,sentence,tooFar?red:teal,tooFar?'#fbe3df':'#dff3ec');
    return {svg:s,value:(tooFar?'试算 ':'')+(added?y:x)+' 厘米',
      alt:'三砝码距支点 '+x+' 厘米，单砝码实际 '+actual+' 厘米，左侧 '+left+'，右侧 '+right+'，'+status+(tooFar?'，试算 '+y+' 厘米':''),
      note:!added?'每个砝码一样重。拖动橙色的一组，先让杆平衡，再点“右侧加码”。倾斜只表示哪边下沉。':
        tooFar?'红色空圈在杆外。绿色砝码只能留在 25 厘米处，左侧最多是 73，仍小于右侧的 78。':
        '三个橙色砝码固定在 16 厘米处。现在只移动绿色砝码，看看碰到上限时能否再次平衡。'};
  }
  labs.set(5,{
    min:1,max:57,start:8,ms:180,stops:[16,25,37,50,55,57],marks:[[16,'首次平衡'],[37,'右侧加码'],[50,'移到上限'],[55,'试算杆外']],
    measure:'移动砝码',frame:lever,frames:[16,37,55,50],guide:[8,37,50,55],help:[0,2,3,3],
    span:n=>n<=25?[1,25,'移动三个砝码']:[26,57,'移动单个砝码'],
    pick:(u,w,n)=>u>=pivot||w<50||w>210?null:(n>25?25:0)+Math.max(1,Math.min(n>25?32:25,(pivot-u)/armScale)),
    ask:'算出一个能平衡的位置，就一定挂得上去吗？先让两边的“个数 × 距离”之和相等。',
    labels:['初次平衡 x（厘米）','新平衡需要的距离（厘米）','杆长限制下能否平衡','超出距离（厘米）'],
    prompts:['右侧的 2 个砝码各距支点 30 厘米。左侧单个砝码已经提供了 12，剩下多少由 3 个砝码平分？','加码后右侧变成 78。左边原来的三个砝码不动，合起来提供多少？','把绿色砝码移到最左端。左边能达到右边的数值吗？','只算需要的位置比杆的上限多了几厘米。'],
    errors:['左边是 3x 加 12，不能把那个单独的砝码也乘 3。','三个砝码固定在 16 厘米处。用新的右侧总量减去 3 × 16。','杆只有 25 厘米长。杆外的空心点不能挂砝码。','把方程求得的 30 厘米与实际允许的 25 厘米相减。'],
    titles:['先让原来的杆平衡','新增一个砝码','求理论挂点','用杆长检验'],
    math:['3x + 12 = 2 × 30　→　x = 16','右侧 60 + 18 = 78　　左侧 3 × 16 = 48（固定部分）','48 + y = 78　→　y = 30','48 + 25 = 73 < 78'],
    after:['3 个砝码一起移动 1 厘米，左边的数值就改变 3。先减去 12，再除以 3。','右侧多出了 18。左边只有一个砝码能动，需要把原来的 12 厘米再增加 18 厘米。','空圈是方程要求的位置。它落在实杆之外，不能把砝码真的挂在那里。','即使用到最左端，也差 30 − 25 = 5 厘米。数学上有解，在实杆上做不到。'],
    why:['(60 − 12) ÷ 3 = 16 厘米。','固定部分是 48，单个砝码需要提供 78 − 48 = 30。','单砝码最多移动到 25 厘米处，左侧最多为 73。','30 − 25 = 5 厘米，挂点越界了。'],
    counter:['方程给出 30 厘米，实杆只到 25 厘米，不能把砝码挂到空气里。','要看每个砝码离支点有多远。初次平衡时左右砝码个数本来就不相同。','']
  });
})();
