// A single narrator owns each turn. Invalidate callbacks before stopping either
// player, including async voice discovery, first-sound timeout and delayed clauses.
window.makeLinNarrator=function(){
  const $=id=>document.getElementById(id);
  const icon=id=>'<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#'+id+'"/></svg>';
  let muted=false;
  try{muted=sessionStorage.getItem('lin6-form-muted')==='1'}catch(_){}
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
        const failed=()=>{if(id!==epoch)return;read=false;close();$('voiceNote').textContent='点听讲开启声音'};
        try{const p=audio.play();if(p)p.catch(e=>e.name==='NotAllowedError'?failed():endFail())}catch(_){endFail()}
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
};
