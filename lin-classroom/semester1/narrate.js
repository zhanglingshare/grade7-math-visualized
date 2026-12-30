// One utterance per sentence. Browser callbacks from a replaced question are ignored.
window.createLinReader=function(onState){
 const ss=window.speechSynthesis,rates=[.81,.94,.70];
 let epoch=0,current=null,timer=0,watch=0,activeVoice=null;
 function voices(){
  try{return (ss?.getVoices()||[]).filter(v=>/^(zh|cmn)([-_]|$)/i.test(v.lang)&&!/HK|TW|yue|粤语/i.test(v.lang+' '+v.name))}
  catch(_){return []}
 }
 const score=v=>(v.localService?8:0)+(/Xiao[xX]iao|晓晓|婷婷|Ting.?Ting|Mei.Jia|美嘉|Xiao.?Yi|晓伊/.test(v.name)?4:0)+(/CN/i.test(v.lang)?2:0)+(v.voiceURI===activeVoice&&activeVoice?20:0);
 function stop(){
  epoch++;clearTimeout(timer);clearTimeout(watch);
  if(current){
   current.onend=current.onstart=current.onerror=null;
   current=null;try{ss?.cancel()}catch(_){}
  }
 }
 const sentences=t=>t.match(/[^。？！]+[。？！]?/g)||[t];
 function speak(text,pace,done,options={}){
  stop();
  const seq=epoch,rate=rates[pace]||rates[0],parts=sentences(text),valid=()=>seq===epoch;
  let i=Math.max(0,Math.min(options.from||0,parts.length-1)),muted=false;
  const later=(fn,ms)=>{clearTimeout(timer);timer=setTimeout(()=>{if(valid())fn()},ms)};
  function advance(){
   if(!valid())return;
   const pause=parts[i].endsWith('？')?1350:410;
   i++;later(i===parts.length?done:next,i===parts.length?920:pause)
  }
  function subtitles(){
   if(!valid())return;
   muted=true;
   onState('字幕跟读');
   later(advance,Math.max(1650,Math.round(parts[i].replace(/\s/g,'').length*215/rate)))
  }
  function say(pool,tryIndex){
   if(!valid())return;
   const v=pool[tryIndex];
   let u,started=false;
   function discard(){
    if(!valid()||current!==u)return;
    clearTimeout(watch);u.onstart=u.onend=u.onerror=null;current=null;
    try{ss.cancel()}catch(_){}
    activeVoice=null;
    if(!started&&tryIndex===0&&pool.length>1)later(()=>say(pool,1),120);
    else subtitles()
   }
   try{
    const spoken=parts[i].replace(/π/g,'派').replace(/([A-Za-z])(?=[A-Za-z])/g,'$1 ');
    u=new SpeechSynthesisUtterance(spoken);
    current=u;u.lang='zh-CN';u.rate=rate;u.pitch=1;if(v)u.voice=v;
    u.onstart=()=>{
     if(!valid()||current!==u)return;
     started=true;
     if(v)activeVoice=v.voiceURI;
     onState('讲解中');clearTimeout(watch);watch=setTimeout(discard,Math.max(20000,spoken.length*800))
    };
    u.onend=()=>{
     if(!valid()||current!==u)return;
     if(!started&&!v){discard();return}
     clearTimeout(watch);current=null;advance()
    };
    u.onerror=discard;
    watch=setTimeout(discard,3800);
    ss.speak(u)
   }catch(_){if(u&&current===u)discard();else subtitles()}
  }
  function next(){
   if(!valid())return;
   options.cue?.(i,parts);
   if(muted||!ss||!window.SpeechSynthesisUtterance){subtitles();return}
   const pool=voices().sort((a,b)=>score(b)-score(a));
   if(pool.length){say(pool,0);return}
   let listed=false;try{listed=!!ss.getVoices().length}catch(_){}
   if(listed){subtitles();return}
   // Some mobile implementations require speak() during the activating tap.
   say([],0)
  }
  onState('准备读音');next()
 }
 voices();
 return {speak,stop}
};
