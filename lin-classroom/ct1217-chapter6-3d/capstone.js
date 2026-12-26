// 第六章章末实验。图形、正投影、三维模型共用每道题的数值状态。
(() => {
  'use strict';
  const blue='#85cdff', gold='#ffcf78', green='#75e6c5', red='#ff998c', white='#edf7ff', dim='#aac5d8', ink='#0b1c2c', lilac='#c2b4ff';
  const rad=Math.PI/180, round=n=>Math.round(n*10)/10;
  const text=(x,y,s,c=white,size=21,anchor='middle')=>
    `<text x="${x}" y="${y}" fill="${c}" font-size="${size}" font-weight="600" text-anchor="${anchor}">${s}</text>`;
  const line=(x,y,u,v,c,w=2,dash='')=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${dash||'none'}"/>`;
  const box=(x,y,w,h,c,r=5,border='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}" stroke="${border}"/>`;
  const dot=(x,y,r,c,stroke='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${stroke}" stroke-width="2"/>`;
  const poly=(pts,c,stroke='none',w=1)=>`<polygon points="${pts.join(' ')}" fill="${c}" stroke="${stroke}" stroke-linejoin="round" stroke-width="${w}"/>`;
  const svg=(label,content)=>`<svg viewBox="0 0 560 318" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">${content}</svg>`;
  const style=document.createElement('style');
  style.textContent=`
    .cap-scene{background:radial-gradient(ellipse at 22% 30%,#183c53a6,transparent 60%),linear-gradient(155deg,#0c2133,#091c2b);min-width:0}
    .cap-scene svg{font-family:system-ui,"PingFang SC",sans-serif;font-variant-numeric:tabular-nums}
    .cap-kit{border-top:1px solid #36556c;background:#102639;padding:12px;display:grid;gap:9px}
    .cap-kit button{min-height:39px;border-radius:9px;padding:6px 11px;font-size:14px;line-height:1.35}
    .cap-kit button:focus-visible,.cap-kit input:focus-visible{outline:2px solid #f8cf7d;outline-offset:2px}
    .cap-kit button[aria-pressed=true],.cap-kit button.cap-go{color:#0e2632;background:#90e4d3;border-color:#8cebd5}
    .cap-kit button.cap-go{font-weight:bold}
    .cap-line{display:flex;align-items:center;justify-content:space-between;gap:7px;flex-wrap:wrap}
    .cap-line>button{flex:1 0 auto}
    .cap-kit .cap-switch{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
    .cap-switch button{color:#ffdb95;border-color:#80623c;background:#3d3327;padding-inline:3px}
    .cap-kit .cap-slide{display:flex;gap:10px;align-items:center;color:#ffe09c;font-weight:600;font-variant-numeric:tabular-nums}
    .cap-slide input{flex:1;min-width:0;accent-color:#ffd489;height:28px;cursor:pointer}
    .cap-slide output{min-width:90px;text-align:right}
    .cap-kit .cap-note{line-height:1.55;font-size:15px;color:#d9eaf5}
    .cap-kit .cap-note b{color:#90e4d3}
    .cap-scene~.tools,.cap-scene~.legend,.cap-scene~p.muted{display:none!important}
    .cap-intro{color:#8ae0cc;font-weight:600}
    .cap-steps{color:#ffe2a0;font-size:15px;line-height:1.6;margin-top:8px}
    .card[data-cap] svg{height:clamp(110px,11vw,144px);border-radius:9px;background:#0d2031}
    @media(max-width:760px){
      .cap-kit{padding:9px;gap:8px}
      .cap-kit button{min-height:41px;font-size:14px;padding-inline:7px}
      .cap-kit .cap-note{font-size:14px}
      .cap-kit .cap-slide{font-size:15px}
      .lesson-grid .scene.cap-scene svg{max-height:unset}
      .card[data-cap] svg{height:100px}
    }
    @media(max-height:510px){#ch6v3d>div{overflow:auto!important}#v3host{min-height:235px}#v3host+div{flex-shrink:0}}
  `;
  document.head.appendChild(style);
  const tasks=new Map();
  function register(i,t){
    tasks.set(i,t);
    D[i][9]=t.reasons.map(r=>r[0]);
    D[i][10]=t.reasons.findIndex(r=>!r[1]);
  }
  // 在某一关内，观察、验证和讲解均保留整份原题。只在讲解及验证完成后展示证明。
  let session=null, animation=0;
  function stop(){
    cancelAnimationFrame(animation);
    animation=0;
    if($('cap-run'))$('cap-run').textContent=session?.t.discrete?'换个摆法':'播放到下一处';
  }
  function show(v){
    const s=session;
    s.v=v;
    $('cap-fig').innerHTML=s.t.draw(v,s.explain);
    $('cap-note').innerHTML=s.t.note(v,s.explain);
    s.t.controls?.(v);
    if($('cap-range')){
      $('cap-range').value=v;
      $('cap-value').textContent=s.t.value(v);
      $('cap-range').setAttribute('aria-valuetext',s.t.value(v));
    }
    document.querySelectorAll('[data-capval]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.capval===v)));
  }
  function run(){
    if(animation){stop();return}
    const {t,v}=session;
    if(t.discrete){show(t.next(v));return}
    const start=v>=t.max?t.min:v, end=t.stops.find(z=>z>start)??t.max;
    const duration=Math.max(850,Math.abs(end-start)*t.ms), begin=performance.now();
    $('cap-run').textContent='暂停';
    const tick=now=>{
      const k=Math.min(1,(now-begin)/duration);
      show(Math.round(start+(end-start)*k));
      if(k<1)animation=requestAnimationFrame(tick);
      else stop();
    };
    animation=requestAnimationFrame(tick);
  }
  function bind(i){
    const t=tasks.get(i), el=$('scene');
    if(!t||!el)return;
    const ls=learningMode==='watch'?Math.min(learnStep,2):-1;
    const initial=ls<0?t.start:t.watch[ls];
    session={t,v:initial,initial,explain:ls};
    el.classList.add('cap-scene');
    if(learningMode==='practice')el.previousElementSibling.textContent=t.prompt;
    el.innerHTML=`<div id="cap-fig"></div><div class="cap-kit">
      ${t.discrete?t.buttons:`<label class="cap-slide"><input id="cap-range" type="range" min="${t.min}" max="${t.max}" step="1" aria-label="${t.label}"><output for="cap-range" id="cap-value"></output></label>
      <div class="cap-line">${t.snaps.map(([v,n])=>`<button data-capval="${v}">${n}</button>`).join('')}</div>`}
      <div class="cap-note" id="cap-note"></div>
      <div class="cap-line"><button class="cap-go" id="cap-run"></button><button id="cap-reset">复位</button><button id="cap-space">${t.discrete?'立体旋转':'放大观察'}</button></div>
      </div>`;
    el.querySelectorAll('[data-capval]').forEach(b=>b.onclick=()=>{stop();show(+b.dataset.capval)});
    if($('cap-range'))$('cap-range').oninput=e=>{stop();show(+e.target.value)};
    t.wire?.(show);
    $('cap-run').onclick=run;
    $('cap-reset').onclick=()=>{stop();show(session.initial)};
    $('cap-space').onclick=()=>{stop();window.CH6_3D.open(i,D[i][1])};
    stop();
    show(initial);
  }
  window.capstone={
    has:i=>tasks.has(i),stop,bind,
    preview:i=>tasks.get(i).draw(tasks.get(i).preview,-1),
    model(i,helpers){return tasks.get(i).model(helpers,session.v)},
    assist(){if(!done)assisted=true},
    reveal(k){
      stop();
      session.explain=k;
      session.initial=session.t.answers[k];
      show(session.initial);
    },
    wrong(i,errors){
      const t=tasks.get(i);
      if(!t)return;
      const k=errors.indexOf(true);
      $('feedback').textContent='再看「'+D[i][5][k]+'」。'+t.hints[k];
    },
    reason(i,k){
      if(tasks.has(i))$('feedback').textContent=tasks.get(i).reasons[k][1];
    },
    finish(i){
      if(!tasks.has(i))return;
      stop();
      $('feedback').textContent='结论和推理都正确。'+tasks.get(i).summary;
    },
    home(){
      session=null;
      for(const [i,t] of tasks){
        const b=root.querySelector('.card[data-i="'+i+'"]');
        if(!b)continue;
        b.setAttribute('data-cap','');
        b.querySelector('small').textContent='章末压轴 · 第 '+(i-15)+' 题';
        b.querySelector('b').textContent=D[i][1].replace('压轴·','');
        b.querySelectorAll('small')[1].textContent=t.prompt;
      }
      if(filter==='4'){
        const hero=root.querySelector('.hero');
        hero.querySelector('small').textContent='第六章 · 几何图形初步';
        hero.querySelector('h1').textContent='章末压轴';
        hero.querySelector('p').textContent='先试一种摆法，再找出它为什么成立。';
        hero.querySelector('small:last-child').textContent='已完成 '+[16,17,18,19].filter(i=>['independent','corrected','assisted'].includes(records[i])).length+' / 4';
      }
    }
  };
  // 17. 后左、前右、后右可变，前左固定。左视图的纸面从左至右为后、前。
  const cubes=[[2,1,2],[3,1,1],[3,2,1],[3,1,2],[3,2,2]];
  const nextCube=v=>cubes[(cubes.findIndex(a=>a.join()===v.join())+1)%cubes.length];
  function cubeFacts([b,f,r]){
    const front=[Math.max(2,b),Math.max(f,r)],left=[Math.max(b,r),Math.max(2,f)];
    return {front,left,ok:front[0]===3&&front[1]===2&&left[0]===3&&left[1]===2};
  }
  function cubeDraw(v){
    const [b,f,r]=v,{front,left,ok}=cubeFacts(v);
    const point=(i,j,k)=>[148+(i-j)*58,196+(i+j)*24-k*55];
    function pile(i,j,h,fixed){
      const palette=fixed?['#4473a0','#315578','#a9d9ff']:['#bc7736','#8e552e','#ffda88'];
      let a='';
      for(let k=0;k<h;k++){
        const p=(u,v,w)=>point(i+u,j+v,k+w);
        a+=poly([p(0,1,0),p(1,1,0),p(1,1,1),p(0,1,1)],palette[0],ink,2)
          +poly([p(1,1,0),p(1,0,0),p(1,0,1),p(1,1,1)],palette[1],ink,2)
          +poly([p(0,0,1),p(0,1,1),p(1,1,1),p(1,0,1)],palette[2],ink,2);
      }
      const [x,y]=point(i+.5,j+.5,h);
      // 后排的矮柱可能被遮住，俯视数字另外给出。
      return a+text(x,y+8,h,ink,24);
    }
    function view(x,label,axis,values){
      let a=text(x,50,label,white,22);
      values.forEach((h,j)=>{
        const u=x+(j-.5)*46;
        for(let k=1;k<=3;k++){
          const needed=k<=[3,2][j], missing=needed&&h<k;
          a+=box(u-20,203-k*43,40,40,missing?'#62373a':h>=k?'#347c81':'#162e40',4,missing?red:h>=k?green:'#345169');
          if(missing)a+=text(u,230-k*43,'×',red,26);
        }
        a+=text(u,232,axis[j],dim)+text(u,261,h,h===[3,2][j]?green:red,24);
      });
      return a;
    }
    const scene=poly([[148,188],[279,243],[148,301],[17,243]],'#061524','#39617c',1.5)
      +pile(0,0,b,false)+pile(1,0,r,false)+pile(0,1,2,true)+pile(1,1,f,false)
      +text(43,113,'前左',blue,19)+line(50,121,73,131,blue,1.5)
      +text(44,300,'正面 ↗',dim,19)+text(247,300,'↖ 右侧',dim,19)
      +line(289,28,289,290,'#35536a',1.5)
      +view(362,'正面看',['左','右'],front)+view(488,'左边看',['后','前'],left)
      +text(426,299,ok?'两个轮廓都吻合':'× 表示少了一格',ok?green:red,21);
    return svg('前左固定为2，后左'+b+'，前右'+f+'，后右'+r+'。'+(ok?'视图吻合':'有轮廓不符'),scene);
  }
  function cubeModel({stage,THREE,C,mesh,fresh},initial){
    const g=fresh(stage), blocks=[];
    for(let j=0;j<2;j++)for(let i=0;i<2;i++)for(let k=1;k<=3;k++){
      const m=mesh(new THREE.BoxGeometry(.967,.967,.967), j===1&&i===0?C.blue:C.gold);
      m.position.set(i-.5,k-.5,j-.5);
      const edge=new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry),new THREE.LineBasicMaterial({color:0x624c3a}));
      m.add(edge);g.add(m);blocks.push({m,j,i,k});
    }
    let time=0,current;
    function set(v){
      current=v;
      const [b,f,r]=v;
      blocks.forEach(({m,i,j,k})=>m.visible=k<=[[b,r],[2,f]][j][i]);
      $('v3hint').textContent=model.hint;
    }
    const dist=Math.max(5.8,4.3/stage.aspect);
    const model={
      get hint(){return '蓝色前左固定为 2。后左 '+current[0]+'，前右 '+current[1]+'，后右 '+current[2]+'。'+(cubeFacts(current).ok?'两幅视图吻合。':'有缺格，切换视角找一找。')},
      view:[.69,.52,dist], views:[[.69,.52,dist],[0,0,dist],[-Math.PI/2,0,dist],[0,Math.PI/2-.001,dist]],
      viewNames:['斜看','正面 · 左 / 右','左面 · 后 / 前','俯视 · 上后下前'],
      config:{dist,gridY:-.05,target:[0,1.45,0]},
      reset(){time=0;set(initial)},
      tick(dt){time+=dt;if(time>=2.8){time=0;set(nextCube(current))}}
    };
    set(initial);
    return model;
  }
  register(16,{
    discrete:true,preview:cubes[2],start:cubes[0],watch:[cubes[2],cubes[1],cubes[4]],answers:[cubes[2],cubes[4]],
    draw:cubeDraw,model:cubeModel,next:nextCube,prompt:'同样的影子，积木会一样多吗？',
    buttons:'<div class="cap-switch">'+['后左','前右','后右'].map((n,j)=>`<button data-pile="${j}">${n} <b></b> ↻</button>`).join('')+'</div>',
    wire(update){
      root.querySelectorAll('[data-pile]').forEach(b=>b.onclick=()=>{
        const j=+b.dataset.pile, v=session.v.slice();
        v[j]=v[j]%(j===0?3:2)+1;update(v);
      });
    },
    controls(v){root.querySelectorAll('[data-pile]').forEach(b=>b.querySelector('b').textContent=v[+b.dataset.pile])},
    note([b,f,r],ls){
      if(b<3)return '<b>点上方按钮换柱高。</b> 正面左列要露出第 3 层，前左的蓝柱只能到第 2 层。';
      if(f+r===2)return '<b>右列少了一格。</b> 前右和后右都是 1，站在正面最高只能看到第 1 层。';
      if(ls>=0)return '<b>共 '+(5+f+r)+' 块</b>　2 + 3 + '+f+' + '+r+'。'+(f+r===3?'交换右边两柱的高度，轮廓还对吗？':'试着只从右边拿走一块，再拿一块。');
      return '<b>点按钮改高度。</b> 只改右边的两柱，试一试拿掉哪一块，轮廓还能保持不变。';
    },
    hints:['右边两柱都降到 1 时，正面右列的第 2 层还在吗？','右侧两柱都升到 2，会超过哪个方向的轮廓吗？'],
    reasons:[
      ['右列最高是 2，所以右边的两柱必须都高 2。','最高为 2 只要求至少一柱达到 2。把另一柱降到 1，再看正面。'],
      ['左列被锁定为 2 和 3。右列每柱至少 1、至多 2，且至少一柱高 2。',''],
      ['只要后左高 3，右边两柱就都能降到 1。','后左保证了左列的高度，右列还需要一柱高 2。']
    ],
    summary:'右边两柱能是 1 和 2、2 和 1、2 和 2。前两种各有 8 块，最后一种有 9 块。'
  });
})();
