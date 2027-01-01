/* 两个第五章实验室共用。演示只作示范。只有学生停下来的试值才参与完成记录。 */
window.LabKit=(()=>{
 const $=id=>document.getElementById(id);
 function narrator(lines){
  const button=$('say'),audio=new Audio(),synth=window.speechSynthesis;
  let ticket=0, timer=0, utterance=null;
  audio.preload='none';
  function state(status=''){
   button.classList.toggle('on',status==='on');
   button.classList.toggle('nudge',status==='blocked');
   button.title=status==='on'?'停止讲解':status==='blocked'?'点此播放讲解':status==='silent'?'设备没有中文语音，见题目和板书':'林老师读题或讲解';
   button.setAttribute('aria-label',button.title);
  }
  function stop(){
   ticket++;clearTimeout(timer);
   audio.onended=audio.onerror=null;
   audio.pause();
   if(utterance){synth.cancel();utterance=null}
   state();
  }
  function play(id,after,delay=0){
   stop();
   const seq=ticket, clip=lines[id];
   if(!clip)return;
   function finish(){
    if(seq!==ticket)return;
    utterance=null;state();
    if(after)play(after);
   }
   function local(){
    if(seq!==ticket)return;
    const failed=()=>{if(seq===ticket){utterance=null;state('silent')}};
    if(!synth||!window.SpeechSynthesisUtterance||!clip.t)return failed();
    const u=new SpeechSynthesisUtterance(clip.t), cn=synth.getVoices().filter(v=>/^zh[-_]CN/i.test(v.lang));
    u.lang='zh-CN';u.rate=.92;
    const preferred=cn.find(v=>/Xiaoxiao|晓晓/i.test(v.name))||cn[0];
    if(preferred)u.voice=preferred;
    u.onend=finish;u.onerror=failed;utterance=u;
    try{state('on');synth.speak(u)}catch(_){failed()}
   }
   function begin(){
    if(seq!==ticket)return;
    if(!clip.f)return local();
    audio.src='audio/'+clip.f;
    audio.onended=finish;audio.onerror=local;
    state('on');
    const p=audio.play();
    if(p)p.catch(err=>{
     if(seq!==ticket||utterance)return;
     if(err.name==='NotAllowedError')state('blocked');
     else if(!audio.error)local();
    });
   }
   if(delay)timer=setTimeout(begin,delay);
   else begin();
  }
  window.addEventListener('pagehide',stop);
  return {stop,play,active:()=>button.classList.contains('on')};
 }
 function demo(storeKey,render,halt){
  const play=$('play');
  let frame=0,paused=false,elapsed=0;
  function label(){
   play.innerHTML='<svg><use href="#'+(frame?'pause':'resume')+'"/></svg>'+(frame?'暂停':paused?'继续':'演示');
  }
  function stop(){
   cancelAnimationFrame(frame);frame=0;elapsed=0;paused=false;label();
  }
  function seen(i){
   try{return localStorage.getItem(storeKey+i)==='1'}catch(_){return false}
  }
  function run(i,r,target){
   if(frame){cancelAnimationFrame(frame);frame=0;paused=true;label();return}
   halt();
   const start=performance.now()-elapsed;
   const duration=Math.min(4400,Math.max(2000,(target-r.min)/r.step*440));
   let prev=null;
   function step(now){
    elapsed=Math.max(0,now-start);
    const p=Math.min(1,elapsed/duration);
    const value=r.min+Math.floor((target-r.min)*p/r.step)*r.step;
    if(value!==prev){render(value);prev=value}
    if(p>=1){
     try{localStorage.setItem(storeKey+i,'1')}catch(_){}
     stop();return;
    }
    frame=requestAnimationFrame(step);
   }
   frame=requestAnimationFrame(step);paused=false;label();
  }
  return {run,stop,seen};
 }
 return {narrator,demo};
})();
