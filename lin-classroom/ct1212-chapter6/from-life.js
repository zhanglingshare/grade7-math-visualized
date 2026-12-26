/* 人教版七上 6.1，P150。从物体的外形抽象出几何图形。 */
(() => {
'use strict';
const $=id=>document.getElementById(id), stage=$('stage'), actions=$('actions');
const icon=(id,size=24)=>'<svg viewBox="0 0 '+size+' '+size+'" aria-hidden="true"><use href="#'+id+'"/></svg>';
const clip=(n,a,b)=>Math.min(b,Math.max(n,a)), preferReduced=matchMedia('(prefers-reduced-motion: reduce)');
const progressKey='lin6-form-p150-v1';
const inLab=new URLSearchParams(location.search).get('from')==='lab';
const returnPath=inLab?'../ct1217-chapter6-3d/':'./';
if(inLab){
  $('exit').href=returnPath;
  $('exit').innerHTML='<svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg>实验室';
}
let muted=false;
try{muted=sessionStorage.getItem('lin6-form-muted')==='1'}catch(_){}

// A single narrator owns each turn. Invalidate callbacks before stopping either
// player, including async voice discovery, first-sound timeout and delayed clauses.
const narrator=(()=>{
  let epoch=0,current=null,timer=0,gate=0,read=false,playing=false;
  const ss=window.speechSynthesis, audio=new Audio();
  audio.setAttribute('playsinline','');audio.preload='none';
  function indicator(active){
    playing=active;
    $('teacher').classList.toggle('playing',active);
    $('replay').innerHTML=icon(active?'pause':read?'rewind':'speaker')+'<span>'+(active?'停止':read?'重听':'听讲')+'</span>';
    $('replay').setAttribute('aria-label',active?'停止讲解':read?'重听本段':'听林老师讲解');
  }
  function stop(){
    epoch++;clearTimeout(timer);clearTimeout(gate);
    if(current)current.onstart=current.onend=current.onerror=null;
    current=null;
    audio.onended=audio.onerror=null;audio.pause();
    try{if(ss)ss.cancel()}catch(_){}
    indicator(false)
  }
  let text='',prompt=7;
  function play(){
    stop();if(muted)return;
    const id=epoch;
    read=true;indicator(true);
    const clauses=text.match(/[^。？！]+[。？！]?/g)||[text];
    let track=0;
    const close=()=>{if(id===epoch){stop()}};
    const endFail=()=>{if(id!==epoch)return;close();$('voiceNote').textContent='点重听，或看字幕'};
    if(Array.isArray(prompt)&&typeof prompt[0]==='string'&&prompt[0].indexOf('xsub/')===0){hint();try{audio.playbackRate=1}catch(_){}return}
    function hint(){
      if(id!==epoch)return;
      clearTimeout(gate);
      if(current)current.onstart=current.onend=current.onerror=null;
      current=null;try{if(ss)ss.cancel()}catch(_){}
      $('voiceNote').textContent='语音提示 · 讲解见字幕';
      const clips=Array.isArray(prompt)?prompt:[prompt];
      let i=0;
      function nextClip(){
        if(id!==epoch)return;
        if(i===clips.length){close();return}
        audio.src='audio/'+clips[i++]+'.mp3';audio.playbackRate=.94;
        audio.onended=nextClip;audio.onerror=endFail;
        try{const p=audio.play();if(p)p.catch(endFail)}catch(_){endFail()}
      }
      nextClip();
    }
    function speak(){
      if(id!==epoch)return;
      if(track>=clauses.length){close();return}
      if(!ss||!window.SpeechSynthesisUtterance){hint();return}
      try{
        const voices=ss.getVoices().filter(v=>/^(zh([_-](CN|Hans))?|cmn)([-_]|$)/i.test(v.lang)&&!/HK|TW|yue/i.test(v.lang));
        if(ss.getVoices().length&&!voices.length){hint();return}
        const preferred=voices.find(v=>/Xiao[xX]iao|Ting.?Ting|晓晓|婷婷|美嘉|Mei.Jia|Xiaoyi/.test(v.name))||voices.find(v=>v.localService)||voices[0];
        const u=current=new SpeechSynthesisUtterance(clauses[track++]);u.lang='zh-CN';u.rate=.83;u.pitch=1;
        if(preferred)u.voice=preferred;
        function live(){return epoch===id&&current===u}
        u.onstart=()=>{if(!live())return;clearTimeout(gate);$('voiceNote').textContent='';gate=setTimeout(close,22000)};
        u.onend=()=>{if(!live())return;clearTimeout(gate);current=null;if(track===clauses.length)close();else timer=setTimeout(speak,490)};
        u.onerror=event=>{if(!live())return;if(event.error==='not-allowed'){read=false;close();$('voiceNote').textContent='点听讲开启声音'}else if(track===1)hint();else close()};
        gate=setTimeout(()=>{if(live()){if(track===1)hint();else close()}},2800);
        ss.speak(u);
      }catch(_){hint()}
    }
    speak()
  }
  function setSound(value){
    muted=value;
    try{sessionStorage.setItem('lin6-form-muted',muted?'1':'0')}catch(_){}
    $('sound').innerHTML=icon(muted?'speakerOff':'speaker')+'<span>'+(muted?'语音关':'语音开')+'</span>';
    $('sound').classList.toggle('muted',muted);
    $('sound').setAttribute('aria-label',muted?'开启语音':'关闭语音');
    if(muted){stop();$('voiceNote').textContent=''}
  }
  setSound(muted);
  $('sound').onclick=()=>{setSound(!muted);if(!muted)play()};
  $('replay').onclick=()=>{if(playing)stop();else{if(muted)setSound(false);play()}};
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  window.addEventListener('pagehide',stop);

  function xclip(t){
    var X=window.__XSUB;if(!X)return null;
    if(X[t])return [X[t]];
    if(!window.__XKEYS){window.__XKEYS=Object.keys(X).sort(function(a,b){return b.length-a.length})}
    var rest=String(t||''),out=[],guard=0,K=window.__XKEYS;
    while(rest.length&&guard++<40){
      var hit='';
      for(var i=0;i<K.length;i++){var k=K[i];if(rest.indexOf(k)===0){hit=k;break}}
      if(!hit)return null;
      out.push(X[hit]);
      rest=rest.slice(hit.length).replace(/^[\s，。；：、！？,.;:!?…—“”"'（）()]+/,'');
    }
    return out.length?out:null;
  }
  return {stop,play,startOnce(){if(!read&&!muted)play()},line(t,file,auto=true){
    stop();text=t;prompt=xclip(t)||file;read=false;indicator(false);
    $('speech').textContent=t;$('voiceNote').textContent='';
    if(auto&&!muted)play();
  }}
})();
const state={tip:.36,turn:-.1,roll:-.325,lid:1.46,open:0,end:0,mix:0,choice:''};
const angle={tip:.36,turn:-.1,roll:-.325};
const homeAngle=()=>phase===3?{tip:.22,turn:-.23,roll:.04,lid:1.48}:phase===4?{tip:.32,turn:-.06,roll:-.15}:angle;
let phase=1,viewW=0,viewH=0,positions=null,raf=0,unit=0,locked=false,revealed=false,touched=false;
const groups=new Map();
const draw=window.makeGeometryView($('scene'),$('backup'),invalidate);
function size(){
  viewW=stage.clientWidth;viewH=stage.clientHeight;
  unit=Math.min(viewW,viewH);paintCourt($('court'),{top:stage.offsetTop,height:viewH});invalidate()
}
function render(){
  if(!viewW||!viewH)return;
  positions=draw(viewW,viewH,state);
  if(phase===3){
    const l=$('labels');
    [positions.tin,positions.soccer].forEach(([x,y,r],i)=>{
      const b=l.children[i];
      b.style.left=(viewW*.5+x)+'px';b.style.top=(viewH*.5+y-r+4)+'px'
    });
    l.style.visibility=state.open>.98?'visible':'hidden'
  }else $('labels').style.visibility='hidden';
}
function frame(t){
  raf=0;const after=[];
  groups.forEach((a,key)=>{
    const p=clip((t-a.start)/a.ms,0,1);
    a.fn(p*p*(3-2*p));
    if(p>=1){groups.delete(key);if(a.done)after.push(a.done)}
  });
  render();after.forEach(f=>f());
  if(groups.size)invalidate()
}
function invalidate(){if(!raf)raf=requestAnimationFrame(frame)}
function tween(key,ms,fn,done){
  groups.delete(key);
  if(preferReduced.matches){fn(1);invalidate();if(done)done();return}
  groups.set(key,{start:performance.now(),ms,fn,done});invalidate()
}
function pose(target,ms=630){
  let before={...state};
  tween('orbit',ms,t=>{
    for(const k in target)state[k]=before[k]+t*(target[k]-before[k])
  })
}
function lock(b){
  locked=b;
  stage.setAttribute('aria-busy',String(b));
  $('reset').disabled=b;
  actions.querySelectorAll('button,input').forEach(el=>el.disabled=b)
}
function title(p,name,question){
  phase=p;$('lesson').dataset.part=p;
  $('step').textContent='0'+Math.min(p,3)+' / 03';$('phase').textContent=name;
  $('question').textContent=question;
  document.querySelectorAll('.progress i').forEach((v,i)=>v.classList.toggle('on',i<p));
  $('tip').style.opacity=touched?'0':'1';
  stage.setAttribute('aria-label',(p===3?'上方是乒乓球，左下为橙色圆盒，右下为黑白足球。':p===4?'球筒、乒乓球、足球与各自的几何模型。':'一只透明球筒，里面装着三颗橙色乒乓球。')+'拖动或用方向键旋转，按零复位。')
}
function first(auto=true){
  groups.clear();revealed=false;locked=false;touched=false;
  Object.assign(state,angle,{open:0,end:0,choice:'',mix:0,lid:1.46});
  $('lesson').dataset.part='1';title(1,'选模型','整个球筒，像哪种图形？');
  actions.innerHTML=[['ball','球'],['cylinder','圆柱'],['box','长方体']].map(([k,n])=>
    '<button class="answer" data-model="'+k+'">'+icon(k+'Icon',50)+n+'</button>').join('');
  actions.querySelectorAll('.answer').forEach(b=>b.onclick=()=>pick(b.dataset.model));
  narrator.line('转一转，看看球筒的两头。要选的是整个筒的外形。',[8,9],auto);
  if(!preferReduced.matches){state.turn=-.91;state.tip=.18;state.roll=-.48;pose(angle,1220)}
  size()
}
function mark(k){
  actions.querySelectorAll('button').forEach(b=>b.classList.toggle('look',b.dataset.model===k))
}
function pick(k){
  if(phase!==1||locked)return;
  state.choice=k;mark(k);
  if(k==='ball'){
    pose({tip:.15,turn:0,roll:-.13});
    narrator.line('看黄圈。它只圈住了一颗乒乓球。再看整个筒。',[505,115]);
  }else if(k==='box'){
    pose({tip:Math.PI/2,turn:0,roll:0},860);
    narrator.line('看筒口，方框的四个角都空着。换一个模型试试。',115);
  }else{
    title(2,'看外形','只留外形，会看到什么？');pose(angle);
    actions.innerHTML='<div class="comparison"><button id="real"><b>实物</b></button><input id="strip" type="range" min="0" max="100" value="0" aria-label="从实物过渡到几何图形"><button id="pure" class="accent"><b>图形</b></button></div><button class="cta go" id="continue" disabled>拖到右边</button>';
    // A false return value here would suppress native range dragging.
    $('strip').onpointerdown=()=>{groups.delete('scan')};
    $('strip').oninput=e=>{groups.delete('scan');show(+e.target.value/100)};
    $('strip').onchange=e=>{if(+e.target.value>=97)show(1)};
    $('real').onclick=()=>scan(0,true);$('pure').onclick=()=>scan(1,true);
    $('continue').onclick=transfer;
    narrator.line('圆柱能贴合整个球筒。把滑块拖到右边，看看什么变了。',[44,115]);
    scan(.32,false)
  }
  invalidate()
}
function show(amount){
  if(phase!==2)return;
  state.mix=amount;
  const val=Math.round(state.mix*100);
  $('strip').value=val;$('strip').style.setProperty('--pos',val+'%');
  $('strip').setAttribute('aria-valuetext',val===100?'只看圆柱':val===0?'只看实物':'几何模型显示了 '+val+'%');
  stage.setAttribute('aria-label',val===100?'圆柱模型。拖动或用方向键旋转。':'球筒和圆柱模型相互重合。拖动或用方向键旋转。');
  if(!revealed&&state.mix>=.99999){
    revealed=true;$('continue').disabled=false;
    $('continue').innerHTML='换个实物'+icon('arrow');
    $('question').textContent='外形没变，还是圆柱。';
    narrator.line('颜色和图案消失了，外形没变。我们从球筒的外形中抽象出了圆柱。',115);
  }
  invalidate()
}
function scan(to,manual){
  const from=state.mix;
  tween('scan',manual?670:990,x=>show(from+x*(to-from)),()=>show(to))
}
function transfer(){
  if(locked||!revealed||phase!==2)return;
  lock(true);groups.clear();state.choice='';const from=state.mix;
  pose({tip:.22,turn:-.23,roll:.04,lid:1.48},370);
  title(3,'找相同','谁和乒乓球的形状一样？');
  narrator.line('看上面的乒乓球。下面两个物品，哪一个和它形状相同？',7);
  actions.innerHTML='<button class="answer" data-model="tin" disabled><span class="tag">A</span>橙色圆盒</button><button class="answer" data-model="soccer" disabled><span class="tag">B</span>黑白足球</button>';
  actions.querySelectorAll('.answer').forEach(b=>b.onclick=()=>match(b.dataset.model));
  tween('open',2020,t=>{
    state.mix=from*(1-clip(t/.22,0,1));state.open=clip((t-.22)/.78,0,1)
  },()=>lock(false))
}
function match(k){
  if(phase!==3||locked)return;
  mark(k);
  if(k==='tin'){
    pose({tip:.3,turn:0,roll:-.20,lid:.21},820);
    narrator.line('颜色很像。可转过来一看，圆盒是扁的，和乒乓球的形状不同。',115);return
  }
  lock(true);title(4,'对照外形','从实物到几何图形');
  pose(homeAngle(),660);
  narrator.line('乒乓球和足球大小不同，外形都像球。这就是从实物中抽象出几何图形。',504);
  tween('finish',1520,t=>{
    state.end=clip(t/.58,0,1);state.mix=clip((t-.6)/.4,0,1)
  },()=>{
    try{localStorage.setItem(progressKey,'1')}catch(_){}
    actions.innerHTML='<button id="compare" class="cta secondary">看实物</button><button id="again" class="cta secondary">再来一次</button><a id="finish" class="cta" href="./">完成'+icon('arrow')+'</a>';
    $('again').onclick=()=>first();$('compare').onclick=compare;
    $('finish').href=returnPath;$('finish').onclick=back;lock(false)
  })
}
function compare(){
  if(locked)return;
  const btn=$('compare'),to=btn.textContent==='看实物'?0:1,from=state.mix;
  btn.textContent=to?'看实物':'看图形';
  tween('look',740,t=>state.mix=from+(to-from)*t);
  narrator.line(to?'留下外形，就能看出一个圆柱和两个球。':'这是球筒、乒乓球和足球。只看它们的形状，再对照一次。',115)
}
function back(e){
  narrator.stop();
  if(e&&(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey))return;
  if(!inLab)try{sessionStorage.setItem('lin6-back-form','1')}catch(_){}
}
$('exit').onclick=back;
function spin(x,y){
  if(locked)return;
  touched=true;$('tip').style.opacity='0';groups.delete('orbit');
  state.turn+=x*5.2;
  state.tip+=y*4.55+x*1.6*Math.abs(Math.sin(state.tip));
  state.lid+=y*4.55+x*2.3;
  const limit=phase===4?.18:1.1;
  state.roll=clip(state.roll+x*.62,-limit,limit);
  state.tip%=2*Math.PI;state.turn%=2*Math.PI;state.lid%=2*Math.PI;
  invalidate()
}
let down=null;
stage.addEventListener('pointerdown',e=>{
  if(e.target.closest('button')||!e.isPrimary||e.button!==0||locked)return;
  if(phase===1)narrator.startOnce();
  down={id:e.pointerId,x:e.clientX,y:e.clientY,dist:0};
  stage.setPointerCapture(e.pointerId)
});
stage.addEventListener('pointermove',e=>{
  if(!down||e.pointerId!==down.id||locked)return;
  const dx=e.clientX-down.x,dy=e.clientY-down.y;
  down.x=e.clientX;down.y=e.clientY;down.dist+=Math.hypot(dx,dy);
  if(down.dist>3)spin(dx/unit,dy/unit)
});
stage.addEventListener('pointerup',e=>{
  if(!down||down.id!==e.pointerId)return;
  const tap=down.dist<8;down=null;
  if(!tap||locked||!positions)return;
  if(phase===3){
    const b=stage.getBoundingClientRect();
    for(const n of ['tin','soccer']){
      const [x,y,r]=positions[n];
      if(Math.hypot(e.clientX-b.x-viewW/2-x,e.clientY-b.y-viewH/2-y)<r*1.13){match(n);return}
    }
  }
});
stage.addEventListener('lostpointercapture',()=>down=null);
stage.addEventListener('pointercancel',()=>down=null);
$('reset').onclick=()=>{if(!locked)pose(homeAngle(),500)};
stage.addEventListener('keydown',e=>{
  if(e.target!==stage||locked)return;
  if(e.key==='0')$('reset').click();
  else if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
    e.preventDefault();spin((e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0)*.069,(e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0)*.072)
  }
});
let auto=inLab;
try{auto=auto||sessionStorage.getItem('lin6-start-form')==='1';sessionStorage.removeItem('lin6-start-form')}catch(_){}
first(auto);
if('ResizeObserver'in window)new ResizeObserver(size).observe(stage);
window.addEventListener('resize',size);
window.addEventListener('pageshow',size);
})();
