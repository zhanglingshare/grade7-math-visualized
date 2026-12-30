// Each playback owns its callbacks. Stopping a turn invalidates pending utterances and timers.
window.createLinReader=function(onState){
 const ss=window.speechSynthesis, rates=[.81,.94,.70];
 let epoch=0,current=null,timer=0,watch=0,text='',voiceReady=false;
 const hasAPI=()=>!!(ss&&window.SpeechSynthesisUtterance);
 const voices=()=>{try{return ss?.getVoices()||[]}catch(_){return []}};
 function choose(){
  const all=voices(),cn=all.filter(v=>/^(zh|cmn)(-|_|$)/i.test(v.lang)&&!/HK|TW|yue/i.test(v.lang));
  return cn.find(v=>/Xiao[xX]iao|晓晓|婷婷|Ting.?Ting|Mei.Jia|美嘉|Xiao.?Yi|晓伊/.test(v.name))||cn.find(v=>v.localService)||cn[0]
 }
 function stop(){
  epoch++;clearTimeout(timer);clearTimeout(watch);
  if(current)current.onend=current.onstart=current.onerror=null;
  current=null;try{if(ss)ss.cancel()}catch(_){}
 }
 function speak(line,pace,done){
  stop();text=line;const turn=epoch,delay=rates[pace]||rates[0];
  const parts=line.replace(/π/g,'派').replace(/([A-Za-z])(?=[A-Za-z])/g,'$1 ').match(/[^。？！]+[。？！]?/g)||[line];
  let part=0;
  const valid=()=>epoch===turn;
  const fallback=()=>{
   if(!valid())return;
   stop();const key=epoch;
   onState('字幕跟读');
   timer=setTimeout(()=>{if(key===epoch)done()},Math.max(3000,Math.round(text.length*200/delay)))
  };
  function next(){
   if(!valid())return;
   if(part>=parts.length){timer=setTimeout(()=>{if(valid())done()},680);return}
   if(!hasAPI())return fallback();
   let v=choose();
   if(!v&&voices().length)return fallback();
   try{
    const u=new SpeechSynthesisUtterance(parts[part++]);current=u;
    u.lang='zh-CN';u.rate=delay;u.pitch=1;
    if(v)u.voice=v;
    const live=()=>valid()&&current===u;
    u.onstart=()=>{if(!live())return;clearTimeout(watch);onState('讲解中');watch=setTimeout(()=>{if(live())fallback()},Math.max(21000,u.text.length*700))};
    u.onend=()=>{if(!live())return;clearTimeout(watch);current=null;timer=setTimeout(next,part===parts.length?50:400)};
    u.onerror=()=>{if(live())fallback()};
    watch=setTimeout(()=>{if(live())fallback()},4200);
    ss.speak(u)
   }catch(_){fallback()}
  }
  onState('准备读音');
  if(hasAPI()&&!voices().length&&!voiceReady){
    voiceReady=true;timer=setTimeout(next,260)
  }else next()
 }
 voices();
 return {speak,stop}
};
