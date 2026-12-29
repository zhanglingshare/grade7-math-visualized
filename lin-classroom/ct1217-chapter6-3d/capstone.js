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
      // Keep the original four 3D demonstrations and their progress independently accessible.
      if(filter==='all'||filter==='4'||difficulty==='压轴挑战'){
        const host=root.querySelector('.hero > div');
        if(host&&!host.querySelector('[data-cap-lab]')){
          const a=document.createElement('a');
          a.dataset.capLab='';a.href='../ct1212-chapter6/cap-lab.html';
          a.textContent='章末压轴 · 8 道母题与变式 →';
          a.style.cssText='display:flex;align-items:center;min-height:40px;color:#82efe0;font-weight:650;text-decoration:none;font-size:clamp(14px,1.3vw,17px)';
          host.appendChild(a)
        }
      }
      for(const [i,t] of tasks){
        const b=root.querySelector('.card[data-i="'+i+'"]');
        if(!b)continue;
        b.setAttribute('data-cap','');
        b.querySelector('small').textContent='章末压轴 · 第 '+(i-15)+' 题';
        b.querySelector('b').textContent=i===17?'直线上的距离比':D[i][1].replace('压轴·','');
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
  const rayPoint=(x,y,r,a)=>[x+r*Math.cos(a*rad),y-r*Math.sin(a*rad)];
  const arcPoints=(x,y,r,a,b,n=48)=>Array.from({length:n+1},(_,i)=>rayPoint(x,y,r,a+(b-a)*i/n));
  function arcLine(x,y,r,a,b,c,w=3){
    return `<polyline points="${arcPoints(x,y,r,a,b).join(' ')}" stroke="${c}" fill="none" stroke-linecap="round" stroke-width="${w}"/>`;
  }
  const pie=(x,y,r,a,b,c)=>poly([[x,y],...arcPoints(x,y,r,a,b)],c);
  const ray=(x,y,r,a,c,w=3)=>line(x,y,...rayPoint(x,y,r,a),c,w);
  function tagged(x,y,s,c,r=14){
    return dot(x,y,r,ink)+text(x,y+7,s,c,21);
  }
  // 扇形顶点按角度重算，缓冲区复用。也用于三角板的真实三个顶点。
  function surface(h,c,alpha=1,n=48,z=-.06){
    const attr=new h.THREE.BufferAttribute(new Float32Array(n*3*3),3);
    const geo=new h.THREE.BufferGeometry();
    geo.setAttribute('position',attr);
    const m=new h.THREE.Mesh(geo,new h.THREE.MeshBasicMaterial({
      color:c,transparent:alpha<1,opacity:alpha,side:h.THREE.DoubleSide,depthWrite:false
    }));
    m.frustumCulled=false;
    h.stage.scene.add(m);
    return (x,y,points)=>{
      for(let j=0;j<n;j++){
        attr.setXYZ(3*j,(x-280)/24,(159-y)/24,z);
        for(let k=0;k<2;k++)attr.setXYZ(3*j+k+1,(points[j+k][0]-280)/24,(159-points[j+k][1])/24,z);
      }
      attr.needsUpdate=true;
    };
  }

  // 19. 把可动半角分成两种颜色，同一个角的两半使用相同的弧线记号。
  const halves=p=>({m:p/2,n:(120-p)/2});
  const halfX=174,halfY=252;
  function pTag(angle){
    const [x,y]=rayPoint(halfX,halfY,208,angle);
    return x<17?[17,y-17]:[x,y];
  }
  function halfDraw(p,ls){
    const {m,n}=halves(p),ox=halfX,oy=halfY;
    const P=30+p,M=30+m,N=P+n;
    const tag=(r,a,s,c)=>tagged(...rayPoint(ox,oy,r,a),s,c);
    let a=pie(ox,oy,165,30,P,'#ffcb7214')+pie(ox,oy,165,P,150,'#75e6c515')
      +pie(ox,oy,137,M,P,'#ffcb723e')+pie(ox,oy,137,P,N,'#75e6c539')
      +arcLine(ox,oy,165,30,150,'#4a697c',1.5);
    for(let k=30;k<=150;k+=10)a+=line(...rayPoint(ox,oy,158,k),...rayPoint(ox,oy,165,k),'#678196',1.5);
    a+=arcLine(ox,oy,59,30,P,gold,3)+arcLine(ox,oy,69,P,150,green,3)+arcLine(ox,oy,77,P,150,green,3);
    for(const [lo,hi,c,r] of [[30,M,gold,59],[M,P,gold,59],[P,N,green,73],[N,150,green,73]]){
      if(hi-lo>=7)a+=line(...rayPoint(ox,oy,r-8,(lo+hi)/2),...rayPoint(ox,oy,r+8,(lo+hi)/2),c,2.4);
    }
    a+=ray(ox,oy,169,30,dim)+ray(ox,oy,169,150,dim)
      +ray(ox,oy,151,M,gold,4)+ray(ox,oy,151,N,green,4)
      +ray(ox,oy,183,P,white,3)+dot(...rayPoint(ox,oy,181,P),8,white,ink)
      +dot(ox,oy,5,white)+text(ox-21,260,'O',white,21)
      +text(326,196,'A',dim,23)+text(20,196,'B',dim,23)
      +tag(123,M,'M',gold)+tag(123,N,'N',green)+tagged(...pTag(P),'P',white)
      +box(365,21,181,244,'#0b1a2ae6',14,'#335167')+text(455,55,'∠AOB = 120°',white,21)
      +line(380,73,530,73,'#34526b',1.5)
      +text(455,105,'∠MOP',gold,20)+text(455,142,m+'°',gold,30)
      +text(455,180,'∠PON',green,20)+text(455,217,n+'°',green,30)
      +text(455,248,'两段拼成 ∠MON',dim,19)
      +box(23,282,300,14,'#2b4354',5)+box(23,282,m*5,14,gold,3)+box(23+m*5,282,n*5,14,green,3)
      +line(23+m*5,278,23+m*5,300,white,2)
      +text(439,298,(ls>=0?m+'° + '+n+'° = 60°':m+'° + '+n+'°'),white,20);
    return svg('OP 在角内，∠MOP 为 '+m+' 度，∠PON 为 '+n+' 度',a);
  }
  function halfModel(h,initial){
    const {bar,label,mark}=planeKit(h),ox=halfX,oy=halfY;
    const splitA=surface(h,'#75573a'),splitB=surface(h,'#236561');
    const mp=bar(gold,4),np=bar(green,4),pp=bar(white,3,.02);
    const pm=label(gold,22),pn=label(green,22),pt=label(white,24);
    const pDot=mark(white,6),v1=label(gold),v2=label(green),total=label(white,21),pos=label(white,22);
    const left=bar(gold,13),right=bar(green,13);
    for(const ang of [30,150])bar(dim,3)(ox,oy,...rayPoint(ox,oy,166,ang));
    mark(white,5)(ox,oy);
    label(dim)('A',329,188);label(dim)('B',21,188);label(white)('O',153,255);
    label(blue)('∠AOB = 120°',445,48);
    return movePlane(initial,1,119,10,[30,60,80,90],p=>{
      const {m,n}=halves(p),M=30+m,P=30+p,N=P+n;
      splitA(ox,oy,arcPoints(ox,oy,115,M,P));splitB(ox,oy,arcPoints(ox,oy,115,P,N));
      mp(ox,oy,...rayPoint(ox,oy,133,M));np(ox,oy,...rayPoint(ox,oy,133,N));pp(ox,oy,...rayPoint(ox,oy,181,P));
      pm('M',...rayPoint(ox,oy,152,M));pn('N',...rayPoint(ox,oy,152,N));pt('P',...pTag(P));pDot(...rayPoint(ox,oy,181,P));
      pos('∠AOP = '+p+'°',445,95);v1('∠MOP = '+m+'°',445,147);v2('∠PON = '+n+'°',445,193);
      total(m+'° + '+n+'°',445,246);
      left(26,288,26+5*m,288);right(26+5*m,288,326,288);
      return m===2*n?'此刻金色角恰好是绿色角的两倍。暂停，比较这两段的长度。':'观察底部的两段颜色。分界点在动，最左端和最右端呢？';
    });
  }
  register(18,{
    min:1,max:119,start:46,preview:68,watch:[40,68,80],answers:[68,80],ms:95,stops:[60,90,119],
    snaps:[[30,'偏向 A'],[60,'正中间'],[90,'偏向 B']],label:'转动射线 OP，改变角 AOP',value:p=>'∠AOP = '+p+'°',
    pick(u,y){
      if(u>362||y>halfY||Math.hypot(u-halfX,halfY-y)<24)return null;
      return Math.atan2(halfY-y,u-halfX)/rad-30;
    },
    draw:halfDraw,model:halfModel,prompt:'两条平分线都在动，夹角也会变吗？',
    note(p,ls){
      const {m,n}=halves(p);
      if(ls>=0&&p===80)return '<b>40° = 2 × 20°。</b> 大角和小角的两半都扩大两倍，原来的两角仍是 2 比 1。';
      if(ls>=0)return '<b>一增一减。</b> 金色取 '+p+'° 的一半，绿色取 '+(120-p)+'° 的一半。合起来就是整个 120° 的一半。';
      return '<b>拖动白点 P。</b> 金色加上绿色，总长变了吗？再试试让金色角恰好是绿色角的两倍。';
    },
    hints:['∠MON 由两个半角拼成。两个原角相加是多少？','成两倍的是 ∠MOP 和 ∠PON。求的是原角 ∠AOP，别停在半角。'],
    reasons:[
      ['两个半角的和等于整个角的一半。两个半角成 2 比 1 时，原来的两个角也成 2 比 1。',''],
      ['只要 OM、ON 是角平分线，∠MOP 和 ∠PON 就一定相等。','它们平分的是两个不同的角。把 P 移到偏向 A 的一侧，两个半角还一样吗？'],
      ['因为 ∠MON 不变，所以 ∠AOP 也必须保持不变。','金色和绿色可以一增一减。总和固定，不能推出每一部分固定。']
    ],
    summary:'和为 60° 是任意内部位置都成立的。两倍关系只在 40° 和 20° 时成立，所以 ∠AOP = 80°。'
  });
  // 20. 角度从水平向右的射线起算，逆时针为正。求的是公共角，不是公共面积。
  const hinge=[153,199], plotX=p=>339+p*1.42,plotY=a=>203-a*2.78;
  function overlap(p){
    const lo=Math.max(30,p),hi=Math.min(90,p+45);
    return {lo,hi,a:Math.max(0,hi-lo),phase:p<30?'进入':p<=45?'完全包含':p<90?'离开':p===90?'恰好相接':'分离'};
  }
  function board(theta,corner,r){
    // O 为公共顶点，垂足距离 = 斜边 × cos(顶角)。
    const d=r*Math.cos(corner*rad);
    const foot=rayPoint(...hinge,d,theta),tip=rayPoint(...hinge,r,theta+corner);
    const short=rayPoint(...foot,10,theta+180),last=rayPoint(...foot,10,theta+90);
    return {foot,tip,right:[short,rayPoint(...short,10,theta+90),last]};
  }
  const fixed=board(30,60,132);
  function tile(s,tone,fill){
    return poly([hinge,s.foot,s.tip],fill,tone,2.6)
      +line(...s.right[0],...s.right[1],tone,1.8)+line(...s.right[1],...s.right[2],tone,1.8);
  }
  function overlapDraw(p,ls){
    const {lo,hi,a,phase}=overlap(p),moving=board(p,45,126);
    const [ox,oy]=hinge;
    let art=arcLine(ox,oy,135,0,180,'#416078',1.8)
      +line(16,oy,290,oy,'#7391a7',2)+text(280,222,'0°',dim,18)+text(23,222,'180°',dim,18)
      +text(153,44,'90°',blue,19)+text(280,128,'30°',blue,19);
    for(let i=0;i<=180;i+=5)art+=line(...rayPoint(ox,oy,i%15===0?127:131,i),...rayPoint(ox,oy,135,i),'#7391a7',1.6);
    art+=ray(ox,oy,129,30,blue,2)+ray(ox,oy,129,90,blue,2)
      +tile(fixed,blue,'#5bbcff35')+tile(moving,green,'#3cd1af44')
      +ray(ox,oy,133,p,green,2.6)+ray(ox,oy,133,p+45,green,2.6);
    if(a>0)art+=pie(ox,oy,55,lo,hi,'#ffd17ea8')+arcLine(ox,oy,55,lo,hi,gold,5)
      +ray(ox,oy,55,lo,gold,2)+ray(ox,oy,55,hi,gold,2);
    art+=dot(ox,oy,5,white)+dot(...rayPoint(ox,oy,116,p),8,green,ink)
      +text(153,223,'O',dim,19)
      +text(17,260,'固定',blue,19,'start')+text(288,260,'30° 到 90°',blue,20,'end')
      +text(17,295,'转动',green,19,'start')+text(288,295,p+'° 到 '+(p+45)+'°',green,20,'end')
      +line(300,22,300,296,'#385967',1.4)
      +text(432,39,'重叠角的变化',white,21);
    for(const k of [45,15,0]){
      art+=line(339,plotY(k),534,plotY(k),k===15?'#a4885c':'#416477',1.5,k===0?'':'4 5')
        +text(334,plotY(k)+6,k,gold,18,'end');
    }
    for(const k of [0,30,45,90,135]){
      const x=plotX(k),y=k===45?236:215;
      art+=line(x,plotY(0),x,k===0?plotY(45):plotY(overlap(k).a),'#426177',1.5,'3 4')
        +line(x,204,x,y-6,dim,1.3)+text(x,y+12,k,dim,18);
    }
    // 独立尝试只画从起点到当前位置的轨迹，讲解时再展示完整分段图。
    const end=ls>=0?135:p;
    for(const [l,r] of [[0,30],[30,45],[45,90],[90,135]]){
      const u=Math.min(r,end);
      if(u>l)art+=line(plotX(l),plotY(overlap(l).a),plotX(u),plotY(overlap(u).a),l===30?gold:green,3.5);
    }
    if(ls===2)for(const k of [0,75])art+=dot(plotX(k),plotY(15),7,ink,gold);
    art+=line(plotX(p),203,plotX(p),plotY(a),gold,1.8,'3 3')+dot(plotX(p),plotY(a),7,gold,ink)
      +text(552,210,'x',white,19)
      +box(313,264,236,40,'#182f40',10)
      +text(328,291,phase,green,20,'start')+text(536,291,'重叠 '+a+'°',gold,20,'end');
    return svg('转角 '+p+' 度，公共角 '+a+' 度，'+phase,art);
  }
  function boardModel(h,initial){
    const {bar,label,mark}=planeKit(h);
    const fill1=surface(h,'#65b7ff',.32,1),fill2=surface(h,'#58d8b9',.36,1,-.04);
    const common=surface(h,gold,.9,48,-.01);
    const [ox,oy]=hinge;
    function frame(color){
      const lines=[bar(color,3),bar(color,3),bar(color,3),bar(color,2),bar(color,2)];
      return ({foot,tip,right})=>{
        lines[0](ox,oy,...foot);lines[1](ox,oy,...tip);lines[2](...foot,...tip);
        lines[3](...right[0],...right[1]);lines[4](...right[1],...right[2]);
      };
    }
    const moving=frame(green),spot=mark(green,8),cursor=mark(gold,7),height=bar(gold,2);
    const m=label(green,20),value=label(gold,23),state=label(white,22);
    bar(dim,2)(18,oy,288,oy);bar(blue,2)(ox,oy,...rayPoint(ox,oy,129,30));
    fill1(ox,oy,[fixed.foot,fixed.tip]);frame(blue)(fixed);
    const ray1=bar(green,2),ray2=bar(green,2);
    mark(white,5)(ox,oy);
    label(dim,20)('0°',282,218);label(blue,20)('90°',153,42);
    label(blue,20)('30°',281,119);label(blue,20)('固定 30° 到 90°',154,252);
    label(white)('重叠角的变化',431,40);
    for(const v of [0,15,45]){
      bar('#466276',1)(plotX(0),plotY(v),plotX(135),plotY(v));
      label(dim,18)(String(v),318,plotY(v));
    }
    for(const [l,r] of [[0,30],[30,45],[45,90],[90,135]]){
      bar(l===30?gold:green,3,.04)(plotX(l),plotY(overlap(l).a),plotX(r),plotY(overlap(r).a));
    }
    for(const k of [0,30,45,90,135])label(dim,18)(String(k),plotX(k),k===45?240:220);
    return movePlane(initial,0,135,11,[30,45,75,90],p=>{
      const {lo,hi,a,phase}=overlap(p),b=board(p,45,126);
      fill2(ox,oy,[b.foot,b.tip]);moving(b);
      common(ox,oy,arcPoints(ox,oy,55,lo,Math.max(lo,hi)));
      ray1(ox,oy,...rayPoint(ox,oy,133,p));ray2(ox,oy,...rayPoint(ox,oy,133,p+45));
      spot(...rayPoint(ox,oy,116,p));
      height(plotX(p),plotY(0),plotX(p),plotY(a));cursor(plotX(p),plotY(a));
      m('转动 '+p+'° 到 '+(p+45)+'°',154,285);
      value('重叠 '+a+'°',430,291);state(phase,430,263);
      return 'x = '+p+'°。金色表示公共角。看它的两条边分别来自哪块三角板。';
    });
  }
  register(19,{
    min:0,max:135,start:12,preview:17,watch:[38,0,75],answers:[38,0,75],ms:100,stops:[30,45,90,135],
    snaps:[[0,'起点 0°'],[30,'30°'],[45,'45°'],[90,'90°'],[135,'135°']],
    label:'转动绿色三角板',value:p=>'x = '+p+'°',
    pick(u,y){
      if(u>=331&&u<=540&&y<=222)return (u-339)/1.42;
      if(u>299||y>208||Math.hypot(u-153,199-y)<22)return null;
      return Math.atan2(Math.max(0,199-y),u-153)/rad;
    },
    draw:overlapDraw,model:boardModel,prompt:'同样重叠 15°，三角板转到了哪里？',
    note(p,ls){
      if(ls===2&&p===75)return '<b>90° − 75° = 15°。</b> 还要回看起点。图中 15° 的虚线与轨迹一共相交两次。';
      if(ls===1&&p===0)return '<b>起点也算。</b> 两边是 30° 和 45°，它们相差 15°。题目允许 x 取 0°。';
      if(ls===0&&p>=30&&p<=45)return '<b>两条边都在里面。</b> 从 30° 转到 45°，小角始终完整落在大角中，重叠达到上限。';
      if(p<30)return '<b>拖绿点或点右图。</b> 从固定的 30° 量到转动的 '+(p+45)+'°，两条边之间就是公共角。';
      if(p<=45)return '<b>整个小角都进来了。</b> 继续转一点，哪一条边会先从固定角里出去？';
      if(p<90)return '<b>有一部分转出去了。</b> 这次从 '+p+'° 量到固定的 90°，重叠还剩多少？';
      return p===90?'<b>恰好只剩一条公共射线。</b> 两边方向同为 90°，公共角已经为 0°。':'<b>已经分离。</b> 起始边越过了 90°，两角没有重叠，不能算成负数。';
    },
    hints:['公共角不可能超过较小的 45°。转到两条绿边都在蓝色范围内，看看能否取到上限。','别忘了题目允许从 0° 开始。先算起点时 45° 与 30° 的差。','离开时，重叠从转动的起始边量到固定的 90°。要留下 15°，起始边在哪儿？'],
    reasons:[
      ['只要转过的角是 15°，两块三角板的公共角也一定是 15°。','转过 15° 时，活动角的末边已经到了 60°。从 30° 到 60° 还有多少度？'],
      ['进入时重叠为 x + 15°，完全包含时为 45°，离开时为 90° − x，分离后为 0°。',''],
      ['两角之差为 15°，所以只要两角相交，重叠就一直是 15°。','让 45° 的角全部进入固定角。这时重叠是整个小角，跟两角的差不同。']
    ],
    summary:'最大值在 30° 到 45° 之间都能取到。15° 出现两次，起点 x = 0° 和离开时 x = 75°。'
  });
})();
