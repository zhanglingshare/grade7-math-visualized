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
    if(!t)return;
    if(!el){window.scrollTo(0,0);return}
    if(el.getBoundingClientRect().top<0||window.scrollY>0){
      (root.querySelector('.lesson-problem')||el).scrollIntoView({block:'start'});
    }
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
    if(t.pick){
      const canvas=$('cap-fig');
      canvas.style.touchAction=t.pan||'none';
      canvas.style.cursor='grab';
      function drag(e){
        const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(canvas.firstElementChild.getScreenCTM().inverse());
        const v=t.pick(pt.x,pt.y);
        if(v===null)return;
        stop();
        show(Math.max(t.min,Math.min(t.max,Math.round(v))));
      }
      canvas.onpointerdown=e=>{
        if(!e.isPrimary||e.button!==0)return;
        canvas.setPointerCapture(e.pointerId);drag(e);
      };
      canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))drag(e)};
    }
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
        hero.querySelector('p').textContent='先动手试一试，再说清楚为什么没有漏解。';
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
  // 平面实验采用正投影，长度和角度不随摄像机位置失真。
  function planeKit({stage,THREE,dynLabel,fresh}){
    const g=fresh(stage), unit=24;
    function bar(c,w=4,z=0){
      const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:c}));
      g.add(m);
      return (x,y,u,v)=>{
        m.position.set(((x+u)/2-280)/unit,(159-(y+v)/2)/unit,z);
        m.scale.set(Math.hypot(x-u,y-v)/unit,w/unit,1);
        m.rotation.z=Math.atan2(y-v,u-x);
      };
    }
    function mark(c,r=7){
      const m=new THREE.Mesh(new THREE.CircleGeometry(r/unit,40),new THREE.MeshBasicMaterial({color:c}));
      g.add(m);
      return (x,y)=>m.position.set((x-280)/unit,(159-y)/unit,.12);
    }
    function label(c,size=21){
      const a=dynLabel(g,'',0,0,c,54,768,96);
      a.sp.scale.set(8*size/13.5,size/13.5,1);
      let last;
      return (str,x,y)=>{
        if(last!==str){a.set(str);last=str}
        a.sp.position.set((x-280)/unit,(159-y)/unit,.25);
      };
    }
    return {bar,mark,label,g,unit};
  }
  function movePlane(initial,min,max,speed,stops,draw){
    let t=initial, dir=1, hold=0, status='', shown;
    function paint(){
      const n=Math.round(t);
      if(n===shown)return;
      shown=n;
      const msg=draw(n);
      if(msg!==status){status=msg;$('v3hint').textContent=msg}
    }
    paint();
    return {
      config:{flat:true,w:22,h:12.5,target:[0,0,0]},view:[0,0,24],
      get hint(){return status},
      reset(){t=initial;dir=1;hold=0;paint()},
      tick(dt){
        if(hold>0){hold-=dt;return}
        if(t>=max)dir=-1;else if(t<=min)dir=1;
        const next=t+dt*speed*dir;
        const key=[min,...stops,max].find(k=>(k-t)*dir>0&&(k-next)*dir<=0);
        t=key??next;
        if(key!==undefined)hold=1.7;
        paint();
      }
    };
  }

  // 18. A 为原点，长度取绝对值。把 PA 和两段 PB 排在同一把尺子上。
  const distance=p=>({a:Math.abs(p),b:Math.abs(p-12)});
  const position=p=>p<0?'A 的左侧':p===0?'与 A 重合':p<12?'A、B 之间':p===12?'与 B 重合':'B 的右侧';
  const pointRead=p=>p<0?'A 左 '+(-p)+' 厘米':p===0?'与 A 重合':p===12?'与 B 重合':'A 右 '+p+' 厘米';
  const lengthScale=p=>144+p*13.25;
  function distanceDraw(p,ls){
    const {a,b}=distance(p),u=lengthScale(p),A=lengthScale(0),B=lengthScale(12);
    const equal=a===2*b, end=78+10*a, end2=78+20*b;
    let a1=text(24,32,position(p),blue,21,'start')+text(536,32,'AB = 12 厘米',white,21,'end');
    a1+=line(22,104,538,104,dim,2)+poly([[541,104],[528,98],[528,110]],dim);
    for(let k=-8;k<=28;k++){
      const x=lengthScale(k);
      a1+=line(x,104,x,k%4?109:114,'#7994a6',1.4);
    }
    a1+=line(A,104,B,104,blue,5)+dot(A,104,6,white)+dot(B,104,6,white)
      +text(A,139,'A',white,23)+text(B,139,'B',white,23)
      +line(u,76,u,95,gold,2)+dot(u,104,8,gold,ink)+text(u,68,'P',gold,24)
      +line(24,157,536,157,'#365568',1.4)
      +text(22,200,'PA',gold,21,'start')+text(22,247,'2PB',green,21,'start')
      +box(78,181,400,23,'#213b4e',6)+box(78,228,400,23,'#213b4e',6)
      +box(78,181,10*a,23,gold,6)+box(78,228,10*b,23,green,5)+box(78+10*b,228,10*b,23,'#3eac9e',5)
      +line(end,172,end,264,gold,1.8,'4 4')+line(end2,217,end2,264,green,1.8)
      +text(510,200,a,gold,23)+text(510,247,b+'×2',green,20);
    if(b>=4)a1+=text(78+5*b,247,'PB',ink,18)+text(78+15*b,247,'PB',ink,18);
    a1+=text(280,297,equal?'两条一样长　PA = 2PB':a<2*b?'上面短　PA < 2PB':'上面长　PA > 2PB',equal?green:white,22);
    return svg('P 在'+position(p)+'，PA 为 '+a+'，PB 为 '+b,a1);
  }
  function distanceModel(h,initial){
    const {bar,mark,label}=planeKit(h);
    bar(dim,2)(22,105,538,105);
    bar(blue,5,.01)(144,105,303,105);
    for(let k=-8;k<=28;k++)bar(dim,1)(lengthScale(k),105,lengthScale(k),k%4?110:116);
    for(const [name,x] of [['A',144],['B',303]]){
      mark(white,6)(x,105);label(white,24)(name,x,136);
    }
    label(blue,23)('AB = 12 厘米',280,24);
    const pt=mark(gold,9),pn=label(gold,24),pa=bar(gold,20),pb=bar(green,20),pb2=bar('#3eac9e',20);
    const valA=label(gold),valB=label(green),compare=label(white,24);
    label(gold)('PA',39,193);label(green)('2PB',39,241);
    return movePlane(initial,-8,28,3,[0,8,12,24],p=>{
      const {a,b}=distance(p),u=lengthScale(p);
      pt(u,105);pn('P',u,70);
      pa(78,193,78+10*a,193);pb(78,241,78+10*b,241);pb2(78+10*b,241,78+20*b,241);
      valA(String(a),512,193);valB(b+'×2',512,241);
      compare(a===2*b?'PA = 2PB':a<2*b?'PA < 2PB':'PA > 2PB',280,291);
      return '点 P 的位置 · '+position(p)+'。看两根长度条的右端，什么时候对齐？';
    });
  }
  register(17,{
    min:-8,max:28,start:5,preview:18,watch:[8,-6,24],answers:[8,24],ms:235,stops:[0,12,28],
    snaps:[[-6,'A 左侧'],[5,'两点之间'],[18,'B 右侧']],label:'沿直线移动点 P',value:pointRead,
    pick:(u,y)=>y<158?(u-144)/13.25:null,pan:'pan-y',
    draw:distanceDraw,model:distanceModel,prompt:'线段外面，左右两边都有解吗？',
    note(p,ls){
      if(p===0||p===12)return '<b>两点重合。</b> 一段长为 0，另一段长为 12，能满足两倍关系吗？';
      if(p<0)return '<b>P、A、B。</b> 从 P 出发，先到 A，再多走 12 厘米才到 B。PA 能比 PB 长吗？';
      if(ls>=0&&p===8)return '<b>内分用加法。</b> PA + PB = 12。三份合起来是 12，每份 4 厘米。';
      if(ls>=0&&p===24)return '<b>外分用减法。</b> PA − PB = 12。两份减一份，正好留下 12 厘米。';
      return p<12?'<b>A、P、B。</b> PA 和 PB 拼起来才是 AB。拖动 P，让两条的右端对齐。':'<b>A、B、P。</b> PA 已经包含 PB。要得到 AB，应该把 PB 加上还是减去？';
    },
    hints:['先把 PA 换成两段 PB。整段 AB 一共含几份 PB？','当 P 在 B 右边时，AP 里有一段 AB，还有一段 BP。外分得到的是 PB 还是 AP？'],
    reasons:[
      ['内外两种位置都用 PA + PB = 12，再按两倍关系分。','把 P 拖到 B 的右边。此时 PA 已经比 12 大，怎么还能再加 PB 得到 12？'],
      ['外分时 P 在 A 左边和 B 右边都可以，因为两边都在 AB 外。','P 在 A 左边时，PA 比 PB 短 12 厘米，不能是 PB 的两倍。'],
      ['内分取两段之和，B 右侧取两段之差。A 左侧总有 PA 小于 PB，应排除。','']
    ],
    summary:'内部把 12 分成三份，外部的 12 是两段的差。P 在 A 的左侧时连长短顺序都不对。'
  });
})();
